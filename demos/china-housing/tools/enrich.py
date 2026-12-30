#!/usr/bin/env python3
"""
china-housing enrichment — build-time data baking (free / no-key sources).

Everything here runs at BUILD time on a developer machine, writes results into
data/housing.db, and `manage.py build` then emits the baked results as a static
JS global (window.HOUSING_ENRICHED). The web page therefore makes NO runtime
geocoding / POI / climate request — only on-demand *map tiles* stream when a
user opens a vicinity modal. Consistent with the listings.js / china-geo.js
"bake → static → offline" approach.

Sources (all free, no API key, all WGS-84 so no GCJ-02 conversion needed):
  geocode  Nominatim (OSM)            — coarse-to-fine ladder; small-town 小区
                                         names usually miss, so we fall back to
                                         town/district/city and record the level.
  climate  Open-Meteo Archive (ERA5)  — 2014-2023 daily → monthly normals.
  poi      Overpass (OSM)             — nearest metro / railway / hospital / mall.
  airport  OurAirports CSV (offline)  — nearest regional airport (CN / HK / TW / US).
  coast    Natural Earth 50m (offline)— distance to nearest coastline vertex.
  risk     derived                    — coast distance + coarse province seismic
                                         band (GB18306 concept) + typhoon exposure.

Politeness: Nominatim is capped at 1 req/s with a real User-Agent (its usage
policy); Overpass is flaky (504s) so requests retry across mirrors with backoff.
Every stage is RESUMABLE — re-running only fetches rows still missing data.

Standard library only. Functions take an open sqlite3 connection + a log(msg)
callable; manage.py owns the connection and the CLI.
"""
from __future__ import annotations

import csv
import json
import math
import sqlite3
import ssl
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REF = ROOT / "data" / "ref"
UA = "qrost-china-housing/1.0 (+https://qrost.github.io; contact support@curiousarcs.com)"
_SSL = ssl.create_default_context()

POI_CATEGORIES = ["metro", "train", "airport", "hospital", "mall", "coast"]

# Per-category sanity cap (km). The wide railway-station query (90km, for trains)
# also returns subway-tagged stations that classify as "metro" — a station 90km
# away is a DIFFERENT city's line, not the listing's metro. Cap metro hard; keep
# train/airport uncapped (they are legitimately regional).
_CAT_MAX_KM = {"metro": 12.0, "mall": 30.0, "hospital": 30.0}
# Ignore OSM hits closer than this — same-node clinic / mis-tagged amenity → 0m noise.
_CAT_MIN_KM = {"hospital": 0.35, "train": 0.25, "mall": 0.2}
# Re-fetch / allow research override when existing bake is below these floors.
_POI_REFIX_KM = {"hospital": 0.5, "train": 0.2, "metro": 0.0}


def _built_year_merge_action(existing_year, existing_approx, new_approx):
    """Whether a built-year finding may write: fill-null | upgrade approx→precise | skip."""
    if existing_year is None:
        return "set"
    if existing_approx and not new_approx:
        return "upgrade"
    return "skip"


def _poi_should_replace(cur, floor, *, new_dist=None):
    """Fill-null-only or replace suspiciously-close OSM; never clobber good research."""
    if cur is None:
        return True
    if isinstance(cur, sqlite3.Row):
        dist, src = cur["dist_km"], cur["source"]
    elif isinstance(cur, (tuple, list)):
        dist, src = cur[0], cur[1]
    else:
        dist, src = cur["dist_km"], cur["source"]
    if (src or "").startswith("access:"):
        return False   # refreshed only with the dated local reference tables
    if src == "research":
        if dist is None:
            return True   # name-only research → allow geocoded upgrade
        if dist < floor:
            return True   # suspiciously close research pin → allow fix
        return False
    # OSM (or other non-research)
    if dist is not None and dist >= floor:
        if new_dist is not None and new_dist < dist:
            return True   # better distance wins
        return False
    return True


# ---------------------------------------------------------------------------
# HTTP helpers (retry + backoff)
# ---------------------------------------------------------------------------
def _era5_wait_seconds(pad=75):
    """Seconds until Open-Meteo archive quota resets (UTC hour + buffer)."""
    now = datetime.now(timezone.utc)
    wait = (3600 - now.minute * 60 - now.second) % 3600
    if wait < pad:
        wait += 3600
    return wait + pad


def _parse_open_meteo_429(body):
    """Classify Open-Meteo 429 JSON → (kind, suggested_wait_sec|None).

    kind ∈ minutely | hourly | daily | concurrent | unknown.
    """
    try:
        raw = body.decode("utf-8", errors="replace") if isinstance(body, bytes) else str(body)
        obj = json.loads(raw)
        reason = str(obj.get("reason") or obj.get("error") or "unknown").lower()
        if "minutely" in reason:
            return "minutely", 65
        if "hourly" in reason or "per hour" in reason:
            return "hourly", _era5_wait_seconds()
        if "daily" in reason:
            return "daily", None
        if "concurrent" in reason:
            return "concurrent", 45
        return reason[:40] or "unknown", _era5_wait_seconds()
    except Exception:  # noqa: BLE001
        return "unknown", _era5_wait_seconds()


def _sleep_until_era5_reset(log=None, pad=75, body=None):
    """Open-Meteo archive quota — wait per 429 kind (hourly resets UTC hour)."""
    kind, hint = _parse_open_meteo_429(body) if body else ("unknown", None)
    wait = hint if hint is not None else _era5_wait_seconds(pad)
    if kind == "daily":
        wait = max(wait, _era5_wait_seconds(pad))
    if log:
        log(f"  …archive 429 ({kind}) — sleeping {wait}s")
    time.sleep(wait)


def _get(url, timeout=30, retries=3, backoff=2.0, log=None):
    last = None
    for i in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=timeout, context=_SSL) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            last = e
            if e.code == 429:
                body = None
                try:
                    body = e.read()
                except Exception:  # noqa: BLE001
                    pass
                _sleep_until_era5_reset(log, body=body)
                continue
            time.sleep(backoff * (i + 1))
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(backoff * (i + 1))
    raise last


def _post(url, data, timeout=90, retries=2, backoff=3.0):
    last = None
    for i in range(retries):
        try:
            req = urllib.request.Request(
                url, data=data.encode(),
                headers={"User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded"})
            with urllib.request.urlopen(req, timeout=timeout, context=_SSL) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(backoff * (i + 1))
    raise last


def haversine(lat1, lng1, lat2, lng2):
    """Great-circle distance in km."""
    R = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))


# ---------------------------------------------------------------------------
# Schema migration (idempotent)
# ---------------------------------------------------------------------------
def migrate(con):
    cols = {r[1] for r in con.execute("PRAGMA table_info(listings)")}
    for col, decl in (("lat", "REAL"), ("lng", "REAL"),
                      ("geo_level", "TEXT"), ("geo_label", "TEXT"),
                      ("geo_source", "TEXT"),       # 'nominatim' | 'research'
                      ("elevation", "REAL"),        # metres above sea level (Open-Meteo)
                      ("daily_climate", "TEXT"),    # JSON: 365-day curve + comfort/extreme day-ranges
                      ("built_year", "INTEGER"),    # 小区 construction/completion year (web research)
                      ("built_year_src", "TEXT"),   # provenance: source URL / quoted 建成年代 text
                      ("built_year_approx", "INTEGER"),  # 1 = community-level reference, shown as 约
                      ("terrain_relief", "REAL"),   # local DEM relief (m, max−min over ~3km ring) — 地质灾害 proxy
                      ("hazards_local", "TEXT"),    # per-listing hazard array JSON (prefecture types × physical freq)
                      ("hist_temp_max", "REAL"), ("hist_temp_min", "REAL"),
                      ("hist_temp_max_date", "TEXT"), ("hist_temp_min_date", "TEXT"),
                      ("hist_temp_src", "TEXT"), ("hist_temp_station", "TEXT"),
                      ("hist_temp_note", "TEXT"), ("hist_temp_level", "TEXT"),   # extrema + granularity
                      ("demographics_local", "TEXT"),   # JSON: 七普/六普 + 老龄化 (prefecture research)
                      ("property_rights", "TEXT"),      # 商品房|小产权|… — manual on ingest
                      ("is_top_floor", "INTEGER"),      # 1=顶楼 0=非顶楼
                      ("property_fee_yuan", "REAL"),    # 物业费 元/㎡·月
                      ("xiaochanquan", "INTEGER"),      # 1=veto (小产权)
                      ("pm25_annual", "REAL"), ("pm25_heating", "REAL"),
                      ("pm25_year", "INTEGER"), ("pm25_src", "TEXT")):  # ChinaHighPM2.5 grid
        if col not in cols:
            con.execute(f"ALTER TABLE listings ADD COLUMN {col} {decl}")
    con.executescript("""
      CREATE TABLE IF NOT EXISTS climate (
        listing_id INTEGER, month INTEGER,
        tmean REAL, tmax REAL, tmin REAL, precip REAL,
        PRIMARY KEY (listing_id, month)
      );
      CREATE TABLE IF NOT EXISTS poi (
        listing_id INTEGER, category TEXT,
        name TEXT, lat REAL, lng REAL, dist_km REAL,
        PRIMARY KEY (listing_id, category)
      );
      CREATE TABLE IF NOT EXISTS poi_done (listing_id INTEGER PRIMARY KEY);
      CREATE TABLE IF NOT EXISTS risk (
        listing_id INTEGER PRIMARY KEY,
        coast_km REAL, seismic_band TEXT, typhoon TEXT, summary TEXT
      );
      -- City-level home-buying policy (限购/限贷/落户/补贴/公积金/契税/资源枯竭/人口),
      -- keyed by 地级市 — NOT per-listing. data = JSON per POLICY_CONTRACT.md, each
      -- field carrying source_url + as_of + confidence. loc_names = JSON array of the
      -- raw DB `city` strings this prefecture covers (e.g. 威海市-荣成市 / 威海市-乳山市).
      CREATE TABLE IF NOT EXISTS city_policy (
        prov TEXT, prefecture TEXT,
        loc_names TEXT, data TEXT,
        as_of TEXT, updated TEXT,
        PRIMARY KEY (prov, prefecture)
      );
      -- National policy constants (LPR/首付下限/认房不认贷/契税分档/增值税/个税/
      -- 房地产税/户籍改革/保交楼), one row per topic. data = JSON {key_facts,
      -- value_struct, source_url, as_of, confidence}.
      CREATE TABLE IF NOT EXISTS national_policy (
        topic TEXT PRIMARY KEY,
        data TEXT, updated TEXT
      );
      -- Multiple price offers (挂牌房源) under ONE listing/楼盘 — different 面积/户型/
      -- 单价/时间, sharing the listing's geo + enrichment (一楼盘多价格). The listings
      -- row stays the canonical/representative offer (drives the map point + all
      -- enrichment); listing_offers holds the additional price points shown in the
      -- detail modal. Every row carries source_url (cite-or-omit). unit_price is
      -- DERIVED at emit (priceWan*1e4/area) — not stored. Re-import replaces a
      -- listing's full offer set (idempotent).
      CREATE TABLE IF NOT EXISTS listing_offers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        listing_id INTEGER NOT NULL,
        area REAL, priceWan REAL, rent INTEGER,
        layout TEXT, orientation TEXT, floor_note TEXT,
        updated TEXT, source_url TEXT, note TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_listing_offers_lid ON listing_offers(listing_id);
    """)
    offer_cols = {r[1] for r in con.execute("PRAGMA table_info(listing_offers)")}
    for field in ("published", "checked", "evidence", "project", "hold_reason"):
        if field not in offer_cols:
            con.execute(f"ALTER TABLE listing_offers ADD COLUMN {field} TEXT")
    poicols = {r[1] for r in con.execute("PRAGMA table_info(poi)")}
    if "source" not in poicols:  # 'osm' | 'research'
        con.execute("ALTER TABLE poi ADD COLUMN source TEXT")
    if "subtype" not in poicols:  # train: 'highspeed' | 'regular'
        con.execute("ALTER TABLE poi ADD COLUMN subtype TEXT")
    # poi_done rows for un-geocoded / removed listings block retries forever
    con.execute("DELETE FROM poi_done WHERE listing_id NOT IN "
                "(SELECT id FROM listings WHERE lat IS NOT NULL)")
    con.commit()


# ---------------------------------------------------------------------------
# Geocoding — Nominatim coarse-to-fine ladder
# ---------------------------------------------------------------------------
_OVERSEAS_PROV = {"California", "澳洲"}
_TAIWAN_PROV = frozenset({"台湾"})
_HK_PROV = frozenset({"香港"})
# Map each overseas prov → (country name for geocode ladder, Nominatim countrycodes).
# `prov` is the display/region label and sits at California's level (澳洲 = 国家级标签).
# It may be a country name Nominatim can't resolve, so the address ladder + 省份校验
# use a real state-level token from _OVERSEAS_STATE instead of `prov` directly.
_OVERSEAS_COUNTRY = {"California": "USA", "澳洲": "Australia"}
_OVERSEAS_CC = {"California": "us", "澳洲": "au"}
# State-level token for the geocode address ladder + _prov_ok validation, decoupled
# from the display `prov`. NOTE: the AU token is Brisbane/Queensland-specific — a
# future non-QLD Australian city would need a per-city map, not this per-prov one.
_OVERSEAS_STATE = {"California": "California", "澳洲": "Queensland"}
# Coastal listings where histTempMax (1940–2023 grid extrema) ≫ smoothed normals.
# recordHeatSupplement steals mild shoulder-season comfort days — skip at emit.
_RECORD_HEAT_SKIP_PROV = _OVERSEAS_PROV | _TAIWAN_PROV | _HK_PROV


def _geo_ladder(prov, city, dist, loc):
    """Yield (query, level) from most-specific to coarsest."""
    import re
    parts = [p for p in re.split(r"[-\s]+", city or "") if p]
    locality = parts[-1] if parts else (city or "")
    prefecture = parts[0] if parts else (city or "")

    def q(*xs):
        seen = [x for x in xs if x]
        return ", ".join(seen + ["中国"])

    out, used = [], set()
    def add(query, level):
        if query not in used:
            used.add(query)
            out.append((query, level))
    if loc:
        add(q(loc, dist, locality, prov), "loc")
        add(q(loc, locality, prov), "loc")
    if dist:
        add(q(dist, locality, prov), "dist")
    add(q(locality, prov), "city")
    if prefecture != locality:
        add(q(prefecture, prov), "prefecture")
    return out


_GEO_LABELS = {"loc": "小区级", "dist": "街道/镇级", "city": "城市级", "prefecture": "地级市近似",
              "building": "building", "district": "district"}


def _geo_ladder_overseas(prov, city, dist, loc):
    """Overseas listings — no trailing 中国; countrycodes per-prov in geocode_one.

    Each overseas prov maps to a country via _OVERSEAS_COUNTRY and to a resolvable
    state-level token via _OVERSEAS_STATE (the display `prov` may be a country label
    such as '澳洲' that Nominatim can't resolve). The query ladder is identical in
    shape regardless of country: loc→dist→city with state+country."""
    country = _OVERSEAS_COUNTRY.get(prov, "")
    state = _OVERSEAS_STATE.get(prov, prov)
    out, used = [], set()

    def add(query, level):
        if query not in used:
            used.add(query)
            out.append((query, level))

    if loc:
        add(f"{loc}, {city}, {state}, {country}", "loc")
        add(f"{loc}, {state}, {country}", "loc")
    if dist and dist != loc:
        add(f"{dist}, {city}, {state}, {country}", "dist")
    add(f"{city}, {state}, {country}", "city")
    return out


def _geo_ladder_tw(prov, city, dist, loc):
    """Taiwan listings — Nominatim countrycodes=tw; no trailing 中国."""
    out, used = [], set()

    def add(query, level):
        if query not in used:
            used.add(query)
            out.append((query, level))

    if loc:
        add(f"{loc}, {dist}, {city}, Taiwan", "loc")
        add(f"{loc}, {city}, Taiwan", "loc")
    if dist:
        add(f"{dist}, {city}, Taiwan", "dist")
    add(f"{city}, Taiwan", "city")
    return out


def _prov_ok(prov, hit):
    """Reject cross-province false positives (Nominatim free-text latches onto
    nationally-reused names like 恒大/碧桂园 and ignores the trailing province)."""
    if not prov:
        return True
    disp = hit.get("display_name", "")
    addr = hit.get("address", {})
    state = addr.get("state", "") or addr.get("region", "") or addr.get("province", "")
    if prov in _OVERSEAS_PROV:
        # `prov` may be a country label (澳洲) that Nominatim never echoes — validate
        # on the resolvable state token and/or the country name instead.
        tok = _OVERSEAS_STATE.get(prov, prov)
        country = _OVERSEAS_COUNTRY.get(prov, "")
        return tok in disp or tok in state or (bool(country) and country in disp)
    if prov in _TAIWAN_PROV:
        return (prov in disp or "台湾" in disp or "Taiwan" in disp or "臺灣" in disp
                or "台灣" in state or "Taiwan" in state)
    return prov in disp or prov in state


def geocode_one(prov, city, dist, loc):
    """Return (lat, lng, level, label) or None. Caller rate-limits.

    For each ladder rung we take the top-5 candidates and keep the first one
    whose address actually lies in the expected province; otherwise we fall to
    the next (coarser) rung. This trades precision for not-wildly-wrong."""
    if prov in _OVERSEAS_PROV:
        ladder, cc, lang = _geo_ladder_overseas(prov, city, dist, loc), _OVERSEAS_CC[prov], "en"
    elif prov in _TAIWAN_PROV:
        ladder, cc, lang = _geo_ladder_tw(prov, city, dist, loc), "tw", "zh"
    else:
        ladder, cc, lang = _geo_ladder(prov, city, dist, loc), "cn", "zh"
    for query, level in ladder:
        url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
            {"q": query, "format": "jsonv2", "limit": 5,
             "countrycodes": cc, "addressdetails": 1, "accept-language": lang})
        try:
            j = json.loads(_get(url, timeout=25, retries=2))
        except Exception:  # noqa: BLE001
            time.sleep(1.1)
            continue
        for hit in j:
            if _prov_ok(prov, hit):
                return float(hit["lat"]), float(hit["lon"]), level, _GEO_LABELS[level]
        time.sleep(1.1)  # polite between ladder rungs
    return None


