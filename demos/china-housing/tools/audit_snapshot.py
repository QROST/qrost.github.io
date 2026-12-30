#!/usr/bin/env python3
"""Offline snapshot checks for the housing atlas, including the generated JS.

Run after a completed build. This checks internal consistency and source
coverage. Availability, actual sale prices and legal eligibility cannot be
established by this test. Review thresholds when adding a new snapshot.
"""
from __future__ import annotations

import csv
import math
import sqlite3
from datetime import date
from urllib.parse import urlsplit

import enrich
import manage

REVIEWED = date(2026, 12, 30)


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def web_link(value):
    url = urlsplit(value or "")
    return (url.scheme in ("https", "http") and bool(url.hostname)
            and (bool(url.query) or url.path.rstrip("/") not in ("", "/index.html", "/index.htm")))


def same(path, generated):
    require(path.read_text(encoding="utf-8") == generated,
            f"{path.name} is stale. Rebuild from housing.db and the regional CSV.")


def audit(db):
    require(db.execute("PRAGMA integrity_check").fetchone()[0] == "ok", "SQLite integrity")
    require(not db.execute("PRAGMA foreign_key_check").fetchall(), "orphaned foreign keys")
    rows = manage.fetch_all(db)
    indexed = {row["id"]: row for row in rows}
    require(len(rows) == len(indexed) == 392, "Unexpected primary snapshot size")
    with manage.CSV_PATH.open(encoding="utf-8-sig", newline="") as source:
        mirror = [manage.coerce_row(row) for row in csv.DictReader(source)]
    require(rows == mirror, "CSV differs from SQLite")
    same(manage.JS_PATH, manage.render_js(rows))
    enriched = enrich.emit_enriched(db)
    require({int(k) for k in enriched} == set(indexed), "Enrichment ID mismatch")
    same(manage.ENR_PATH, manage.render_enriched(enriched))
    for row in rows:
        for field in ("area", "priceWan", "rent"):
            val = row[field]
            require(math.isfinite(val) and (val > 0 or (field == "rent" and val == 0)),
                    f"Nonpositive price/area or negative rent {row['id']}")
        require(date.fromisoformat(row['updated'] + '-01') <= REVIEWED, "Unexpected record month")
    scopes = {"同省样本": 0, "同市样本": 0, "邻近格点": 0}
    for entry in enriched.values():
        scope = entry.get("histTempLevel")
        if scope in scopes:
            scopes[scope] += 1
        note = entry.get("histTempNote", "")
        require(not any(word in note for word in ("格点复用", "API 限流", "已烘焙", "样本复用")),
                "Repeated temperature source text")
    require(list(scopes.values()) == [6, 6, 130], "Temperature proxy coverage")
    print("Temperature proxies", scopes)
    # Six aligned annual grids. A masked cell stays empty, without copying a
    # neighboring cell, a historic estimate or a different address.
    pm_counts = {"covered": 0, "masked": 0, "outside": 0}
    for row in rows:
        e = enriched[row["id"]] if row["id"] in enriched else enriched[str(row["id"])]
        series = e.get("pm25History")
        if row["prov"] in {"California", "澳洲"}:
            require(series is None and "pm25Annual" not in e, "Out-of-grid listing")
            pm_counts["outside"] += 1
            continue
        require(series and series["start"] == 2020 and len(series["annual"]) == 6,
                f"Air quality period {row['id']}")
        years = series["annual"]
        if years[-1] is None:
            require(all(n is None for n in years) and "pm25Annual" not in e and "pm25Heating" not in e,
                    f"Masked air cell {row['id']}")
            pm_counts["masked"] += 1
        else:
            require(e.get("pm25Year") == 2025 and "21770406" in e["pm25Src"] and
                    e["pm25Annual"] == years[-1] and 0 < e["pm25Heating"] < 500 and
                    all(v is not None and 0 < v < 500 for v in years), f"Air quality sample {row['id']}")
            pm_counts["covered"] += 1
    require(pm_counts == {"covered": 367, "masked": 19, "outside": 6}, "PM2.5 coverage changed")
    print(f"CHAP 2020–2025 • {pm_counts}")
    visible = [r for r in rows if not manage.is_default_hidden(r)]
    require((len(visible), len({r["prov"] for r in visible})) == (249, 26), "Visible totals")
    lo, hi = min(r["updated"] for r in visible), max(r["updated"] for r in visible)
    require(f"{lo} ~ {hi}" in manage.HTML_PATH.read_text(encoding="utf-8"), "Hero date range")
    withheld = {r[0] for r in db.execute("SELECT listing_id FROM withheld_rents")}
    require(withheld == {1, 2, 24, 29, 57, 214, 221, 258, 270, 334, 335, 336, 344, 345, 347, 349, 354, 359}, "Check the withheld-rent register")
    require({r["id"] for r in rows if not r["rent"]} == withheld | {397}, "Check missing rents")
    require(all(indexed[i]["updated"] == "2024-06" for i in (322, 323, 324)), "Report month")
    require(db.execute("SELECT xiaochanquan FROM listings WHERE id=322").fetchone()[0],
            "Missing no-title flag")
    print(f"{len(rows)} rows • {len(visible)} in default view ({lo} to {hi}) • "
          f"{len(withheld)} rents quarantined, one missing")

    offers = enrich.emit_offers(db)
    same(manage.OFFERS_PATH, manage.render_offers(offers))
    same(manage.DATED_OFFERS_PATH, manage.render_dated_offers(offers))
    reviewed = {int(k): v["priceReview"] for k, v in enriched.items() if "priceReview" in v}
    require(set(reviewed) == withheld | {403, 404}, "Review coverage changed")
    for k, review in reviewed.items():
        require(web_link(review["url"]) and review["zh"] and review["en"], f"Missing source for {k}")
    dated, seen = [], set()
    evidence = {"page": 0, "index": 0}
    for key, records in offers.items():
        require(int(key) in indexed, f"Unmatched offer {key}")
        for o in records:
            url = o["sourceUrl"]
            require(web_link(url), f"Non-web source for {key}")
            require(o["area"] > 0 and o["priceWan"] > 0 and
                    o["unitPrice"] == round(o["priceWan"] * 10000 / o["area"]),
                    f"Inconsistent unit price {key}")
            if o.get("checked") or o.get("published"):
                day, checked = date.fromisoformat(o["published"]), date.fromisoformat(o["checked"])
                require(day <= checked <= REVIEWED, f"Publication date or review date for {key}")
                require(url not in seen, f"Duplicate individual quote {url}")
                seen.add(url)
                evidence[o['evidence']] += 1
                dated.append((key, day))
            else:
                require(not o.get("evidence"), "Undated record cannot be a checked offer")
    require(evidence == {"page": 234, "index": 186}, "Evidence coverage changed")
    total = sum(map(len, offers.values()))
    require((total, len(offers), len(dated), len({k for k, _ in dated})) == (468, 195, 420, 193),
            "Quote coverage changed")
    print(f"{total} supplemental asks • {len(dated)} dated, {total - len(dated)} archived • "
          f"latest post {max(d for _, d in dated)}")

    city, national = enrich.emit_city_policy(db), enrich.emit_national_policy(db)
    same(manage.POLICY_PATH, manage.render_policy(city, national))
    require(len(national) == 12, "National topic coverage")
    for topic, data in national.items():
        require(len(data["key_facts"]) == len(data["facts_en"]) and
                data.get("as_of") and web_link(data.get("source_url")) and
                date.fromisoformat(data["checked"]) <= REVIEWED, f"National topic {topic}")
    require(national["LPR"]["value_struct"]["fiveYearPlus"] == 3.5, "LPR")
    require(national["首付"]["value_struct"]["minimumPct"] == 15, "National minimum")
    require(national["契税"]["value_struct"]["areaLimit"] == 140, "Deed tax bracket")
    require(not city.get("_unresolved"), "Mainland city mappings")
    mainland = [r for r in rows if r["prov"] not in {"香港", "台湾", "California", "澳洲"}]
    for row in mainland:
        lookup = f"{row['prov']}|{row['city']}"
        entry = city["byPref"][city["locIndex"][lookup]]
        require(entry["loan_policy"]["checked"], f"Missing first-home source for {lookup}")
    fields = 0
    for key, entry in city["byPref"].items():
        for field, val in entry.items():
            if not isinstance(val, dict):
                continue
            require(web_link(val.get("source_url")) and val.get("as_of") and
                    val.get("confidence") in {"med", "high"} and
                    (val.get("_verify") or {}).get("verdict")
                    not in {"contradicted", "unverifiable", "unsupported"}, f"{key} {field}")
            if field == "population" and all(val.get(k) is not None for k in ("pop_2010", "pop_2020", "change_pct")):
                change = (val["pop_2020"] / val["pop_2010"] - 1) * 100
                # Older releases round to a single decimal, newer entries use two.
                tolerance = .01 if val.get("checked") else .11
                require(abs(change - val["change_pct"]) < tolerance, f"Population denominator {key}")
            fields += 1
    print(f"{len(national)} national topics • {len(city['byPref'])} local areas • "
          f"{len(mainland)} mainland samples • {fields} dated, linked fields")


if __name__ == "__main__":
    uri = manage.DB_PATH.resolve().as_uri() + "?mode=ro&immutable=1"
    with sqlite3.connect(uri, uri=True) as db:
        db.row_factory = sqlite3.Row
        audit(db)
