#!/usr/bin/env python3
"""Build a separate index of unreviewed, revision-pinned Wikidata records.

Run with --fetch --extend --scratch PATH once. Re-run without --fetch to use the responses
in PATH, or --check to verify the committed projection offline. Refresh is opt-in.
The revision in each link is the statement subject, including reverse relations.
"""
from __future__ import annotations

import argparse
import csv
import json
import re
import subprocess
import time
import urllib.parse
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "assets/data"
TARGET = ROOT / "assets/js/reading-candidates.js"
AGENT = "CuriousArcArchitectureCatalog/1.0 (https://qrost.github.io/demos/architecture-history/; research reference)"
ENDPOINT = "https://query.wikidata.org/sparql"
BATCH = 370
INTERVAL = 65
MAX_RESULTS = 30000
PREFIX = "window.ARCH_READING_CANDIDATES = "
CONFIG = json.loads((BASE / "methodology/wikidata-coverage-config.json").read_text(encoding="utf-8"))
TYPES = {t["qid"] for t in CONFIG["exact_instance_allowlist"]}
REGIONS = {t["country_qid"]: t["region"] for t in CONFIG["country_region_authority"]}
WORK_QUERY = """
SELECT ?person ?work ?kind ?rev ?workLabel ?zh ?country WHERE {
  VALUES ?person { %s }
  ?work wdt:P84 ?person ; wdt:P31 ?kind ; schema:version ?rev .
  OPTIONAL { ?work wdt:P17 ?country . }
  OPTIONAL { ?work rdfs:label ?zh . FILTER(LANG(?zh)="zh") }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul,zh,ja,de,fr,es,it,nl,ru,pt,sv,pl,cs,fi,uk". }
}"""
RELATION_QUERY = """
SELECT ?person ?peer ?predicate ?rev WHERE {
  VALUES ?person { %s }
  VALUES ?predicate { wdt:P1066 wdt:P802 }
  ?person ?predicate ?peer ; schema:version ?rev .
}"""


MORE_PEOPLE = """
SELECT ?person ?peer ?predicate ?rev WHERE {
  VALUES ?person { %s }
  VALUES ?predicate { wdt:P184 wdt:P185 wdt:P737 wdt:P1327 }
  ?person ?predicate ?peer ; schema:version ?rev .
}"""
MORE_PROJECTS = """
SELECT ?work ?person ?rev ?opened WHERE {
  VALUES ?work { %s }
  ?work wdt:P84 ?person ; schema:version ?rev .
  OPTIONAL { ?work wdt:P1619 ?opened }
}"""


def more_batches(data, works, extra_works=()):
    people, _, _ = data
    for topic, query, ids in [
        ('ties', MORE_PEOPLE, sorted(p["external_ids"]["wikidata"] for p in people.values())),
        ('authors', MORE_PROJECTS, sorted(w["id"][8:].upper() for w in works)),
        # A separate namespace preserves previously archived batch IDs.
        ('type-authors', MORE_PROJECTS, sorted(w["id"][8:].upper() for w in extra_works)),
    ]:
        for start in range(0, len(ids), BATCH):
            group = ids[start:start+BATCH]
            require(all(re.fullmatch("Q[1-9][0-9]*", v) for v in group), "bad item")
            sparql = query % " ".join("wd:" + q for q in group) + f" LIMIT {MAX_RESULTS}"
            yield topic, start // BATCH, sparql



def require(condition, detail):
    if not condition:
        raise ValueError(detail)


def type_authorities():
    """Only concrete building types reviewed for this supplemental index.

    The catalogue's pinned classification and coverage matrix stay unchanged.
    Keep both the type definition revision and the individual P84 claim revision.
    """
    excluded = {item["qid"] for item in CONFIG["excluded_discovery_classes"]}
    # Business/educational institutions, design concepts and artworks alone do
    # not identify a physical building. Their building-specific types may do so.
    excluded.update({"Q27686", "Q3914", "Q860861", "Q1076486", "Q43229", "Q25447168",
                     "Q20437094", "Q575759", "Q179700", "Q811683", "Q811102"})
    found = set()
    with Path(__file__).with_name("reading-building-types.tsv").open(encoding="utf-8") as fd:
        for row in csv.DictReader(fd, delimiter="\t"):
            key = row["qid"]
            require(re.fullmatch(r"Q[1-9][0-9]*", key), "invalid building type")
            require(key not in found | TYPES | excluded, f"duplicate or excluded type {key}")
            require(row["label"].strip() and re.fullmatch(r"[1-9][0-9]*", row["revision"]),
                    f"missing label/revision for {key}")
            found.add(key)
    require(found, "empty building-type authority")
    return found