def geocode_all(con, log, force=False):
    where = "" if force else "WHERE lat IS NULL"
    rows = con.execute(
        f"SELECT id, prov, city, dist, loc FROM listings {where} ORDER BY id").fetchall()
    log(f"geocode: {len(rows)} listing(s) to do (Nominatim, ~1/s)…")
    done = miss = 0
    for r in rows:
        res = geocode_one(r["prov"], r["city"], r["dist"], r["loc"])
        if res:
            lat, lng, level, label = res
            con.execute("UPDATE listings SET lat=?, lng=?, geo_level=?, geo_label=? WHERE id=?",
                        (round(lat, 5), round(lng, 5), level, label, r["id"]))
            done += 1
            if done % 10 == 0:
                con.commit()
                log(f"  …{done} geocoded (last: {r['city']}{r['loc']} → {label})")
        else:
            miss += 1
            log(f"  ! id{r['id']} {r['prov']}{r['city']}{r['loc']}: no match")
        time.sleep(1.1)
    con.commit()
    log(f"geocode done: {done} located, {miss} unresolved")


# ---------------------------------------------------------------------------
# Climate — Open-Meteo archive → monthly normals + daily climatology (one fetch)
# ---------------------------------------------------------------------------
_ERA5_Y0, _ERA5_Y1 = 2014, 2023
# Livability extreme-heat: smoothed daily high (°C). Below CMA 35°C warning line.
EXTREME_HEAT_TMAX_C = 33
# Record-heat supplement only ever upgrades days whose NORMAL high is already warm
# (≥ this, just under the 33 °C extreme line); never a ≤26 °C-high comfort/shoulder day.
RECORD_HEAT_FLOOR_C = 28
# Single archive call carries temp/precip plus extended daily dimensions for
# listings.daily_climate JSON (see _daily_climate_from_archive docstring).
_ERA5_DAILY = (
    "temperature_2m_mean,temperature_2m_max,temperature_2m_min,precipitation_sum,"
    "relative_humidity_2m_mean,apparent_temperature_mean,snowfall_sum,"
    "sunshine_duration,wind_speed_10m_max"
)


def _fetch_era5_archive_daily(lat, lng, y0=_ERA5_Y0, y1=_ERA5_Y1):
    """One Open-Meteo archive request → parsed ``daily`` dict (all _ERA5_DAILY series)."""
    url = "https://archive-api.open-meteo.com/v1/archive?" + urllib.parse.urlencode({
        "latitude": lat, "longitude": lng,
        "start_date": f"{y0}-01-01", "end_date": f"{y1}-12-31",
        "daily": _ERA5_DAILY,
        "wind_speed_unit": "ms",
        "timezone": "auto"})
    return json.loads(_get(url, timeout=60, retries=5, log=None))["daily"]


def _monthly_normals_from_daily(d, y0=_ERA5_Y0, y1=_ERA5_Y1):
    times = d["time"]
    tmean, tmax, tmin, prcp = (d["temperature_2m_mean"], d["temperature_2m_max"],
                               d["temperature_2m_min"], d["precipitation_sum"])
    acc = {}  # month -> {"tmean":[..daily], "tmax":[..], "tmin":[..], "psum": {year: sum}}
    for i, t in enumerate(times):
        m = int(t[5:7])
        y = int(t[:4])
        a = acc.setdefault(m, {"tmean": [], "tmax": [], "tmin": [], "psum": {}})
        if tmean[i] is not None:
            a["tmean"].append(tmean[i])
        if tmax[i] is not None:
            a["tmax"].append(tmax[i])
        if tmin[i] is not None:
            a["tmin"].append(tmin[i])
        if prcp[i] is not None:
            a["psum"][y] = a["psum"].get(y, 0.0) + prcp[i]
    out = []
    for m in range(1, 13):
        a = acc.get(m)
        if not a or not a["tmean"]:
            out.append((m, None, None, None, None))
            continue
        mean = sum(a["tmean"]) / len(a["tmean"])
        hi = sum(a["tmax"]) / len(a["tmax"]) if a["tmax"] else None
        lo = sum(a["tmin"]) / len(a["tmin"]) if a["tmin"] else None
        psum = (sum(a["psum"].values()) / len(a["psum"])) if a["psum"] else None
        out.append((m, round(mean, 1), round(hi, 1) if hi is not None else None,
                    round(lo, 1) if lo is not None else None,
                    round(psum, 1) if psum is not None else None))
    return out


def climate_one(lat, lng, y0=_ERA5_Y0, y1=_ERA5_Y1):
    """Monthly normals — thin wrapper over the shared archive fetch."""
    return _monthly_normals_from_daily(_fetch_era5_archive_daily(lat, lng, y0, y1), y0, y1)


def _store_climate_months(con, lid, months):
    con.executemany(
        "INSERT OR REPLACE INTO climate (listing_id, month, tmean, tmax, tmin, precip) "
        "VALUES (?,?,?,?,?,?)",
        [(lid, m, tm, tx, tn, pr) for (m, tm, tx, tn, pr) in months])


def _climate_bake_lat_lng(lat, lng):
    """Single ERA5 archive fetch → (monthly_normals, daily_climate_json)."""
    d = _fetch_era5_archive_daily(lat, lng)
    return _monthly_normals_from_daily(d), _daily_climate_from_archive(d)


def climate_all(con, log):
    rows = con.execute("""SELECT l.id, l.lat, l.lng, l.daily_climate FROM listings l
                          WHERE l.lat IS NOT NULL
                            AND NOT EXISTS (SELECT 1 FROM climate c WHERE c.listing_id=l.id)
                          ORDER BY l.id""").fetchall()
    log(f"climate: {len(rows)} listing(s) to do (Open-Meteo ERA5 {_ERA5_Y0}-{_ERA5_Y1}, "
        f"1 fetch/listing incl. extended daily dims)…")
    done = bonus = 0
    for r in rows:
        try:
            months, dc = _climate_bake_lat_lng(r["lat"], r["lng"])
        except Exception as e:  # noqa: BLE001
            log(f"  ! id{r['id']} climate failed: {repr(e)[:80]}")
            time.sleep(1.5)
            continue
        _store_climate_months(con, r["id"], months)
        if not r["daily_climate"]:
            con.execute("UPDATE listings SET daily_climate=? WHERE id=?",
                        (json.dumps(dc, separators=(",", ":")), r["id"]))
            bonus += 1
        done += 1
        if done % 10 == 0:
            con.commit()
            log(f"  …{done} climate done")
        time.sleep(0.7)
    con.commit()
    log(f"climate done: {done} listing(s)" + (f", +{bonus} daily_climate co-baked" if bonus else ""))


# ---------------------------------------------------------------------------
# Daily climate — day-of-year (1-365) climatology, 15-day smoothed, with
# day-precise comfort / extreme periods. Reuses the same ERA5 daily fetch.
# ---------------------------------------------------------------------------
_DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]  # fixed 365-day calendar


def _doy_365(month, day):
    """1-based day-of-year on a fixed non-leap calendar (shared with the front end)."""
    return sum(_DAYS_IN_MONTH[:month - 1]) + min(day, _DAYS_IN_MONTH[month - 1])


def _smooth_circular(arr, win=15):
    n, half = len(arr), win // 2
    out = [None] * n
    for i in range(n):
        s = c = 0.0
        for k in range(-half, half + 1):
            v = arr[(i + k) % n]
            if v is not None:
                s += v; c += 1
        out[i] = (s / c) if c else None
    return out


def _day_ranges(flags):
    """Cyclic contiguous runs of True → [[start, end], …] (1-based day-of-year;
    a run wrapping the year-end has start > end)."""
    n = len(flags)
    if not any(flags):
        return []
    if all(flags):
        return [[1, n]]
    start = next(i for i in range(n) if flags[i] and not flags[(i - 1) % n])
    runs, run0, last = [], None, None
    for k in range(n):
        i = (start + k) % n
        if flags[i]:
            run0 = i if run0 is None else run0
            last = i
        elif run0 is not None:
            runs.append([run0 + 1, last + 1]); run0 = None
    if run0 is not None:
        runs.append([run0 + 1, last + 1])
    return runs


def _doy_normals_from_daily(d):
    """Per day-of-year (365) means for each daily series in an archive response."""
    times = d["time"]
    keys = [k for k in d if k != "time"]
    acc = {k: [[] for _ in range(365)] for k in keys}
    for i, t in enumerate(times):
        if t[5:10] == "02-29":
            continue
        doy = _doy_365(int(t[5:7]), int(t[8:10])) - 1
        for k in keys:
            v = d[k][i]
            if v is not None:
                acc[k][doy].append(v)
    return {k: [(sum(v) / len(v) if v else None) for v in acc[k]] for k in acc}


def _daily_climate_from_archive(d):
    """Build listings.daily_climate JSON from one ERA5 archive ``daily`` block.

    Schema (stored in listings.daily_climate / enriched ``daily``):
      curve.tmean|tmax|tmin — 365 ints, 15-day smoothed day-of-year normals (°C)
      comfortDays / extremeDays — [[start,end],…] 1-based doy ranges (wrap if start>end)
      comfortDayCount / extremeDayCount — mutually exclusive day counts
      recordHeatSupplement — optional int when hist max exceeds curve peak (emit-time)
      humidDayCount — smoothed mean RH ≥ 70 %
      snowDayCount — smoothed mean snowfall > 0.05 cm
      windyDayCount — smoothed daily max wind ≥ 10 m/s
      sunshineHours — int, sum of smoothed daily sunshine (seconds→hours) over the year
      apparentComfortDayCount — smoothed apparent temp mean within 10–28 °C (feels-like proxy)
      meanHumidityPct — int, annual mean of smoothed RH (%)
    """
    norm = _doy_normals_from_daily(d)
    sm = {k: _smooth_circular(norm[k], 15) for k in norm}
    # Heat extreme: unsmoothed DOY-normal daily high — 15-day smooth hides coastal peaks.
    extreme = [((tm is not None and tm < -5) or (tx is not None and tx >= EXTREME_HEAT_TMAX_C))
               for tm, tx in zip(sm["temperature_2m_mean"], norm["temperature_2m_max"])]
    comfort = [(tn is not None and tx is not None and tn >= 8 and tx <= 26 and not ex)
               for tn, tx, ex in zip(sm["temperature_2m_min"], sm["temperature_2m_max"], extreme)]
    rh = sm.get("relative_humidity_2m_mean", [None] * 365)
    humid = [(v is not None and v >= 70) for v in rh]
    snow = [(v is not None and v > 0.05) for v in sm.get("snowfall_sum", [None] * 365)]
    windy = [(v is not None and v >= 10) for v in sm.get("wind_speed_10m_max", [None] * 365)]
    app = sm.get("apparent_temperature_mean", [None] * 365)
    app_comfort = [(v is not None and 10 <= v <= 28) for v in app]
    sun_sm = sm.get("sunshine_duration", [None] * 365)
    sunshine_h = int(round(sum(v for v in sun_sm if v is not None) / 3600.0))
    rh_vals = [v for v in rh if v is not None]
    q = lambda a: [None if v is None else int(round(v)) for v in a]
    return {
        "curve": {
            "tmean": q(sm["temperature_2m_mean"]),
            "tmax": q(sm["temperature_2m_max"]),
            "tmin": q(sm["temperature_2m_min"]),
        },
        "comfortDays": _day_ranges(comfort), "extremeDays": _day_ranges(extreme),
        "comfortDayCount": sum(comfort), "extremeDayCount": sum(extreme),
        "humidDayCount": sum(humid),
        "snowDayCount": sum(snow),
        "windyDayCount": sum(windy),
        "sunshineHours": sunshine_h,
        "apparentComfortDayCount": sum(app_comfort),
        "meanHumidityPct": int(round(sum(rh_vals) / len(rh_vals))) if rh_vals else None,
    }


def climate_daily_one(lat, lng, y0=_ERA5_Y0, y1=_ERA5_Y1):
    return _daily_climate_from_archive(_fetch_era5_archive_daily(lat, lng, y0, y1))


def climate_daily_flags_from_curve(tmean, tmax, tmin):
    """Re-derive comfort/extreme day flags from baked smoothed daily curves."""
    extreme = [((tm is not None and tm < -5) or (tx is not None and tx >= EXTREME_HEAT_TMAX_C))
               for tm, tx in zip(tmean, tmax)]
    comfort = [(tn is not None and tx is not None and tn >= 8 and tx <= 26 and not ex)
               for tn, tx, ex in zip(tmin, tmax, extreme)]
    return comfort, extreme


def climate_daily_recompute_from_curve(dc):
    """Re-derive comfort + extreme day-ranges from baked curve (mutually exclusive)."""
    tmean, tmax, tmin = dc["curve"]["tmean"], dc["curve"]["tmax"], dc["curve"]["tmin"]
    comfort, extreme = climate_daily_flags_from_curve(tmean, tmax, tmin)
    dc["comfortDays"] = _day_ranges(comfort)
    dc["comfortDayCount"] = sum(comfort)
    dc["extremeDays"] = _day_ranges(extreme)
    dc["extremeDayCount"] = sum(extreme)
    return dc


