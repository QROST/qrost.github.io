"""Build the housing market snapshot from the reviewed, public CSVs.

No remote calls. Unit rents and sale prices are observations of different
advertisements. A market comparison never writes to the historical samples.
"""
from __future__ import annotations

import argparse
import csv
import json
import math
import re
from collections import Counter
from datetime import date, timedelta
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
OUTPUT = ROOT / "assets" / "data" / "market.js"
CHECKED = date(2026, 12, 30)
MONTH = "2026-11"
SOURCES = {
    "sale": "https://www.cih-index.com/data/index/esfHouse.html",
    "rent": "https://www.cih-index.com/data/index/rentIndex.html",
    "report": "https://www.cih-index.com/news/2026-12-02%2009%3A55%3A20/55280055.html",
    "reportRent": "https://www.cih-index.com/news/2026-12-09%2010%3A15%3A42/55299265.html",
}


def check(ok, error):
    if not ok:
        raise ValueError(error)


def rows(name):
    with (DATA / name).open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def positive(value):
    num = float(value)
    check(math.isfinite(num) and num > 0, f"Missing or invalid number: {value}")
    return int(num) if num.is_integer() else num


def pct(value):
    num = float(value)
    check(-100 < num < 100, f"Invalid reported percentage: {value}")
    return num


def benchmarks(records):
    result = {}
    for r in records:
        key = r["city"]
        check(key and key not in result and r["month"] == MONTH, f"City/month: {key}")
        check(re.fullmatch("[A-Za-z ()’]+", r["english"]), f"Missing city label: {key}")
        has_rent = bool(r["rent_mean"])
        check(all(has_rent == bool(r[c]) for c in ("rent_median", "rent_mom_pct", "rent_yoy_pct")),
              f"Partial rent statistics: {key}")
        result[key] = {
            "en": r["english"],
            "saleMean": positive(r["sale_mean"]),
            "saleMedian": positive(r["sale_median"]),
            "saleMom": pct(r["sale_mom_pct"]), "saleYoy": pct(r["sale_yoy_pct"]),
            "rentMom": pct(r["rent_mom_pct"]) if has_rent else None,
            "rentYoy": pct(r["rent_yoy_pct"]) if has_rent else None,
            "rentMean": positive(r["rent_mean"]) if has_rent else None,
            "rentMedian": positive(r["rent_median"]) if has_rent else None,
        }
    return result


def shared_sites(records, listings):
    """Only the two recent ad layers share positions. Other datasets stay keyed by sample."""
    result, seen = [], set()
    for r in records:
        a, b = r["anchor_id"], r["other_id"]
        check(a != b and a in listings and b in listings and not seen.intersection((a, b)),
              f"Invalid or overlapping market site: {a}, {b}")
        seen.update((a, b))
        ref, other = listings[a], listings[b]
        check(ref["prov"] == other["prov"] and ref["city"].split("-")[0] == other["city"].split("-")[0],
              f"Market site crosses city boundary: {a}, {b}")
        link = urlsplit(r["source_url"])
        check(link.scheme == "https" and link.hostname and not link.username and not link.port
              and link.hostname.endswith((".58.com", ".fang.com", ".anjuke.com", ".jiwu.com", ".leju.com"))
              and link.path.strip("/") and not link.query and r["location"].strip(),
              f"Expected project address evidence: {a}, {b}")
        result.append({"anchor": int(a), "other": int(b), "label": r["location"], "url": r["source_url"]})
    return result


def validated_rents(records, listings):
    result, urls, fingerprints, projects = {}, set(), set(), set()
    for r in records:
        lid = r["listing_id"]
        check(lid in listings and listings[lid]["prov"] not in ("香港", "台湾", "California", "澳洲"),
              f"Expected a mainland housing sample: {lid}")
        observed, checked = date.fromisoformat(r["observed"]), date.fromisoformat(r["checked"])
        check(observed <= checked <= CHECKED and observed >= date(2026, 7, 1),
              f"Rent date out of range: {lid}")
        check(r["date_type"] in ("updated", "published") and r["evidence"] in ("page", "index"),
              f"Unspecified evidence: {lid}")
        project = r["project"]
        check(project and project == project.strip() and len(project) <= 62 and
              not re.search(r"^[=+@-]|[<>\r\n]|1[3-9]\d{9}", project),
              f"Invalid community label: {lid}")
        price, area = positive(r["rent"]), positive(r["area"])
        link = urlsplit(r["source_url"])
        check(link.scheme == "https" and link.hostname and not link.username and not link.port
              and not link.fragment and re.fullmatch(r"(?:source_page=\d+|zttype=hpnm)?", link.query),
              f"Expected a public rental source: {lid}")
        path = link.path.rstrip("/")
        key = (link.hostname, path)
        if link.hostname.endswith(".zu.anjuke.com"):
            match = re.fullmatch(r"/g?fangyuan/(\d+)", path)
            check(match, f"Expected individual Anjuke offer: {lid}")
            key = ("anjuke", match[1])
        elif link.hostname.endswith(".58.com"):
            check(re.search(r"/zufang/\d+x[.]shtml$", path), f"Expected individual 58 offer: {lid}")
        elif link.hostname.endswith(".fang.com"):
            check(re.fullmatch(r"/zf/[\w-]+/\d+_\d+[.]html", path), f"Expected individual Fang offer: {lid}")
        else:
            raise ValueError(f"Review new rental source: {lid} {link.hostname}")
        check(key not in urls, f"Repeated rental URL: {lid} {path}")
        urls.add(key)
        fingerprint = (lid, area, price)
        check(fingerprint not in fingerprints, f"Duplicate rent/area pair: {fingerprint}")
        fingerprints.add(fingerprint)
        region = listings[lid]
        group = (region["prov"], region["city"].split("-")[0], project, area, price)
        check(group not in projects, f"Repeated project price and area: {group}")
        projects.add(group)
        result.setdefault(lid, []).append({
            "observed": observed.isoformat(), "dateType": r["date_type"],
            "area": area, "rent": price, "project": project, "sourceUrl": r["source_url"],
            "checked": checked.isoformat(), "evidence": r["evidence"],
        })
    for group in result.values():
        group.sort(key=lambda item: (-date.fromisoformat(item["observed"]).toordinal(),
                                     item["evidence"] != "page", item["sourceUrl"]))
    return result


