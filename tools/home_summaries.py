"""Manifest-backed homepage summaries and their README projections."""

from __future__ import annotations

import html
import json
import re
from pathlib import Path


def counts(root: Path, module: str, keys: tuple[str, ...]) -> dict[str, int]:
    manifest = root / "demos" / module / "assets/data/manifest.json"
    values = json.loads(manifest.read_text(encoding="utf-8"))["counts"]
    for key in keys:
        if type(values.get(key)) is not int or values[key] < 0:
            raise ValueError(f"home summaries: {module} counts.{key} must be a nonnegative integer")
    return values


def summaries(root: Path) -> list[tuple[str, str, str, str, str]]:
    architecture = counts(root, "architecture-history", (
        "works", "people", "practices", "places", "verified_entities_and_relations",
    ))
    auto = counts(root, "china-auto", (
        "cities", "core_cities", "specialist_cities", "organizations", "facilities", "media",
    ))
    works, people = f"{architecture['works']:,}", f"{architecture['people']:,}"
    practices, places = f"{architecture['practices']:,}", f"{architecture['places']:,}"
    verified = f"{architecture['verified_entities_and_relations']:,}"
    architecture_readme = (
        f"A source-first bilingual browser for {works} revision-pinned works, {people} people, "
        f"{practices} practices and {places} places — searchable map, field-level evidence, raw relation "
        f"review and a 9 × 8 coverage ledger, with {verified} verified entity/relationship records."
    )
    reading_path = root / "demos/architecture-history/tools/reading-summary.json"
    reading = json.loads(reading_path.read_text(encoding="utf-8"))
    for key in ("works", "people", "personLinks", "coCredits"):
        if type(reading.get(key)) is not int or reading[key] < 0:
            raise ValueError(f"home summaries: invalid reading index {key}")
    if (reading["baseWorks"], reading["basePeople"]) != (architecture["works"], architecture["people"]):
        raise ValueError("home summaries: reread architecture catalog before projecting home counts")
    works, people, links = (f"{reading[key]:,}" for key in ("works", "people", "personLinks"))
    architecture_en = (
        f"Explore {works} works and {people} people. "
        f"Trace {links} relationship records back to their sources."
    )
    architecture_zh = (
        f"检索 {works} 件作品和 {people} 位人物，追溯 {links} 条人物关系的出处。"
    )
    architecture_readme += (
        f" The combined index covers {works} works, {people} people and {links} person-to-person "
        f"records, with {reading['coCredits']:,} pairs of co-credited people counted separately."
    )
    cities, core, specialist = (f"{auto[key]:,}" for key in ("cities", "core_cities", "specialist_cities"))
    organizations, facilities, media = (f"{auto[key]:,}" for key in ("organizations", "facilities", "media"))
    auto_en = (
        f"Locate {organizations} organizations and {facilities} facilities across {cities} cities. "
        "Compare headquarters, plant locations and local output."
    )
    auto_zh = (
        f"在 {cities} 座城市查找 {organizations} 家机构与 {facilities} 条设施记录，比较总部、工厂与当地汽车产量。"
    )
    auto_readme = (
        f"China auto city atlas: {cities} cities ({core} core + {specialist} specialist), {organizations} "
        f"organizations, {facilities} facility records, and {media} auto media titles (including national "
        "review-video KOLs) grouped by beat; every org has a headquarters city, explicit "
        "founded/ownership/listing/headcount/sales/plant states, pinyin/initials search, HQ vs plant vs "
        "battery/software roles, clusters and sourced 2025 local output figures."
    )
    pharma = root / "demos/pharm-companies/assets/data/manifest.json"
    info = json.loads(pharma.read_text(encoding="utf-8"))
    numbers = []
    for key in ("companies", "products", "sites", "deals", "milestones"):
        value = info.get("total_" + key)
        if type(value) is not int or value < 0:
            raise ValueError(f"home summaries: invalid pharmaceutical {key} count")
        numbers.append(f"{value:,}")
    companies, drugs, sites, deals, milestones = numbers
    pharm_en = (
        f"Browse {companies} companies and {drugs} drug records. "
        "Track approvals, market data and acquisitions."
    )
    pharm_zh = (
        f"检索 {companies} 家企业、{drugs} 条药物记录，查看新药审批、市场销售与并购交易。"
    )
    pharm_readme = (f"Global pharmaceutical atlas with {companies} companies, {sites} sites, "
                    f"{drugs} product records, {deals} deals and {milestones} milestones.")
    return [
        ("pharm-companies", "cardPharmDesc", pharm_en, pharm_zh, pharm_readme),
        ("architecture-history", "cardArchitectureDesc", architecture_en, architecture_zh,
         "建筑谱系 · Architecture Lineages. " + architecture_readme),
        ("china-auto", "cardAutoDesc", auto_en, auto_zh, auto_readme),
    ]