def _record_heat_supplement_days(hist_max, curve_tmax_peak, existing_extreme):
    """Extra extreme-heat days when smoothed ERA5 curve peaks below grid-record highs.

    Coastal subtropical listings (HK/TW) often show curve max ~29–31 °C while the
    baked histTempMax (ERA5 1940–2023 grid extrema) reaches 36–38 °C. Livability
    rankings should reflect occasional true heat stress, not only mild normals.
    """
    if hist_max is None or curve_tmax_peak is None or hist_max < 33:
        return 0
    gap = hist_max - curve_tmax_peak
    if gap < 3:
        return 0
    target = min(55, int(round(gap * 4)))
    return max(0, target - (existing_extreme or 0) // 2)


def apply_record_heat_to_daily(dc, hist_max):
    """Fold record-high heat potential into daily comfort/extreme (mutually exclusive)."""
    if not dc or not dc.get("curve"):
        return dc
    tmax = dc["curve"]["tmax"]
    peak = max((v for v in tmax if v is not None), default=None)
    existing = dc.get("extremeDayCount") or 0
    extra = _record_heat_supplement_days(hist_max, peak, existing)
    if extra <= 0:
        dc.pop("recordHeatSupplement", None)
        return dc
    tmean = dc["curve"]["tmean"]
    tmin = dc["curve"]["tmin"]
    comfort, extreme = climate_daily_flags_from_curve(tmean, tmax, tmin)
    # Occasional record-heat lands on the year's HOTTEST days (summer peak), not on
    # the hottest *comfort* days — comfort requires daily high ≤26 °C, so picking
    # from the comfort set marked pleasant spring/autumn shoulder days (high ~26,
    # mean ~22) as 酷热, leaving the true summer peak uncoloured. Select the hottest
    # non-extreme days whose normal high is genuinely warm (≥ RECORD_HEAT_FLOOR_C);
    # never reclassify a ≤26 °C-high day. If fewer qualify than `extra`, mark only
    # those — honest under-count beats fabricating heat on mild days.
    hot = sorted((i for i, ex in enumerate(extreme)
                  if not ex and tmax[i] is not None and tmax[i] >= RECORD_HEAT_FLOOR_C),
                 key=lambda i: -tmax[i])
    for i in hot[:extra]:
        extreme[i] = True
        comfort[i] = False
    dc["comfortDays"] = _day_ranges(comfort)
    dc["comfortDayCount"] = sum(comfort)
    dc["extremeDays"] = _day_ranges(extreme)
    dc["extremeDayCount"] = sum(extreme)
    dc["recordHeatSupplement"] = extra
    return dc


def _daily_has_extended_dims(raw):
    if not raw:
        return False
    try:
        return "humidDayCount" in json.loads(raw)
    except Exception:  # noqa: BLE001
        return False


def climate_daily_all(con, log, force=False):
    if force:
        allrows = con.execute("""SELECT id, lat, lng, daily_climate FROM listings
                                 WHERE lat IS NOT NULL ORDER BY id""").fetchall()
        rows = [r for r in allrows if not _daily_has_extended_dims(r["daily_climate"])]
        log(f"climate-daily --force: {len(rows)} listing(s) to re-fetch "
            f"({len(allrows) - len(rows)} already have extended dims)…")
    else:
        rows = con.execute("""SELECT id, lat, lng FROM listings
                              WHERE lat IS NOT NULL AND (daily_climate IS NULL OR daily_climate = '')
                              ORDER BY id""").fetchall()
        log(f"climate-daily: {len(rows)} listing(s) to do (ERA5 day-of-year, 15-day smoothed)…")
    done = 0
    for r in rows:
        try:
            _, dc = _climate_bake_lat_lng(r["lat"], r["lng"])
        except Exception as e:  # noqa: BLE001
            err = repr(e)[:80]
            log(f"  ! id{r['id']} daily failed: {err}")
            if "429" in err:
                _sleep_until_era5_reset(log)
            else:
                time.sleep(1.5)
            continue
        payload = json.dumps(dc, separators=(",", ":"))
        for attempt in range(20):
            try:
                con.execute("UPDATE listings SET daily_climate=? WHERE id=?",
                            (payload, r["id"]))
                con.commit()
                break
            except Exception as e:  # noqa: BLE001
                if "locked" in str(e).lower() and attempt < 19:
                    time.sleep(min(30.0, 3.0 * (attempt + 1)))
                    continue
                raise
        done += 1
        if done % 10 == 0:
            log(f"  …{done} daily done")
        time.sleep(2.5)   # archive quota: stay well under hourly cap (see PROGRESS.md)
    log(f"climate-daily done: {done} listing(s)")


# ---------------------------------------------------------------------------
# Elevation — Open-Meteo (Copernicus DEM ~90m), batched, no key
# ---------------------------------------------------------------------------
def elevation_all(con, log, force=False):
    """Bake metres-above-sea-level per geocoded listing. The endpoint accepts up
    to 100 comma-separated coordinates per call, so we batch (one request per
    chunk) — far cheaper than the per-row climate stage. Resumable."""
    where = "" if force else "AND elevation IS NULL"
    rows = con.execute(
        f"SELECT id, lat, lng FROM listings WHERE lat IS NOT NULL {where} ORDER BY id"
    ).fetchall()
    log(f"elevation: {len(rows)} listing(s) to do (Open-Meteo DEM, batched)…")
    done = 0
    for i in range(0, len(rows), 90):
        chunk = rows[i:i + 90]
        lats = ",".join(f'{r["lat"]:.5f}' for r in chunk)
        lngs = ",".join(f'{r["lng"]:.5f}' for r in chunk)
        url = "https://api.open-meteo.com/v1/elevation?" + urllib.parse.urlencode(
            {"latitude": lats, "longitude": lngs})
        try:
            j = json.loads(_get(url, timeout=45, retries=3))
            elevs = j.get("elevation") or []
        except Exception as e:  # noqa: BLE001
            log(f"  ! batch @{i} elevation failed: {repr(e)[:80]}")
            time.sleep(1.5)
            continue
        for r, e in zip(chunk, elevs):
            if e is not None:
                con.execute("UPDATE listings SET elevation=? WHERE id=?",
                            (round(float(e), 1), r["id"]))
                done += 1
        con.commit()
        log(f"  …{done} elevations baked")
        time.sleep(1.0)
    log(f"elevation done: {done} listing(s)")


def _ring_points(lat, lng, r_km=3.0, n=8):
    """n points on a ~r_km ring around (lat,lng), for local relief sampling."""
    dlat = r_km / 111.0
    dlng = r_km / (111.0 * max(0.2, math.cos(math.radians(lat))))
    return [(lat + dlat * math.cos(2 * math.pi * k / n),
             lng + dlng * math.sin(2 * math.pi * k / n)) for k in range(n)]


def relief_all(con, log, force=False):
    """Bake local terrain relief (max−min elevation over a ~3km ring + centre) per
    listing — a ruggedness proxy for 地质灾害 (landslide / debris-flow) susceptibility:
    steep mountains = high relief, flat plain = low. One DEM sample per ring point,
    all batched through Open-Meteo (90 coords/call). Resumable."""
    where = "" if force else "AND terrain_relief IS NULL"
    rows = con.execute(
        f"SELECT id, lat, lng FROM listings WHERE lat IS NOT NULL {where} ORDER BY id"
    ).fetchall()
    log(f"relief: {len(rows)} listing(s) (Open-Meteo DEM, ~3km ring sampling)…")
    plan, allpts = [], []   # plan = (id, offset, count); allpts = flat [(lat,lng), …]
    for r in rows:
        pts = [(r["lat"], r["lng"])] + _ring_points(r["lat"], r["lng"])
        plan.append((r["id"], len(allpts), len(pts)))
        allpts.extend(pts)
    elevs = [None] * len(allpts)
    for i in range(0, len(allpts), 90):
        chunk = allpts[i:i + 90]
        url = "https://api.open-meteo.com/v1/elevation?" + urllib.parse.urlencode({
            "latitude": ",".join(f"{p[0]:.5f}" for p in chunk),
            "longitude": ",".join(f"{p[1]:.5f}" for p in chunk)})
        try:
            ev = json.loads(_get(url, timeout=45, retries=3)).get("elevation") or []
        except Exception as e:  # noqa: BLE001
            log(f"  ! relief batch @{i} failed: {repr(e)[:80]}")
            time.sleep(1.5)
            continue
        for k, v in enumerate(ev):
            if i + k < len(elevs):
                elevs[i + k] = v
        time.sleep(1.0)
    done = 0
    for lid, off, cnt in plan:
        seg = [e for e in elevs[off:off + cnt] if e is not None]
        if len(seg) < 3:
            continue
        con.execute("UPDATE listings SET terrain_relief=? WHERE id=?",
                    (round(max(seg) - min(seg), 1), lid))
        done += 1
    con.commit()
    log(f"relief done: {done} listing(s)")


# ---------------------------------------------------------------------------
# Reference datasets (offline): airports + coastline
# ---------------------------------------------------------------------------
_US_AIRPORTS = [
    {"name": "Los Angeles International Airport", "iata": "LAX", "lat": 33.941589, "lng": -118.408475},
    {"name": "John Wayne Airport", "iata": "SNA", "lat": 33.675667, "lng": -117.867667},
    {"name": "Hollywood Burbank Airport", "iata": "BUR", "lat": 34.200667, "lng": -118.358667},
    {"name": "Ontario International Airport", "iata": "ONT", "lat": 34.056, "lng": -117.601194},
]
# Australia — Queensland (Brisbane area) airport vertices.
_AU_AIRPORTS = [
    {"name": "Brisbane Airport", "iata": "BNE", "lat": -27.3942, "lng": 153.1218},
    {"name": "Gold Coast Airport", "iata": "OOL", "lat": -28.1645, "lng": 153.5050},
    {"name": "Sunshine Coast Airport", "iata": "MCY", "lat": -26.6033, "lng": 153.0911},
]
# SoCal / central CA coastline sample vertices (lat, lng) — nearest-vertex distance.
_US_COAST = [
    (33.958, -118.445), (33.618, -117.929), (33.770, -118.196), (34.008, -118.498),
    (34.040, -118.677), (32.768, -117.252), (36.620, -121.902), (34.250, -119.264),
]
# Australia — SE Queensland coastline + Brisbane River mouth vertices (WGS-84).
# Captures Pacific/Moreton Bay shore near Brisbane + Gold/Sunshine Coasts; nearest-vertex distance.
_AU_COAST = [
    (-27.412, 153.181),   # Brisbane River mouth / Port of Brisbane
    (-27.395, 153.158),   # Pinkenba / river north bank
    (-27.350, 153.190),   # Moreton Bay (N of river mouth)
    (-27.300, 153.230),   # Moreton Island west coast (facing bay)
    (-27.420, 153.430),   # Moreton Island eastern shore (Pacific)
    (-27.700, 153.500),   # Sunshine Coast near Caloundra
    (-28.000, 153.430),   # Gold Coast Spit / South Stradbroke
    (-28.165, 153.525),   # Gold Coast Seaway
]
_TW_AIRPORTS = [
    {"name": "Taiwan Taoyuan International Airport", "iata": "TPE", "lat": 25.0797, "lng": 121.2342},
    {"name": "Taipei Songshan Airport", "iata": "TSA", "lat": 25.0697, "lng": 121.5525},
    {"name": "Taichung International Airport", "iata": "RMQ", "lat": 24.2647, "lng": 120.6210},
    {"name": "Tainan Airport", "iata": "TNN", "lat": 22.9504, "lng": 120.2060},
]
# Taiwan island coastline sample (lat, lng) — nearest-vertex distance.
_TW_COAST = [
    (25.30, 121.50), (25.10, 121.80), (24.80, 121.90), (24.50, 121.80),
    (23.50, 121.40), (22.60, 121.00), (22.00, 120.80), (22.30, 120.40),
    (23.00, 120.20), (24.00, 120.30), (25.00, 120.90), (25.20, 121.30),
]
_HK_AIRPORTS = [
    {"name": "Hong Kong International Airport", "iata": "HKG", "lat": 22.3089, "lng": 113.9146},
]


def _load_airports(prov=None):
    if prov == "California":
        return _US_AIRPORTS
    if prov == "澳洲":
        return _AU_AIRPORTS
    if prov in _TAIWAN_PROV:
        return _TW_AIRPORTS
    if prov in _HK_PROV:
        return _HK_AIRPORTS
    return json.loads((REF / "airports_cn.json").read_text(encoding="utf-8"))


def _load_coast(prov=None):
    if prov == "California":
        return _US_COAST
    if prov == "澳洲":
        return _AU_COAST
    if prov in _TAIWAN_PROV:
        return _TW_COAST
    return json.loads((REF / "coast_cn.json").read_text(encoding="utf-8"))


def nearest_airport(lat, lng, airports):
    best, bd = None, 1e18
    for a in airports:
        d = haversine(lat, lng, a["lat"], a["lng"])
        if d < bd:
            bd, best = d, a
    return best, bd


def coast_km(lat, lng, coast):
    bd = 1e18
    for clat, clng in coast:
        d = haversine(lat, lng, clat, clng)
        if d < bd:
            bd = d
    return bd


# ---------------------------------------------------------------------------
# POI — Overpass (metro / railway / hospital / mall) + offline airport/coast
# ---------------------------------------------------------------------------
_OVERPASS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]


def _overpass(lat, lng):
    ql = (f"[out:json][timeout:60];("
          f'node["station"="subway"](around:9000,{lat},{lng});'
          f'node["railway"="station"]["subway"="yes"](around:9000,{lat},{lng});'
          f'node["railway"="station"](around:90000,{lat},{lng});'
          f'way["railway"="station"](around:90000,{lat},{lng});'
          f'node["amenity"="hospital"](around:12000,{lat},{lng});'
          f'way["amenity"="hospital"](around:12000,{lat},{lng});'
          f'node["shop"="mall"](around:12000,{lat},{lng});'
          f'way["shop"="mall"](around:12000,{lat},{lng});'
          f');out center tags;')
    for mirror in _OVERPASS:
        try:
            return json.loads(_post(mirror, "data=" + urllib.parse.quote(ql), retries=2))
        except Exception:  # noqa: BLE001
            time.sleep(2)
    return None


def _classify(el):
    t = el.get("tags", {})
    if t.get("station") == "subway" or t.get("subway") == "yes":
        return "metro"
    if t.get("railway") == "station":
        return "train"
    if t.get("amenity") == "hospital":
        return "hospital"
    if t.get("shop") == "mall":
        return "mall"
    return None


def _train_subtype(tags):
    """高铁 vs 普铁 from OSM tags (highspeed=yes / railway:highspeed / name 高铁)."""
    if not tags:
        return None
    for key in ("highspeed", "railway:highspeed"):
        v = (tags.get(key) or "").lower()
        if v in ("yes", "true", "1", "designated"):
            return "highspeed"
    tr = (tags.get("train") or "").lower()
    if tr in ("highspeed", "high_speed"):
        return "highspeed"
    if (tags.get("railway:station") or "").lower() in ("high_speed", "highspeed"):
        return "highspeed"
    nm = tags.get("name") or tags.get("name:zh") or ""
    if "高铁" in nm and "普速" not in nm:
        return "highspeed"
    if tags.get("railway") == "station" and tags.get("station") != "subway":
        return "regular"
    return None


def _nearest_from_overpass(data, lat, lng):
    """Pick nearest POI per category, skipping sub-floor OSM noise."""
    buckets = {}
    for el in data.get("elements", []):
        cat = _classify(el)
        if not cat:
            continue
        c = el.get("center") or {"lat": el.get("lat"), "lon": el.get("lon")}
        if c.get("lat") is None:
            continue
        d = haversine(lat, lng, c["lat"], c["lon"])
        if d > _CAT_MAX_KM.get(cat, 1e9):
            continue
        tags = el.get("tags", {})
        nm = tags.get("name") or tags.get("name:zh") or "(未命名)"
        sub = _train_subtype(tags) if cat == "train" else None
        buckets.setdefault(cat, []).append((d, nm, round(c["lat"], 5), round(c["lon"], 5), sub))
    found = {}
    for cat, items in buckets.items():
        items.sort(key=lambda x: x[0])
        floor = _CAT_MIN_KM.get(cat, 0.0)
        for d, nm, plat, plng, sub in items:
            if d < floor:
                continue
            found[cat] = (nm, plat, plng, d, sub)
            break
    # Nearest 高铁站 (highspeed-only) — may be farther than nearest 普铁 in `train`.
    if "train" in buckets:
        hsr = [(d, nm, plat, plng, sub) for d, nm, plat, plng, sub in buckets["train"]
               if sub == "highspeed"]
        hsr.sort(key=lambda x: x[0])
        floor = _CAT_MIN_KM.get("train", 0.0)
        for d, nm, plat, plng, sub in hsr:
            if d < floor:
                continue
            found["hsr"] = (nm, plat, plng, d, "highspeed")
            break
    return found


def _bake_offline_pois(lat, lng, airports, coast):
    found = {}
    ap, apd = nearest_airport(lat, lng, airports)
    if ap:
        found["airport"] = (f'{ap["name"]}' + (f' ({ap["iata"]})' if ap["iata"] else ""),
                            ap["lat"], ap["lng"], apd)
    found["coast"] = ("最近海岸线", None, None, coast_km(lat, lng, coast))
    return found


def _poi_row(found_item):
    """Normalise (nm, lat, lng, dist[, subtype]) tuple."""
    if len(found_item) >= 5:
        nm, plat, plng, d, sub = found_item[:5]
    else:
        nm, plat, plng, d = found_item
        sub = None
    return nm, plat, plng, d, sub


def _store_pois(con, lid, found, source="osm"):
    for cat, item in found.items():
        nm, plat, plng, d, sub = _poi_row(item)
        con.execute(
            "INSERT OR REPLACE INTO poi (listing_id, category, name, lat, lng, dist_km, source, subtype) "
            "VALUES (?,?,?,?,?,?,?,?)",
            (lid, cat, nm, plat, plng, round(d, 1) if d is not None else None, source, sub))


def _listing_prov(con, r):
    if "prov" in r.keys():
        return r["prov"]
    row = con.execute("SELECT prov FROM listings WHERE id=?", (r["id"],)).fetchone()
    return row["prov"] if row else None


def _pois_for_listing(con, r, log, overwrite=(), airports=None, coast=None):
    """Bake POIs for one listing. `overwrite` = categories to replace even if present."""
    prov = _listing_prov(con, r)
    if airports is None:
        airports = _load_airports(prov)
    if coast is None:
        coast = _load_coast(prov)
    lat, lng = r["lat"], r["lng"]
    found = _bake_offline_pois(lat, lng, airports, coast)
    data = _overpass(lat, lng)
    if data is not None:
        found.update(_nearest_from_overpass(data, lat, lng))
    else:
        log(f"  ! id{r['id']} overpass unavailable (metro/train/hospital/mall skipped)")
    safe_overwrite = []
    for cat in overwrite:
        cur = con.execute("SELECT source, dist_km FROM poi WHERE listing_id=? AND category=?",
                          (r["id"], cat)).fetchone()
        if cur and (cur["source"] or "").startswith("access:"):
            continue
        if cur and cur["source"] == "research":
            floor = _POI_REFIX_KM.get(cat, 0)
            if cur["dist_km"] is not None and cur["dist_km"] >= floor:
                continue   # verified research POI — do not refix
        safe_overwrite.append(cat)
        con.execute("DELETE FROM poi WHERE listing_id=? AND category=?", (r["id"], cat))
    for cat, item in found.items():
        if cat not in safe_overwrite:
            if con.execute("SELECT 1 FROM poi WHERE listing_id=? AND category=?",
                           (r["id"], cat)).fetchone():
                continue
        _store_pois(con, r["id"], {cat: item})
    if data is not None:
        con.execute("INSERT OR REPLACE INTO poi_done (listing_id) VALUES (?)", (r["id"],))


def _listing_ids_needing_poi_refix(con):
    """Listings with suspiciously close POIs or metro-city missing metro."""
    metro_cities = {r[0] for r in con.execute(
        "SELECT DISTINCT l.city FROM listings l JOIN poi p ON p.listing_id=l.id "
        "WHERE p.category='metro' AND p.name IS NOT NULL")}
    ids = []
    for r in con.execute("SELECT id, city, dist, prov FROM listings WHERE lat IS NOT NULL"):
        blob = f"{r['prov']}{r['city']}{r['dist']}"
        wants_metro = r["city"] in metro_cities or any(
            k in blob for k in ("北京", "上海", "广州", "深圳", "杭州", "南京", "武汉", "成都",
                                "重庆", "天津", "苏州", "西安", "郑州", "长沙", "宁波", "青岛",
                                "无锡", "合肥", "福州", "厦门", "大连", "沈阳", "哈尔滨", "长春",
                                "昆明", "东莞", "佛山", "惠州", "南通", "宜昌", "镇江", "廊坊",
                                "鄂州", "茂名", "肇庆", "增城", "余杭", "鼓楼", "黄岛", "武清",
                                "句容", "南沙", "奉化", "启东"))
        pois = {p["category"]: p for p in con.execute(
            "SELECT category, dist_km, name FROM poi WHERE listing_id=?", (r["id"],))}
        bad = []
        for cat, floor in _POI_REFIX_KM.items():
            p = pois.get(cat)
            if p and p["dist_km"] is not None and p["dist_km"] < floor:
                bad.append(cat)
        m = pois.get("metro")
        if wants_metro and not (m and m["name"]):
            bad.append("metro")
        if bad:
            ids.append((r["id"], sorted(set(bad))))
    return ids


def pois_refix(con, log):
    """Re-bake POIs for listings with 0m hospitals / missing metro in metro cities."""
    todo = _listing_ids_needing_poi_refix(con)
    log(f"pois-refix: {len(todo)} listing(s) with suspicious/missing POIs…")
    for lid, cats in todo:
        row = con.execute("SELECT id, prov, lat, lng FROM listings WHERE id=?", (lid,)).fetchone()
        if not row:
            continue
        log(f"  refix #{lid}: {','.join(cats)}")
        _pois_for_listing(con, row, log, overwrite=tuple(cats))
        time.sleep(1.5)
    con.commit()
    log(f"pois-refix done: {len(todo)} listing(s)")