def catalog():
    def load(path, key):
        return json.loads(path.read_text(encoding="utf-8"))[key]
    people = {p["id"]: p for p in load(BASE / "people.json", "people")}
    credited = {(w["id"], c["entity_id"])
                for f in sorted((BASE / "works").glob("shard-*.json"))
                for w in load(f, "works") for c in w["credits"]}
    relations = load(BASE / "relations.json", "relations")
    return people, credited, relations


def batches(people, credited, relations):
    has_work = {who for _, who in credited}
    has_link = {r[k] for r in relations for k in ("from_id", "to_id")}
    people_order = sorted(people.values(), key=lambda p: (
        p["id"] in has_work, p["id"] in has_link, p["region"] != "east_asia",
        p["region"] in ("europe", "north_america"), int(p["external_ids"]["wikidata"][1:])))
    for topic, query in [("works", WORK_QUERY), ("relations", RELATION_QUERY)]:
        ids = [p["external_ids"]["wikidata"] for p in people_order
               if topic == "relations" or (p["id"] not in has_work and "architect" in p["roles"])]
        for i in range(0, len(ids), BATCH):
            values = ids[i:i + BATCH]
            require(all(re.fullmatch("Q[1-9][0-9]*", v) for v in values), "bad item")
            sparql = query % " ".join("wd:" + q for q in values) + f" LIMIT {MAX_RESULTS}"
            yield topic, i // BATCH, sparql


def download(scratch, jobs):
    scratch.mkdir(parents=True, exist_ok=True)
    last = 0
    for topic, n, query in jobs:
        out = scratch / f"{topic}-{n:03}.json"
        if out.exists():
            require(json.loads(out.read_text())["query"] == query, "stale scratch batch")
            continue
        url = ENDPOINT + "?" + urllib.parse.urlencode({"format": "json", "query": query})
        require(len(url) < 7800, "batch URL too long")
        pause = last + INTERVAL - time.monotonic()
        if pause > 0:
            time.sleep(pause)
        last = time.monotonic()
        raw = subprocess.check_output(["curl", "-fsSL", "--max-time", "65", "-A", AGENT, url])
        rows = json.loads(raw)["results"]["bindings"]
        require(len(rows) < MAX_RESULTS, "possibly truncated response")
        require(rows or topic in ("relations", "ties"), "empty works response")
        out.write_text(json.dumps(dict(query=query, rows=rows), ensure_ascii=False), encoding="utf-8")
        print(out.name, len(rows), flush=True)

def qid(row, key):
    uri = row[key]["value"]
    require(re.fullmatch(r"http://www.wikidata.org/entity/Q[1-9][0-9]*", uri), "unexpected entity URI")
    return uri.rsplit("/", 1)[1]


def url_for(subject, rev):
    require(re.fullmatch(r"[1-9][0-9]*", rev), "unexpected revision")
    return f"https://www.wikidata.org/w/index.php?title={subject}&oldid={rev}"


def person(q):
    return "person-wd-" + q.lower()


def pair(a, b):
    return tuple(sorted([a, b]))


def existing_study(relations):
    return {pair(r["from_id"], r["to_id"]) for r in relations
            if r["relation_type"] in {"student_of_recorded", "formal_teacher", "master_of_apprentice"}}


def chronology(teacher, student):
    end = (teacher.get("death") or {}).get("latest")
    birth = (student.get("birth") or {}).get("earliest")
    return not (end and birth and end < birth)


def project(scratch, jobs, data, *, types=TYPES):
    people, credited, relations = data
    have = existing_study(relations)
    groups, study = defaultdict(list), defaultdict(list)
    for topic, n, query in jobs:
        batch = json.loads((scratch / f"{topic}-{n:03}.json").read_text(encoding="utf-8"))
        require(batch["query"] == query, "batch identity changed")
        require(len(batch["rows"]) < MAX_RESULTS, "possibly truncated")
        for row in batch["rows"]:
            q = qid(row, "person")
            pid = person(q)
            require(pid in people and re.search(rf"wd:{q}\b", query), "unexpected person")
            rev = row["rev"]["value"]
            if topic == "works":
                work_qid = qid(row, "work")
                wid = "work-wd-" + work_qid.lower()
                if qid(row, "kind") not in types or (wid, pid) in credited:
                    continue
                groups[work_qid].append(row)
            else:
                peer = person(qid(row, "peer"))
                prop = row["predicate"]["value"].rsplit("/", 1)[-1]
                require(prop in ("P1066", "P802"), "unknown property")
                if peer not in people or peer == pid or pair(pid, peer) in have:
                    continue
                teacher, student = (peer, pid) if prop == "P1066" else (pid, peer)
                if chronology(people[teacher], people[student]):
                    study[(teacher, student)].append((prop, url_for(q, rev)))

    works, links = [], []
    for q, rows in sorted(groups.items()):
        if len({r["rev"]["value"] for r in rows}) > 1:
            continue  # A single pinned URL must support all credits in a row.
        row = rows[0]
        rev = row["rev"]["value"]
        label = row["workLabel"]["value"].strip()
        if not label or re.fullmatch("Q[0-9]+", label):
            continue
        lang = row["workLabel"].get("xml:lang", "mul")
        zh = row.get("zh", {}).get("value") or (label if lang.startswith("zh") else None)
        regions = {REGIONS.get(qid(r, "country")) for r in rows if "country" in r}
        w = {
            "id": "work-wd-" + q.lower(), "name_en": label, "name_zh": zh,
            "label_language": lang, "url": url_for(q, rev),
            "credits": [{"entity_id": pid} for pid in sorted({person(qid(r, "person")) for r in rows})],
            "instance_of": sorted({qid(r, "kind") for r in rows}),
        }
        if len(regions) == 1 and None not in regions:
            w["region"] = next(iter(regions))
        works.append(w)
    for (teacher, student), evidence in sorted(study.items()):
        if (student, teacher) in study:
            continue
        prop, url = min(evidence)
        links.append({"id": "study-" + teacher + "-" + student, "from_id": teacher,
                      "to_id": student, "relation_type": "student_of_recorded",
                      "property": prop, "url": url})
    return {"works": works, "relations": links}


