#!/usr/bin/env python3
"""Reconcile geographic fields against local reference snapshots. No network I/O.

See data/access-sources.md for dates, assumptions, licences and filenames.
With --source-dir the update runs on an in-memory copy unless --apply is set.
"""
import argparse
from collections import Counter, defaultdict
import csv
import gzip
import io
import json
import math
from pathlib import Path
import sqlite3
import struct
from zipfile import ZipFile

import enrich

ROOT = Path(__file__).resolve().parents[1]
DB = ROOT / 'data/housing.db'
GTFS = 'access:cr-gtfs-20261229'
NE = 'access:natural-earth-10m'
AIR = 'access:ourairports-20261230'
TRA = 'access:moi-tra-20261110'
THSR = 'access:thsr-20261230'
METRO = 'access:tp-mrt-20260902'
MEDICAL = 'access:tp-hospitals-20261230'
FIRST, LAST = '20261230', '20270105'


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def rail_stops(root):
    """Stops with a passenger service in the reference week, grouped by system."""
    with ZipFile(root / 'china-rail.zip') as archive:
        def table(name):
            with archive.open(name + '.txt') as fp:
                yield from csv.DictReader(io.TextIOWrapper(fp, encoding='utf-8-sig'))

        info = next(table('feed_info'))
        require(info['feed_version'] == '20261229', 'Review timetable, codes and date window before replacing GTFS')
        calendar = list(table('calendar_dates'))
        require(all(r['exception_type'] == '1' for r in calendar), 'Consult GTFS calendar exceptions')
        active = {r['service_id'] for r in calendar if FIRST <= r['date'] <= LAST}
        trips = {r['trip_id']: r['trip_short_name'][0] for r in table('trips') if r['service_id'] in active}
        types = defaultdict(set)
        for stop in table('stop_times'):
            if stop['trip_id'] in trips:
                types[stop['stop_id']].add(trips[stop['trip_id']])
        # New lines in this feed occasionally share a placeholder location.
        # Match whole names to the reviewed passenger stations only. Different
        # stop IDs for the *same* station can legitimately share coordinates.
        stops = list(table('stops'))
        names = defaultdict(set)
        for stop in stops:
            names[stop['stop_lat'], stop['stop_lon']].add(stop['stop_name'])
        shared = set().union(*(ns for ns in names.values() if len(ns) > 1))
        with (ROOT / 'data/ref/rail-stations-reviewed.csv').open(encoding='utf-8', newline='') as f:
            reviewed = {r['name']: (float(r['lat']), float(r['lng'])) for r in csv.DictReader(f)}
        require(set(reviewed) == shared and len(set(reviewed.values())) == len(shared),
                'Review station locations that coincide under different names')
        merged = defaultdict(set)
        for stop in stops:
            service = types.get(stop['stop_id'])
            if not service:
                continue
            region = 'HK' if stop['stop_id'] == 'XJA' else 'CN'
            name = stop['stop_name']
            y, x = reviewed.get(name, (float(stop['stop_lat']), float(stop['stop_lon'])))
            merged[region, name, y, x].update(service)
        groups = defaultdict(list)
        for (region, name, y, x), service in merged.items():
            # 12306 changed the national numbering scheme on 28 December 2026.
            kind = 'highspeed' if service.intersection('GTK') else 'regular'
            groups[region].append((name, y, x, kind))
        require(len(groups['CN']) > 2500 and len(groups['HK']) == 1, 'Unexpected passenger stop coverage')
        for key in ('CN', 'HK'):
            groups[key + '-hsr'] = [r for r in groups[key] if r[3] == 'highspeed']
        return groups


def passenger_airports(root):
    airports = defaultdict(list)
    with (root / 'airports.csv').open(encoding='utf-8-sig', newline='') as f:
        for r in csv.DictReader(f):
            region = r['iso_country']
            if region not in ('CN', 'HK', 'TW', 'US', 'AU'):
                continue
            if r['scheduled_service'] != 'yes' or not r['iata_code'] or not r['type'].endswith('_airport'):
                continue
            airports[region].append((r['name'] + ' (' + r['iata_code'] + ')',
                                     float(r['latitude_deg']), float(r['longitude_deg']), None))
    require(len(airports['CN']) > 200 and airports['HK'], 'Incomplete passenger airport snapshot')
    return airports