def pois_all(con, log):
    rows = con.execute("""SELECT id, prov, lat, lng FROM listings
                          WHERE lat IS NOT NULL
                            AND id NOT IN (SELECT listing_id FROM poi_done)
                          ORDER BY id""").fetchall()
    log(f"pois: {len(rows)} listing(s) to do (Overpass + offline airport/coast)…")
    done = 0
    for r in rows:
        _pois_for_listing(con, r, log)
        done += 1
        if done % 5 == 0:
            con.commit()
            log(f"  …{done} POI sets done")
        time.sleep(1.5)
    con.commit()
    log(f"pois done: {done} listing(s)")


# ---------------------------------------------------------------------------
# LULU — nearest-distance to 7 "avoid" facility classes (offline ref sets)
#
# Sources: data/ref/lulu_<cat>_cn.json — national reference point sets built by
# tools/fetch_lulu.py (committed). Brute-force haversine against each set;
# stored in poi with source='osm-ref' so emit_enriched serializes them
# generically (no emit change needed). NOT part of POI_CATEGORIES — that
# constant drives the live Overpass path; LULU is offline-only.
# ---------------------------------------------------------------------------
LULU_CATEGORIES = ("wastewater", "landfill", "incinerator", "nuclear",
                   "substation", "chemical", "sensitive")


def _load_lulu_ref(cat):
    """Load data/ref/lulu_<cat>_cn.json → list of (name, lat, lng)."""
    path = REF / f"lulu_{cat}_cn.json"
    raw = json.loads(path.read_text(encoding="utf-8"))
    return [(p.get("name") or "", float(p["lat"]), float(p["lng"])) for p in raw]


