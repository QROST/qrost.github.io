#!/usr/bin/env python3
"""Post-build sanity checks. Non-zero exit on hard errors; warnings are informational.

Checks: manifest present + versioned; every shard cat references a real shelter;
every thumb_path file exists on disk; enums cover the tokens the data actually uses.
"""
from __future__ import annotations

import json
import sys
from datetime import date
from urllib.parse import urlsplit
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "assets" / "data"


def load(p: Path):
    return json.loads(p.read_text(encoding="utf-8"))


def main() -> int:
    errors, warns = [], []
    man_p = DATA / "manifest.json"
    if not man_p.exists():
        print("FAIL: manifest.json missing — run tools/build.py")
        return 1
    man = load(man_p)
    if not man.get("data_version"):
        errors.append("manifest.data_version empty (cache-bust not stamped)")

    directory = load(DATA / "shelters.json")["shelters"]
    shelters = {s["id"] for s in directory}
    for s in directory:
        if {"email", "phone", "address", "postcode"}.intersection(s):
            errors.append(f"{s['id']}: contact fields must stay off public pages")
        for k in ("adoption_url", "source_url"):
            link = urlsplit(s.get(k, ""))
            if link.scheme != "https" or not link.hostname or link.username:
                errors.append(f"{s['id']}: review official {k}")
        try:
            date.fromisoformat(s.get("links_checked", ""))
        except (TypeError, ValueError):
            errors.append(f"{s['id']}: missing or invalid links_checked date")
    enums = load(DATA / "enums.json")
    color_tokens = set(enums["colors"]); pattern_tokens = set(enums["patterns"])
    coat_tokens = set(enums["coat"])

    total = 0
    for shard in man["shards"]:
        cats = load(DATA / shard["file"])["cats"]
        total += len(cats)
        for c in cats:
            if c.get("shelter_id") not in shelters:
                errors.append(f"{c['id']}: orphan shelter_id {c.get('shelter_id')}")
            if {"description", "photo_url", "adoption_url"}.intersection(c):
                errors.append(f"{c['id']}: raw text and legacy links must stay in SQLite")
            tp = c.get("thumb_path")
            if tp and (Path(tp).parent != Path("assets/img/cats") or not (ROOT / tp).is_file()):
                errors.append(f"{c['id']}: thumb_path missing on disk: {tp}")
            for col in c.get("colors", []):
                if col not in color_tokens:
                    warns.append(f"{c['id']}: unknown color token '{col}'")
            if c.get("pattern") and c["pattern"] not in pattern_tokens:
                warns.append(f"{c['id']}: unknown pattern '{c['pattern']}'")
            if c.get("coat_length") and c["coat_length"] not in coat_tokens:
                warns.append(f"{c['id']}: unknown coat '{c['coat_length']}'")

    if total != man["total_cats"]:
        errors.append(f"shard cat total {total} != manifest.total_cats {man['total_cats']}")

    for w in warns[:20]:
        print(f"  warn: {w}")
    if len(warns) > 20:
        print(f"  ... +{len(warns) - 20} more warnings")
    for e in errors:
        print(f"  ERROR: {e}")
    print(f"validate: {total} cats, {len(shelters)} shelters, "
          f"{len(errors)} error(s), {len(warns)} warning(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