def tm2_to_geo(easting, northing):
    """Inverse transverse Mercator for Taiwan MOI EPSG:3826 (GRS80, central meridian 121)."""
    a = 6378137.0
    f = 1 / 298.257222101
    e = f * (2 - f)
    ep = e / (1 - e)
    k = 0.9999
    u = northing / (k * a * (1 - e/4 - 3*e**2/64 - 5*e**3/256))
    p = (1 - math.sqrt(1 - e)) / (1 + math.sqrt(1 - e))
    phi = (u + (3*p/2 - 27*p**3/32)*math.sin(2*u)
           + (21*p**2/16 - 55*p**4/32)*math.sin(4*u)
           + 151*p**3/96*math.sin(6*u) + 1097*p**4/512*math.sin(8*u))
    s = 1 - e * math.sin(phi)**2
    n = a / math.sqrt(s)
    c, t = ep * math.cos(phi)**2, math.tan(phi)**2
    d = (easting - 250000) / (n * k)
    lat = phi - s * math.tan(phi) / (1 - e) * (
        d*d/2 - (5 + 3*t + 10*c - 4*c*c - 9*ep)*d**4/24
        + (61 + 90*t + 298*c + 45*t*t - 252*ep - 3*c*c)*d**6/720)
    lon = (d - (1 + 2*t + c)*d**3/6 + (5 - 2*c + 28*t - 3*c*c + 8*ep + 24*t*t)*d**5/120) / math.cos(phi)
    return math.degrees(lat), 121 + math.degrees(lon)


def tra_stops(root):
    with ZipFile(root / 'tra.zip') as z:
        def read(ext):
            return z.read(next(n for n in z.namelist() if n.endswith(ext)))
        require(b'GRS_1980' in read('.prj') and b'zone_121' in read('.prj'), 'Expected EPSG:3826')
        dbf, shp, shx = read('.dbf'), read('.shp'), read('.shx')
        rows, start, size = struct.unpack_from('<IHH', dbf, 4)
        fields, offset = {}, 1
        for i in range(32, start - 1, 32):
            key = dbf[i:i+11].strip(b'\0').decode()
            fields[key] = slice(offset, offset + dbf[i+16])
            offset += dbf[i+16]
        points = []
        for i in range(rows):
            row = dbf[start + i*size:start + (i+1)*size]
            name = row[fields['MARKNAME1']].strip().decode()
            if not name.startswith('臺鐵') or not name.endswith('車站') or row.startswith(b'*'):
                continue
            words, = struct.unpack_from('>i', shx, 100 + i*8)
            shape, x, y = struct.unpack_from('<idd', shp, words*2 + 8)
            require(shape in (1, 11), 'Expected Point or PointZ geometry')
            points.append((name, *tm2_to_geo(x, y), 'regular'))
        require(any(n == '臺鐵臺北車站' and 25.04 < y < 25.06 and 121.51 < x < 121.53
                    for n, y, x, _ in points), 'Check TM2 conversion')
        return points


def tw_points(root):
    def rows(name, encoding='utf-8-sig'):
        with (root / name).open(encoding=encoding, newline='') as f:
            yield from csv.DictReader(f)
    hsr = [('高鐵' + r['name'], float(r['lat']), float(r['lon']), 'highspeed')
           for r in rows('thsr-catalog.csv')]
    require(len(hsr) == 12, 'Check Taiwan HSR stations')
    metro = []
    for r in rows('metro.csv'):
        lon, lat = map(float, r['StationPosition'].strip("'{}").split(','))
        metro.append((r['StationName'].strip("'{}").split(',')[0], lat, lon, None))
    hospitals = [(r['機構名稱'], float(r['緯度']), float(r['經度']), None)
                 for r in rows('hospitals.csv', 'cp950') if r['經度'] and r['緯度']]
    return tra_stops(root), hsr, metro, hospitals


def city_services(root):
    """Use whole-city public exports, with a point or outline centre per feature."""
    choices = defaultdict(list)
    for city, filename in (('台北市', 'tp-malls.json'), ('台中市', 'tc-services.json')):
        for item in json.loads((root / filename).read_text(encoding='utf-8'))['elements']:
            t = item['tags']
            cat = 'mall' if t.get('shop') == 'mall' else 'hospital' if t.get('amenity') == 'hospital' else 'metro'
            coords = item.get('center', item)
            choices[city, cat].append((t['name'], coords['lat'], coords['lon'], None))
    require(len(choices['台北市', 'mall']) >= 40 and len(choices['台中市', 'metro']) >= 18,
            'Taipei or Taichung public service data incomplete')
    return choices


def dem_heights(root, selected):
    groups = defaultdict(list)
    heights = {}
    for r in selected:
        points = [(r['lat'], r['lng'])] + enrich._ring_points(r['lat'], r['lng'])
        for i, (lat, lon) in enumerate(points):
            row = round((math.floor(lat) + 1 - lat) * 3600)
            col = round((lon - math.floor(lon)) * 3600)
            groups[f'N{math.floor(lat):02}E{math.floor(lon):03}.hgt.gz'].append(
                ((r['id'], i), (row * 3601 + col) * 2))
    for tile, queries in groups.items():
        with gzip.open(root / tile, 'rb') as f:
            for key, offset in sorted(queries, key=lambda x: x[1]):
                f.seek(offset)
                heights[key], = struct.unpack('>h', f.read(2))
                require(heights[key] != -32768, 'Missing DEM point')
    for r in selected:
        values = [heights[r['id'], i] for i in range(9)]
        yield values[0], max(values) - min(values), r['id']