def lulu_all(con, log):
    """Bake nearest-distance from each geocoded listing to 7 LULU facility classes.

    Idempotent via INSERT OR REPLACE — safe to re-run.
    """
    refs = {cat: _load_lulu_ref(cat) for cat in LULU_CATEGORIES}
    total_pts = sum(len(v) for v in refs.values())
    # Clear prior osm-ref rows so stale / overseas entries never linger (this is
    # the only source that owns these 7 categories).
    con.execute("DELETE FROM poi WHERE source='osm-ref'")
    listings = con.execute(
        "SELECT id, prov, lat, lng FROM listings "
        "WHERE lat IS NOT NULL AND lng IS NOT NULL ORDER BY id"
    ).fetchall()
    # The ref sets now cover CN + HK + TW (fetch_lulu queries all three ISO areas),
    # so HK/TW listings find their OWN local facilities. All overseas provs
    # (California, 澳洲, …) are skipped here — they have no ref set and are
    # baked separately by lulu_overseas_local() via a per-listing local Overpass
    # search (no national dataset kept).
    listings = [r for r in listings if r["prov"] not in _OVERSEAS_PROV]
    log(f"lulu: {len(listings)} listing(s) × {len(LULU_CATEGORIES)} categories "
        f"(~{total_pts} ref points total, brute-force haversine)…")

    for idx, r in enumerate(listings, 1):
        lid, lat, lng = r["id"], r["lat"], r["lng"]
        for cat, pts in refs.items():
            best_name, best_lat, best_lng, best_km = "", None, None, None
            for nm, plat, plng in pts:
                km = haversine(lat, lng, plat, plng)
                if best_km is None or km < best_km:
                    best_name, best_lat, best_lng, best_km = nm, plat, plng, km
            con.execute(
                "INSERT OR REPLACE INTO poi (listing_id, category, name, lat, lng, dist_km, source, subtype) "
                "VALUES (?,?,?,?,?,?,?,?)",
                (lid, cat, best_name, best_lat, best_lng,
                 round(best_km, 1), "osm-ref", None))
        if idx % 20 == 0 or idx == len(listings):
            con.commit()
            log(f"  …{idx}/{len(listings)} listings baked")
    con.commit()

    log("lulu done — per-category summary (rows / min km / median km):")
    for cat in LULU_CATEGORIES:
        dists = [r[0] for r in con.execute(
            "SELECT dist_km FROM poi WHERE category=? AND source='osm-ref' "
            "AND dist_km IS NOT NULL ORDER BY dist_km",
            (cat,),
        ).fetchall()]
        if not dists:
            log(f"  {cat:12s}  0 rows")
            continue
        med = dists[len(dists) // 2]   # list is sorted ascending → middle ≈ median
        log(f"  {cat:12s}  rows={len(dists):3d}  min={dists[0]:.1f}km  median={med:.1f}km")


def lulu_overseas_local(con, log):
    """Bake LULU nearest-distance for overseas listings (California, 澳洲, …)
    via a per-listing LOCAL Overpass search (no national ref set kept for these).
    Each listing queries its own ~local radius per category; missing categories
    stay absent ("—"). Region-agnostic — works for any overseas prov."""
    try:
        import fetch_lulu  # sibling tool; owns the OSM tag defs + Overpass infra
    except Exception as e:  # noqa: BLE001
        log(f"lulu-overseas: fetch_lulu import failed ({e}); skipping overseas local bake")
        return
    placeholders = ",".join("?" * len(_OVERSEAS_PROV))
    rows = con.execute(
        f"SELECT id, lat, lng FROM listings "
        f"WHERE prov IN ({placeholders}) AND lat IS NOT NULL AND lng IS NOT NULL ORDER BY id",
        tuple(_OVERSEAS_PROV),
    ).fetchall()
    if not rows:
        return
    log(f"lulu-overseas: {len(rows)} overseas listing(s) — per-listing local Overpass search…")
    con.execute(f"DELETE FROM poi WHERE source='osm-ref' AND listing_id IN "
                f"(SELECT id FROM listings WHERE prov IN ({placeholders}))",
                tuple(_OVERSEAS_PROV))
    for r in rows:
        found = fetch_lulu.fetch_around(r["lat"], r["lng"])
        for cat, p in found.items():
            con.execute(
                "INSERT OR REPLACE INTO poi (listing_id, category, name, lat, lng, dist_km, source, subtype) "
                "VALUES (?,?,?,?,?,?,?,?)",
                (r["id"], cat, p["name"] or "", p["lat"], p["lng"], p["dist_km"], "osm-ref", None))
        con.commit()
        log(f"  …listing {r['id']}: {len(found)}/7 categories found locally")


def pois_overpass_refresh(con, log, categories=("train",)):
    """Re-fetch Overpass for selected categories (e.g. train subtype backfill)."""
    cats = tuple(categories)
    rows = con.execute("SELECT id, prov, lat, lng FROM listings WHERE lat IS NOT NULL ORDER BY id").fetchall()
    log(f"pois-refresh: {len(rows)} listing(s), categories={','.join(cats)}…")
    done = fail = 0
    for r in rows:
        data = _overpass(r["lat"], r["lng"])
        if data is None:
            log(f"  ! id{r['id']} overpass unavailable — skipped")
            fail += 1
            time.sleep(1.5)
            continue
        found = _nearest_from_overpass(data, r["lat"], r["lng"])
        for cat in cats:
            if cat not in found:
                continue
            cur = con.execute("SELECT source FROM poi WHERE listing_id=? AND category=?",
                              (r["id"], cat)).fetchone()
            if cur and (cur[0] == "research" or (cur[0] or "").startswith("access:")):
                continue
            _store_pois(con, r["id"], {cat: found[cat]})
        done += 1
        if done % 10 == 0:
            for attempt in range(5):
                try:
                    con.commit()
                    break
                except sqlite3.OperationalError as e:
                    if "locked" not in str(e).lower() or attempt == 4:
                        raise
                    time.sleep(2 * (attempt + 1))
            log(f"  …{done} refreshed ({fail} overpass fail)")
        time.sleep(1.5)
    for attempt in range(5):
        try:
            con.commit()
            break
        except sqlite3.OperationalError as e:
            if "locked" not in str(e).lower() or attempt == 4:
                raise
            time.sleep(2 * (attempt + 1))
    log(f"pois-refresh done: {done} ok, {fail} overpass fail")
    return done, fail


def pois_offline_refresh(con, log, provs=("香港", "台湾")):
    """Re-bake offline airport/coast for cross-border provinces (HK/TW airport lists).

    Respects _poi_should_replace — replaces wrong mainland airports (e.g. SZX for HK)
    when the regional list yields a closer match."""
    prov_set = tuple(provs)
    placeholders = ",".join("?" * len(prov_set))
    rows = con.execute(
        f"SELECT id, prov, lat, lng FROM listings WHERE lat IS NOT NULL "
        f"AND prov IN ({placeholders}) ORDER BY id",
        prov_set,
    ).fetchall()
    log(f"pois-offline-refresh: {len(rows)} listing(s) in {','.join(prov_set)}…")
    updated = 0
    for r in rows:
        airports, coast = _load_airports(r["prov"]), _load_coast(r["prov"])
        found = _bake_offline_pois(r["lat"], r["lng"], airports, coast)
        for cat in ("airport", "coast"):
            if cat not in found:
                continue
            cur = con.execute(
                "SELECT dist_km, source FROM poi WHERE listing_id=? AND category=?",
                (r["id"], cat),
            ).fetchone()
            _nm, _plat, _plng, d, _sub = _poi_row(found[cat])
            new_dist = round(d, 1) if d is not None else None
            if not _poi_should_replace(cur, _POI_REFIX_KM.get(cat, 0), new_dist=new_dist):
                continue
            con.execute("DELETE FROM poi WHERE listing_id=? AND category=?", (r["id"], cat))
            _store_pois(con, r["id"], {cat: found[cat]})
            updated += 1
    con.commit()
    log(f"pois-offline-refresh done: {updated} airport/coast row(s) updated")
    return updated


# ---------------------------------------------------------------------------
# Risk — coarse, region-level (honest approximation)
# ---------------------------------------------------------------------------
# Province seismic band per the *concept* of GB18306 ground-motion zoning.
# COARSE province-level approximation only — NOT a point value, NOT engineering.
SEISMIC = {
    "云南": "高", "四川": "高", "甘肃": "高", "河北": "高", "陕西": "高",
    "辽宁": "较高", "山东": "较高", "福建": "较高", "海南": "较高", "山西": "较高",
    "吉林": "中", "黑龙江": "中", "河南": "中", "江苏": "中",
    "安徽": "中", "广东": "中", "广西": "中", "重庆": "中", "贵州": "中",
    "湖南": "中", "江西": "中", "宁夏": "中", "新疆": "中",
    "上海": "低",
    "California": "较高",
    "台湾": "高",
    "香港": "低",
    "澳洲": "低",  # stable continental interior; rare intraplate quakes
}


def risk_all(con, log, *, commit=True):
    rows = con.execute("SELECT id, prov, lat, lng FROM listings WHERE lat IS NOT NULL ORDER BY id").fetchall()
    log(f"risk: computing for {len(rows)} located listing(s)…")
    for r in rows:
        # Keep the displayed POI and the risk summary on the same shoreline.
        shore = con.execute("SELECT dist_km FROM poi WHERE listing_id=? AND category='coast' "
                            "AND source LIKE 'access:%'", (r["id"],)).fetchone()
        ckm = shore[0] if shore else round(coast_km(r["lat"], r["lng"], _load_coast(r["prov"])), 1)
        band = SEISMIC.get(r["prov"], "中")
        # typhoon exposure: southern + coastal heuristic (CN); US Pacific coast ≈ no typhoon
        if r["prov"] in _OVERSEAS_PROV:
            typh = "极低"
        elif r["prov"] in _TAIWAN_PROV or r["prov"] in _HK_PROV:
            typh = "高" if ckm < 80 else "中"
        elif ckm < 60 and r["lat"] < 25:
            typh = "高"
        elif ckm < 120 and r["lat"] < 32:
            typh = "中"
        elif ckm < 200:
            typh = "弱"
        else:
            typh = "极低"
        jan = con.execute("SELECT tmean FROM climate WHERE listing_id=? AND month=1", (r["id"],)).fetchone()
        jul = con.execute("SELECT tmean FROM climate WHERE listing_id=? AND month=7", (r["id"],)).fetchone()
        coast_bit = (f"距海岸约 {ckm:.1f}km" if ckm < 10 else f"距海岸约 {ckm:.0f}km") if ckm < 300 else "深处内陆"
        bits = [coast_bit, f"台风暴露 {typh}", f"地震动(省级近似) {band}"]
        if jan and jan[0] is not None:
            bits.append(f"1月均温 {jan[0]:.0f}℃")
        if jul and jul[0] is not None:
            bits.append(f"7月均温 {jul[0]:.0f}℃")
        con.execute(
            "INSERT OR REPLACE INTO risk (listing_id, coast_km, seismic_band, typhoon, summary) "
            "VALUES (?,?,?,?,?)",
            (r["id"], ckm, band, typh, " · ".join(bits)))
    if commit:
        con.commit()
    log("risk done")


# ---------------------------------------------------------------------------
# Province natural-hazard profile — curated, coarse, province-level.
#
# A qualitative digest of the disaster types each province is historically
# exposed to, compiled from public geography / climatology and 应急管理部 yearly
# 灾情 patterns. This is NOT a point hazard model and NOT engineering input.
#
# IMPORTANT: plain cold / 严寒 / 低温冻害 is NOT counted as a hazard here. Winter
# cold is climate, not disaster, and is already represented honestly by the
# livability metrics (1月均温 / 极端月 / 宜居指数) — listing it again as a
# "灾害" would double-penalize cold-but-otherwise-safe provinces (e.g. 黑龙江,
# which in fact has few earthquakes and no typhoons). Discrete cold-driven
# DISASTERS that damage infrastructure (暴雪雪灾 snow load, 凝冻 ice storm) are
# kept — those are events, not just "it's cold".
#
# `freq` is an explicit RECURRENCE-INTERVAL bucket (how often a disaster-scale
# event of this type tends to recur in the province), NOT a severity score:
#   5=几乎年年  4=数年一遇  3=约十年一遇  2=数十年一遇  1=百年级罕见
# A 几乎年年 typhoon and a 数十年一遇 great earthquake are very different beasts;
# severity lives in the `note`. Each hazard: (type, freq, note).
# ---------------------------------------------------------------------------
HAZARD_FREQ_LABEL = {5: "几乎年年", 4: "数年一遇", 3: "约十年一遇", 2: "数十年一遇", 1: "百年级罕见"}
HAZARD_FREQ_SHORT = {5: "年年", 4: "数年", 3: "十年", 2: "数十年", 1: "百年"}

# 暴雨（致灾降水）与洪涝（江河/城市积水）在灾情口径上常成对出现，对购房者是同一类
# 水灾暴露；洪涝内涝并入。合成/省级画像统一折叠为暴雨洪涝，频率取较高档、备注合并。
_RAIN_FLOOD_TYPES = frozenset({"暴雨", "洪涝", "洪涝内涝"})
_RAIN_FLOOD_CANON = "暴雨洪涝"


def _merge_rain_flood_hazards(hazards: list) -> list:
    """Fold 暴雨 / 洪涝 / 洪涝内涝 into one 暴雨洪涝 row (max freq, joined notes)."""
    rf = [h for h in hazards if h.get("type") in _RAIN_FLOOD_TYPES]
    if not rf:
        return hazards
    if len(rf) == 1 and rf[0]["type"] == _RAIN_FLOOD_CANON:
        return hazards
    rest = [h for h in hazards if h.get("type") not in _RAIN_FLOOD_TYPES]
    f = max(int(h["freq"]) for h in rf)
    notes, seen = [], set()
    for h in rf:
        n = (h.get("note") or "").strip()
        if n and n not in seen:
            notes.append(n)
            seen.add(n)
    merged = {"type": _RAIN_FLOOD_CANON, "freq": f,
              "freqLabel": HAZARD_FREQ_LABEL[f], "freqShort": HAZARD_FREQ_SHORT[f],
              "note": "；".join(notes) if notes else (rf[0].get("note") or "")}
    src = next((h.get("source") for h in rf if h.get("source")), None)
    if src:
        merged["source"] = src
    return rest + [merged]


# 风暴潮 = 台风/温带风暴把海水推向海岸、水位异常抬升（海水倒灌），与暴雨洪涝（降水
# 径流）机制不同，但 76/77 沿海样本与台风同行并存 → 并入台风/台风外围；仅温带风暴潮
# 无台风行时改名为更易懂的「海岸增水」。
_SURGE_TYPE = "风暴潮"
_COASTAL_SURGE_LONE = "海岸增水"
_TYPHOON_TYPES = ("台风", "台风外围")


def _merge_storm_surge_into_typhoon(hazards: list) -> list:
    """Fold 风暴潮 into 台风/台风外围 when co-listed; lone surge → 海岸增水."""
    surge = [h for h in hazards if h.get("type") == _SURGE_TYPE]
    if not surge:
        return hazards
    ty_rows = [h for h in hazards if h.get("type") in _TYPHOON_TYPES]
    if not ty_rows:
        out = []
        for h in hazards:
            if h.get("type") == _SURGE_TYPE:
                out.append({**h, "type": _COASTAL_SURGE_LONE})
            else:
                out.append(h)
        return out
    def _ty_rank(h):
        return (0 if h["type"] == "台风" else 1, -int(h["freq"]))
    primary = sorted(ty_rows, key=_ty_rank)[0]
    other_ty = [h for h in ty_rows if h is not primary]
    rest = [h for h in hazards if h.get("type") not in ({_SURGE_TYPE} | set(_TYPHOON_TYPES))]
    f = max([int(primary["freq"])] + [int(s["freq"]) for s in surge])
    notes, seen = [], set()
    for h in [primary] + other_ty + surge:
        n = (h.get("note") or "").strip()
        if n and n not in seen:
            notes.append(n)
            seen.add(n)
    merged_ty = {**primary, "freq": f,
                 "freqLabel": HAZARD_FREQ_LABEL[f], "freqShort": HAZARD_FREQ_SHORT[f],
                 "note": "；".join(notes)}
    src = next((h.get("source") for h in [primary] + surge if h.get("source")), None)
    if src:
        merged_ty["source"] = src
    return rest + [merged_ty] + other_ty


def _merge_hazard_rows(hazards: list) -> list:
    return _merge_storm_surge_into_typhoon(_merge_rain_flood_hazards(hazards))


PROVINCE_HAZARDS = {
    "黑龙江": {"headline": "夏汛+冬季暴雪为主；无台风、地震少",
              "hazards": [("暴雪雪灾", 4, "冬季强降雪致灾，数年一遇"), ("洪涝", 4, "松花江/嫩江流域夏季汛情(1998等)"),
                          ("干旱", 4, "西部春旱"), ("森林火灾", 3, "大兴安岭林区(1987特大火)")]},
    "吉林": {"headline": "夏汛、暴雪与西部干旱；地震少",
            "hazards": [("洪涝", 4, "第二松花江流域"), ("暴雪雪灾", 4, "冬季致灾性降雪"), ("干旱", 4, "西部")]},
    "辽宁": {"headline": "夏汛+北上台风外围，海城式中强震(数十年一遇)",
            "hazards": [("洪涝", 4, "辽河流域"), ("暴雪", 4, "冬季"), ("干旱", 4, "辽西"),
                        ("台风外围", 3, "沿海受北上台风影响"), ("地震", 2, "海城1975 M7.3")]},
    "北京": {"headline": "华北平原旱涝+冬季暴雪；地震风险低于唐山带",
            "hazards": [("洪涝内涝", 4, "海河流域+城区暴雨内涝"), ("干旱", 4, "春旱"),
                        ("暴雪", 4, "冬季强降雪"), ("地震", 2, "华北强震带外围，1976唐山距城较远")]},
    "天津": {"headline": "华北平原旱涝+滨海风暴潮/海冰；唐山强震带波及",
            "hazards": [("洪涝内涝", 4, "海河流域+城区暴雨内涝(2012/2016)"), ("干旱", 4, "春旱"),
                        ("风暴潮", 3, "渤海湾沿海(滨海新区)，内陆武清经物理降尺度自动剔除"),
                        ("暴雪", 3, "冬季强降雪"), ("地震", 2, "华北强震带，1976唐山距津约100km波及")]},
    "河北": {"headline": "华北强震带(数十年一遇)+旱涝交替",
            "hazards": [("洪涝", 4, "海河流域(2023大水)"), ("干旱", 4, "春旱常见"),
                        ("暴雨", 3, "太行山前极端暴雨"), ("地震", 2, "唐山1976/邢台1966，华北强震带")]},
    "河南": {"headline": "暴雨洪涝突出，旱涝并存",
            "hazards": [("暴雨", 4, "夏季强对流"), ("干旱", 4, "黄淮春夏旱"),
                        ("洪涝", 3, "流域性洪涝；2021郑州为千年一遇极端"), ("地震", 1, "局部弱震")]},
    "山东": {"headline": "旱涝+北上台风影响沿海",
            "hazards": [("洪涝", 4, "黄淮/沂沭河"), ("干旱", 4, "春旱"),
                        ("台风", 3, "利奇马2019等北上台风"), ("风暴潮", 3, "沿海"),
                        ("地震", 1, "郯庐带，郯城1668历史大震")]},
    "安徽": {"headline": "江淮梅雨洪涝为最大风险",
            "hazards": [("暴雨", 5, "梅雨季强降水"), ("洪涝", 4, "江淮梅雨/2020巢湖"),
                        ("干旱", 4, "伏旱"), ("台风外围", 3, "东部")]},
    "上海": {"headline": "沿海台风+城市内涝；缓发地面沉降",
            "hazards": [("洪涝内涝", 4, "暴雨城市内涝"), ("台风", 4, "夏秋登陆/影响"),
                        ("风暴潮", 3, "河口沿海"), ("地面沉降", 2, "缓发·长期监测累积")]},
    "江苏": {"headline": "台风、洪涝，偶发强龙卷",
            "hazards": [("洪涝", 4, "淮河下游/太湖"), ("台风", 3, "沿海"),
                        ("风暴潮", 3, "沿海"), ("龙卷风", 2, "2016盐城EF4，强龙卷罕见")]},
    "浙江": {"headline": "台风暴雨+梅雨洪涝；沿海风暴潮",
            "hazards": [("台风", 5, "沿海登陆/影响频繁"), ("暴雨", 5, "梅雨季/台风暴雨"),
                        ("洪涝", 4, "钱塘江/苕溪流域"), ("风暴潮", 3, "沿海")]},
    "湖北": {"headline": "长江流域洪涝突出，伏旱与高温并存",
            "hazards": [("洪涝", 4, "长江/汉江流域(1998/2020)"), ("暴雨", 4, "梅雨/强对流"),
                        ("干旱", 4, "伏旱"), ("高温", 4, "夏季极端高温")]},
    "广东": {"headline": "台风+流域性洪涝的双高暴露",
            "hazards": [("台风", 5, "登陆最频繁省份之一"), ("暴雨", 5, "前汛期强降水"),
                        ("洪涝", 4, "珠江/西江流域"), ("风暴潮", 4, "沿海")]},
    "广西": {"headline": "洪涝+台风+喀斯特地质灾害",
            "hazards": [("洪涝", 4, "西江/郁江流域"), ("台风", 4, "北部湾沿海"),
                        ("地质灾害", 4, "喀斯特山区滑坡/塌陷"), ("干旱", 4, "桂西季节性")]},
    "福建": {"headline": "台风高暴露+山区地质灾害",
            "hazards": [("台风", 5, "正面登陆频繁"), ("暴雨", 5, "台风暴雨"),
                        ("洪涝", 4, "闽江流域"), ("地质灾害", 4, "山区滑坡/崩塌")]},
    "重庆": {"headline": "高温伏旱+山地滑坡+江河洪涝",
            "hazards": [("高温干旱", 5, "夏季伏旱(2022极端)"), ("地质灾害", 4, "三峡库区滑坡/崩塌"),
                        ("洪涝", 4, "长江/嘉陵江"), ("地震", 2, "局部中小震")]},
    "贵州": {"headline": "喀斯特地质灾害突出，冬季凝冻为特色风险",
            "hazards": [("地质灾害", 4, "喀斯特滑坡/泥石流/塌陷"), ("洪涝", 4, "夏季暴雨"),
                        ("干旱", 4, "夏旱"), ("凝冻", 4, "冬季雨雪冰冻致灾(2008特大为数十年一遇)")]},
    "四川": {"headline": "高烈度地震(约十年一遇)+山地次生灾害",
            "hazards": [("地质灾害", 4, "泥石流/滑坡(震后高发)"), ("洪涝", 4, "盆地暴雨"),
                        ("干旱", 4, "盆地伏旱"), ("地震", 3, "汶川2008/芦山/泸定，龙门山带")]},
    "云南": {"headline": "多震带+干湿季地质灾害与季节性干旱",
            "hazards": [("地质灾害", 4, "雨季泥石流/滑坡"), ("干旱", 4, "冬春季节性"),
                        ("洪涝", 4, "雨季"), ("地震", 3, "多条活动断裂带，鲁甸2014等")]},
    "甘肃": {"headline": "强震+半干旱区旱灾与黄土滑坡",
            "hazards": [("干旱", 5, "半干旱气候，常年缺水"), ("地质灾害", 4, "黄土滑坡/泥石流"),
                        ("沙尘暴", 4, "河西走廊春季"), ("地震", 3, "陇南/积石山2023等")]},
    "海南": {"headline": "全国台风登陆最前沿",
            "hazards": [("台风", 5, "登陆最频繁"), ("高温", 5, "夏季湿热"),
                        ("洪涝", 4, "台风暴雨"), ("风暴潮", 4, "沿海")]},
    "山西": {"headline": "华北旱涝+黄土高原地质灾害；地震带外围",
            "hazards": [("干旱", 4, "春旱/汾渭旱情"), ("洪涝", 4, "汾河/沁河流域"),
                        ("地质灾害", 3, "黄土滑坡/塌陷"), ("地震", 2, "华北强震带外围")]},
    "陕西": {"headline": "关中暴雨洪涝+陕北干旱；秦岭南北地质灾害",
            "hazards": [("洪涝", 4, "渭河/汉江流域"), ("干旱", 4, "陕北/关中伏旱"),
                        ("地质灾害", 3, "秦岭/黄土滑坡"), ("地震", 2, "南北地震带交汇")]},
    "宁夏": {"headline": "西北干旱风沙+黄河凌汛；地震风险中低",
            "hazards": [("干旱", 5, "半干旱区常年缺水"), ("沙尘暴", 4, "春季风沙"),
                        ("洪涝", 3, "黄河凌汛/局地暴雨"), ("地震", 2, "南北地震带影响")]},
    "新疆": {"headline": "干旱风沙+融雪型洪涝；天山南北地震带",
            "hazards": [("干旱", 5, "内陆干旱气候"), ("沙尘暴", 4, "春季风沙"),
                        ("洪涝", 3, "融雪/局地暴雨"), ("地震", 3, "天山南北活动断裂")]},
    "湖南": {"headline": "长江流域洪涝+湘南暴雨；夏季高温伏旱",
            "hazards": [("洪涝", 4, "湘江/资水/沅水"), ("暴雨", 4, "梅雨/台风外围"),
                        ("干旱", 4, "伏旱"), ("地质灾害", 3, "湘西山地滑坡")]},
    "江西": {"headline": "鄱阳湖流域洪涝突出；赣南山地地质灾害",
            "hazards": [("洪涝", 5, "鄱阳湖/赣江流域(1998/2020)"), ("暴雨", 4, "梅雨强降水"),
                        ("干旱", 4, "伏旱"), ("地质灾害", 3, "赣南山地滑坡")]},
    "内蒙古": {"headline": "北方干旱风沙+冬季暴雪；大兴安岭林火与融雪型洪涝",
              "hazards": [("干旱", 5, "半干旱草原区常年缺水"), ("沙尘暴", 4, "春季风沙"),
                          ("暴雪雪灾", 4, "冬季强降雪致灾"), ("森林火灾", 3, "大兴安岭林区"),
                          ("洪涝", 3, "融雪/黄河凌汛局地"), ("地震", 2, "华北/天山南北带外围")]},
    "California": {"headline": "LA basin quake faults + urban flash flood; regional wildfire smoke; heat/drought",
                   "hazards": [("地震", 4, "Newport-Inglewood/Puente Hills faults under DTLA; Whittier Narrows 1987 M5.9"),
                               ("森林火灾", 3, "Regional Santa Ana wildfire smoke/air-quality episodes (urban core lower direct risk)"),
                               ("洪涝", 3, "Urban flash flood / storm-drain overflow during intense winter storms"),
                               ("高温", 4, "Summer heat waves + downtown heat-island effect"),
                               ("干旱", 3, "Periodic SoCal multi-year drought cycles")]},
    "澳洲": {"headline": "Subtropical Brisbane: severe thunderstorms/hail + flooding rains; bushfire smoke on urban fringe; rare tropical-cyclone outer-band influence; low regional seismicity",
                   "hazards": [("暴雨", 5, "Brisbane River floods (1974/2011/2022) inundated inner-north riverside suburbs incl. Newstead; severe thunderstorms dump 100mm+ in hours several times/yr"),
                               ("森林火灾", 3, "Low direct risk in dense inner-city; regional bushfire smoke reaches CBD in severe seasons (2019-20 Black Summer, 2023)"),
                               ("高温", 4, "Summer heat waves ≥35°C common; humidity amplifies heat stress"),
                               ("风暴潮", 3, "East-coast lows and ex-tropical-cyclones drive surge up the Brisbane River mouth; king-tide + river-flood compound risk"),
                               ("地质灾害", 2, "Tidal estuary soft sediments along Breakfast Creek/Brisbane River banks; minor bank slumping during floods")]},
    "台湾": {"headline": "台风高暴露+环太平洋地震带；梅雨暴雨与山区土石流",
            "hazards": [("台风", 5, "夏秋台风登陆/影响频繁，东部走廊尤甚"),
                        ("暴雨", 4, "梅雨季/台风暴雨"),
                        ("洪涝", 4, "流域性洪涝与山区泥石流"),
                        ("地质灾害", 4, "山区崩塌/滑坡/土石流"),
                        ("地震", 3, "921集集1999 M7.3及花东长滩断层带")]},
    "香港": {"headline": "台风暴雨高暴露；山地滑坡与暴雨内涝",
             "hazards": [("台风", 5, "西北太平洋台风路径前沿，夏秋登陆/近距离影响频繁"),
                         ("暴雨", 5, "黑色暴雨警告与短时极端降水"),
                         ("洪涝内涝", 4, "山地径流+市区排水系统暴雨内涝"),
                         ("地质灾害", 4, "半山/郊野斜坡滑坡与崩塌(雨季后)"),
                         ("风暴潮", 3, "维多利亚港沿岸风暴增水(内陆半山经物理降尺度降低)")]},
}

# ---------------------------------------------------------------------------
# Central heating (集中供暖) — province-level, curated. Determined by the
# 秦岭–淮河 line: north of it gets municipal central heating; south of it does
# not. The honest livability signal is the southern split between 冬暖 (warm,
# no heating needed) and 湿冷 (cold-damp winters with NO central heating — the
# "夹心层" pain). 江苏/安徽 straddle the line (淮河以北部分有), tagged 过渡.
# Province-level approximation: a few cities within a province differ.
# ---------------------------------------------------------------------------
HEAT_HEATED, HEAT_PARTIAL, HEAT_WARM, HEAT_DAMP = "集中供暖", "部分供暖", "无·冬暖", "无·湿冷"
PROVINCE_HEATING = {
    "黑龙江": HEAT_HEATED, "吉林": HEAT_HEATED, "辽宁": HEAT_HEATED, "北京": HEAT_HEATED, "天津": HEAT_HEATED, "河北": HEAT_HEATED,
    "山东": HEAT_HEATED, "河南": HEAT_HEATED, "甘肃": HEAT_HEATED,
    "山西": HEAT_HEATED, "陕西": HEAT_HEATED, "宁夏": HEAT_HEATED, "新疆": HEAT_HEATED, "内蒙古": HEAT_HEATED,
    "江苏": HEAT_PARTIAL, "安徽": HEAT_PARTIAL,
    "湖南": HEAT_DAMP, "江西": HEAT_DAMP,
    "广东": HEAT_WARM, "广西": HEAT_WARM, "福建": HEAT_WARM, "海南": HEAT_WARM, "云南": HEAT_WARM,
    "上海": HEAT_DAMP, "浙江": HEAT_DAMP, "湖北": HEAT_DAMP,
    "重庆": HEAT_DAMP, "四川": HEAT_DAMP, "贵州": HEAT_DAMP,
    "California": "无·冬暖",  # SoCal: mild winters, no central heating
    "台湾": HEAT_DAMP,  # subtropical north: humid winters, no central heating
    "香港": HEAT_WARM,  # subtropical: mild dry winters, no central heating
    "澳洲": "无·冬暖",  # subtropical Brisbane: mild winters, no central heating
}
HEATING_NOTE = {
    HEAT_HEATED: "秦岭-淮河线以北，市政集中供暖",
    HEAT_PARTIAL: "跨供暖线，淮河以北部分城市有集中供暖",
    HEAT_WARM: "供暖线以南，冬季温暖、基本无需供暖",
    HEAT_DAMP: "供暖线以南却冬季湿冷，且无集中供暖（取暖靠自备）",
}


def emit_hazards():
    """Province → {headline, heating, heatingNote, hazards:[{type,freq,freqLabel,
    freqShort,note}], top}. Pure curated data (no DB / no network). `top` is the
    most-frequent hazard type(s); `heating` is the 集中供暖 tier."""
    out = {}
    for prov, p in PROVINCE_HAZARDS.items():
        hs = [{"type": t, "freq": f, "freqLabel": HAZARD_FREQ_LABEL[f],
               "freqShort": HAZARD_FREQ_SHORT[f], "note": n}
              for (t, f, n) in p["hazards"]]
        hs = _merge_hazard_rows(hs)
        hs.sort(key=lambda h: -h["freq"])
        topf = hs[0]["freq"] if hs else 0
        heating = PROVINCE_HEATING.get(prov, "—")
        out[prov] = {"headline": p["headline"], "hazards": hs,
                     "top": [h["type"] for h in hs if h["freq"] == topf],
                     "heating": heating, "heatingNote": HEATING_NOTE.get(heating, "")}
    return out


# ---------------------------------------------------------------------------
# Per-listing hazard synthesis — prefecture types (research) × physical frequency.
# Province profiles are too coarse (every 小区 in a province shares them). Combine
# the per-地级市 researched hazard TYPES with per-coords PHYSICAL exposure so the
# FREQUENCY of location-driven hazards varies within a province: 台风/风暴潮 by
# coastal distance (inland drops it), 地质灾害 by terrain relief (flat plain drops
# it) — EXCEPT 采煤沉陷-type subsidence, which is mining- not terrain-driven and
# happens on flat coal cities, so it is kept as researched. Climate/seismic hazards
# (干旱/暴雨/暴雪/地震/…) stay at their regional (researched/province) frequency.
# ---------------------------------------------------------------------------
_COASTAL_HAZ = {"台风", "台风外围", "风暴潮"}
_TERRAIN_HAZ = {"地质灾害", "滑坡", "泥石流", "崩塌", "山洪"}
_MINING_KW = ("沉陷", "塌陷", "采煤")   # mining subsidence — NOT terrain-driven (bare 矿 too broad: a mining CITY like 攀枝花 still has terrain landslides)


def _coastal_freq(typh, coast_km, htype):
    """Coastal-driven recurrence for 台风/风暴潮 from typhoon exposure + coast distance.
    int freq, or None to DROP (genuinely inland / not on the immediate coast)."""
    if htype == "风暴潮" and (coast_km is None or coast_km > 30):
        return None
    return {"高": 5, "中": 4, "弱": 3, "极低": None}.get(typh)


def _geohazard_freq(relief):
    """Terrain-driven recurrence for landslide/debris 地质灾害 from local relief.
    -1 = no relief data (keep researched freq); 0 = flat → drop."""
    if relief is None:
        return -1
    if relief >= 400:
        return 5
    if relief >= 250:
        return 4
    if relief >= 120:
        return 3
    if relief >= 60:
        return 2
    return 0


def synth_hazards(con, research_by_pref, log, *, only=None):
    """Fold per-prefecture hazard research + per-coords physics into a per-listing
    hazard array (listings.hazards_local JSON = {headline, hazards:[{type,freq,
    freqLabel,freqShort,note,source?}], top}). Falls back to the province profile
    where a prefecture has no research."""
    rows = con.execute("SELECT id, prov, city, terrain_relief FROM listings "
                       "WHERE lat IS NOT NULL ORDER BY id").fetchall()
    if only is not None:
        rows = [r for r in rows if r["id"] in only]
    rep = {"listings": 0, "from_research": 0, "from_province": 0,
           "dropped_coastal": 0, "dropped_terrain": 0, "downscaled": 0}
    for r in rows:
        key = f"{r['prov']}|{r['city'].split('-')[0]}"
        rf = research_by_pref.get(key)
        if rf and rf.get("hazards"):
            base = [{"type": h.get("type"), "freq": h.get("freq"), "note": h.get("note") or "",
                     "source": h.get("source") or ""} for h in rf["hazards"] if h.get("type")]
            headline = rf.get("headline") or ""
            rep["from_research"] += 1
        else:
            p = PROVINCE_HAZARDS.get(r["prov"], {})
            base = [{"type": t, "freq": f, "note": n, "source": ""} for (t, f, n) in p.get("hazards", [])]
            headline = p.get("headline", "")
            rep["from_province"] += 1
        rk = con.execute("SELECT typhoon, coast_km FROM risk WHERE listing_id=?", (r["id"],)).fetchone()
        typh = rk["typhoon"] if rk else None
        ckm = rk["coast_km"] if rk else None
        out = []
        for h in base:
            t, f, note = h["type"], h.get("freq"), h.get("note") or ""
            if t in _COASTAL_HAZ:
                nf = _coastal_freq(typh, ckm, t)
                if nf is None:
                    rep["dropped_coastal"] += 1
                    continue
                if f is None or nf != f:
                    rep["downscaled"] += 1
                f = nf
            elif t in _TERRAIN_HAZ and not any(k in note for k in _MINING_KW):
                nf = _geohazard_freq(r["terrain_relief"])
                if nf == 0:
                    rep["dropped_terrain"] += 1
                    continue
                if nf != -1:
                    if f is None or nf != f:
                        rep["downscaled"] += 1
                    f = nf
            if f is None:
                f = 3   # researched freq missing → default 约十年
            f = max(1, min(5, int(f)))
            item = {"type": t, "freq": f, "freqLabel": HAZARD_FREQ_LABEL[f],
                    "freqShort": HAZARD_FREQ_SHORT[f], "note": note}
            if h.get("source"):
                item["source"] = h["source"]
            out.append(item)
        out = _merge_hazard_rows(out)
        bytype = {}   # dedupe by type, keep the highest freq
        for it in out:
            if it["type"] not in bytype or it["freq"] > bytype[it["type"]]["freq"]:
                bytype[it["type"]] = it
        out = sorted(bytype.values(), key=lambda x: -x["freq"])
        topf = out[0]["freq"] if out else 0
        obj = {"headline": headline, "hazards": out,
               "top": [h["type"] for h in out if h["freq"] == topf]}
        con.execute("UPDATE listings SET hazards_local=? WHERE id=?",
                    (json.dumps(obj, ensure_ascii=False), r["id"]))
        rep["listings"] += 1
    con.commit()
    return rep


# ---------------------------------------------------------------------------
# Research merge — fold subagent findings (names/addresses) into the DB.
# Agents return *names* (verifiable, with sources); the precise geocoding +
# distance is done HERE deterministically via Nominatim, with province + radius
# validation, so we never bake an agent-asserted coordinate. Provenance is
# tracked (geo_source / poi.source = 'research'); large location moves are
# flagged for human review rather than trusted blindly.
# ---------------------------------------------------------------------------
def geocode_query(query, prov, limit=5):
    """Province-validated geocode of an arbitrary name/address. Caller rate-limits."""
    if prov in _OVERSEAS_PROV:
        cc, lang = _OVERSEAS_CC[prov], "en"
    elif prov in _TAIWAN_PROV:
        cc, lang = "tw", "zh"
    else:
        cc, lang = "cn", "zh"
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
        {"q": query, "format": "jsonv2", "limit": limit,
         "countrycodes": cc, "addressdetails": 1, "accept-language": lang})
    try:
        j = json.loads(_get(url, timeout=25, retries=2))
    except Exception:  # noqa: BLE001
        return None
    for hit in j:
        if _prov_ok(prov, hit):
            return float(hit["lat"]), float(hit["lon"]), hit.get("display_name", "")
    return None


