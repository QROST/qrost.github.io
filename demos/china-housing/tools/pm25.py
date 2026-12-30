#!/usr/bin/env python3
"""
china-housing PM2.5 enrichment — ChinaHighPM2.5 (Zenodo 21770406, legacy 6398971).

Samples the 1 km CHAP gridded PM2.5 product at each geocoded listing:
  - pm25_annual   — calendar-year mean (Y1K NetCDF, µg/m³)
  - pm25_heating  — heating-season mean Nov(Y−1)…Mar(Y) (M1K monthly, µg/m³)

Source: Wei et al., RSE 2021 / ACP 2020; WGS-84 lat/lon grid (~0.01°).
Heating season follows the northern municipal heating window (Nov–Mar).

Requires netCDF4 (+ numpy). If missing from the active interpreter, falls back to
tools/.venv (see tools/requirements-pm25.txt).
"""
from __future__ import annotations

import hashlib
import json
import os
import site
import sqlite3
import subprocess
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = Path(os.environ.get('QROST_PM25_CACHE', ROOT / 'data' / 'chinahighpm25'))
VERSION_TAG = "V4"
REF_YEAR = 2025
# Version-pinned Zenodo file digests for the 2020–25 annual and winter layers.
CHECKSUMS = {
    "CHAP_PM2.5_Y1K_2020_V4.nc": "5ff0cdf7630f4d359e24047e4cec6e28",
    "CHAP_PM2.5_Y1K_2021_V4.nc": "6e4bec8415f28f69950b19dbc91b3b7a",
    "CHAP_PM2.5_Y1K_2022_V4.nc": "f484925215022c1c8e415375a5c98f0a",
    "CHAP_PM2.5_Y1K_2023_V4.nc": "0e0c2b4479535e29efb6af5a27b43c2a",
    "CHAP_PM2.5_Y1K_2024_V4.nc": "cb330b15ad3b93887f27e879d52704a9",
    "CHAP_PM2.5_M1K_202411_V4.nc": "03003ff4c34956f3b25155c9103c9660",
    "CHAP_PM2.5_M1K_202412_V4.nc": "6584c8de534326978aafee998888f6a9",
    "CHAP_PM2.5_M1K_202501_V4.nc": "3272e2d17a02e35dfd81cbb1cb74351a",
    "CHAP_PM2.5_M1K_202502_V4.nc": "8290f934e2082d9ada2039cc227eedde",
    "CHAP_PM2.5_M1K_202503_V4.nc": "ce8b43ca54375dc47b1eecc232417668",
    "CHAP_PM2.5_Y1K_2025_V4.nc": "aa2695d43d6d4bee438abb2cf49a85d3",
}


def record(year):
    return "21770406" if year >= 2022 else "6398971"


UA = "CuriousArc-housing/1.0 (+https://qrost.github.io/demos/china-housing/)"
# ChinaHighPM2.5 grid extent (approx; listings outside → null)
_CN_LAT = (15.0, 55.0)
_CN_LNG = (70.0, 137.0)
_HEATING_MONTHS = ((11, -1), (12, -1), (1, 0), (2, 0), (3, 0))  # (month, year offset from REF_YEAR)


def _ensure_numpy_netcdf():
    """Import numpy + netCDF4; inject tools/.venv site-packages if needed."""
    try:
        import numpy as np  # noqa: WPS433
        from netCDF4 import Dataset  # noqa: WPS433
        return np, Dataset
    except ImportError:
        venv = Path(__file__).resolve().parent / ".venv"
        if venv.is_dir():
            for sp in sorted((venv / "lib").glob("python*/site-packages")):
                site.addsitedir(str(sp))
        import numpy as np  # noqa: WPS433
        from netCDF4 import Dataset  # noqa: WPS433
        return np, Dataset


def _zenodo_url(filename: str, year: int) -> str:
    from urllib.parse import quote
    return f"https://zenodo.org/api/records/{record(year)}/files/{quote(filename)}/content"


def _download(url: str, dest: Path, log) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    def verify(p):
        digest = CHECKSUMS.get(dest.name)
        if digest and hashlib.md5(p.read_bytes(), usedforsecurity=False).hexdigest() != digest:
            raise ValueError(f"CHAP file does not match the published digest: {dest.name}")

    if dest.exists() and dest.stat().st_size > 0:
        verify(dest)
        return
    log(f"  download {dest.name} …")
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    part = dest.with_suffix(dest.suffix + ".part")
    with urllib.request.urlopen(req, timeout=600) as r, open(part, "wb") as fh:
        while True:
            chunk = r.read(1 << 20)
            if not chunk:
                break
            fh.write(chunk)
    verify(part)
    part.replace(dest)


