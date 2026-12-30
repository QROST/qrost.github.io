#!/usr/bin/env python3
"""Build the pharma-atlas data layer.

Default run: regenerate manifest.json + content-hash cache-bust (?v=) on index.html
asset tags, then validate. Non-destructive to data files.

--merge-research: union-merge tmp/research/*.json into assets/data/ (research wins on
id collision), routing each research-file's root keys:
  products    -> assets/data/catalog/<research-file-stem>.json  (the lazy-loaded shard)
  companies   -> assets/data/companies.json
  sites       -> assets/data/sites.json
  milestones  -> assets/data/breakthroughs.json
  countries   -> assets/data/country-stats.json
modalities.json / therapeutic-areas.json / comparisons/benchmark-pairs.json are
hand-authored and never overwritten by the merge.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "assets" / "data"
CATALOG = DATA / "catalog"
RESEARCH = ROOT / "tmp" / "research"
HTML = ROOT / "index.html"
SNAPSHOT_DATE_KEYS = {"accessed", "last_verified", "as_of", "published_at", "first_seen", "last_fetch"}


def load(path: Path):
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def to_float(x):
    try:
        return float(x)
    except (TypeError, ValueError):
        return 0.0


def write_json(path: Path, obj) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def root_list(path: Path, *keys):
    if not path.exists():
        return []
    data = load(path)
    if isinstance(data, list):
        return data
    if isinstance(data, dict):
        for k in keys:
            if isinstance(data.get(k), list):
                return data[k]
    return []


def deterministic_build_time() -> str:
    """Derive a stable snapshot time from source/provenance dates, never the wall clock."""
    dates: list[str] = []

    def visit(value, key=""):
        if isinstance(value, dict):
            for child_key, child in value.items():
                visit(child, child_key)
        elif isinstance(value, list):
            for child in value:
                visit(child, key)
        elif key in SNAPSHOT_DATE_KEYS and isinstance(value, str):
            match = re.match(r"^(\d{4}-\d{2}-\d{2})", value)
            if match:
                dates.append(match.group(1))

    for path in sorted(DATA.rglob("*.json")):
        if path.name != "manifest.json":
            visit(load(path))
    return (max(dates) if dates else "1970-01-01") + "T00:00:00Z"


def merge_research() -> None:
    """Union existing assets/data + tmp/research (research wins); rewrite data files."""
    if not RESEARCH.exists():
        print("  no tmp/research/ — nothing to merge")
        return

    # Rebuild derived files purely from tmp/research (the source of truth) so that
    # removing/renaming a record in research propagates cleanly — no stale union artifacts.
    companies: dict[str, dict] = {}
    sites: dict[str, dict] = {}
    milestones: dict[str, dict] = {}
    countries: dict[str, dict] = {}
    products: dict[str, dict] = {}  # flat id->product; re-bucketed to region shards before write
    country_meta = {}

    # fc-* shards carry freshly fact-checked figures and MUST merge last so their values win
    # the per-field last-wins below (otherwise an alphabetically-later source shard like
    # us.json / vaccine-biotech.json / roster-* would clobber a correction back to stale data).
    def _shard_order(p):
        return (1 if p.stem.startswith("fc-") else 0, p.stem)

    for path in sorted(RESEARCH.glob("*.json"), key=_shard_order):
        try:
            d = load(path)
        except json.JSONDecodeError as e:
            print(f"  ! SKIP {path.name}: invalid JSON ({e})")
            continue
        if not isinstance(d, dict):
            continue
        shard = path.stem
        for c in d.get("companies", []):
            cid = c.get("id")
            if not cid:
                continue
            prev = companies.get(cid)
            if prev is None:
                companies[cid] = dict(c)
                continue
            # Field-level union (not wholesale replace): later non-empty fields win, but fields
            # the new record OMITS are preserved — so an fc record (which lacks country_display /
            # is_public) overriding revenue never drops those computed fields. A lightweight roster
            # entry may only FILL gaps in a deep profile, never overwrite populated deep fields.
            roster_new = c.get("tier") == "roster"
            deep_prev = prev.get("tier") != "roster"
            for k, v in c.items():
                if v in (None, "", [], {}):
                    continue
                if roster_new and deep_prev and prev.get(k) not in (None, "", [], {}):
                    continue
                if k == "confidence" and prev.get("confidence") is not None:
                    v = max(to_float(prev.get("confidence")), to_float(v))
                prev[k] = v
        for s in d.get("sites", []):
            sid = s.get("id")
            if not sid:
                continue
            prev = sites.get(sid)
            # On id collision keep the higher-confidence site, so a precise enrichment HQ
            # is never clobbered by the coarse city-centroid geocode (conf 0.6).
            if prev and to_float(prev.get("confidence")) > to_float(s.get("confidence")):
                continue
            sites[sid] = s
        for m in d.get("milestones", []):
            if m.get("id"):
                milestones[m["id"]] = m
        for cs in d.get("countries", []):
            if cs.get("country"):
                countries[cs["country"]] = cs
        for k in ("data_as_of", "last_verified"):
            if d.get(k):
                country_meta[k] = d[k]
        prods = d.get("products", [])
        for p in prods:
            if p.get("id"):
                products[p["id"]] = p
        print(f"  merged {path.name}: "
              f"{len(d.get('companies', []))}c {len(d.get('sites', []))}s "
              f"{len(prods)}p {len(d.get('milestones', []))}m {len(d.get('countries', []))}cty")

    # ---- dedup cross-slug duplicates (parallel roster agents coined multiple ids per firm) ----
    # Two company records are the SAME firm if they share country AND (a ticker symbol OR the
    # normalized English name). Keep the richest (deep > roster, then most fields), remap refs.
    import unicodedata

    def _nn(s):
        s = unicodedata.normalize("NFKD", (s or "")).encode("ascii", "ignore").decode().lower()
        return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]", " ", s)).strip()

    def _nsym(s):
        s = str(s or "").strip().upper()
        return s.lstrip("0") if s.isdigit() else s

    clist = list(companies.values())
    par = {c["id"]: c["id"] for c in clist}

    def _find(x):
        while par[x] != x:
            par[x] = par[par[x]]; x = par[x]
        return x

    def _union(a, b):
        ra, rb = _find(a), _find(b)
        if ra != rb:
            par[ra] = rb

    buckets: dict = {}
    for c in clist:
        cc = c.get("country")
        if not cc:
            continue
        nm = _nn(c.get("name_en"))
        if len(nm) >= 4:
            buckets.setdefault(("n", nm, cc), []).append(c["id"])
        for t in (c.get("tickers") or []):
            sym = _nsym(t.get("symbol") if isinstance(t, dict) else None)
            if len(sym) >= 2:
                buckets.setdefault(("t", sym, cc), []).append(c["id"])
    for ids in buckets.values():
        for other in ids[1:]:
            _union(ids[0], other)

    groups: dict = {}
    for c in clist:
        groups.setdefault(_find(c["id"]), []).append(c["id"])

    def _score(r):
        return (0 if r.get("tier") == "roster" else 1,
                sum(1 for v in r.values() if v not in (None, "", [], {})),
                -len(r["id"]))

    remap: dict = {}
    for ids in groups.values():
        if len(ids) == 1:
            continue
        canon = max((companies[i] for i in ids), key=_score)
        cid = canon["id"]
        for i in ids:
            if i == cid:
                continue
            other = companies[i]
            for k2, v2 in other.items():  # fill fields canon lacks (don't lose data)
                if canon.get(k2) in (None, "", [], {}) and v2 not in (None, "", [], {}):
                    canon[k2] = v2
            remap[i] = cid
            del companies[i]
    if remap:
        for c in companies.values():
            if c.get("parent_id") in remap:
                c["parent_id"] = remap[c["parent_id"]]
        for s in sites.values():
            if s.get("company_id") in remap:
                s["company_id"] = remap[s["company_id"]]
        for m in milestones.values():
            if m.get("company_id") in remap:
                m["company_id"] = remap[m["company_id"]]
        for p in products.values():
            if p.get("company_id") in remap:
                p["company_id"] = remap[p["company_id"]]
        # collapse duplicate HQ sites that the remap produced (one HQ per company, best confidence)
        hq_by_co: dict = {}
        for sid, s in list(sites.items()):
            if s.get("site_type") != "HQ":
                continue
            co = s.get("company_id")
            keep = hq_by_co.get(co)
            if keep is None:
                hq_by_co[co] = sid
            elif to_float(sites[keep].get("confidence")) >= to_float(s.get("confidence")):
                del sites[sid]
            else:
                del sites[keep]; hq_by_co[co] = sid
        print(f"  dedup: merged {len(remap)} duplicate company id(s) into canonical entries")

    # guard: merging a subsidiary record into its own parent can leave parent_id pointing at self
    selfloop = 0
    for cid, c in companies.items():
        if c.get("parent_id") == cid:
            c["parent_id"] = ""
            c["is_subsidiary"] = False
            selfloop += 1
    if selfloop:
        print(f"  dedup: cleared {selfloop} parent_id self-loop(s)")

    # product.region <- its company's region (denormalized); drop orphans (id dedup is automatic
    # in the flat dict). Then bucket products into REGION-based catalog shards (8, not ~80 by file).
    region_by_co = {cid: c.get("region") for cid, c in companies.items()}
    dropped_p = 0
    for pid in list(products.keys()):
        co = products[pid].get("company_id")
        if co not in companies:
            del products[pid]; dropped_p += 1; continue
        if region_by_co.get(co):
            products[pid]["region"] = region_by_co[co]
    if dropped_p:
        print(f"  product cleanup: dropped {dropped_p} orphan product id(s)")
    catalog: dict[str, dict] = {}
    for p in products.values():
        catalog.setdefault(p.get("region") or "other", {})[p["id"]] = p

    # ---- corporate-group / ownership graph: apply group-*.json shards ----
    # group-*.json carry {group:{...}, members:[{company_id, parent_company_id, role, ...}]}.
    # They set group_id (ultimate conglomerate) + a control parent_id on the named companies,
    # kept in their own shards so company shards stay untouched (no concurrent-edit collision).
    # Collect assignments first, then keep only MULTI-member groups (>=2 of our companies) so the
    # graph shows real relationships, not lone parent nodes (a multinational with no other group
    # entity in our data adds no edge).
    group_defs: dict[str, dict] = {}
    assign: dict[str, tuple] = {}            # company_id -> (gid, role, parent_id); first wins
    members_per_group: dict[str, list] = {}
    for gp in sorted(RESEARCH.glob("group-*.json")):
        try:
            gd = load(gp)
        except json.JSONDecodeError as e:
            print(f"  ! SKIP {gp.name}: invalid JSON ({e})")
            continue
        g = (gd.get("group") or {})
        gid = g.get("id")
        if not gid:
            continue
        group_defs[gid] = g
        for m in gd.get("members", []):
            cid = m.get("company_id")
            if cid not in companies:
                continue
            if cid in assign and assign[cid][0] != gid:
                print(f"  ! group conflict: {cid} in {assign[cid][0]} and {gid}; keeping first")
                continue
            assign[cid] = (gid, m.get("role"), (m.get("parent_company_id") or "").strip())
            members_per_group.setdefault(gid, []).append(cid)
    keep = {gid for gid, mem in members_per_group.items() if len(mem) >= 2}
    applied = 0
    for cid, (gid, role, pid) in assign.items():
        if gid not in keep:
            continue
        c = companies[cid]
        c["group_id"] = gid
        if role:
            c["group_role"] = role
        if pid and pid != cid and pid in companies:
            c["parent_id"] = pid
            c["is_subsidiary"] = True
        applied += 1
    if keep:
        write_json(DATA / "groups.json", {"groups": [group_defs[g] for g in group_defs if g in keep]})
        print(f"  groups: {len(keep)} multi-member group(s) kept, "
              f"{len(members_per_group) - len(keep)} single-member pruned, {applied} assignment(s)")

    write_json(DATA / "companies.json", {"companies": list(companies.values())})
    write_json(DATA / "sites.json", {"sites": list(sites.values())})
    write_json(DATA / "breakthroughs.json", {"milestones": list(milestones.values())})
    if countries:
        obj = dict(country_meta)
        obj["countries"] = list(countries.values())
        write_json(DATA / "country-stats.json", obj)
    # rewrite catalog dir from scratch so stale per-file shards don't linger
    if CATALOG.exists():
        for old in CATALOG.glob("*.json"):
            old.unlink()
    for shard, prods in sorted(catalog.items()):
        write_json(CATALOG / f"{shard}.json", {"shard": shard, "products": list(prods.values())})
    print(f"  -> {len(companies)} companies, {len(sites)} sites, "
          f"{len(products)} products across {len(catalog)} region shard(s)")


def build_manifest() -> dict:
    companies = root_list(DATA / "companies.json", "companies")
    sites = root_list(DATA / "sites.json", "sites")
    modalities = root_list(DATA / "modalities.json", "modalities")
    tas = root_list(DATA / "therapeutic-areas.json", "therapeutic_areas")
    milestones = root_list(DATA / "breakthroughs.json", "milestones")
    countries = root_list(DATA / "country-stats.json", "countries")
    groups = root_list(DATA / "groups.json", "groups") if (DATA / "groups.json").exists() else []
    policies = root_list(DATA / "policies.json", "policies") if (DATA / "policies.json").exists() else []
    deals = root_list(DATA / "deals.json", "deals") if (DATA / "deals.json").exists() else []
    modality_class = {m["id"]: m.get("class", "?") for m in modalities if m.get("id")}

    shard_counts: dict[str, int] = {}
    company_type, region, modality_class_counts, ta_counts, modality_ref = (Counter() for _ in range(5))
    total_products = 0
    shards = []
    if CATALOG.exists():
        for p in sorted(CATALOG.glob("*.json")):
            prods = root_list(p, "products")
            shard_counts[p.stem] = len(prods)
            total_products += len(prods)
            shards.append({"id": p.stem, "file": f"catalog/{p.name}", "count": len(prods)})
            for pr in prods:
                mid = pr.get("modality_id")
                if mid:
                    modality_ref[mid] += 1
                    modality_class_counts[modality_class.get(mid, "?")] += 1
                if pr.get("therapeutic_area_id"):
                    ta_counts[pr["therapeutic_area_id"]] += 1
    for c in companies:
        if c.get("company_type"):
            company_type[c["company_type"]] += 1
        if c.get("region"):
            region[c["region"]] += 1

    return {
        "build_time": deterministic_build_time(),
        "data_version": "",  # filled by stamp_cache_bust()
        "total_companies": len(companies),
        "total_approvals": len(root_list(DATA / "approvals.json", "approvals")),
        "total_sites": len(sites),
        "total_products": total_products,
        "total_modalities": len(modalities),
        "total_therapeutic_areas": len(tas),
        "total_milestones": len(milestones),
        "total_countries": len(countries),
        "total_groups": len(groups),
        "total_policies": len(policies),
        "total_deals": len(deals),
        "shard_counts": shard_counts,
        "company_type_counts": dict(company_type),
        "region_counts": dict(region),
        "modality_class_counts": dict(modality_class_counts),
        "modality_ref_counts": dict(modality_ref),
        "ta_counts": dict(ta_counts),
        "shards": shards,
    }


def content_hash() -> str:
    """SHA1 over all served code + data (manifest.json excluded — it carries the hash)."""
    h = hashlib.sha1()
    files: list[Path] = []
    for d, pat in ((ROOT / "assets" / "js", "*.js"), (ROOT / "assets" / "css", "*.css")):
        if d.exists():
            files += sorted(d.glob(pat))
    if DATA.exists():
        files += sorted(p for p in DATA.rglob("*.json") if p.name != "manifest.json")
        files += sorted(DATA.glob("*.js"))  # world-geo.js etc.
    for f in sorted(set(files)):
        h.update(f.read_bytes())
    return h.hexdigest()[:10]


def stamp_cache_bust(ver: str) -> list[str]:
    """Rewrite ?v= on index.html asset tags and the inline PHARM_DATA_VERSION global."""
    log = []
    if not HTML.exists():
        return ["! index.html not found — cache-bust skipped (run again after page exists)"]
    html = HTML.read_text(encoding="utf-8")

    def sub(label, pattern, repl):
        nonlocal html
        html, n = re.subn(pattern, repl, html)
        log.append(f"  cache-bust {label}: {n} tag(s)")

    sub("js", r'(src=")(assets/(?:js|data)/[^"?]+\.js)(?:\?v=[^"]*)?(")',
        lambda m: f"{m.group(1)}{m.group(2)}?v={ver}{m.group(3)}")
    sub("css", r'(href=")(assets/css/[^"?]+\.css)(?:\?v=[^"]*)?(")',
        lambda m: f"{m.group(1)}{m.group(2)}?v={ver}{m.group(3)}")
    html, n = re.subn(r"(window\.PHARM_DATA_VERSION\s*=\s*)(['\"])[^'\"]*\2",
                      lambda m: f"{m.group(1)}{m.group(2)}{ver}{m.group(2)}", html)
    log.append(f"  cache-bust PHARM_DATA_VERSION: {n} site(s)")
    HTML.write_text(html, encoding="utf-8")
    return log


def check_outputs(manifest: dict, ver: str) -> list[str]:
    """Return stale-output errors without modifying the worktree."""
    errors: list[str] = []
    try:
        current_manifest = load(DATA / "manifest.json")
    except (OSError, json.JSONDecodeError) as exc:
        return [f"manifest.json is unreadable: {exc}"]
    expected_manifest = dict(manifest)
    expected_manifest["data_version"] = ver
    if current_manifest != expected_manifest:
        errors.append("manifest.json differs from the deterministic build result")

    try:
        html = HTML.read_text(encoding="utf-8")
    except OSError as exc:
        errors.append(f"index.html is unreadable: {exc}")
        return errors
    refs = re.findall(
        r'(?:src|href)="(assets/(?:js|data|css)/[^"?]+\.(?:js|css))(?:\?v=([^"&]+))?"',
        html,
    )
    if not refs:
        errors.append("index.html has no versioned local JS/CSS references")
    for ref, token in refs:
        if token != ver:
            errors.append(f"stale cache token for {ref}: {token or '<missing>'} (expected {ver})")
    inline = re.search(r"window\.PHARM_DATA_VERSION\s*=\s*['\"]([^'\"]+)['\"]", html)
    if not inline or inline.group(1) != ver:
        errors.append("window.PHARM_DATA_VERSION is missing or stale")
    return errors


def run_validate(show_warnings: bool = True) -> bool:
    r = subprocess.run([sys.executable, str(ROOT / "tools" / "validate.py")],
                       cwd=str(ROOT), capture_output=True, text=True)
    print(r.stdout, end="")
    # The current catalog has thousands of acknowledged soft warnings. Keep
    # normal build output exhaustive, but make the read-only aggregate gate
    # concise unless validation actually fails; stdout retains the warning count.
    if r.stderr and (show_warnings or r.returncode):
        print(r.stderr, end="", file=sys.stderr)
    return r.returncode == 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Build pharma-atlas data layer.")
    ap.add_argument("--merge-research", action="store_true",
                    help="Union tmp/research/*.json into assets/data/ (research wins on id).")
    ap.add_argument("--check", action="store_true",
                    help="Read-only check that manifest and cache tokens match current inputs.")
    args = ap.parse_args()

    if args.check and args.merge_research:
        ap.error("--check cannot be combined with --merge-research")

    if args.check:
        manifest = build_manifest()
        ver = content_hash()
        errors = check_outputs(manifest, ver)
        valid = run_validate(show_warnings=False)
        if errors:
            for error in errors:
                print(f"  ! {error}", file=sys.stderr)
        if errors or not valid:
            return 1
        print(f"build.py --check: manifest + cache tokens current ({ver}); no files written")
        return 0

    if args.merge_research:
        print("build.py: merging research -> assets/data")
        merge_research()
    else:
        print("build.py: manifest + cache-bust only (use --merge-research to ingest tmp/research)")

    manifest = build_manifest()
    ver = content_hash()
    manifest["data_version"] = ver
    write_json(DATA / "manifest.json", manifest)
    print(f"  manifest: {manifest['total_companies']} companies, {manifest['total_products']} products, "
          f"{manifest['total_milestones']} milestones; data_version={ver}")
    for line in stamp_cache_bust(ver):
        print(line)

    if not run_validate():
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