def _listing_city(row) -> str:
    """Normalise listings.city to a geocoder-friendly city token."""
    city = (row["city"] or "").strip()
    if "-" in city:
        city = city.split("-")[-1].strip()
    return city


def _poi_geocode(name, cat, row, prov):
    """Geocode a POI name with city-scoped query variants (reduces跨省误配)."""
    city = _listing_city(row)
    dist = (row["dist"] or "").strip()
    locs = [x for x in {city, dist.split()[0] if dist else "", prov} if x]
    bases = [", ".join(locs), f"{city}, {prov}" if city else prov]
    if prov in _OVERSEAS_PROV:
        variants = [name]
    elif prov in _TAIWAN_PROV:
        variants = [name]
        bases = [f"{city}, Taiwan" if city else "Taiwan"]
    elif cat == "metro":
        variants = [f"{name}地铁站", f"地铁{name}站", f"{name}站"]
    elif cat == "train":
        variants = [f"{name}站", f"{name}火车站", f"{name}高铁站"]
    else:
        variants = [name]
    queries = []
    for base in bases:
        for v in variants:
            queries.append(f"{v}, {base}")
    seen = set()
    for q in queries:
        if q in seen:
            continue
        seen.add(q)
        g = geocode_query(q, prov)
        if g:
            return g
    return None


def merge_research(con, findings, log, move_flag_km=25.0, poi_max_km=60.0, dry_run=False):
    """Fold a list of per-listing finding dicts into the DB. Returns a report.

    finding = {id, refined_address?, hospital_name?, mall_name?, metro_name?,
               sources?, notes?}  (any field may be null/absent)."""
    report = {"refined": 0, "moves": [], "poi_filled": {"hospital": 0, "mall": 0, "metro": 0, "train": 0},
              "poi_name_only": 0, "rejected": [], "skipped": 0, "kept_existing_poi": 0, "dry_run": dry_run}
    for f in findings:
        lid = f.get("id")
        row = con.execute(
            "SELECT prov, city, dist, loc, lat, lng, geo_level FROM listings WHERE id=?", (lid,)).fetchone()
        if not row:
            report["skipped"] += 1
            continue
        prov, anchor = row["prov"], [row["lat"], row["lng"]]
        # 1) refine an imprecise (city/dist-level) location from a verified address
        addr = f.get("refined_address")
        if addr and (row["geo_level"] in ("city", "dist") or f.get("force_refine")):
            import re as _re
            cands = [addr]
            # Nominatim has no house numbers for most CN streets — retry without 门牌号
            simpler = _re.sub(r"\d+\s*号?", "", addr).strip(" ,，")
            if simpler and simpler != addr:
                cands.append(simpler)
            # Overseas refined_address is already fully qualified (…, State, Country),
            # so appending the display prov would pollute the English query — and when
            # that prov is a Chinese label (e.g. 澳洲) it drops the Nominatim match
            # entirely. CN provs still get the province appended for disambiguation.
            qtail = "" if prov in _OVERSEAS_PROV else f", {prov}"
            g = None
            for cand in cands:
                g = geocode_query(f"{cand}{qtail}", prov)
                time.sleep(1.1)
                if g:
                    break
            if g:
                mv = (haversine(anchor[0], anchor[1], g[0], g[1])
                      if anchor[0] is not None else None)
                if not dry_run:
                    con.execute("UPDATE listings SET lat=?, lng=?, geo_level='loc', "
                                "geo_label='调研细化', geo_source='research' WHERE id=?",
                                (round(g[0], 5), round(g[1], 5), lid))
                anchor = [g[0], g[1]]
                report["refined"] += 1
                if mv is not None and mv > move_flag_km:
                    report["moves"].append(
                        {"id": lid, "loc": row["loc"], "km": round(mv, 1), "to": g[2][:46]})
        # 2) fill / correct POIs by verified name (overwrite suspiciously-close OSM hits)
        for cat, key in (("hospital", "hospital_name"), ("mall", "mall_name"),
                         ("metro", "metro_name"), ("train", "train_name")):
            name = f.get(key)
            if not name:
                continue
            cur = con.execute("SELECT dist_km, source FROM poi WHERE listing_id=? AND category=?",
                              (lid, cat)).fetchone()
            floor = _POI_REFIX_KM.get(cat, 0)
            if cur and not _poi_should_replace(cur, floor):
                report["kept_existing_poi"] += 1
                continue
            g = _poi_geocode(name, cat, row, prov)
            if not dry_run:
                time.sleep(1.1)
            new_dist = None
            if g and anchor[0] is not None:
                new_dist = haversine(anchor[0], anchor[1], g[0], g[1])
            if cur and not _poi_should_replace(cur, floor, new_dist=new_dist):
                report["kept_existing_poi"] += 1
                continue
            if not dry_run and cur:
                con.execute("DELETE FROM poi WHERE listing_id=? AND category=?", (lid, cat))
            if g:
                d = new_dist
                if d is not None and d > poi_max_km:
                    report["rejected"].append({"id": lid, "cat": cat, "name": name, "km": round(d, 1)})
                    continue
                if not dry_run:
                    con.execute("INSERT OR REPLACE INTO poi (listing_id,category,name,lat,lng,dist_km,source,subtype) "
                                "VALUES (?,?,?,?,?,?,'research',?)",
                                (lid, cat, name, round(g[0], 5), round(g[1], 5), round(d, 1) if d else None,
                                 "highspeed" if cat == "train" and "高铁" in name else
                                 ("regular" if cat == "train" else None)))
                report["poi_filled"][cat] += 1
            else:
                if not dry_run:
                    # agent-verified name that Nominatim can't place → keep name-only (no pin)
                    con.execute("INSERT OR REPLACE INTO poi (listing_id,category,name,lat,lng,dist_km,source) "
                                "VALUES (?,?,?,NULL,NULL,NULL,'research')", (lid, cat, name))
                report["poi_name_only"] += 1
    if not dry_run:
        con.commit()
    return report


def merge_built_years(con, findings, log, lo=1900, hi=None, dry_run=False):
    """Fold 建成年代 (construction-year) research findings into listings.built_year.

    Findings must identify the completion of this housing project or phase.
    An attributed decade estimate is allowed with confidence "approx".
    Published sales schedules belong in the price notes. They do not supply
    completion dates, even when a projected delivery date has passed.
    Only fill blanks or upgrade approximate years to precise years.
    """
    current_year = datetime.now(timezone.utc).year
    hi = current_year if hi is None else min(current_year, hi)
    rep = {"set": 0, "approx": 0, "future_delivery": 0, "rejected": [],
           "skipped_no_year": 0, "missing_listing": 0, "kept_existing": 0,
           "upgraded_approx": 0, "dry_run": dry_run}
    for f in findings:
        lid = f.get("id")
        row = con.execute("SELECT loc, updated, built_year, built_year_approx "
                          "FROM listings WHERE id=?", (lid,)).fetchone()
        if not row:
            rep["missing_listing"] += 1
            continue
        yr = f.get("builtYear", f.get("built_year"))
        conf = (f.get("confidence") or "").strip().lower()
        src = (f.get("source") or f.get("yearText") or f.get("note") or "").strip()
        if yr is None or conf not in ("high", "med", "approx"):
            rep["skipped_no_year"] += 1
            continue
        try:
            yr = int(yr)
        except (TypeError, ValueError):
            rep["rejected"].append({"id": lid, "why": "not-int", "val": yr})
            continue
        up = (row["updated"] or "")[:4]
        up_year = int(up) if up.isdigit() else current_year
        if yr > current_year or f.get("future_delivery") or f.get("expectedDelivery"):
            rep["future_delivery"] += 1
            rep["rejected"].append({"id": lid, "why": "delivery-estimate", "yr": yr})
            continue
        if yr < lo or yr > hi:
            rep["rejected"].append({"id": lid, "loc": row["loc"], "why": "out-of-range", "yr": yr})
            continue
        if yr > up_year + 1:
            rep["rejected"].append({"id": lid, "loc": row["loc"], "why": "after-listing", "yr": yr, "listed": up_year})
            continue
        if not src:
            rep["rejected"].append({"id": lid, "loc": row["loc"], "why": "no-source", "yr": yr})
            continue
        approx = 1 if conf == "approx" else 0
        action = _built_year_merge_action(row["built_year"], row["built_year_approx"], approx)
        if action == "skip":
            rep["kept_existing"] += 1
            continue
        if not dry_run:
            con.execute("UPDATE listings SET built_year=?, built_year_src=?, built_year_approx=? WHERE id=?",
                        (yr, src[:300], approx, lid))
        rep["set"] += 1
        if action == "upgrade":
            rep["upgraded_approx"] += 1
        if approx:
            rep["approx"] += 1
    if not dry_run:
        con.commit()
    return rep


# ---------------------------------------------------------------------------
# Offers merge — multiple price points (挂牌房源) under one listing/楼盘
# ---------------------------------------------------------------------------
def _resolve_offer_listing(con, f):
    """Resolve a finding to exactly one listing id. Accepts explicit `id`/`listing_id`,
    or a `loc` (+ optional prov/city/dist) matched case-exact against the DB. Returns
    (id, None) on a unique hit, else (None, reason)."""
    lid = f.get("id", f.get("listing_id"))
    if lid is not None:
        row = con.execute("SELECT id FROM listings WHERE id=?", (lid,)).fetchone()
        return (lid, None) if row else (None, f"no listing id={lid}")
    loc = (f.get("loc") or "").strip()
    if not loc:
        return (None, "no id and no loc")
    where, params = ["loc=?"], [loc]
    for k in ("prov", "city", "dist"):
        if f.get(k):
            where.append(f"{k}=?")
            params.append(f[k].strip())
    rows = con.execute(f"SELECT id FROM listings WHERE {' AND '.join(where)}", params).fetchall()
    if len(rows) == 1:
        return (rows[0]["id"], None)
    if not rows:
        return (None, f"loc '{loc}' not found")
    return (None, f"loc '{loc}' ambiguous ({len(rows)} rows) — add prov/city/dist or use id")


def merge_offers(con, findings, log, *, dry_run=False):
    """Fold multiple price offers into listing_offers, grouped by listing.

    finding = {id|listing_id|loc, area, priceWan, rent?, layout?, orientation?,
               floor_note?, updated?, source_url, note?, published?, checked?, evidence?,
               project?, hold_reason?}. cite-or-omit: a row WITHOUT
      a non-empty source_url is rejected. area>0 and priceWan>0 required (unit_price
      is derived at emit). Re-import is idempotent PER LISTING: the first finding seen
      for a listing CLEARS that listing's existing offers, then all findings for it are
      inserted — so re-running replaces, never duplicates. Listings not mentioned keep
      their offers untouched."""
    rep = {"inserted": 0, "listings": 0, "cleared": 0, "rejected": [], "dry_run": dry_run}
    seen_listings = set()
    for f in findings:
        lid, why = _resolve_offer_listing(con, f)
        if lid is None:
            rep["rejected"].append({"why": why, "finding": {k: f.get(k) for k in ("loc", "area", "priceWan")}})
            continue
        area = f.get("area")
        price = f.get("priceWan", f.get("price_wan"))
        src = (f.get("source_url") or f.get("source") or "").strip()
        try:
            area = float(area); price = float(price)
        except (TypeError, ValueError):
            rep["rejected"].append({"id": lid, "why": "area/priceWan not numeric"})
            continue
        if area <= 0 or price <= 0:
            rep["rejected"].append({"id": lid, "why": "area/priceWan must be > 0"})
            continue
        if not src:
            rep["rejected"].append({"id": lid, "loc": f.get("loc"), "why": "no source_url (cite-or-omit)"})
            continue
        if lid not in seen_listings:
            seen_listings.add(lid)
            n = con.execute("SELECT COUNT(*) FROM listing_offers WHERE listing_id=?", (lid,)).fetchone()[0]
            if not dry_run:
                con.execute("DELETE FROM listing_offers WHERE listing_id=?", (lid,))
            rep["cleared"] += n
        rent = f.get("rent")
        try:
            rent = int(rent) if rent not in (None, "") else None
        except (TypeError, ValueError):
            rent = None
        if not dry_run:
            con.execute(
                "INSERT INTO listing_offers (listing_id, area, priceWan, rent, layout, "
                "orientation, floor_note, updated, source_url, note, published, checked, evidence, "
                "project, hold_reason) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                (lid, round(area, 2), round(price, 2), rent,
                 (f.get("layout") or "").strip() or None,
                 (f.get("orientation") or "").strip() or None,
                 (f.get("floor_note") or "").strip() or None,
                 (f.get("updated") or "").strip() or None,
                 src, (f.get("note") or "").strip() or None,
                 f.get("published") or None, f.get("checked") or None, f.get("evidence") or None,
                 (f.get("project") or "").strip() or None, (f.get("hold_reason") or "").strip() or None))
        rep["inserted"] += 1
    rep["listings"] = len(seen_listings)
    if not dry_run:
        con.commit()
    return rep