def replace_once(pattern: str, replacement: str, text: str, label: str, flags: int = 0) -> str:
    projected, matched = re.subn(pattern, lambda _: replacement, text, flags=flags)
    if matched != 1:
        raise ValueError(f"home summaries: expected one {label}, found {matched}")
    return projected


DATE_FIELDS = ("data_as_of", "last_verified", "generated_at", "build_time")
DATE_RE = re.compile(r"^(\d{4})-(\d{2})(?:-\d{2})?")


def latest_data_month(root: Path) -> str:
    """Return YYYY-MM from the newest dated manifest field across published demos."""
    dates: list[str] = []
    for manifest in sorted((root / "demos").glob("*/assets/data/manifest.json")):
        data = json.loads(manifest.read_text(encoding="utf-8"))
        for field in DATE_FIELDS:
            value = data.get(field)
            if not isinstance(value, str):
                continue
            match = DATE_RE.match(value)
            if not match:
                continue
            year, month = int(match.group(1)), int(match.group(2))
            if 2000 <= year <= 2100 and 1 <= month <= 12:
                dates.append(f"{year:04d}-{month:02d}")
    if not dates:
        raise ValueError("home summaries: no valid manifest date for footer update month")
    return max(dates)


def project(root: Path) -> dict[str, str]:
    projected = {name: (root / name).read_text(encoding="utf-8")
                 for name in ("index.html", "assets/js/home-i18n.js", "README.md")}
    month = latest_data_month(root)
    footer_en = f"Last updated {month}. Nothing here is financial, legal or tax advice."
    footer_zh = f"最后更新 {month}。本站内容不构成财务、法律或税务建议。"
    projected["assets/js/home-i18n.js"] = replace_once(
        r"^    footerUpdated: \{\n.*?^    \},",
        f"    footerUpdated: {{\n      en: {json.dumps(footer_en, ensure_ascii=False)},\n"
        f"      zh: {json.dumps(footer_zh, ensure_ascii=False)},\n    }},",
        projected["assets/js/home-i18n.js"], "i18n footerUpdated",
        re.MULTILINE | re.DOTALL,
    )
    # The visible fallback text in index.html is replaced by i18n at runtime, but
    # keep it in sync so a no-JS render never shows a stale month.
    footer_pattern = r'(<p\b[^>]*\bdata-i18n="footerUpdated"[^>]*>).*?(</p>)'
    footer_matches = list(re.finditer(footer_pattern, projected["index.html"], re.DOTALL))
    if len(footer_matches) != 1:
        raise ValueError(f"home summaries: expected one HTML footerUpdated, found {len(footer_matches)}")
    footer_match = footer_matches[0]
    projected["index.html"] = replace_once(
        footer_pattern,
        footer_match.group(1) + html.escape(footer_en, quote=False) + footer_match.group(2),
        projected["index.html"], "HTML footerUpdated", re.DOTALL,
    )
    for module, key, english, chinese, readme in summaries(root):
        pattern = rf'(<p\b[^>]*\bdata-i18n="{key}"[^>]*>).*?(</p>)'
        matches = list(re.finditer(pattern, projected["index.html"], re.DOTALL))
        if len(matches) != 1:
            raise ValueError(f"home summaries: expected one HTML {key}, found {len(matches)}")
        replacement = matches[0][1] + html.escape(english, quote=False) + matches[0][2]
        projected["index.html"] = replace_once(pattern, replacement, projected["index.html"], f"HTML {key}", re.DOTALL)
        quote = lambda value: json.dumps(value, ensure_ascii=False)
        replacement = f"    {key}: {{\n      en: {quote(english)},\n      zh: {quote(chinese)},\n    }},"
        projected["assets/js/home-i18n.js"] = replace_once(
            rf"^    {key}: \{{\n.*?^    \}},", replacement,
            projected["assets/js/home-i18n.js"], f"i18n {key}", re.MULTILINE | re.DOTALL,
        )
        projected["README.md"] = replace_once(
            rf"^- `demos/{re.escape(module)}/` — [^\n]*$", f"- `demos/{module}/` — {readme}",
            projected["README.md"], f"README {module}", re.MULTILINE,
        )
    return projected
