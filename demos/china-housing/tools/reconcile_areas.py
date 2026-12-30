#!/usr/bin/env python3
"""Apply verified district corrections using local reference files only.

The location labels are historical corrections, not a geocoder. Keep the
original town/county levels on every distance, terrain and air observation.
The default is a dry run. Point changes are made in an in-memory copy first.
"""
from __future__ import annotations

import argparse
from collections import defaultdict
import csv
from datetime import date
import json
from pathlib import Path
import sqlite3

import access_audit as access
import enrich
import pm25

ROOT = Path(__file__).resolve().parents[1]
REFERENCES = ROOT / "data/area-references.json"
DB = ROOT / "data/housing.db"


def references():
    raw = json.loads(REFERENCES.read_text(encoding="utf-8"))
    return {int(k): v for k, v in raw["records"].items()}, raw["points"]


def verify_station(data_dir, station):
    by_month = defaultdict(list)
    seen = set()
    for year in range(station["start"], station["end"] + 1):
        path = data_dir / str(year) / (station["id"] + ".csv")
        with path.open(encoding="utf-8") as f:
            for r in csv.DictReader(f):
                day = date.fromisoformat(r["DATE"])
                if r["STATION"] != station["id"] or day.year != year or day in seen:
                    raise ValueError(f"Unexpected or repeated weather observation for {day}")
                seen.add(day)
                if r["TEMP"].strip() and float(r["TEMP"]) < 9999:
                    by_month[day.month].append((float(r["TEMP"]) - 32) * 5 / 9)
    counts = [len(by_month[m]) for m in range(1, 13)]
    means = [round(sum(by_month[m]) / counts[m-1], 1) for m in range(1, 13)]
    if counts != station["monthlyDays"] or means != station["monthlyC"]:
        raise ValueError("Yuanjiang observation counts or means have changed")


def check(con):
    records, points = references()
    for key, item in records.items():
        row = con.execute("SELECT * FROM listings WHERE id=?", (key,)).fetchone()
        for field in ("city", "dist", "loc"):
            if field in item and row[field] != item[field]:
                raise ValueError(f"Check #{key} {field}")
        if item.get("unresolved") and row["geo_label"] != "位置待核":
            raise ValueError(f"Unresolved location shown as verified #{key}")
        if "point" not in item:
            continue
        area = points[item["point"]]
        county = area["level"] == "county"
        if (row["lat"], row["lng"], row["geo_level"], row["geo_source"]) != (
                area["lat"], area["lng"], "city" if county else "dist", area["source"]):
            raise ValueError(f"Check reference point #{key}")
        if row["geo_label"] != ("县级参考点" if county else "镇级参考点"):
            raise ValueError(f"Overstated precision #{key}")
        if not (row["elevation"] is not None and row["terrain_relief"] is not None):
            raise ValueError(f"Elevation unavailable #{key}")
        if "station" in area:
            series = area["station"]
            if (sum(series["monthlyDays"]) != series["days"] or len(series["monthlyC"]) != 12
                    or row["daily_climate"] or row["hist_temp_max"] is not None
                    or con.execute("SELECT 1 FROM climate WHERE listing_id=?", (key,)).fetchone()):
                raise ValueError(f"Mixed station observation and grid data #{key}")
        elif "climateFrom" in item:
            donor = con.execute("SELECT lat,lng,daily_climate FROM listings WHERE id=?",
                                (item["climateFrom"],)).fetchone()
            km = enrich.haversine(row["lat"], row["lng"], donor["lat"], donor["lng"])
            if km > 6 or not row["daily_climate"] or donor["daily_climate"] != row["daily_climate"]:
                raise ValueError(f"Incompatible nearby grid for #{key}")
        for p in con.execute("SELECT category,source FROM poi WHERE listing_id=?", (key,)):
            if p["source"] not in ("osm-ref", access.GTFS, access.NE, access.AIR, "regional-reference"):
                raise ValueError(f"Stale nearby service #{key} {p['category']}")
    print(f"Checked {len(records)} area records and {len(points)} public reference points")


def refresh_air(con, rows, cache):
    # Sample only this set from existing 1 km layers. No network fallback.
    pm25.CACHE = cache
    paths = {"y1k": pm25._y1k_path(2025), "heating": pm25._heating_paths(2025)}
    history = [pm25._sample_file(pm25._y1k_path(y), rows) for y in range(2020, 2025)]
    source = f"Wei et al. · ChinaHighPM2.5 V4 · Zenodo {pm25.record(2025)} · CC BY 4.0"
    for key, annual, winter in pm25.sample_listings(rows, paths):
        values = [v.get(key) for v in history] + [annual]
        covered = annual is not None
        if any((value is not None) != covered for value in values + [winter]):
            raise ValueError(f"Incomplete CHAP history #{key}")
        con.execute("UPDATE listings SET pm25_annual=?,pm25_heating=?,pm25_year=?,pm25_src=? WHERE id=?",
                    (annual, winter, 2025 if covered else None, source if covered else None, key))
        con.execute("UPDATE pm25_history SET first_year=2020,annual_values=? WHERE listing_id=?",
                    (json.dumps(values, separators=(",", ":")), key))