def emit_offers(con):
    """window.HOUSING_OFFERS = {"<listing_id>": [ {area, priceWan, unitPrice, rent,
    layout, orientation, floorNote, updated, sourceUrl, note}, … ]}. Offers per listing
    sorted by unit_price asc (cheapest 单价 first). unit_price derived here."""
    try:
        # Keep flagged ads in SQLite for review, outside every public price view.
        cols = {r[1] for r in con.execute("PRAGMA table_info(listing_offers)")}
        project = "project" if "project" in cols else "NULL AS project"
        valid = " WHERE hold_reason IS NULL" if "hold_reason" in cols else ""
        rows = con.execute(
            "SELECT listing_id, area, priceWan, rent, layout, orientation, floor_note, "
            "updated, source_url, note, published, checked, evidence, " + project +
            " FROM listing_offers" + valid).fetchall()
    except sqlite3.OperationalError as exc:
        if "no such table" in str(exc):
            return {}
        raise
    by_listing = {}
    for r in rows:
        area, price = r["area"], r["priceWan"]
        # Advertised rates follow the same half-up convention as the browser.
        unit = (int((Decimal(str(price)) * 10000 / Decimal(str(area))).to_integral_value(
            rounding=ROUND_HALF_UP)) if area and price else None)
        by_listing.setdefault(str(r["listing_id"]), []).append({
            "area": area, "priceWan": price, "unitPrice": unit, "rent": r["rent"],
            "layout": r["layout"], "orientation": r["orientation"],
            "floorNote": r["floor_note"], "updated": r["updated"],
            "sourceUrl": r["source_url"], "note": r["note"],
            **({"evidence": r["evidence"]} if r["evidence"] else {}),
            **({"project": r["project"]} if r["project"] else {}),
            **({"published": r["published"]} if r["published"] else {}),
            **({"checked": r["checked"]} if r["checked"] else {}),
        })
    for offers in by_listing.values():
        offers.sort(key=lambda o: (o["unitPrice"] is None, o["unitPrice"] or 0))
    return by_listing


# ---------------------------------------------------------------------------
# Demographics merge — prefecture 七普/六普 + 老龄化 → listings.demographics_local
# ---------------------------------------------------------------------------
_PROPERTY_RIGHTS = frozenset({
    "商品房", "共有产权", "集资房", "公房", "房改房", "小产权", "unknown",
})


def _pref_key(prov: str, city: str) -> str:
    c = (city or "").strip()
    if "-" in c:
        c = c.split("-")[0].strip()
    return f"{prov}|{c}"


def merge_demographics(con, findings, log, dry_run=False):
    """Fold prefecture demographics research into listings.demographics_local.

    finding = {prefKey, popCensus7?, popCensus6?, popChangePct?, outflow?,
               aging65Plus?, aging60Plus?, headline?, sources?, notes?}"""
    by_pref = {}
    for f in findings:
        k = f.get("prefKey")
        if k:
            by_pref[k] = f
    rows = con.execute("SELECT id, prov, city FROM listings ORDER BY id").fetchall()
    listing_prefs = {_pref_key(r["prov"], r["city"]) for r in rows}
    rep = {"prefectures": len(by_pref), "listings": 0, "matched": 0,
           "unmatched_pref": sorted(set(by_pref) - listing_prefs)}
    for r in rows:
        pk = _pref_key(r["prov"], r["city"])
        f = by_pref.get(pk)
        if not f:
            continue
        obj = {k: f[k] for k in (
            "prefKey", "popCensus7", "popCensus6", "popChangePct", "outflow",
            "aging65Plus", "aging60Plus", "headline", "sources", "notes") if k in f}
        obj["prefKey"] = pk
        if not dry_run:
            con.execute("UPDATE listings SET demographics_local=? WHERE id=?",
                        (json.dumps(obj, ensure_ascii=False), r["id"]))
        rep["listings"] += 1
        rep["matched"] += 1
    if not dry_run:
        con.commit()
    log(f"demographics-merge: {rep['listings']} listing(s) ← {rep['prefectures']} prefecture(s)")
    return rep


# ---------------------------------------------------------------------------
# Tier-3 hospital merge — research findings → poi.category='hospital_tier3'
# ---------------------------------------------------------------------------
_TIER3_MAX_KM = 80.0


def merge_hospital_tier3(con, findings, log, dry_run=False, max_km=_TIER3_MAX_KM):
    """Apply per-listing 三甲 hospital research to poi.hospital_tier3.

    finding = {id, hospital_name, hospital_lat, hospital_lng, dist_km?,
               confidence:'high'|'med', hospital_source?, sources?, notes?}"""
    rep = {"applied": 0, "skipped": 0, "rejected": 0, "dry_run": dry_run}
    for f in findings:
        lid = f.get("id")
        conf = (f.get("confidence") or "").lower()
        if lid is None or conf not in ("high", "med"):
            rep["skipped"] += 1
            continue
        row = con.execute("SELECT lat, lng FROM listings WHERE id=?", (lid,)).fetchone()
        if not row or row["lat"] is None or row["lng"] is None:
            rep["skipped"] += 1
            continue
        hlat, hlng = f.get("hospital_lat"), f.get("hospital_lng")
        if hlat is None or hlng is None:
            rep["skipped"] += 1
            continue
        # This list and the general hospital index are independent sources.
        # A closer general pin cannot establish a name, position or grade here.
        name = str(f.get("hospital_name") or "").strip()
        try:
            hlat, hlng = float(hlat), float(hlng)
        except (TypeError, ValueError):
            rep["rejected"] += 1
            continue
        if not name or not (-90 <= hlat <= 90 and -180 <= hlng <= 180):
            rep["rejected"] += 1
            continue
        dist = haversine(row["lat"], row["lng"], hlat, hlng)
        if dist < 0.05:  # Coincident at the published 0.1 km precision.
            rep["rejected"] += 1
            continue
        if dist > max_km:
            rep["rejected"] += 1
            log(f"  ! id{lid} reject tier3 {dist:.1f}km > {max_km}km")
            continue
        existing = con.execute(
            "SELECT dist_km FROM poi WHERE listing_id=? AND category='hospital_tier3'", (lid,)).fetchone()
        if existing and existing["dist_km"] is not None and dist >= float(existing["dist_km"]):
            rep["skipped"] += 1
            continue
        if not dry_run:
            con.execute(
                "INSERT OR REPLACE INTO poi (listing_id,category,name,lat,lng,dist_km,source,subtype) "
                "VALUES (?,?,?,?,?,?,'research','tier3')",
                (lid, "hospital_tier3", name, round(hlat, 5), round(hlng, 5), round(dist, 1)))
        rep["applied"] += 1
        log(f"  ✓ id{lid} tier3 {name[:28]} → {dist:.1f}km ({conf})")
    if not dry_run:
        con.commit()
    return rep


# ---------------------------------------------------------------------------
# Property import — manual 产权 / 顶楼 / 物业费 on ingest
# ---------------------------------------------------------------------------
def import_property_rows(con, rows, log, dry_run=False):
    """Upsert property columns from CSV rows. id required."""
    rep = {"set": 0, "rejected": [], "dry_run": dry_run}
    for raw in rows:
        lid = raw.get("id")
        try:
            lid = int(lid)
        except (TypeError, ValueError):
            rep["rejected"].append({"id": lid, "why": "bad-id"})
            continue
        if not con.execute("SELECT 1 FROM listings WHERE id=?", (lid,)).fetchone():
            rep["rejected"].append({"id": lid, "why": "missing-listing"})
            continue
        rights = (raw.get("property_rights") or "").strip() or None
        if rights and rights not in _PROPERTY_RIGHTS:
            rep["rejected"].append({"id": lid, "why": "bad-rights", "val": rights})
            continue
        top = raw.get("is_top_floor")
        if top not in (None, "", "null"):
            top = 1 if str(top).strip() in ("1", "true", "True", "yes") else 0
        else:
            top = None
        fee = raw.get("property_fee_yuan")
        fee = float(fee) if fee not in (None, "", "null") else None
        xcq = raw.get("xiaochanquan")
        if xcq not in (None, "", "null"):
            xcq = 1 if str(xcq).strip() in ("1", "true", "True", "yes") else 0
        elif rights == "小产权":
            xcq = 1
        else:
            xcq = None
        if not dry_run:
            con.execute(
                "UPDATE listings SET property_rights=?, is_top_floor=?, "
                "property_fee_yuan=?, xiaochanquan=? WHERE id=?",
                (rights, top, fee, xcq, lid))
        rep["set"] += 1
    if not dry_run:
        con.commit()
    log(f"property-import: {rep['set']} row(s)")
    return rep


def refresh_refined_pois(con, log):
    """A research location refine moves the anchor, so its previously-baked OSM
    POIs (computed vs the old coords) go stale. Recompute them against the new
    location: offline airport/coast always; Overpass metro/train/hospital/mall
    only where the existing row is NOT research-sourced (verified names stay)."""
    rows = con.execute("SELECT id, prov, lat, lng FROM listings "
                       "WHERE geo_source='research' AND lat IS NOT NULL ORDER BY id").fetchall()
    log(f"refresh: recomputing POIs for {len(rows)} research-refined listing(s)…")
    for r in rows:
        lat, lng = r["lat"], r["lng"]
        airports, coast = _load_airports(r["prov"]), _load_coast(r["prov"])
        ap, apd = nearest_airport(lat, lng, airports)
        if ap:
            con.execute("INSERT OR REPLACE INTO poi (listing_id,category,name,lat,lng,dist_km,source) "
                        "VALUES (?,?,?,?,?,?,'osm')",
                        (r["id"], "airport", ap["name"] + (f' ({ap["iata"]})' if ap["iata"] else ""),
                         ap["lat"], ap["lng"], round(apd, 1)))
        con.execute("INSERT OR REPLACE INTO poi (listing_id,category,name,lat,lng,dist_km,source) "
                    "VALUES (?,?,?,NULL,NULL,?,'osm')",
                    (r["id"], "coast", "最近海岸线", round(coast_km(lat, lng, coast), 1)))
        data = _overpass(lat, lng)
        if data is not None:
            for cat, item in _nearest_from_overpass(data, lat, lng).items():
                cur = con.execute("SELECT source, dist_km FROM poi WHERE listing_id=? AND category=?",
                                  (r["id"], cat)).fetchone()
                if cur and cur[0] == "research":   # preserve verified research POI
                    continue
                if cur and cur[1] is not None and cur[1] >= _POI_REFIX_KM.get(cat, 0):
                    continue
                nm, plat, plng, d, sub = _poi_row(item)
                con.execute("INSERT OR REPLACE INTO poi (listing_id,category,name,lat,lng,dist_km,source,subtype) "
                            "VALUES (?,?,?,?,?,?,'osm',?)", (r["id"], cat, nm, plat, plng, round(d, 1), sub))
        time.sleep(1.5)
    con.commit()
    log("refresh done")


# ---------------------------------------------------------------------------
# City-accuracy verification — reverse-geocode each listing, flag wrong-city.
# The geocode step only validates the *province* (it keeps the first of the top-5
# hits whose address matches the expected prov), so a same-province wrong-city hit
# (e.g. a 芜湖 listing latching onto a 合肥 district) slips through. This sweep
# reverse-geocodes the stored (lat,lng) and checks the actual admin region contains
# the stated 地级市 / 省. Cached so re-runs are cheap.
# ---------------------------------------------------------------------------
_REVGEO_CACHE = ROOT / "data" / "research" / ".revgeo_cache.json"
_ADMIN_SUFFIXES = ("朝鲜族自治州", "哈萨克自治州", "蒙古自治州", "回族自治州", "壮族自治州",
                   "土家族苗族自治州", "布依族苗族自治州", "傣族景颇族自治州", "彝族自治州",
                   "自治州", "自治县", "地区", "盟", "市", "州", "区", "县")


def _admin_stem(name: str) -> str:
    """Strip a trailing admin suffix (市/州/区/县/盟/地区/自治州…) to a matchable core."""
    name = (name or "").strip()
    for suf in _ADMIN_SUFFIXES:
        if name.endswith(suf) and len(name) > len(suf):
            return name[: -len(suf)]
    return name


def reverse_geocode(lat, lng, zoom=10, timeout=25):
    """Nominatim reverse → parsed JSON (with an `address` dict) or None. Caller paces ≥1s."""
    url = "https://nominatim.openstreetmap.org/reverse?" + urllib.parse.urlencode(
        {"lat": lat, "lon": lng, "format": "jsonv2", "zoom": zoom,
         "addressdetails": 1, "accept-language": "zh"})
    for i in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=timeout, context=_SSL) as r:
                return json.loads(r.read().decode())
        except urllib.error.HTTPError as e:
            time.sleep((8 if e.code == 429 else 3) * (i + 1))
        except Exception:  # noqa: BLE001
            time.sleep(3 * (i + 1))
    return None


def verify_cities(con, log, ids=None, refresh=False, write=True, pace=1.2):
    """Reverse-geocode every mainland geocoded listing and flag any whose actual admin
    region (per Nominatim) does NOT contain its stated 省 or 地级市. Returns the list of
    mismatch dicts; also writes them to data/research/_city_mismatch.json when any are
    found. Reverse results are cached to data/research/.revgeo_cache.json so re-runs only
    query coords not seen before (e.g. a freshly-added batch).

    ids: optional iterable to restrict the check (e.g. a just-imported batch). None = all.
    """
    cache = {}
    if _REVGEO_CACHE.exists():
        try:
            cache = json.loads(_REVGEO_CACHE.read_text())
        except Exception:  # noqa: BLE001
            cache = {}
    where = "prov NOT IN ('香港','台湾','California','澳洲') AND lat IS NOT NULL"
    params: list = []
    if ids:
        where += " AND id IN (%s)" % ",".join("?" * len(ids))
        params = list(ids)
    rows = con.execute(
        f"SELECT id, loc, prov, city, dist, lat, lng, geo_label FROM listings WHERE {where} ORDER BY id",
        params).fetchall()
    mism, errs, checked = [], [], 0
    for r in rows:
        key = f"{r['lat']:.5f},{r['lng']:.5f}"
        d = cache.get(key)
        if d is None or refresh:
            d = reverse_geocode(r["lat"], r["lng"])
            if d is not None:
                cache[key] = d
                _REVGEO_CACHE.parent.mkdir(parents=True, exist_ok=True)
                _REVGEO_CACHE.write_text(json.dumps(cache, ensure_ascii=False))
                time.sleep(pace)
        checked += 1
        if not d:
            errs.append(r["id"])
            continue
        addr = d.get("address", {}) or {}
        blob = " ".join(str(v) for v in addr.values()) + " " + (d.get("display_name") or "")
        pref = _admin_stem((r["city"] or "").split("-")[0])
        prov_s = _admin_stem(r["prov"])
        prov_ok = (r["prov"] in blob) or (bool(prov_s) and prov_s in blob)
        city_ok = (not pref) or (pref in blob)
        if not (prov_ok and city_ok):
            mism.append({"id": r["id"], "loc": r["loc"], "stated": f"{r['prov']}|{r['city']}",
                         "geo_label": r["geo_label"], "lat": r["lat"], "lng": r["lng"],
                         "actual_state": addr.get("state"),
                         "actual_city": addr.get("city") or addr.get("county") or addr.get("town"),
                         "prov_mismatch": not prov_ok, "city_mismatch": not city_ok,
                         "display": (d.get("display_name") or "")[:100]})
        if checked % 40 == 0 and log:
            log(f"  …{checked}/{len(rows)} reverse-geocoded, {len(mism)} mismatch so far")
    if write and mism:
        out = ROOT / "data" / "research" / "_city_mismatch.json"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(mism, ensure_ascii=False, indent=1))
    if log:
        log(f"city-check: {len(rows)} checked, {len(mism)} city/prov mismatch, {len(errs)} revgeo errors")
        for m in mism:
            tag = ("PROV!" if m["prov_mismatch"] else "") + ("CITY" if m["city_mismatch"] else "")
            log(f"  [{tag}] #{m['id']} {m['loc']} 标称={m['stated']} → 实际 "
                f"{m['actual_state']}/{m['actual_city']} ({m['geo_label']})")
        if errs:
            log(f"  revgeo errors (ids, re-run to retry): {errs}")
    return mism


# ---------------------------------------------------------------------------
# Emit — assemble the enriched JS global from the DB
# ---------------------------------------------------------------------------
def temperature_scope(note, level):
    # A copied value sometimes acquired the same marker on every cache pass.
    # Keep the unabridged provenance in SQLite. Publish the broadest known
    # scope once, without implying a measurement at the destination address.
    note = note or ""
    for phrase, scope in (("同省最近 ERA5", "同省样本"), ("同市", "同市样本"), ("邻近格点", "邻近格点")):
        if phrase in note:
            for separator in ("（同省最近 ERA5", "（同市 ERA5", "；小区坐标回退", "（邻近格点", "（API 限流"):
                note = note.partition(separator)[0]
            return note, scope
    return note, level


