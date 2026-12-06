#!/usr/bin/env python3
"""Bucket assignments for the sharded public works table.

The public works table is split into ``WORK_SHARD_COUNT`` files under
``assets/data/works/`` so no single file approaches the repository's
per-file size limit as the works table scales toward the full P84 corpus,
and so the browser can fetch every bucket in parallel at startup. A work
belongs to the shard that ``bucket(work_id)`` names; a work therefore sits
in exactly one shard, on disk and in the browser, and an update only
rewrites the buckets its works landed in.

build.py partitions the merged works with this module; validate.py
re-partitions the expected merge the same way and compares each shard.
data-loader.js must implement the identical FNV-1a bucket function
(UTF-8 bytes, 32-bit, mod WORK_SHARD_COUNT) and fetch every bucket in
parallel — the page filters and sorts the full in-memory work set.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

WORK_SHARD_COUNT = 24
FNV_OFFSET = 0x811C9DC5
FNV_PRIME = 0x01000193


def bucket(work_id: str) -> int:
    """FNV-1a (32-bit) over the UTF-8 bytes of ``work_id``, mod WORK_SHARD_COUNT."""
    value = FNV_OFFSET
    for byte in work_id.encode("utf-8"):
        value ^= byte
        value = (value * FNV_PRIME) & 0xFFFFFFFF
    return value % WORK_SHARD_COUNT


def shard_filename(index: int) -> str:
    return f"shard-{index:02d}.json"


def shard_relative_path(index: int) -> str:
    return f"works/{shard_filename(index)}"


def shard_dir(data_dir: Path) -> Path:
    return data_dir / "works"


def shard_paths(data_dir: Path) -> list[Path]:
    return [shard_dir(data_dir) / shard_filename(i) for i in range(WORK_SHARD_COUNT)]


def split(works: list[dict[str, Any]]) -> list[list[dict[str, Any]]]:
    """Partition works into per-shard lists, preserving the incoming order."""
    shards: list[list[dict[str, Any]]] = [[] for _ in range(WORK_SHARD_COUNT)]
    for work in works:
        shards[bucket(work["id"])].append(work)
    return shards


def write_work_shards(data_dir: Path, works: list[dict[str, Any]]) -> None:
    """Write the shard files for ``works`` (compact JSON), replacing any
    previous shards. Callers must remove a legacy works.json."""
    target = shard_dir(data_dir)
    target.mkdir(parents=True, exist_ok=True)
    for stale in target.glob("shard-*.json"):
        stale.unlink()
    for index, rows in enumerate(split(works)):
        (target / shard_filename(index)).write_text(
            json.dumps({"works": rows}, ensure_ascii=False, separators=(",", ":"))
            + "\n",
            encoding="utf-8",
        )


def read_work_shards(data_dir: Path) -> list[dict[str, Any]]:
    """Return every work across all shard files, in shard order."""
    rows: list[dict[str, Any]] = []
    for path in shard_paths(data_dir):
        rows.extend(json.loads(path.read_text(encoding="utf-8"))["works"])
    return rows
