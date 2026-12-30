#!/usr/bin/env python3
"""Offline snapshot checks for the housing atlas, including the generated JS.

Run after a completed build. This checks internal consistency and source
coverage. Availability, actual sale prices and legal eligibility cannot be
established by this test. Review thresholds when adding a new snapshot.
"""
from __future__ import annotations

import csv
import json
import math
import sqlite3
from datetime import date
from fractions import Fraction
from urllib.parse import urlsplit

import enrich
import manage
import market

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


def hospital_import_check():
    """The tier list must never inherit a nearby general map pin."""
    with sqlite3.connect(":memory:") as sample:
        sample.row_factory = sqlite3.Row
        sample.executescript("""
            CREATE TABLE listings (id, lat, lng);
            INSERT INTO listings VALUES (1, 0, 0);
            CREATE TABLE poi (listing_id,category,name,lat,lng,dist_km,source,subtype,
                              UNIQUE(listing_id,category));
            INSERT INTO poi VALUES (1,'hospital','Local',0.01,0,1.1,'map',null);
        """)
        finding = {"id": 1, "confidence": "high", "hospital_name": "Other",
                   "hospital_lat": .02, "hospital_lng": 0, "dist_km": 0.1}
        result = enrich.merge_hospital_tier3(sample, [finding,
            dict(finding, hospital_lat=0), dict(finding, hospital_lat="nan"),
            dict(finding, hospital_name="")], lambda line: None)
        require(result["applied"] == 1 and result["rejected"] == 3,
                "Hospital import should reject incomplete or coincident pins")
        rows = sample.execute("SELECT name,dist_km FROM poi ORDER BY category").fetchall()
        require([tuple(row) for row in rows] == [("Local", 1.1), ("Other", 2.2)],
                "Imported hospital and general map pin must stay independent")


def audit_rents(listings):
    snapshot = market.build()
    require(market.CHECKED == REVIEWED, "Mismatched dates for rents and sale offers")
    same(market.OUTPUT, market.render(snapshot))
    sites = snapshot["sites"]
    require(len(sites) == 13 and any(s["anchor"] == 249 and s["other"] == 71 for s in sites),
            "Recheck shared map reference points")
    rents = snapshot["rents"]
    ads = [r for group in rents.values() for r in group]
    require((len(ads), len(rents), sum(r["evidence"] == "page" for r in ads)) ==
            (579, 178, 129), "Rental coverage changed")
    require(all(all(a["observed"] >= b["observed"] for a, b in zip(group, group[1:]))
                for group in rents.values()), "Rental ads must be newest first")
    # Check rejection of malformed observations, duplicate URLs with different
    # query parameters and repeated price/area pairs.
    rows = market.rows("dated-rents.csv")
    sample = next(r for r in rows if "m.fang.com/zf/" in r["source_url"])
    indexed = {str(r["id"]): r for r in listings}
    bad = [
        [dict(sample, area="0")], [dict(sample, rent="nan")],
        [dict(sample, checked="2025-01-01")], [dict(sample, date_type="crawl")],
        [dict(sample, evidence="estimate")], [dict(sample, listing_id="99999")],
        [dict(sample, source_url="https://m.fang.com/zf/sh/")],
        [sample, dict(sample, area="99.91", source_url=sample["source_url"].split("?")[0] + "?source_page=7")],
        [sample, dict(sample, source_url="https://m.fang.com/zf/test/3_12345678.html")],
    ]
    for case in bad:
        try:
            market.validated_rents(case, indexed)
        except ValueError:
            continue
        raise ValueError("Rental validator accepted an invalid fixture")
    print(f"{len(ads)} dated rental asks • {len(rents)} samples • "
          f"{snapshot['month']} resale/rent benchmarks and 12 months of observations")