def emit_enriched(con):
    """Return {id: {...}} dict of all baked enrichment for build to serialize."""
    out = {}
    data_dir = Path(__file__).resolve().parents[1] / "data"
    reviews = json.loads((data_dir / "price-reviews.json").read_text(encoding="utf-8"))
    areas = json.loads((data_dir / "area-references.json").read_text(encoding="utf-8"))
    with (data_dir / "completion-review.csv").open(encoding="utf-8-sig", newline="") as source:
        years = {entry["listing_id"]: entry for entry in csv.DictReader(source)}
    for r in con.execute("""SELECT id, prov, lat, lng, geo_level, geo_label, geo_source, elevation, daily_climate,
                                   built_year, built_year_src, built_year_approx, hazards_local,
                                   hist_temp_max, hist_temp_min, hist_temp_max_date, hist_temp_min_date,
                                   hist_temp_src, hist_temp_station, hist_temp_note, hist_temp_level,
                                   demographics_local, property_rights, is_top_floor,
                                   property_fee_yuan, xiaochanquan,
                                   pm25_annual, pm25_heating, pm25_year, pm25_src
                            FROM listings WHERE lat IS NOT NULL"""):
        e = {"lat": r["lat"], "lng": r["lng"],
             "geoLevel": r["geo_level"], "geoLabel": r["geo_label"],
             "geoSource": r["geo_source"] or "nominatim"}
        review = reviews.get(str(r["id"]))
        if review:
            e["priceReview"] = review
        entry = areas["records"].get(str(r["id"]))
        if entry and entry.get("point"):
            area = areas["points"][entry["point"]]
            e["areaReference"] = {k: area[k] for k in ("zh", "en", "source", "services", "level")}
            if "station" in area:
                e["areaReference"]["station"] = area["station"]
            else:
                e["areaReference"]["climateFrom"] = entry["climateFrom"]
        elif entry and entry.get("unresolved"):
            e["locationUnverified"] = True
        if r["elevation"] is not None:
            e["elevation"] = r["elevation"]
        if r["hazards_local"]:
            try:
                e["hazard"] = json.loads(r["hazards_local"])
            except Exception:  # noqa: BLE001
                pass
        audit = years.get(str(r["id"]), {})
        if r["built_year"] is not None:
            e["builtYear"] = r["built_year"]
            if audit.get("completion_year") == str(r["built_year"]):
                e["builtYearScope"] = audit["scope"]
            if r["built_year_src"]:
                e["builtYearSrc"] = r["built_year_src"]
            if r["built_year_approx"]:
                e["builtYearApprox"] = True
            elif r["built_year_approx"] is None:
                e["builtYearUnrated"] = True
        elif audit.get("reason"):
            e["yearReview"] = audit["reason"]
        if r["daily_climate"]:
            try:
                daily = json.loads(r["daily_climate"])
                # Coastal overseas / HK / TW: skip record-heat supplement — grid-cell
                # hist max (34–45 °C) vs smoothed normals (28–32 °C) steals mild
                # shoulder-season comfort days as false heat extremes. CA recomputes
                # from smoothed curve only; HK/TW keep DB unsmoothed-baked flags.
                if r["prov"] in _RECORD_HEAT_SKIP_PROV:
                    if r["prov"] in _OVERSEAS_PROV:
                        climate_daily_recompute_from_curve(daily)
                    daily.pop("recordHeatSupplement", None)
                else:
                    apply_record_heat_to_daily(daily, r["hist_temp_max"])
                e["daily"] = daily
            except Exception:  # noqa: BLE001
                pass
        if r["hist_temp_max"] is not None:
            e["histTempMax"] = r["hist_temp_max"]
        if r["hist_temp_min"] is not None:
            e["histTempMin"] = r["hist_temp_min"]
        if r["hist_temp_max_date"]:
            e["histTempMaxDate"] = r["hist_temp_max_date"]
        if r["hist_temp_min_date"]:
            e["histTempMinDate"] = r["hist_temp_min_date"]
        if r["hist_temp_src"]:
            e["histTempSrc"] = r["hist_temp_src"]
        if r["hist_temp_station"]:
            e["histTempStation"] = r["hist_temp_station"]
        note, scope = temperature_scope(r["hist_temp_note"], r["hist_temp_level"])
        if note:
            e["histTempNote"] = note
        if scope:
            e["histTempLevel"] = scope
        if r["demographics_local"]:
            try:
                e["demographics"] = json.loads(r["demographics_local"])
            except Exception:  # noqa: BLE001
                pass
        if r["property_rights"]:
            e["propertyRights"] = r["property_rights"]
        if r["is_top_floor"] is not None:
            e["isTopFloor"] = bool(r["is_top_floor"])
        if r["property_fee_yuan"] is not None:
            e["propertyFeeYuan"] = r["property_fee_yuan"]
        if r["xiaochanquan"]:
            e["xiaochanquan"] = True
        if r["pm25_annual"] is not None:
            e["pm25Annual"] = r["pm25_annual"]
        if r["pm25_heating"] is not None:
            e["pm25Heating"] = r["pm25_heating"]
        if r["pm25_year"] is not None:
            e["pm25Year"] = r["pm25_year"]
        if r["pm25_src"]:
            e["pm25Src"] = r["pm25_src"]
        out[r["id"]] = e
    if con.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='pm25_history'").fetchone():
        for item in con.execute("SELECT listing_id, first_year, annual_values FROM pm25_history"):
            target = out.get(item["listing_id"])
            if target is not None:
                target["pm25History"] = {
                    "start": item["first_year"], "annual": json.loads(item["annual_values"]),
                }
    for r in con.execute("SELECT listing_id, month, tmean, tmax, tmin, precip FROM climate ORDER BY listing_id, month"):
        e = out.get(r["listing_id"])
        if e is None:
            continue
        e.setdefault("climate", {})[r["month"]] = [r["tmean"], r["tmax"], r["tmin"], r["precip"]]
    for r in con.execute("SELECT listing_id, category, name, lat, lng, dist_km, source, subtype FROM poi"):
        e = out.get(r["listing_id"])
        if e is None:
            continue
        row = {"name": r["name"], "lat": r["lat"], "lng": r["lng"],
               "distKm": r["dist_km"], "source": r["source"] or "osm"}
        if r["subtype"]:
            row["trainKind"] = r["subtype"]  # 'highspeed' | 'regular' (train only)
        e.setdefault("pois", {})[r["category"]] = row
    for e in out.values():
        pois = e.get("pois")
        if not pois or pois.get("hsr"):
            continue
        t = pois.get("train")
        if t and t.get("trainKind") == "highspeed" and t.get("distKm") is not None:
            pois["hsr"] = dict(t)
    for r in con.execute("SELECT listing_id, coast_km, seismic_band, typhoon, summary FROM risk"):
        e = out.get(r["listing_id"])
        if e is None:
            continue
        e["risk"] = {"coastKm": r["coast_km"], "seismic": r["seismic_band"],
                     "typhoon": r["typhoon"], "summary": r["summary"]}
    return out


# ---------------------------------------------------------------------------
# Emit — city + national policy globals (window.CITY_POLICY / window.NATIONAL_POLICY)
# ---------------------------------------------------------------------------
_PROV_SUFFIXES = ("维吾尔自治区", "壮族自治区", "回族自治区", "自治区", "省", "市")
_PREF_SUFFIXES = ("朝鲜族自治州", "哈萨克自治州", "自治州", "地区", "盟", "州", "市", "区", "县")


def norm_prov(p: str) -> str:
    """Province full name → DB short form: 山东省→山东, 宁夏回族自治区→宁夏, 内蒙古→内蒙古."""
    p = (p or "").strip()
    for suf in _PROV_SUFFIXES:
        if p.endswith(suf) and len(p) > len(suf):
            return p[: -len(suf)]
    return p


def _pref_stem(s: str) -> str:
    """Prefecture stem for fuzzy match: 延边朝鲜族自治州→延边, 延边州→延边, 长春市→长春."""
    s = (s or "").strip()
    for suf in _PREF_SUFFIXES:
        if s.endswith(suf) and len(s) > len(suf):
            return s[: -len(suf)]
    return s


def _resolve_pref_key(prov: str, city: str, cand: dict):
    """Map a raw DB (prov, city) to a 'prov|prefecture' key. cand = {prefecture: key}.

    Ladder: exact prefecture == city.split('-')[0]  →  whole city  →  stem equality.
    DB cities are '地级市-区县' (威海市-荣成市) or bare (南通市); the prefecture is the
    part before '-'. Stem match catches 延边州-龙井市 → 延边朝鲜族自治州."""
    guess = city.split("-")[0]
    if guess in cand:
        return cand[guess]
    if city in cand:
        return cand[city]
    gstem = _pref_stem(guess)
    for pref, key in cand.items():
        if gstem and _pref_stem(pref) == gstem:
            return key
    return None


def publish_policy_field(field, value):
    """Never promote unresolved, inferred, undated or source-free claims to facts.

    SQLite retains the archived inputs for review. Historical national mortgage
    floors copied into local rows cannot establish city-specific loan terms.
    """
    if not isinstance(value, dict) or value.get("confidence") not in {"high", "med"}:
        return False
    if (value.get("_verify") or {}).get("verdict") in {
            "contradicted", "unsupported", "unverifiable"}:
        return False
    if not value.get("as_of"):
        return False
    url = urllib.parse.urlsplit(value.get("source_url") or "")
    if url.scheme not in ("http", "https") or not url.hostname:
        return False
    # A department homepage does not establish a specific policy or its absence.
    if not url.query and url.path.rstrip("/") in ("", "/index.html", "/index.htm"):
        return False
    if field == "loan_policy" and not value.get("checked"):
        return False
    return True


def regional_loan_floors():
    """Dated, cited regional floors. A city-specific review always wins."""
    path = ROOT / "data" / "province-loan-floors.csv"
    out = {}
    with path.open(encoding="utf-8", newline="") as source:
        for row in csv.DictReader(source):
            prov = row["province"]
            second = row["second_down_pct"]
            record = {
                "as_of": row["as_of"], "checked": row["checked"], "confidence": "med",
                "source_url": row["source_url"], "scope": prov,
                "first_down_pct": float(row["first_down_pct"]),
                "second_down_pct": float(second) if second else None,
            }
            if prov in out or not publish_policy_field("loan_policy", record):
                raise ValueError(f"Invalid or duplicate provincial loan floor for {prov}")
            out[prov] = (record, row["exclude"].split("|"))
    return out


# Historical notices list several administrative levels. Keep the exact area
# and industry restriction rather than assigning a whole prefecture a flag.
RESOURCE_NOTICES = {
    1: ("2008-03-17", "https://zfxxgk.ndrc.gov.cn/web/iteminfo.jsp?id=811"),
    2: ("2009-03-02", "https://zfxxgk.ndrc.gov.cn/web/iteminfo.jsp?id=807"),
    3: ("2011-11-11", "https://zfxxgk.ndrc.gov.cn/web/iteminfo.jsp?id=19540"),
}
RESOURCE_SUMMARY = "https://www.ndrc.gov.cn/fggz/dqzx/zyxdqzxfz/201111/t20111115_1083991.html"


def resource_notices():
    by_region, seen, counts = {}, set(), {1: 0, 2: 0, 3: 0}
    path = ROOT / "data" / "resource-areas.csv"
    with path.open(encoding="utf-8", newline="") as source:
        for row in csv.DictReader(source):
            batch, scope = int(row["batch"]), row["scope"]
            region = row["province"] + "|" + row["prefecture"]
            identity = (row["province"], row["listed_name"])
            if (batch not in RESOURCE_NOTICES or identity in seen or not all(row.values())
                    or scope not in {"area", "part", "forestry"}
                    or (scope == "area" and row["listed_name"] != row["prefecture"])
                    or (scope == "part" and row["listed_name"] == row["prefecture"])):
                raise ValueError(f"Invalid resource area {identity}")
            seen.add(identity)
            counts[batch] += 1
            issued, url = RESOURCE_NOTICES[batch]
            by_region.setdefault(region, []).append({
                "batch": batch, "scope": scope, "name": row["listed_name"],
                "name_en": row["listed_name_en"], "as_of": issued, "source_url": url,
            })
    if counts != {1: 12, 2: 32, 3: 25}:
        raise ValueError("Incomplete NDRC resource lists")
    return by_region


def resource_record(names):
    level = ("area" if any(item["scope"] == "area" for item in names) else
             "part" if any(item["scope"] == "part" for item in names) else
             "forestry" if names else "absent")
    return {"level": level, "entries": names, "confidence": "high",
            "checked": "2026-12-30", "as_of": names[-1]["as_of"] if names else "2011-11-15",
            "source_url": names[-1]["source_url"] if names else RESOURCE_SUMMARY}


def census_records():
    """Read a matched pair of censuses. The district and base year travel together."""
    records = {}
    path = ROOT / "data" / "census-areas.csv"
    with path.open(encoding="utf-8", newline="") as source:
        for row in csv.DictReader(source):
            key = row["region"]
            earlier, later = int(row["pop_2010"]), int(row["pop_2020"])
            age = float(row["aging_65plus_pct"])
            if (not key or key in records or key.count("|") != 1 or min(earlier, later) <= 0
                    or not 0 < age < 100 or row["basis"] not in {"published", "reference", "delta", "rebased"}
                    or bool(row["note"]) != bool(row["note_en"])
                    or (row["basis"] in {"delta", "rebased"} and not row["note"])
                    or datetime.strptime(row["checked"], "%Y-%m-%d").year < 2021):
                raise ValueError(f"Inconsistent census row for {key}")
            record = {
                "as_of": "2020-11", "checked": row["checked"], "confidence": row["confidence"],
                "pop_2010": earlier, "pop_2020": later, "aging_65plus_pct": age,
                "change_pct": round((later / earlier - 1) * 100, 2), "basis": row["basis"],
                "source_2010": row["source_2010"], "source_url": row["source_url"],
                "source_age": row["source_age"],
            }
            for col in ("scope", "note", "note_en"):
                if row[col]:
                    record[col] = row[col]
            for col in ("source_2010", "source_url", "source_age"):
                url = row[col]
                if not publish_policy_field("population", {**record, "source_url": url}) or url.count("#") > 1:
                    raise ValueError(f"Missing or invalid {col} for {key}")
            records[key] = record
    return records


def emit_city_policy(con):
    """Return {asOf, byPref, locIndex} for build to serialize as window.CITY_POLICY.

    byPref:   {"<prov>|<prefecture>": {prefecture, locNames, asOf, ...policyFields}}
    locIndex: {"<prov>|<rawCityString>": "<prov>|<prefecture>"} so the frontend can
              resolve an exact listing.city first, falling back to city.split('-')[0].
    """
    floors = regional_loan_floors()
    by_pref, loc_index, as_of_max = {}, {}, None
    for r in con.execute("SELECT prov, prefecture, loc_names, data, as_of FROM city_policy"):
        key = f"{r['prov']}|{r['prefecture']}"
        try:
            data = json.loads(r["data"]) if r["data"] else {}
        except Exception:  # noqa: BLE001
            data = {}
        try:
            loc_names = json.loads(r["loc_names"]) if r["loc_names"] else []
        except Exception:  # noqa: BLE001
            loc_names = []
        entry = {"prefecture": r["prefecture"], "locNames": loc_names}
        if r["as_of"]:
            entry["asOf"] = r["as_of"]
            as_of_max = max(as_of_max, r["as_of"]) if as_of_max else r["as_of"]
        entry.update({field: value for field, value in data.items()
                      if publish_policy_field(field, value)})
        if prov_floor := floors.get(r["prov"]):
            loan, excluded = prov_floor
            if r["prefecture"] not in excluded:
                existing = entry.get("loan_policy")
                if not existing or existing.get("source_url") == loan["source_url"]:
                    entry["loan_policy"] = loan
        by_pref[key] = entry
        for ln in loc_names:
            loc_index[f"{r['prov']}|{ln}"] = key
    # Complete the index against the actual listings so EVERY (prov, city) resolves to a
    # prefecture even when the researcher's loc_names were sloppy (南通 vs 南通市) or the
    # prefecture name differs from the DB prefix (延边朝鲜族自治州 vs 延边州). Logged gaps
    # in build mean a listing genuinely has no policy row yet.
    cand_by_prov = {}
    for key in by_pref:
        prov, pref = key.split("|", 1)
        cand_by_prov.setdefault(prov, {})[pref] = key
    unresolved = []
    for prov, city in con.execute("SELECT DISTINCT prov, city FROM listings"):
        k = f"{prov}|{city}"
        if k in loc_index:
            continue
        hit = _resolve_pref_key(prov, city, cand_by_prov.get(prov, {}))
        if hit:
            loc_index[k] = hit
        elif prov in floors and city.split("-")[0] not in floors[prov][1]:
            # Only the provincial floor applies. Do not infer purchase restrictions,
            # grants or census data from nearby districts. Local census data follows below.
            pref = city.split("-")[0]
            key = f"{prov}|{pref}"
            entry = by_pref.setdefault(key, {"prefecture": pref, "locNames": [],
                                             "loan_policy": floors[prov][0]})
            entry["locNames"].append(city)
            loc_index[k] = key
        elif prov in cand_by_prov:  # mainland prov we researched, but this city didn't map
            unresolved.append(k)
    names = resource_notices()
    census = census_records()
    if census.keys() != by_pref.keys():
        raise ValueError(f"Review census geography for {sorted(census.keys() ^ by_pref.keys())}")
    for key, entry in by_pref.items():
        entry["population"] = census[key]
        entry["resource_exhausted"] = resource_record(names.get(key, []))
    out = {"byPref": by_pref, "locIndex": loc_index,
           "resourceNotices": [{"as_of": date, "source_url": url}
                               for date, url in RESOURCE_NOTICES.values()]}
    if as_of_max:
        out["asOf"] = as_of_max
    if unresolved:
        out["_unresolved"] = sorted(unresolved)
    return out


def emit_national_policy(con):
    """Return {topic: {key_facts, value_struct, source_url, as_of, confidence}}."""
    out = {}
    for r in con.execute("SELECT topic, data FROM national_policy"):
        try:
            out[r["topic"]] = json.loads(r["data"]) if r["data"] else {}
        except Exception:  # noqa: BLE001
            out[r["topic"]] = {}
    return out
