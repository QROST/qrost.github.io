#!/usr/bin/env python3
"""Bucket assignments for the sharded public claims table.

The public claims table is split into ``SHARD_COUNT`` files under
``assets/data/claims/`` so the browser can fetch one small shard when a reader
opens an entity or relation instead of the whole table. A claim belongs to the
shard that ``bucket(subject_id)`` names; every subject's claims therefore sit
in exactly one shard, on disk and in the browser.

build.py partitions the merged claims with this module; validate.py re-partitions
the expected merge the same way and compares each shard, so both a hand-edited
shard and a misplaced claim fail the gate. data-loader.js must implement the
identical FNV-1a bucket function (UTF-8 bytes, 32-bit, mod SHARD_COUNT).
"""

from __future__ import annotations

import hashlib
import json
from pathlib import Path
from typing import Any, Iterator

SHARD_COUNT = 32
FNV_OFFSET = 0x811C9DC5
FNV_PRIME = 0x01000193

# Evidence rows that match the Wikidata structured-mapping shape are stored
# slim: the six per-source fields move to a per-shard ``sources`` table keyed
# by a content hash, and fields equal to these defaults are omitted entirely
# (``contributors`` is always empty and never stored). Any row that does not
# match the shape (future editorial evidence) is stored verbatim instead, so
# the normalizer is fail-safe for new evidence kinds. read_shards() expands
# slim rows back to the full 16-key shape, so every consumer — loader,
# validator, pack tools — sees the same objects as before.
SOURCE_FIELDS = (
    "url",
    "native_record_id",
    "source_record_sha256",
    "snapshot_id",
    "accessed",
    "source_id",
)
WD_ROW_KEYS = frozenset(
    SOURCE_FIELDS
    + (
        "locator",
        "native_field_path",
        "native_predicate",
        "extraction_method",
        "support",
        "rank",
        "language",
        "qualifiers",
        "references",
        "contributors",
    )
)
ROW_DEFAULTS = {
    "extraction_method": "structured_mapping",
    "support": "explicit",
    "rank": "normal",
    "language": None,
    "qualifiers": [],
}


def _source_key(row: dict[str, Any]) -> str:
    payload = "\n".join(str(row[field]) for field in SOURCE_FIELDS)
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()[:12]


def _slim_row_json(row: dict[str, Any], sources: dict[str, dict[str, Any]]) -> str:
    key = _source_key(row)
    if key not in sources:
        sources[key] = {
            "u": row["url"],
            "rid": row["native_record_id"],
            "sha": row["source_record_sha256"],
            "snap": row["snapshot_id"],
            "acc": row["accessed"],
            "src": row["source_id"],
        }
    slim: dict[str, Any] = {
        "ref": key,
        "path": row["native_field_path"],
        "pred": row["native_predicate"],
        "loc": row["locator"],
    }
    for store_key, field, default in (
        ("m", "extraction_method", ROW_DEFAULTS["extraction_method"]),
        ("sup", "support", ROW_DEFAULTS["support"]),
        ("r", "rank", ROW_DEFAULTS["rank"]),
        ("l", "language", ROW_DEFAULTS["language"]),
        ("q", "qualifiers", ROW_DEFAULTS["qualifiers"]),
    ):
        if row[field] != default:
            slim[store_key] = row[field]
    if row["references"]:
        slim["refs"] = row["references"]
    return json.dumps(slim, ensure_ascii=False, separators=(",", ":"))


def _expand_row(slim_json: str, sources: dict[str, dict[str, Any]]) -> dict[str, Any]:
    slim = json.loads(slim_json)
    source = sources[slim["ref"]]
    return {
        "accessed": source["acc"],
        "contributors": [],
        "extraction_method": slim.get("m", "structured_mapping"),
        "language": slim.get("l"),
        "locator": slim["loc"],
        "native_field_path": slim["path"],
        "native_predicate": slim["pred"],
        "native_record_id": source["rid"],
        "qualifiers": slim.get("q", []),
        "rank": slim.get("r", "normal"),
        "references": slim.get("refs", []),
        "snapshot_id": source["snap"],
        "source_id": source["src"],
        "source_record_sha256": source["sha"],
        "support": slim.get("sup", "explicit"),
        "url": source["u"],
    }


