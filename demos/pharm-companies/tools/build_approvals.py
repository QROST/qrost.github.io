#!/usr/bin/env python3
"""Build FDA CDER annual counts from saved public pages, offline.

Save the three source pages as fda2024.html, fda2025.html, fda2026.html.
Run python3 tools/build_approvals.py <folder> --accessed YYYY-MM-DD.
Only dates and counts are published. FDA product labels and clinical
information remain on the linked primary source pages.
"""
import argparse
import datetime as dt
from html import unescape
import json
from pathlib import Path
import re

OUTPUT = Path(__file__).resolve().parents[1] / "assets/data/approvals.json"
URL = "https://www.fda.gov/drugs/novel-drug-approvals-fda/novel-drug-approvals-{}"


def annual(path, year, accessed):
    text = path.read_text(encoding="utf-8")
    if f"Novel Drug Approvals for {year}" not in text:
        raise ValueError(f"Unexpected FDA page for {year}")
    rows = re.findall(r"<tr\b[^>]*>(.*?)</tr>", text, re.I | re.S)
    dated_rows = {}
    for row in rows:
        cells = [unescape(re.sub(r"<[^>]*>", "", cell)).strip()
                 for cell in re.findall(r"<td\b[^>]*>(.*?)</td>", row, re.I | re.S)]
        if not cells:
            continue
        if len(cells) != 5:
            raise ValueError(f"Unexpected data row in {path.name}")
        n = int(cells[0].rstrip("."))
        date = dt.datetime.strptime(cells[3], "%m/%d/%Y").date()
        if n in dated_rows or date.year != year or date > accessed or not cells[1]:
            raise ValueError(f"Invalid CDER row {n} in {year}")
        dated_rows[n] = date
    if not dated_rows or sorted(dated_rows) != list(range(1, len(dated_rows) + 1)):
        raise ValueError(f"Missing or duplicate CDER rows in {year}")
    dates = sorted(dated_rows.values())
    return {
        "id": f"cder-{year}", "year": year, "source": URL.format(year),
        "accessed": accessed.isoformat(), "latest_entry": dates[-1].isoformat(),
        "total": len(dates), "complete_year": accessed.year > year,
        "monthly": [sum(date.month == month for date in dates) for month in range(1, 13)],
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--accessed", type=dt.date.fromisoformat, required=True)
    args = parser.parse_args()
    years = [annual(args.folder / f"fda{year}.html", year, args.accessed)
             for year in (2024, 2025, 2026)]
    OUTPUT.write_text(json.dumps({"approvals": years}, indent=2) + "\n", encoding="utf-8")