def audit(db):
    hospital_import_check()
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
    with (manage.DB_PATH.parent / "completion-review.csv").open(encoding="utf-8-sig", newline="") as fp:
        entries = list(csv.DictReader(fp))
    register = {e["listing_id"]: e for e in entries}
    review = {k: e for k, e in register.items() if e["scope"] == "held"}
    require(len(entries) == len(register) == 392 and {int(i) for i in register} == set(indexed),
            "Check archive coverage and duplicate IDs")
    require(sum(bool(e["previous_year"]) for e in entries) == 367, "Check original year coverage")
    permitted = {"phase", "source", "nearby", "location", "presale", "event",
                 "acceptance", "conflict", "indirect"}
    completion = {str(r[0]): r[1:] for r in db.execute(
        "SELECT id, built_year, built_year_src, built_year_approx FROM listings")}
    for key, (year, source, approx) in completion.items():
        ui = enriched.get(key) or enriched.get(int(key))
        entry = register[key]
        require(entry["reviewed_on"] == REVIEWED.isoformat()
                and entry["completion_year"] == (str(year) if year else "")
                and entry["source_url"] == (source or ""), f"Year audit mismatch #{key}")
        require(not entry["lead_url"] or (year is None and web_link(entry["lead_url"])),
                f"A contextual reference must remain separate #{key}")
        if key in review:
            require(entry["reason"] in permitted and entry["review_basis"] in {"A", "P", "B", "C", "D"}
                    and ui.get("yearReview") == review[key]["reason"] and year is None,
                    f"Check held completion date #{key}")
        elif year is None:
            require(entry["scope"] == "unknown" and not entry["review_basis"] and
                    not entry["previous_year"] and not entry["reason"] and "yearReview" not in ui,
                    f"Unknown completion year #{key}")
        if year is None:
            require(source is None and approx is None and "builtYear" not in ui, f"Partial year #{key}")
        else:
            require(entry["scope"] == ui.get("builtYearScope")
                    and (entry["scope"], entry["review_basis"], approx)
                    in (("project", "A", 0), ("community", "P", 1))
                    and not entry["reason"] and ui.get("builtYearSrc") == source,
                    f"Missing project or community source #{key}")
            require(1900 <= year <= REVIEWED.year and web_link(source) and ui.get("builtYear") == year,
                    f"Missing evidence or invalid completion year #{key}")
            require(bool(ui.get("builtYearApprox")) == (approx == 1)
                    and bool(ui.get("builtYearUnrated")) == (approx is None), f"Year precision #{key}")
    require(set(review) <= set(completion) and
            {k for k, v in review.items() if v["reason"] == "presale"} ==
            {"334", "335", "336", "344", "345"}, "Presale register")
    checked = {4: 1986, 15: 2005, 31: 2017, 42: 2003, 84: 2013, 94: 2017, 155: 2013, 156: 2008,
               182: 2022, 230: 2018, 232: 2012, 233: 2017, 256: 2013, 263: 2018, 264: 2016,
               265: 2017, 287: 2007, 333: 2007, 337: 2026, 342: 2011, 348: 2010, 351: 2017,
               355: 2017, 357: 2007, 359: 2012, 366: 2015}
    for name, count in {"community": 72, "project": 8, "held": 288, "unknown": 24}.items():
        require(sum(e["scope"] == name for e in entries) == count, f"Check year category {name}")
    require(len([e for e in entries if e["completion_year"]
                 and e["previous_year"] != e["completion_year"]]) == 16, "Year corrections")
    require({r["reason"] for r in review.values()} == permitted and
            all(review[k]["reason"] == "phase" for k in ("46", "75", "201", "227", "229")),
            "Keep phase-specific dates out of building ages")
    require(all(completion[str(k)][0] == y for k, y in checked.items()), "Project completion sources")
    probe = [{"id": 335, "builtYear": date.today().year + 1, "confidence": "high", "source": "test"},
             {"id": 335, "builtYear": 2025, "expectedDelivery": True, "confidence": "high", "source": "test"}]
    result = enrich.merge_built_years(db, probe, print, dry_run=True)
    require(result["set"] == 0 and len(result["rejected"]) == 2, "Estimated dates leaked into age")
    print(f"Years • {sum(r[0] is not None for r in completion.values())} recorded, "
          f"{len(review)} held for review")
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
    require(list(scopes.values()) == [6, 6, 134], "Temperature proxy coverage")
    print("Temperature proxies", scopes)
    sites = {int(k): e for k, e in enriched.items() if e.get("areaReference")}
    require(set(sites) == {44, 45, 151, 196, 214, 215, 216, 217}, "Regional reference totals")
    require(sites[217]["areaReference"]["station"]["days"] == 3625 and
            "climate" not in sites[217] and "daily" not in sites[217], "Mixed station series")
    require(indexed[217]["city"] == "玉溪市" and indexed[44]["city"] == "威海市", "District mismatch")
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
    require(set(reviewed) == withheld | {113, 203, 403, 404}, "Review coverage changed")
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
                    o["unitPrice"] == int(Fraction(str(o["priceWan"])) * 10000 /
                                          Fraction(str(o["area"])) + Fraction(1, 2)),
                    f"Inconsistent unit price {key}")
            if o.get("checked") or o.get("published"):
                day, checked = date.fromisoformat(o["published"]), date.fromisoformat(o["checked"])
                require(day <= checked <= REVIEWED, f"Publication date or review date for {key}")
                require((o.get("project") or "").strip(), f"Missing quoted project for {key}")
                require(url not in seen, f"Duplicate individual quote {url}")
                seen.add(url)
                evidence[o['evidence']] += 1
                dated.append((key, day))
            else:
                require(not o.get("evidence"), "Undated record cannot be a checked offer")
    same(manage.HELD_OFFERS_PATH, manage.render_held_offers(db))
    held = db.execute("SELECT id, source_url, hold_reason FROM listing_offers "
                      "WHERE hold_reason IS NOT NULL").fetchall()
    require(len(held) == 31 and all(r["hold_reason"].strip() for r in held),
            "Missing review note for an excluded record")
    require(not seen.intersection(r["source_url"] for r in held), "Excluded sale leaked into public offers")
    require({129, 130, 134, 181, 268, 348}.issubset({r["id"] for r in held}), "Recheck conflicting ads")
    require(any(x["sourceUrl"].endswith("8_1017119244.html") and x["priceWan"] == 22
                and x["area"] == 51.95 and x["evidence"] == "page" for x in offers["393"]),
            "Current original page takes precedence over the old indexed amount")
    require(len({url.split("?")[0] for url in seen}) == len(seen), "Repeated sale URL")
    require(len({(k, x["area"], x["priceWan"]) for k, group in offers.items()
                 for x in group if x.get("published")}) == len(dated), "Duplicate price and area")
    require(len({(indexed[int(k)]["prov"], indexed[int(k)]["city"].split("-")[0],
                  x["project"], x["priceWan"], x["area"])
                 for k, group in offers.items() for x in group if x.get("published")}) == len(dated),
            "Repeated sale price and area for one named project across samples")
    audit_rents(rows)
    require(evidence == {"page": 329, "index": 317}, "Evidence coverage changed")
    total = sum(map(len, offers.values()))
    require((total, len(offers), len(dated), len({k for k, _ in dated})) == (694, 206, 646, 205),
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
    histories = {k: v["resource_exhausted"] for k, v in city["byPref"].items()}
    require([x["as_of"] for x in city["resourceNotices"]] ==
            ["2008-03-17", "2009-03-02", "2011-11-11"], "NDRC notice dates")
    require(histories["广东|韶关市"]["as_of"] == "2011-11-11" and
            histories["黑龙江|双鸭山市"]["as_of"] == "2011-11-11", "Third batch date")
    require(histories["云南|红河州"]["level"] == "part" and
            histories["云南|红河州"]["entries"][0]["name"] == "个旧市", "Gejiu must not label all Honghe")
    require(histories["内蒙古|阿尔山市"]["level"] == "forestry", "Forestry restriction")
    require([x["name"] for x in histories["湖南|娄底市"]["entries"]] == ["冷水江市", "涟源市"],
            "Separate notices in one prefecture")
    for name, history in histories.items():
        require(history["checked"] == REVIEWED.isoformat() and "flag" not in history,
                f"Unreviewed historical list {name}")
        require(bool(history["entries"]) == (history["level"] != "absent"), f"List status {name}")
        for item in history["entries"]:
            require((item["as_of"], item["source_url"]) == enrich.RESOURCE_NOTICES[item["batch"]],
                    f"Resource notice source {name}")

    census = {key: data["population"] for key, data in city["byPref"].items()}
    require(len(census) == 143 and census == enrich.census_records(), "Census evidence coverage")
    for key, data in census.items():
        require(data.get("checked") == REVIEWED.isoformat() and data.get("as_of") == "2020-11"
                and 0 < data["aging_65plus_pct"] < 100 and data["source_2010"] and data["source_age"],
                f"Unreviewed population or age source {key}")
    require(census["吉林|长春市"]["pop_2010"] == 7674439 + 1092936 and
            census["吉林|四平市"]["pop_2010"] == 3385156 - 1092936, "Gongzhuling transfer")
    require(census["吉林|白山市"]["pop_2010"] + census["吉林|延边朝鲜族自治州"]["pop_2010"]
            == 1296127 + 2270816 - 64505, "Changbaishan administrative area")
    require(census["山东|济南市"]["pop_2010"] == 6813984 + 1298529, "Jinan includes Laiwu")
    require(census["安徽|合肥市"]["pop_2010"] == 9369881 - 1912854, "Hefei base")
    require(census["云南|保山市"]["aging_65plus_pct"] == 12.59 and
            census["山西|吕梁市"]["aging_65plus_pct"] == 11.62, "Use the 65+ column")
    require(census["贵州|黔南州"]["aging_65plus_pct"] == round(100 * 438787 / 3494385, 2),
            "Qiannan age share")
    fields = 0
    for key, entry in city["byPref"].items():
        for field, val in entry.items():
            if not isinstance(val, dict):
                continue
            require(web_link(val.get("source_url")) and val.get("as_of") and
                    val.get("confidence") in {"med", "high"} and
                    (val.get("_verify") or {}).get("verdict")
                    not in {"contradicted", "unverifiable", "unsupported"}, f"{key} {field}")
            if field == "population":
                for col in ("pop_2010", "pop_2020"):
                    count = val.get(col)
                    require(count is None or (type(count) is int and count > 0),
                            f"{key} {col} must use residents")
                for col in ("source_2010", "source_age"):
                    require(col not in val or web_link(val[col]), f"{key} {col} source")
                if key in {"北京|北京市", "上海|上海市", "天津|天津市", "重庆|重庆市"}:
                    require(all(val.get(col, 0) > 10_000_000 for col in ("pop_2010", "pop_2020"))
                            and val.get("source_2010") and val.get("source_age"),
                            f"{key} municipal census coverage")
            if field == "population" and all(val.get(k) is not None for k in ("pop_2010", "pop_2020", "change_pct")):
                change = (val["pop_2020"] / val["pop_2010"] - 1) * 100
                require(round(change, 2) == val["change_pct"], f"Population denominator {key}")
            fields += 1
    print(f"{len(national)} national topics • {len(city['byPref'])} local areas • "
          f"{len(mainland)} mainland samples • {fields} dated, linked fields")


if __name__ == "__main__":
    uri = manage.DB_PATH.resolve().as_uri() + "?mode=ro&immutable=1"
    with sqlite3.connect(uri, uri=True) as db:
        db.row_factory = sqlite3.Row
        audit(db)