def shore_tiles(root):
    """Index Natural Earth polyline segments once. Never join parts or islands."""
    with ZipFile(root / 'coastline.zip') as z:
        shp = z.read('ne_10m_coastline.shp')
    regions = {'asia': (60, 5, 152, 62), 'us': (-130, 25, -110, 45), 'au': (140, -39, 165, -15)}
    segments = {r: defaultdict(list) for r in regions}
    pos = 100
    while pos < len(shp):
        words, = struct.unpack_from('>i', shp, pos + 4)
        body = memoryview(shp)[pos + 8:pos + 8 + 2*words]
        pos += 8 + 2*words
        kind, west, south, east, north, nparts, npoints = struct.unpack_from('<i4d2i', body)
        require(kind == 3, 'Expected coastline polylines')
        hits = {k: bounds for k, bounds in regions.items() if not (
            east < bounds[0] or north < bounds[1] or west > bounds[2] or south > bounds[3])}
        if not hits:
            continue
        offsets = struct.unpack_from(f'<{nparts}i', body, 44) + (npoints,)
        for left, right in zip(offsets, offsets[1:]):
            start = 44 + 4*nparts + left*16
            coords = struct.iter_unpack('<dd', body[start:start+(right-left)*16])
            x, y = next(coords)
            for u, v in coords:
                if (x, y) != (u, v):
                    for k, (a, b, c, d) in hits.items():
                        if a < x < c and b < y < d:
                            segments[k][round(y), round(x)].append((y, x, v, u))
                x, y = u, v
    return {k: [(lat, lon, 112 * max(math.hypot(y - lat, x - lon)
                                    for a, b, c, d in lines for y, x in ((a, b), (c, d))), lines)
                for (lat, lon), lines in tiles.items()] for k, tiles in segments.items()}


def coast_point(tiles, lat, lon):
    # Great-circle lower bound for each tile. Use the local tangent plane only
    # for the foot of the perpendicular, then measure using great-circle km.
    dist, point = math.inf, None
    order = sorted((enrich.haversine(lat, lon, y, x) - radius, i)
                   for i, (y, x, radius, _) in enumerate(tiles))
    for lb, i in order:
        if lb > dist:
            break
        for a, b, c, d in tiles[i][3]:
            k2 = math.cos(math.radians((lat + a)/2))**2
            dy, dx = c - a, d - b
            t = ((lat - a)*dy + (lon - b)*dx*k2) / (dy*dy + dx*dx*k2)
            t = min(1, max(0, t))
            y, x = a + dy*t, b + dx*t
            km = enrich.haversine(lat, lon, y, x)
            if km < dist:
                dist, point = km, (y, x)
    require(point is not None, 'No coast found')
    return [('最近海岸线', *point, None)]


def reconcile(con, root, *, only=None):
    rail = rail_stops(root)
    airports = passenger_airports(root)
    shores = shore_tiles(root)
    tra, thsr, taipei_mrt, taipei_med = tw_points(root)
    services = city_services(root)
    rows = con.execute('SELECT id, prov, city, lat, lng FROM listings ORDER BY id').fetchall()
    if only is not None:
        rows = [r for r in rows if r["id"] in only]
    needs_dem = [r for r in rows if r['prov'] == '台湾' and r['id'] in (347, 348, 349, 350)]
    con.executemany('UPDATE listings SET elevation=?, terrain_relief=? WHERE id=?', dem_heights(root, needs_dem))
    changes = Counter()
    for r in rows:
        lid = r['id']
        lat, lon = r['lat'], r['lng']
        region = {'香港': 'HK', '台湾': 'TW', '澳洲': 'AU', 'California': 'US'}.get(r['prov'], 'CN')
        def nearest(category, points, source):
            def distance(p):
                return enrich.haversine(lat, lon, p[1], p[2])
            name, y, x, subtype = min(points, key=distance)
            y, x = round(y, 6), round(x, 6)
            km = enrich.haversine(lat, lon, y, x)
            old = con.execute('SELECT name,dist_km FROM poi WHERE listing_id=? AND category=?',
                              (lid, category)).fetchone()
            if not old or tuple(old) != (name, round(km, 1)):
                changes[category] += 1
            enrich._store_pois(con, lid, {category: (name, y, x, km, subtype)}, source=source)

        nearest('airport', airports[region], AIR)
        zone = {'AU': 'au', 'US': 'us'}.get(region, 'asia')
        nearest('coast', coast_point(shores[zone], lat, lon), NE)
        if region in ('HK', 'CN'):
            nearest('train', rail[region], GTFS)
            nearest('hsr', rail[region + '-hsr'], GTFS)
        if region == 'TW':
            nearest('train', tra, TRA)
            nearest('hsr', thsr, THSR)
            if r['city'] == '台北市':
                nearest('hospital', taipei_med, MEDICAL)
                nearest('metro', taipei_mrt, METRO)
                nearest('mall', services[r['city'], 'mall'], 'access:tp-osm-20261230')
            if r['city'] == '台中市':
                for cat in ('metro', 'hospital', 'mall'):
                    nearest(cat, services[r['city'], cat], 'access:tc-osm-20261230')
    enrich.risk_all(con, print, commit=False)
    print('Active station counts (including high speed):', {k: len(v) for k, v in rail.items()})
    print('Name or distance changed:', dict(changes))