def refresh_weather(con, key, item):
    columns = ("daily_climate", "hist_temp_max", "hist_temp_min", "hist_temp_max_date",
               "hist_temp_min_date", "hist_temp_src", "hist_temp_station", "hist_temp_note",
               "hist_temp_level")
    reference = item.get("climateFrom")
    if key == reference:
        con.execute("UPDATE listings SET hist_temp_level='邻近格点' WHERE id=?", (key,))
        return
    fields = ",".join(f"{column}=?" for column in columns)
    con.execute("DELETE FROM climate WHERE listing_id=?", (key,))
    if reference is None:
        con.execute(f"UPDATE listings SET {fields} WHERE id=?", (None,) * len(columns) + (key,))
        return
    origin = con.execute("SELECT * FROM listings WHERE id=?", (reference,)).fetchone()
    values = [origin[col] for col in columns]
    values[-2] = "ERA5 再分析格点 1940–2023 日最高/日最低极值，取邻近格点，精度约 25 公里"
    values[-1] = "邻近格点"
    con.execute(f"UPDATE listings SET {fields} WHERE id=?", (*values, key))
    con.execute("INSERT INTO climate(listing_id,month,tmean,tmax,tmin,precip) "
                "SELECT ?,month,tmean,tmax,tmin,precip FROM climate WHERE listing_id=?", (key, reference))


def refresh_services(con, rows):
    # Recheck regional references offline. Do not keep a POI merely because
    # its old distance happens to be plausible after a change of locality.
    refs = {cat: enrich._load_lulu_ref(cat) for cat in enrich.LULU_CATEGORIES}
    for row in rows:
        lid = row["id"]
        con.execute("DELETE FROM poi WHERE listing_id=?", (lid,))
        for category, values in refs.items():
            if not values:
                raise ValueError(f"Missing local layer {category}")

            def km(x):
                return enrich.haversine(row["lat"], row["lng"], x[1], x[2])

            point = min(values, key=km)
            enrich._store_pois(con, lid, {category: (*point, km(point), None)}, source="osm-ref")


def revise(con, source_dir, pm_dir, station_dir):
    records, points = references()
    if station_dir:
        for item in points.values():
            if item.get("station"):
                verify_station(station_dir, item["station"])
    items = []
    for key, item in records.items():
        con.execute("UPDATE listings SET city=?,dist=?,loc=COALESCE(?,loc) WHERE id=?",
                    (item["city"], item["dist"], item.get("loc"), key))
        if item.get("unresolved"):
            con.execute("UPDATE listings SET geo_label='位置待核' WHERE id=?", (key,))
        if "point" not in item:
            continue
        area = points[item["point"]]
        county = area["level"] == "county"
        con.execute("UPDATE listings SET lat=?,lng=?,geo_level=?,geo_label=?,geo_source=? WHERE id=?",
                    (area["lat"], area["lng"], "city" if county else "dist",
                     "县级参考点" if county else "镇级参考点", area["source"], key))
        refresh_weather(con, key, item)
        items.append(key)
    # The cited years cannot be tied to the right phase or dwelling.
    con.execute("UPDATE listings SET built_year=NULL,built_year_src=NULL,built_year_approx=NULL "
                "WHERE id IN (196,214,225)")
    rows = [con.execute("SELECT * FROM listings WHERE id=?", (key,)).fetchone() for key in items]
    con.executemany("UPDATE listings SET elevation=?,terrain_relief=? WHERE id=?",
                    access.dem_heights(source_dir, rows))
    refresh_air(con, rows, pm_dir)
    refresh_services(con, rows)
    access.reconcile(con, source_dir, only=set(items))
    # Reapply coastal and relief rules to profiles from the corrected prefecture.
    profiles = {}
    for sid in (197, 143, 108, 115):
        row = con.execute("SELECT prov,city,hazards_local FROM listings WHERE id=?", (sid,)).fetchone()
        profiles[row["prov"] + "|" + row["city"].split("-")[0]] = json.loads(row["hazards_local"])
    enrich.synth_hazards(con, profiles, print, only=set(items))
    access.check(con)
    check(con)
    print("CHAP valid", con.execute("SELECT count(*) FROM listings WHERE pm25_year=2025").fetchone()[0])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--source-dir", type=Path)
    parser.add_argument("--pm-dir", type=Path)
    parser.add_argument("--station-dir", type=Path)
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    original = sqlite3.connect(DB.as_uri() + "?mode=ro", uri=True)
    original.row_factory = sqlite3.Row
    if args.check:
        if args.apply:
            parser.error("--check cannot be combined with --apply")
        check(original)
        return
    if not args.source_dir or not args.pm_dir:
        parser.error("Provide --source-dir and --pm-dir for an offline refresh")
    trial = sqlite3.connect(":memory:")
    trial.row_factory = sqlite3.Row
    original.backup(trial)
    original.close()
    revise(trial, args.source_dir, args.pm_dir, args.station_dir)
    trial.commit()
    if args.apply:
        with sqlite3.connect(DB) as disk:
            trial.backup(disk)
        print("Refreshed district evidence and dependent measurements")
    else:
        print("Dry run. No database changes.")


if __name__ == "__main__":
    main()