PROPERTIES = {
    "P1066": ("student_of_recorded", True),
    "P802": ("student_of_recorded", False),
    "P184": ("doctoral_advisor", True),
    "P185": ("doctoral_advisor", False),
    "P737": ("documented_influence", True),
    "P1327": ("professional_collaborator", False),
}


def relation_family(kind):
    return "study" if kind in ("student_of_recorded", "doctoral_advisor", "formal_teacher",
                               "master_of_apprentice") else kind


def signature(a, b, kind):
    return (relation_family(kind), *pair(a, b))


def plausible(people, a, b, kind):
    first, second = people[a], people[b]
    if kind == "documented_influence":
        # A building or publication can influence someone born centuries later.
        return chronology(second, first)
    if not (chronology(first, second) and chronology(second, first)):
        return False
    if kind == "doctoral_advisor":
        birth = (second.get("birth") or {}).get("earliest")
        end = (first.get("death") or {}).get("latest")
        return not (birth and end and end - birth < 14)
    return True


def additional_works(scratch, jobs, data, payload):
    """Never import the same building a second time through a narrower P31."""
    works_only = [job for job in jobs if job[0] == "works"]
    projected = project(scratch, works_only, data, types=type_authorities())
    assigned = {wid for wid, _ in data[1]} | {w["id"] for w in payload["works"]}
    return [w for w in projected["works"] if w["id"] not in assigned]


def extend(scratch, jobs, payload, data):
    people, base_credits, base_relations = data
    have = {signature(r["from_id"], r["to_id"], r["relation_type"])
            for r in base_relations + payload["relations"]}
    works = {w["id"]: w for w in payload["works"]}
    openings, by_work, links = defaultdict(set), defaultdict(set), defaultdict(list)
    for topic, n, query in jobs:
        batch = json.loads((scratch / f"{topic}-{n:03}.json").read_text(encoding="utf-8"))
        require(batch["query"] == query and len(batch["rows"]) < MAX_RESULTS, "unexpected batch")
        subjects = set(re.findall(r"wd:(Q[0-9]+)\b", query))
        for row in batch["rows"]:
            q = qid(row, "person" if topic == "ties" else "work")
            require(q in subjects, "unexpected subject")
            url = url_for(q, row["rev"]["value"])
            if topic in ("authors", "type-authors"):
                wid = "work-wd-" + q.lower()
                if works[wid]["url"] != url:
                    continue  # Never silently attach facts from a different revision.
                if row["person"]["value"].startswith("http://www.wikidata.org/.well-known/genid/"):
                    continue  # Wikibase "some value" is not a named architect.
                pid = person(qid(row, "person"))
                if pid in people and "architect" in people[pid]["roles"] and (wid, pid) not in base_credits:
                    by_work[wid].add(pid)
                if "opened" in row:
                    openings[wid].add(row["opened"]["value"])
                continue
            require(topic == "ties", "invalid topic")
            pid, peer = person(q), person(qid(row, "peer"))
            prop = row["predicate"]["value"].rsplit("/", 1)[-1]
            require(prop in {"P184", "P185", "P737", "P1327"}, "unexpected property")
            if peer not in people or pid == peer:
                continue
            kind, reverse = PROPERTIES[prop]
            a, b = (peer, pid) if reverse else (pid, peer)
            key = signature(a, b, kind)
            if key not in have and plausible(people, a, b, kind):
                links[key].append((a, b, kind, prop, url))
    for wid, pids in by_work.items():
        pids.update(credit["entity_id"] for credit in works[wid]["credits"])
        works[wid]["credits"] = [{"entity_id": pid} for pid in sorted(pids)]
        dates = openings[wid]
        # P1619 is an opening date, not necessarily completion or design.
        if len(dates) == 1:
            date = next(iter(dates))
            if re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ", date) and 0 < int(date[:4]) <= 2026:
                works[wid]["opened"] = int(date[:4])
    for _, evidence in sorted(links.items()):
        a, b, kind, prop, url = min(evidence)
        if kind != "professional_collaborator" and len({e[:2] for e in evidence}) != 1:
            continue
        payload["relations"].append({"id": f"{kind}-{a}-{b}", "from_id": a, "to_id": b,
                                     "relation_type": kind, "property": prop, "url": url})