def _y1k_path(year: int) -> Path:
    return CACHE / f"CHAP_PM2.5_Y1K_{year}_{VERSION_TAG}.nc"


def _m1k_rar_path(year: int) -> Path:
    return CACHE / f"CHAP_PM2.5_M1K_{year}_{VERSION_TAG}.rar"


def _m1k_nc_path(year: int, month: int) -> Path:
    if year >= 2022:
        return CACHE / f"CHAP_PM2.5_M1K_{year}{month:02d}_{VERSION_TAG}.nc"
    return CACHE / f"m1k_{year}" / f"CHAP_PM2.5_M1K_{year}{month:02d}_{VERSION_TAG}.nc"


def _extract_m1k_month(year: int, month: int, log) -> Path:
    """Ensure one monthly M1K NetCDF exists (extract from year rar via bsdtar)."""
    out = _m1k_nc_path(year, month)
    if year >= 2022:
        _download(_zenodo_url(out.name, year), out, log)
        return out
    if out.exists() and out.stat().st_size > 0:
        return out
    rar = _m1k_rar_path(year)
    member = f"CHAP_PM2.5_M1K_{year}{month:02d}_{VERSION_TAG}.nc"
    _download(_zenodo_url(rar.name, year), rar, log)
    out.parent.mkdir(parents=True, exist_ok=True)
    log(f"  extract {member} from {rar.name}")
    subprocess.run(
        ["bsdtar", "-xf", str(rar), "-C", str(out.parent), member],
        check=True,
        capture_output=True,
    )
    if not out.exists():
        raise FileNotFoundError(f"bsdtar did not produce {out}")
    return out


def _sample_file(path: Path, rows: list) -> dict:
    """Read just the requested cells with one local NetCDF handle per layer."""
    np, Dataset = _ensure_numpy_netcdf()
    result = {}
    with Dataset(path) as ds:
        lats = np.asarray(ds.variables["lat"][:], dtype=float)
        lons = np.asarray(ds.variables["lon"][:], dtype=float)
        var = ds.variables["PM2.5"]
        if var.shape[-2:] != (len(lats), len(lons)):
            raise ValueError("Unexpected CHAP grid dimensions")
        for row in rows:
            lat, lng = row["lat"], row["lng"]
            if not (_CN_LAT[0] <= lat <= _CN_LAT[1] and _CN_LNG[0] <= lng <= _CN_LNG[1]):
                continue
            i = int(np.argmin(np.abs(lats - lat)))
            j = int(np.argmin(np.abs(lons - lng)))
            if max(abs(lats[i] - lat), abs(lons[j] - lng)) > .0051:
                continue  # Never clamp islands outside the grid to a coastal cell.
            raw = var[i, j] if var.ndim == 2 else var[0, i, j]
            if not np.ma.is_masked(raw) and 0 <= float(raw) <= 500:
                result[row["id"]] = round(float(raw), 1)
    return result


def _heating_paths(ref_year: int) -> list[tuple[int, int, Path]]:
    paths = []
    for month, yoff in _HEATING_MONTHS:
        y = ref_year + yoff
        paths.append((y, month, _m1k_nc_path(y, month)))
    return paths


def ensure_cache(ref_year: int, log) -> dict:
    """Download Y1K + M1K rars/months needed for ref_year annual + heating season."""
    if not 2001 <= ref_year <= REF_YEAR:
        raise ValueError(f"A full winter needs a reference year between 2001 and {REF_YEAR}")
    CACHE.mkdir(parents=True, exist_ok=True)
    y1k = _y1k_path(ref_year)
    _download(_zenodo_url(y1k.name, ref_year), y1k, log)
    years_needed = {ref_year + off for _, off in _HEATING_MONTHS}
    for y in sorted(years_needed):
        for month, yoff in _HEATING_MONTHS:
            if ref_year + yoff != y:
                continue
            _extract_m1k_month(y, month, log)
    return {"y1k": y1k, "heating": _heating_paths(ref_year)}


def sample_listings(rows, cache: dict):
    annual = _sample_file(cache["y1k"], rows)
    months = [_sample_file(path, rows) for _, _, path in cache["heating"]]
    if len(months) != 5:
        raise ValueError("A winter comparison requires all five months")
    for row in rows:
        key = row["id"]
        winter = [month[key] for month in months if key in month]
        heating = round(sum(winter) / 5, 1) if len(winter) == 5 else None
        yield key, annual.get(key), heating


