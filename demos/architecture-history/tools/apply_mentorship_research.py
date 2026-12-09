#!/usr/bin/env python3
"""Apply an editorial mentorship-research pack to the SQLite authority store.

Reads a content-addressed research pack (editorial-mentorship-YYYY-MM-DD-*.json,
source ``editorial-mentorship-research``) and inserts one candidate
knowledge-transfer relation per pack entry (formal_teacher,
master_of_apprentice, or direct_mentor — always teacher -> student, matching
the catalog's edge direction), with a claim whose evidence row cites the
biography page verbatim (human_excerpt, explicit). Entries whose ordered pair
already has a relation (from any source) are skipped, so the tool is
idempotent.

The pack mirrors build_career_pack.py's binding contract: snapshot_id must
hash the entries.

Usage:
    python3 tools/apply_mentorship_research.py <pack.json> [--dry-run]
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sqlite3
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "data" / "architecture-history.db"

REVIEWER_ID = "reviewer-agentic-zcode"
RELATION_CONFIDENCE = 0.5
MENTORSHIP_TYPES = {"direct_mentor", "formal_teacher", "master_of_apprentice"}
TYPE_LABELS = {
    "direct_mentor": "was mentored by",
    "formal_teacher": "studied under",
    "master_of_apprentice": "apprenticed with",
}


def canonical_hash(value) -> str:
    return hashlib.sha256(
        json.dumps(value, ensure_ascii=False, sort_keys=True,
                   separators=(",", ":")).encode("utf-8")
    ).hexdigest()


def person_id(qid: str) -> str:
    return f"person-wd-{qid.lower()}"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pack", type=Path)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    pack = json.loads(args.pack.read_text(encoding="utf-8"))
    if pack.get("source_id") != "editorial-mentorship-research":
        raise RuntimeError(
            f"pack source_id must be editorial-mentorship-research, got "
            f"{pack.get('source_id')!r}"
        )
    snapshot_id = pack["snapshot_id"]
    entries_canonical = json.dumps(
        pack["entries"], ensure_ascii=False, sort_keys=True,
        separators=(",", ":"),
    ).encode("utf-8")
    expected_id = (
        f"editorial-mentorship-{pack['accessed']}-"
        f"{hashlib.sha256(entries_canonical).hexdigest()[:12]}"
    )
    if snapshot_id != expected_id:
        raise RuntimeError(
            f"snapshot id does not bind the entries hash: {snapshot_id!r}"
        )

    conn = sqlite3.connect(DB_PATH)
    existing_pairs = {
        (row[0], row[1], row[2])
        for row in conn.execute(
            "SELECT from_id, to_id, relation_type FROM relations"
        )
    }
    existing_people = {
        row[0]
        for row in conn.execute("SELECT id FROM entities WHERE source_table='people'")
    }

    inserted = skipped_pair = missing_endpoint = 0
    for entry in pack["entries"]:
        relation_type = entry["relation_type"]
        if relation_type not in MENTORSHIP_TYPES:
            raise RuntimeError(f"entry relation_type out of scope: {relation_type!r}")
        student = person_id(entry["student_qid"])
        teacher = person_id(entry["teacher_qid"])
        if student not in existing_people or teacher not in existing_people:
            missing_endpoint += 1
            print(
                f"  SKIP (endpoint not in store): {student} <- {teacher}",
                file=sys.stderr,
            )
            continue
        pair = (teacher, student, relation_type)
        reverse = (student, teacher, relation_type)
        if pair in existing_pairs or reverse in existing_pairs:
            skipped_pair += 1
            continue

        slug_t = entry["teacher_qid"].lower()
        slug_s = entry["student_qid"].lower()
        relation_slug = relation_type.replace("_", "-")
        relation_id = f"relation-res-{relation_slug}-{slug_t}-{slug_s}"
        claim_id = f"claim-{relation_id}"

        names = {}
        for eid in (student, teacher):
            row = conn.execute(
                "SELECT payload FROM entities WHERE id = ?", (eid,)
            ).fetchone()
            names[eid] = json.loads(row[0]).get("name_en") or eid

        evidence_rows = []
        for index, citation in enumerate(entry["citations"]):
            evidence_rows.append({
                "accessed": pack["accessed"],
                "contributors": [],
                "extraction_method": "human_excerpt",
                "language": "en",
                "locator": f"{slug_t}/{relation_type}/{slug_s}#{index}",
                "native_field_path": f"/entries/{index}",
                "native_predicate": relation_type,
                "native_record_id": f"{entry['teacher_qid']}/{entry['student_qid']}",
                "qualifiers": [],
                "rank": None,
                "references": [],
                "snapshot_id": snapshot_id,
                "source_id": "editorial-mentorship-research",
                "source_record_sha256": canonical_hash(entry),
                "support": "explicit",
                "url": citation["url"],
            })

        first_quote = entry["citations"][0]["quote_en"]
        label = TYPE_LABELS[relation_type]
        context = {
            "date_end": None,
            "date_start": None,
            "institution_id": None,
            "note_en": (
                f"Documented mentorship edge: {names[student]} {label} "
                f"{names[teacher]}. Source quote: \"{first_quote}\" "
                f"({entry['citations'][0]['title']})."
            ),
            "note_zh": (
                f"有据师承边：{names[student]} 曾{label} {names[teacher]}。"
                f"来源引文：\"{first_quote}\"（{entry['citations'][0]['title']}）。"
            ),
            "practice_id": None,
            "work_id": None,
        }

        relation_payload = {
            "claim_id": claim_id,
            "confidence": RELATION_CONFIDENCE,
            "context": context,
            "from_id": teacher,
            "id": relation_id,
            "last_verified": pack["accessed"],
            "rejection_reasons": [
                "Documented quote establishes the mentorship but not exact "
                "dates or studio context."
            ],
            "relation_type": relation_type,
            "to_id": student,
            "verification_status": "candidate",
        }
        claim_payload = {
            "confidence": RELATION_CONFIDENCE,
            "evidence": evidence_rows,
            "id": claim_id,
            "object": {"entity_id": student},
            "qualifiers": {"from_id": teacher},
            "predicate": relation_type,
            "reviewed_at": pack["accessed"],
            "reviewed_by": REVIEWER_ID,
            "subject_id": relation_id,
            "verification_status": "candidate",
        }

        if not args.dry_run:
            conn.execute(
                "INSERT INTO relations (id, from_id, to_id, relation_type,"
                " verification_status, confidence, claim_id, last_verified,"
                " context, rejection_reasons, payload)"
                " VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (
                    relation_id, teacher, student, relation_type,
                    "candidate", RELATION_CONFIDENCE, claim_id,
                    pack["accessed"], json.dumps(context, ensure_ascii=False),
                    json.dumps(relation_payload["rejection_reasons"],
                               ensure_ascii=False),
                    json.dumps(relation_payload, ensure_ascii=False,
                               sort_keys=True),
                ),
            )
            conn.execute(
                "INSERT INTO claims (id, subject_id, predicate,"
                " verification_status, confidence, reviewed_by, reviewed_at,"
                " object, qualifiers, payload)"
                " VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (
                    claim_id, relation_id, relation_type, "candidate",
                    RELATION_CONFIDENCE, REVIEWER_ID, pack["accessed"],
                    json.dumps(claim_payload["object"], ensure_ascii=False),
                    json.dumps(claim_payload["qualifiers"],
                               ensure_ascii=False),
                    json.dumps(claim_payload, ensure_ascii=False,
                               sort_keys=True),
                ),
            )
        existing_pairs.add(pair)
        inserted += 1
        print(f"  + {names[teacher]} -> {names[student]} ({relation_type})")

    if not args.dry_run:
        conn.commit()
    conn.close()
    print(
        f"\nAPPLIED: {inserted} inserted, {skipped_pair} already present,"
        f" {missing_endpoint} skipped for missing endpoints."
    )
    print("Next: run `python3 tools/db.py export`.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