def check(payload, data):
    people, credited, relations = data
    credited = set(credited)
    have = {signature(r["from_id"], r["to_id"], r["relation_type"]) for r in relations}
    used, new_people = set(), set()
    extra_types = type_authorities()
    works_in_base = {wid for wid, _ in credited}
    for w in payload["works"]:
        wid = w["id"]
        require(wid not in used and re.fullmatch("work-wd-q[1-9][0-9]*", wid), "duplicate/invalid building")
        used.add(wid)
        require(w["credits"] and w["name_en"].strip(), "missing label or credit")
        types = set(w["instance_of"])
        require(types and (types <= TYPES or types <= extra_types), "unapproved or mixed building type")
        if types <= extra_types:
            require(wid not in works_in_base, "reimported building through a narrower type")
        require(w["url"] == url_for(wid[8:].upper(), w["url"].split("=")[-1]), "work revision mismatch")
        if "opened" in w:
            require(type(w["opened"]) is int and 0 < w["opened"] <= 2026, "unexpected opening year")
        for credit in w["credits"]:
            pid = credit["entity_id"]
            require(pid in people and (wid, pid) not in credited and "architect" in people[pid]["roles"],
                    "duplicate or dangling credit")
            credited.add((wid, pid))
            new_people.add(pid)
    for r in payload["relations"]:
        a, b = r["from_id"], r["to_id"]
        require(r["property"] in PROPERTIES, "unexpected property")
        kind, reverse = PROPERTIES[r["property"]]
        require(r["relation_type"] == kind, "invalid relationship")
        key = signature(a, b, kind)
        require(a in people and b in people and a != b and key not in have,
                "invalid or redundant relationship")
        have.add(key)
        require(plausible(people, a, b, kind), "impossible sequence")
        subject = b if reverse else a
        require(r["url"] == url_for(subject[10:].upper(), r["url"].split("=")[-1]), "wrong evidence subject")
    print(f"{len(used)} candidate works ({len(used - works_in_base)} absent from credits), "
          f"{sum(len(w['credits']) for w in payload['works'])} credits for {len(new_people)} people, "
          f"{len(payload['relations'])} new candidate links")


def encode(payload):
    # A line per record for reviewable diffs without multi-megabyte lines.
    def rows(array):
        return ",\n".join(json.dumps(v, ensure_ascii=False, separators=(",", ":")) for v in array)
    return ("// Generated by tools/reading_candidates.py · Wikidata CC0 · unreviewed statement candidates.\n" +
            PREFIX + '{"works":[\n' + rows(payload["works"]) + '\n],"relations":[\n' +
            rows(payload["relations"]) + '\n]};\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--scratch", type=Path, help="Local raw response cache")
    parser.add_argument("--fetch", action="store_true", help="Fetch missing batches, respecting source pacing")
    parser.add_argument("--extend", action="store_true", help="Include co-credits, openings and additional ties")
    parser.add_argument("--check", action="store_true", help="Offline integrity check only")
    args = parser.parse_args()
    data = catalog()
    if args.check:
        raw = TARGET.read_text(encoding="utf-8")
        payload = json.loads(raw.split(PREFIX, 1)[1].strip().removesuffix(";"))
        check(payload, data)
        require(encode(payload) == raw, "candidate serialization drift")
        return
    if not args.scratch:
        parser.error("supply --scratch PATH to rebuild from raw releases")
    jobs = list(batches(*data))
    if args.fetch:
        download(args.scratch, jobs)
    payload = project(args.scratch, jobs, data)
    primary = payload["works"]
    extra = additional_works(args.scratch, jobs, data, payload)
    payload["works"] = primary + extra
    if args.extend:
        more = list(more_batches(data, primary, extra))
        if args.fetch:
            if any(not (args.scratch / f"{t}-{i:03}.json").exists() for t, i, _ in more):
                time.sleep(INTERVAL)
            download(args.scratch, more)
        extend(args.scratch, more, payload, data)
    check(payload, data)
    TARGET.write_text(encode(payload), encoding="utf-8")


if __name__ == "__main__":
    main()