def migrate(con: sqlite3.Connection) -> None:
    cols = {r[1] for r in con.execute("PRAGMA table_info(listings)")}
    for col, decl in (
        ("pm25_annual", "REAL"),
        ("pm25_heating", "REAL"),
        ("pm25_year", "INTEGER"),
        ("pm25_src", "TEXT"),
    ):
        if col not in cols:
            con.execute(f"ALTER TABLE listings ADD COLUMN {col} {decl}")
    con.execute("""CREATE TABLE IF NOT EXISTS pm25_history (
        listing_id INTEGER PRIMARY KEY REFERENCES listings(id) ON DELETE CASCADE,
        first_year INTEGER NOT NULL, annual_values TEXT NOT NULL
    )""")
    con.commit()


def pm25_all(
    con: sqlite3.Connection,
    log,
    *,
    year: int = REF_YEAR,
    force: bool = False,
) -> dict:
    """Sample PM2.5 for all geocoded China listings; resumable unless --force."""
    migrate(con)
    _ensure_numpy_netcdf()
    rows = con.execute(
        """SELECT id, lat, lng FROM listings
           WHERE lat IS NOT NULL AND lng IS NOT NULL AND prov NOT IN ('California','澳洲')
           AND (? OR pm25_year IS NOT ? OR pm25_annual IS NULL
                OR id NOT IN (SELECT listing_id FROM pm25_history))""",
        (int(force), year),
    ).fetchall()
    log(f"pm25: {len(rows)} listing(s) to sample (ChinaHighPM2.5 {year}) …")
    cache = ensure_cache(year, log)
    earlier = {}
    if rows and year == REF_YEAR:
        for prior in range(2020, year):
            path = _y1k_path(prior)
            _download(_zenodo_url(path.name, prior), path, log)
            earlier[prior] = _sample_file(path, rows)
    records = "/".join(dict.fromkeys(record(y) for y in [year, year - 1]))
    src = f"Wei et al. · ChinaHighPM2.5 V4 · Zenodo {records} · CC BY 4.0"
    done = miss = 0
    for key, annual, winter in sample_listings(rows, cache):
        if annual is None and winter is None:
            miss += 1
        else:
            done += 1
        history = [layer.get(key) for layer in earlier.values()] + [annual]
        con.execute(
            """INSERT INTO pm25_history (listing_id, first_year, annual_values) VALUES (?, ?, ?)
               ON CONFLICT(listing_id) DO UPDATE SET first_year=excluded.first_year,
               annual_values=excluded.annual_values""",
            (key, year - len(history) + 1, json.dumps(history, separators=(",", ":"))),
        )
        con.execute(
            """UPDATE listings SET pm25_annual=?, pm25_heating=?, pm25_year=?, pm25_src=?
               WHERE id=?""",
            (annual, winter, year if annual is not None or winter is not None else None,
             src if annual is not None or winter is not None else None, key),
        )
    con.commit()
    total = con.execute(
        """SELECT COUNT(*) FROM listings
           WHERE lat IS NOT NULL AND prov NOT IN ('California','澳洲') AND pm25_annual IS NOT NULL"""
    ).fetchone()[0]
    geo_cn = con.execute(
        "SELECT COUNT(*) FROM listings WHERE lat IS NOT NULL AND prov NOT IN ('California','澳洲')"
    ).fetchone()[0]
    rep = {
        "year": year,
        "processed": len(rows),
        "filled": done,
        "missing_grid": miss,
        "coverage": f"{total}/{geo_cn}",
        "cache_dir": str(CACHE.relative_to(ROOT)) if CACHE.is_relative_to(ROOT) else "external",
        "sampling": "nearest 1 km grid cell (WGS-84 lat/lon)",
        "heating_months": "Nov(Y-1), Dec(Y-1), Jan(Y), Feb(Y), Mar(Y)",
    }
    log(f"pm25 done: {done} filled, {miss} off-grid/null this pass; coverage {rep['coverage']}")
    return rep


def dataset_meta() -> dict:
    """Static metadata for README / methodology stub."""
    return {
        "doi": "10.5281/zenodo." + record(REF_YEAR),
        "legacy_doi": "10.5281/zenodo.6398971",
        "zenodo": record(REF_YEAR),
        "product": "ChinaHighPM2.5 CHAP",
        "resolution_km": 1,
        "crs": "WGS-84 geographic (~0.01° lat/lon)",
        "years_zenodo_y1k": list(range(2000, REF_YEAR + 1)),
        "ref_year_default": REF_YEAR,
        "variables": {"annual": "Y1K calendar-year mean", "heating": "M1K mean Nov(Y-1)–Mar(Y)"},
        "units": "µg/m³",
    }