def check(con):
    require(con.execute('PRAGMA quick_check').fetchone()[0] == 'ok', 'SQLite integrity check failed')
    require(not list(con.execute('PRAGMA foreign_key_check')), 'Foreign keys no longer match')
    points = con.execute('SELECT p.*,l.lat AS y,l.lng AS x,l.prov FROM poi p LEFT JOIN listings l ON '
                         'l.id=p.listing_id').fetchall()
    checked, unknown = 0, 0
    by_id = defaultdict(dict)
    for p in points:
        lid, cat = p['listing_id'], p['category']
        label = f'Listing {lid} {cat}'
        require(p['y'] is not None and p['x'] is not None, label + ' has no matching location')
        require(cat not in by_id[lid], label + ' duplicated')
        by_id[lid][cat] = p
        if p['lat'] is None or p['lng'] is None:
            require(p['lat'] is None and p['lng'] is None and p['dist_km'] is None,
                    label + ' gives a distance without a full coordinate pair')
            unknown += 1
            continue
        require(-90 <= p['lat'] <= 90 and -180 <= p['lng'] <= 180, label + ' invalid coordinates')
        dist = enrich.haversine(p['y'], p['x'], p['lat'], p['lng'])
        require(p['dist_km'] is not None and abs(dist - p['dist_km']) <= .10,
                label + ' distance inconsistent with coordinates')
        checked += 1
    for r in con.execute('SELECT l.id,l.prov,r.coast_km FROM listings l LEFT JOIN risk r ON l.id=r.listing_id'):
        lid = r['id']
        pois = by_id[lid]
        require(pois['coast']['source'] == NE and pois['coast']['dist_km'] == r['coast_km'],
                f'Inconsistent coastal distance for {lid}')
        require(pois['airport']['source'] == AIR, f'Missing scheduled airport for {lid}')
        if r['prov'] in ('California', '澳洲'):
            continue
        hs, train = pois['hsr'], pois['train']
        require(hs['subtype'] == 'highspeed', f'Unclassified HSR {lid}')
        if r['prov'] == '台湾':
            require(hs['source'] == THSR and train['source'] == TRA, f'Check Taiwan transport {lid}')
        else:
            require(hs['source'] == train['source'] == GTFS and hs['dist_km'] >= train['dist_km'],
                    f'Incorrect train distance {lid}')
            if train['subtype'] == 'highspeed':
                require(hs['dist_km'] == train['dist_km'], f'Conflicting train classifications {lid}')
            if r['prov'] == '香港':
                require(hs['name'] == '香港西九龙', f'Check Hong Kong rail {lid}')
    for lid in (347, 348, 349, 350):
        for category in ('metro', 'hospital', 'mall'):
            p = by_id[lid][category]
            require(24 < p['lat'] < 26 and 120 < p['lng'] < 122 and p['dist_km'] < 10,
                    f'Stale {category} at Taiwan sample {lid}')
    require(by_id[356]['airport']['name'].endswith('(SJC)'), 'Check San Jose airport coverage')
    require(enrich._train_subtype({'railway': 'station', 'name': '日南'}) != 'highspeed',
            'Station name suffix is not evidence of high-speed services')
    print(f'{len(by_id)} listings · {checked} coordinate pairs checked · {unknown} without a point')
    print('Geographic distance checks passed')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument('--source-dir', type=Path)
    action.add_argument('--check', action='store_true')
    parser.add_argument('--apply', action='store_true', help='Commit only after validation')
    args = parser.parse_args()
    if args.apply and not args.source_dir:
        parser.error('--apply requires --source-dir')
    db = sqlite3.connect(DB.as_uri() + ('?mode=rw' if args.apply else '?mode=ro'), uri=True)
    con = db
    if args.source_dir and not args.apply:
        con = sqlite3.connect(':memory:')
        db.backup(con)
    con.row_factory = sqlite3.Row
    try:
        with con:
            if args.source_dir:
                reconcile(con, args.source_dir)
            check(con)
    finally:
        con.close()
        if con is not db:
            db.close()


if __name__ == '__main__':
    main()