def market_history(records):
    """Reported changes use unrounded data, not our displayed mean prices."""
    result = []
    for r in records:
        month = r["month"]
        day = date.fromisoformat(month + "-01")
        if result:
            prev = (day - timedelta(days=1)).isoformat()[:7]
            check(result[-1]["month"] == prev, f"Gap in market history at {month}")

        report = r["report_url"]
        report_month = (day.replace(day=28) + timedelta(days=4)).isoformat()[:7]
        check(report.startswith("https://www.cih-index.com/news/" + report_month + "-")
              and re.fullmatch(r"https://www[.]cih-index[.]com/news/\d{4}-\d{2}-\d{2}"
                               r"(?:%20\d{2}%3A\d{2}%3A\d{2})?/\d+[.]html", report),
              f"Unexpected monthly release: {month}")
        item = {"month": month, "report": report}
        for series in ("sale", "rent"):
            mean = positive(r[series + "_mean"])
            mom, yoy = (pct(r[series + suffix]) for suffix in ("_mom_pct", "_yoy_pct"))
            if result:
                implied = result[-1][series]["mean"] * (1 + mom / 100)
                # Both consecutive means are rounded, and MoM has two decimals.
                check(abs(implied - mean) <= (0.012 if series == "rent" else 2),
                      f"Monthly change does not match the mean at {month}")
            item[series] = {"mean": mean, "mom": mom, "yoy": yoy}
        result.append(item)
    check(len(result) == 12 and result[-1]["month"] == MONTH, "Need 12 recent months")
    return result


def build():
    listings = {r["id"]: r for r in rows("listings.csv")}
    cities = benchmarks(rows("city-market.csv"))
    check(len(cities) == 100 and sum(c["rentMean"] is not None for c in cities.values()) == 50,
          "Unexpected coverage of the two city panels")
    check(cities["上海"]["saleMean"] == 55196 and cities["上海"]["rentMedian"] == 76.4 and
          cities["郑州"]["saleMedian"] == 9873 and cities["北海"]["rentMean"] == 11.7 and
          cities["上海"]["saleMom"] == 0.02 and cities["上海"]["rentYoy"] == 3.61 and
          cities["威海"]["rentMean"] is None, "Recheck the published units and column order")
    rents = validated_rents(rows("dated-rents.csv"), listings)
    sites = shared_sites(rows("market-sites.csv"), listings)
    history = market_history(rows("market-monthly.csv"))
    return {"asOf": CHECKED.isoformat(), "month": MONTH, "cities": cities, "history": history,
            "sources": SOURCES, "rents": rents, "sites": sites}


def render(result):
    return ("// Generated by tools/market.py. Sale asks live separately in offers.js.\n"
            "window.HOUSING_MARKET = " +
            json.dumps(result, ensure_ascii=False, allow_nan=False, separators=(",", ":")) + ";\n")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--check", action="store_true")
    args = cli.parse_args()
    result = build()
    output = render(result)
    if args.check:
        check(OUTPUT.read_text(encoding="utf-8") == output, "Run tools/market.py to refresh market.js")
    else:
        OUTPUT.write_text(output, encoding="utf-8")
    cutoff = (CHECKED - timedelta(days=89)).isoformat()
    by_id = result["rents"]
    rents = [r for group in by_id.values() for r in group]
    sales = rows("dated-offers.csv")
    sale_ids = {r["listing_id"] for r in sales if r["published"] >= cutoff}
    rent_ids = {lid for lid, items in by_id.items() if items[0]["observed"] >= cutoff}
    print(f"Market: {len(rents)} rents for {len(by_id)} samples, "
          f"{dict(Counter(r['evidence'] for r in rents))}, 100/50 cities")
    print(f"{cutoff} to {CHECKED}: sale {len(sale_ids)}, rent {len(rent_ids)}, "
          f"both {len(sale_ids & rent_ids)}, either {len(sale_ids | rent_ids)}")


if __name__ == "__main__":
    main()