def bucket(subject_id: str) -> int:
    """FNV-1a (32-bit) over the UTF-8 bytes of ``subject_id``, mod SHARD_COUNT."""
    value = FNV_OFFSET
    for byte in subject_id.encode("utf-8"):
        value ^= byte
        value = (value * FNV_PRIME) & 0xFFFFFFFF
    return value % SHARD_COUNT


def shard_filename(index: int) -> str:
    return f"shard-{index:02d}.json"


def shard_relative_path(index: int) -> str:
    return f"claims/{shard_filename(index)}"


def shard_dir(data_dir: Path) -> Path:
    return data_dir / "claims"


def shard_paths(data_dir: Path) -> list[Path]:
    return [shard_dir(data_dir) / shard_filename(i) for i in range(SHARD_COUNT)]


def split(claims: list[dict[str, Any]]) -> list[list[dict[str, Any]]]:
    """Partition claims into per-shard lists, preserving the incoming order."""
    shards: list[list[dict[str, Any]]] = [[] for _ in range(SHARD_COUNT)]
    for claim in claims:
        shards[bucket(claim["subject_id"])].append(claim)
    return shards


def _normalize_claim(claim: dict[str, Any], sources: dict[str, dict[str, Any]]) -> dict[str, Any]:
    slim = dict(claim)
    evidence = claim.get("evidence") or []
    if evidence and all(isinstance(row, dict) and frozenset(row.keys()) == WD_ROW_KEYS for row in evidence):
        slim["evidence"] = [
            json.loads(_slim_row_json(row, sources)) for row in evidence
        ]
    return slim


def _denormalize_claim(claim: dict[str, Any], sources: dict[str, dict[str, Any]]) -> dict[str, Any]:
    evidence = claim.get("evidence") or []
    full = dict(claim)
    if evidence and all(isinstance(row, dict) and "ref" in row for row in evidence):
        full["evidence"] = [
            _expand_row(json.dumps(row, ensure_ascii=False), sources)
            for row in evidence
        ]
    return full


def write_shards(data_dir: Path, claims: list[dict[str, Any]]) -> None:
    """Write the shard files for ``claims``, replacing any previous shards.

    Evidence rows matching the Wikidata shape are stored slim (see the module
    docstring): a per-shard ``sources`` table holds the six per-source fields
    once per distinct source record, and defaulted fields are omitted. The
    JSON is compact — the whitespace of indented output was ~38% of the
    published bytes.
    """
    target = shard_dir(data_dir)
    target.mkdir(parents=True, exist_ok=True)
    for stale in target.glob("shard-*.json"):
        stale.unlink()
    for index, rows in enumerate(split(claims)):
        sources: dict[str, dict[str, Any]] = {}
        slim_rows = []
        for claim in rows:
            slim_rows.append(_normalize_claim(claim, sources))
        (target / shard_filename(index)).write_text(
            json.dumps(
                {"claims": slim_rows, "sources": sources},
                ensure_ascii=False,
                separators=(",", ":"),
            )
            + "\n",
            encoding="utf-8",
        )


def read_shards(data_dir: Path) -> list[dict[str, Any]]:
    """Return every claim across all shard files, in shard order, with slim
    evidence rows expanded back to the full 16-key shape."""
    rows: list[dict[str, Any]] = []
    for path in shard_paths(data_dir):
        payload = json.loads(path.read_text(encoding="utf-8"))
        sources = payload.get("sources", {})
        for claim in payload["claims"]:
            rows.append(_denormalize_claim(claim, sources))
    return rows


def iter_public_claim_ids(data_dir: Path) -> Iterator[tuple[str, str]]:
    for path in shard_paths(data_dir):
        payload = json.loads(path.read_text(encoding="utf-8"))
        for claim in payload["claims"]:
            yield path.name, claim["id"]
