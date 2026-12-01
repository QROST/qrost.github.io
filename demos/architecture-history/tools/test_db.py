#!/usr/bin/env python3
"""用合成数据和临时文件库验证无损导出、版本迁移和原子导入。"""

from __future__ import annotations

import importlib.util
import json
import os
import sqlite3
import subprocess
import sys
import tempfile
import unittest
from contextlib import closing
from pathlib import Path

TOOLS = Path(__file__).resolve().parent

# Load db.py as a sibling module.
spec = importlib.util.spec_from_file_location("db_mod", TOOLS / "db.py")
assert spec is not None and spec.loader is not None
db = importlib.util.module_from_spec(spec)
sys.path.insert(0, str(TOOLS))
spec.loader.exec_module(db)


V1_SCHEMA = """
CREATE TABLE schema_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE entities (
    id TEXT PRIMARY KEY, entity_type TEXT NOT NULL,
    verification_status TEXT, confidence REAL, region TEXT,
    period TEXT, name_en TEXT, name_zh TEXT, name_native TEXT,
    last_verified TEXT, source_table TEXT NOT NULL, payload TEXT NOT NULL
);
CREATE TABLE relations (
    id TEXT PRIMARY KEY, from_id TEXT NOT NULL, to_id TEXT NOT NULL,
    relation_type TEXT NOT NULL, verification_status TEXT,
    confidence REAL, claim_id TEXT, last_verified TEXT,
    context TEXT NOT NULL, rejection_reasons TEXT NOT NULL
);
CREATE TABLE work_credits (
    id INTEGER PRIMARY KEY AUTOINCREMENT, work_id TEXT NOT NULL,
    claim_id TEXT, entity_id TEXT, entity_type TEXT,
    role TEXT, credit_status TEXT, phase TEXT
);
INSERT INTO schema_meta(key,value) VALUES ('schema_version','1');
"""


def _connect_temp(test: unittest.TestCase) -> sqlite3.Connection:
    """创建临时文件库，并在测试结束后清理。"""
    tmpdir = tempfile.TemporaryDirectory(prefix="archhist-db-test-")
    test.addCleanup(tmpdir.cleanup)
    return db.connect(Path(tmpdir.name) / "test.db")


def _sample_payload() -> tuple[dict, dict]:
    """Build a small synthetic (arrays, shard_meta) fixture covering all fields."""
    arrays = {
        "people": [
            {
                "id": "person-test-1",
                "entity_type": "person",
                "name_en": "Test Architect",
                "name_zh": "测试建筑师",
                "region": "east_asia",
                "verification_status": "verified",
                "confidence": 0.8,
                "last_verified": "2026-08-09",
                "claim_ids": ["claim-test-1"],
                "external_ids": {"wikidata": "Q1"},
            }
        ],
        "practices": [
            {
                "id": "practice-test-1",
                "entity_type": "practice",
                "name_en": "Test Studio",
                "region": "europe",
                "verification_status": "verified",
                "confidence": 0.7,
                "claim_ids": [],
                "external_ids": {},
            }
        ],
        "places": [
            {
                "id": "place-test-1",
                "entity_type": "place",
                "name_en": "Testland",
                "region": "europe",
                "verification_status": "verified",
                "confidence": 0.9,
                "external_ids": {},
            }
        ],
        "works": [
            {
                "id": "work-test-1",
                "entity_type": "work",
                "name_en": "Test Building",
                "region": "east_asia",
                "period": "2000_present",
                "verification_status": "candidate",
                "confidence": 0.45,
                "place_id": "place-test-1",
                "credits": [
                    {
                        "claim_id": "claim-test-2",
                        "entity_id": "person-test-1",
                        "entity_type": "person",
                        "role": "architect",
                        "credit_status": "attributed",
                        "phase": "design",
                    },
                    {
                        "claim_id": "claim-test-3",
                        "entity_id": "practice-test-1",
                        "entity_type": "practice",
                        "role": "firm",
                        "credit_status": "attributed",
                        "phase": "construction",
                    },
                ],
                "external_ids": {"wikidata": "Q2"},
            }
        ],
        "claims": [
            {
                "id": "claim-test-1",
                "subject_id": "person-test-1",
                "predicate": "field_name_en",
                "verification_status": "verified",
                "confidence": 0.8,
                "reviewed_by": "reviewer-test",
                "reviewed_at": "2026-08-09",
                "object": {"value": "Test Architect"},
                "qualifiers": {"rank": "preferred"},
                "evidence": [
                    {
                        "source_id": "wikidata",
                        "locator": "P2561",
                        "snapshot_id": "snap-test-1",
                        "source_record_sha256": "abc123",
                        "extraction_method": "structured_mapping",
                        "support": "explicit",
                        "rank": "preferred",
                        "url": "https://example.com/1",
                    }
                ],
            },
            {
                "id": "claim-test-2",
                "subject_id": "work-test-1",
                "predicate": "field_credits",
                "verification_status": "candidate",
                "confidence": 0.45,
                "evidence": [],
            },
            {
                "id": "claim-test-3",
                "subject_id": "work-test-1",
                "predicate": "field_credits",
                "verification_status": "candidate",
                "confidence": 0.45,
                "evidence": [],
            },
        ],
        "relations": [
            {
                "id": "relation-test-1",
                "from_id": "person-test-1",
                "to_id": "person-test-1",  # self OK for test
                "relation_type": "cofounded_with",
                "verification_status": "candidate",
                "confidence": 0.45,
                "claim_id": "claim-test-1",
                "last_verified": "2026-08-09",
                "context": {"work_id": "work-test-1"},
                "rejection_reasons": ["needs_review"],
            }
        ],
    }
    meta = {
        "generated_from": "wikidata-hydration-test-1",
        "generator": "test-generator@1.0.0",
        "source_id": "wikidata",
        "transformer_id": "test-transformer",
        "transformer_version": "1.0.0",
    }
    return arrays, meta


class SchemaIntegrityTests(unittest.TestCase):
    """The payload/ord columns required for lossless export must exist after init."""

    def test_relations_has_payload_column(self):
        conn = _connect_temp(self)
        try:
            db.init_schema(conn)
            cols = {row["name"] for row in conn.execute("PRAGMA table_info(relations)")}
            self.assertIn("payload", cols, "relations.payload column is required for lossless export")
        finally:
            conn.close()

    def test_work_credits_has_ord_column(self):
        conn = _connect_temp(self)
        try:
            db.init_schema(conn)
            cols = {row["name"] for row in conn.execute("PRAGMA table_info(work_credits)")}
            self.assertIn("ord", cols, "work_credits.ord column preserves credit order")
        finally:
            conn.close()

    def test_schema_version_is_current(self):
        conn = _connect_temp(self)
        try:
            db.init_schema(conn)
            row = conn.execute(
                "SELECT value FROM schema_meta WHERE key='schema_version'"
            ).fetchone()
            self.assertIsNotNone(row)
            self.assertEqual(row["value"], db.SCHEMA_VERSION)
        finally:
            conn.close()

    def test_migration_adds_columns_to_v1_store(self):
        """A v1 store (no payload/ord columns) must migrate cleanly."""
        conn = _connect_temp(self)
        try:
            conn.executescript(V1_SCHEMA)
            with conn:
                conn.execute("BEGIN")
                db.init_schema(conn)
            rel_cols = {r["name"] for r in conn.execute("PRAGMA table_info(relations)")}
            credit_cols = {r["name"] for r in conn.execute("PRAGMA table_info(work_credits)")}
            self.assertIn("payload", rel_cols)
            self.assertIn("ord", credit_cols)
            version = conn.execute(
                "SELECT value FROM schema_meta WHERE key='schema_version'"
            ).fetchone()["value"]
            self.assertEqual(version, db.SCHEMA_VERSION)
        finally:
            conn.close()


class RoundtripLosslessTests(unittest.TestCase):
    """import → build_shard_payload must reproduce every entity/claim/relation field."""

    def test_roundtrip_preserves_all_arrays(self):
        arrays, meta = _sample_payload()
        conn = _connect_temp(self)
        try:
            db.init_schema(conn)
            db.load_entities(conn, arrays)
            db.load_relations(conn, arrays["relations"])
            db.load_claims(conn, arrays["claims"])
            db.load_work_credits(conn, arrays["works"])
            db._store_shard_meta(conn, meta)
            shard = db.build_shard_payload(conn)
            for key in ("people", "practices", "places", "works", "claims", "relations"):
                self.assertEqual(
                    shard[key], arrays[key],
                    f"{key} array differs after SQLite roundtrip",
                )
        finally:
            conn.close()

    def test_roundtrip_preserves_shard_metadata(self):
        arrays, meta = _sample_payload()
        conn = _connect_temp(self)
        try:
            db.init_schema(conn)
            db.load_entities(conn, arrays)
            db._store_shard_meta(conn, meta)
            shard = db.build_shard_payload(conn)
            for key in db.SHARD_META_KEYS:
                self.assertEqual(shard[key], meta[key], f"shard meta {key!r} lost")
        finally:
            conn.close()

    def test_relations_payload_carries_all_fields(self):
        """The relations payload column must hold the full dict, not just scalars."""
        arrays, _ = _sample_payload()
        conn = _connect_temp(self)
        try:
            db.init_schema(conn)
            db.load_relations(conn, arrays["relations"])
            row = conn.execute("SELECT payload FROM relations LIMIT 1").fetchone()
            restored = json.loads(row["payload"])
            original = arrays["relations"][0]
            self.assertEqual(restored, original)
            # Spot-check a field that only lives in payload (not scalar columns).
            self.assertEqual(restored["context"], original["context"])
            self.assertEqual(restored["rejection_reasons"], original["rejection_reasons"])
        finally:
            conn.close()

    def test_work_credits_preserve_order(self):
        """The ord column must preserve the original credits[] sequence."""
        arrays, _ = _sample_payload()
        conn = _connect_temp(self)
        try:
            db.init_schema(conn)
            db.load_work_credits(conn, arrays["works"])
            rows = conn.execute(
                "SELECT entity_id, role, ord FROM work_credits WHERE work_id=? ORDER BY ord",
                ("work-test-1",),
            ).fetchall()
            self.assertEqual(len(rows), 2)
            self.assertEqual(rows[0]["entity_id"], "person-test-1")
            self.assertEqual(rows[0]["ord"], 0)
            self.assertEqual(rows[1]["entity_id"], "practice-test-1")
            self.assertEqual(rows[1]["ord"], 1)
        finally:
            conn.close()

    def test_export_shard_is_deterministic(self):
        """Two exports of the same store must produce byte-identical output."""
        arrays, meta = _sample_payload()
        conn = _connect_temp(self)
        try:
            db.init_schema(conn)
            db.load_entities(conn, arrays)
            db.load_relations(conn, arrays["relations"])
            db.load_claims(conn, arrays["claims"])
            db.load_work_credits(conn, arrays["works"])
            db._store_shard_meta(conn, meta)
            with tempfile.NamedTemporaryFile(suffix=".json", delete=False) as f1:
                path1 = Path(f1.name)
            with tempfile.NamedTemporaryFile(suffix=".json", delete=False) as f2:
                path2 = Path(f2.name)
            try:
                db.export_catalog_shard(conn, path1)
                db.export_catalog_shard(conn, path2)
                self.assertEqual(path1.read_bytes(), path2.read_bytes())
            finally:
                path1.unlink(missing_ok=True)
                path2.unlink(missing_ok=True)
        finally:
            conn.close()


class _CliFixture(unittest.TestCase):
    def setUp(self):
        tmpdir = tempfile.TemporaryDirectory(prefix="archhist-cli-test-")
        self.addCleanup(tmpdir.cleanup)
        self.root = Path(tmpdir.name)
        self.data = self.root / "assets" / "data"
        self.shard = self.data / "catalog" / "wikidata-hydration.json"
        self.snapshots = self.data / "source-snapshots"
        self.db_path = self.root / "data" / "architecture-history.db"

    def _cli(self, *args: str) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [sys.executable, "-B", str(TOOLS / "db.py"), *args],
            cwd=self.root,
            env={**os.environ, "ARCH_HISTORY_ROOT": str(self.root)},
            capture_output=True,
            text=True,
            timeout=30,
            check=False,
        )

    def _import(self, *, success=True) -> subprocess.CompletedProcess[str]:
        result = self._cli("import")
        self.assertEqual(result.returncode == 0, success, result.stdout + result.stderr)
        return result


class AtomicImportTests(_CliFixture):
    def _store_dump(self) -> list[str]:
        with closing(db.connect(self.db_path)) as conn:
            self.assertEqual(conn.execute("PRAGMA integrity_check").fetchone()[0], "ok")
            return list(conn.iterdump())

    def test_final_metadata_error_rolls_back_every_table_and_allows_retry(self):
        arrays, meta = _sample_payload()
        snapshot = self.snapshots / "test-1.json"
        db.write_json(snapshot, {"snapshot_id": meta["generated_from"]})
        db.write_json(self.shard, {**arrays, **meta})
        self._import()
        before = self._store_dump()

        arrays["people"][0]["name_en"] = "Updated Architect"
        arrays["relations"][0]["verification_status"] = "verified"
        arrays["claims"][0]["evidence"][0]["locator"] = "updated-locator"
        arrays["works"][0]["credits"][0]["phase"] = "construction"
        meta["generated_from"] = "wikidata-hydration-test-2"
        snapshot.unlink()
        new_snapshot = self.snapshots / "test-2.json"
        db.write_json(new_snapshot, {"snapshot_id": meta["generated_from"]})
        db.write_json(self.shard, {**arrays, **meta, "generator": None})

        result = self._import(success=False)
        self.assertIn("NOT NULL constraint failed: schema_meta.value", result.stderr)
        self.assertEqual(self._store_dump(), before)

        db.write_json(self.shard, {**arrays, **meta})
        self._import()
        with closing(db.connect(self.db_path)) as conn:
            exported = self.root / "export.json"
            db.export_catalog_shard(conn, exported)
            self.assertEqual(db.load_json(exported), {**arrays, **meta})
            paths = {row[0] for row in conn.execute("SELECT path FROM source_snapshots")}
            self.assertEqual(
                paths,
                {p.relative_to(self.root).as_posix() for p in (new_snapshot, self.shard)},
            )

    def test_snapshot_read_error_rolls_back_v1_schema_migration(self):
        with closing(db.connect(self.db_path)) as conn:
            conn.executescript(V1_SCHEMA)
        before = self._store_dump()

        arrays, meta = _sample_payload()
        db.write_json(self.shard, {**arrays, **meta})
        (self.snapshots / "snapshot-directory.json").mkdir(parents=True)
        result = self._import(success=False)
        self.assertIn("snapshot-directory.json", result.stderr)
        self.assertEqual(self._store_dump(), before)

    def _write_projected_json(self, arrays):
        for key in (*db.ENTITY_SOURCE_TABLES, "relations"):
            db.write_json(self.data / f"{key}.json", {key: arrays[key]})
        db.claims_shards.write_shards(self.data, arrays["claims"])

    def test_missing_projected_base_table_does_not_change_store(self):
        arrays, meta = _sample_payload()
        db.write_json(self.shard, {**arrays, **meta})
        self._import()
        before = self._store_dump()
        self.shard.unlink()
        self._write_projected_json(arrays)

        for key in (*db.ENTITY_SOURCE_TABLES, "relations"):
            with self.subTest(table=key):
                path = self.data / f"{key}.json"
                path.unlink()
                try:
                    result = self._import(success=False)
                    self.assertIn("FileNotFoundError", result.stderr)
                    self.assertIn(str(path), result.stderr)
                    self.assertEqual(self._store_dump(), before)
                finally:
                    db.write_json(path, {key: arrays[key]})

    def test_projected_json_import_clears_old_shard_provenance(self):
        arrays, meta = _sample_payload()
        db.write_json(self.shard, {**arrays, **meta})
        self._import()
        with closing(db.connect(self.db_path)) as conn, conn:
            conn.execute("INSERT INTO schema_meta VALUES ('source_other', 'keep')")

        self.shard.unlink()
        self._write_projected_json(arrays)
        self._import()

        with closing(db.connect(self.db_path)) as conn:
            self.assertEqual(db.build_shard_payload(conn), arrays)
            self.assertEqual(
                dict(conn.execute("SELECT key, value FROM schema_meta")),
                {"schema_version": db.SCHEMA_VERSION, "source_other": "keep"},
            )
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM source_snapshots").fetchone()[0], 0)


class ExportBuildTests(_CliFixture):
    def _prepare(self, *, provenance=True):
        arrays, meta = _sample_payload()
        payload = {**arrays, **(meta if provenance else {})}
        db.write_json(self.shard, payload)
        self._import()
        arrays["people"][0]["name_en"] = "Updated Architect"
        payload["people"] = arrays["people"]
        with closing(db.connect(self.db_path)) as conn, conn:
            db.load_entities(conn, arrays)
        return payload

    def _stub_build(self, exit_code):
        script = self.root / "tools" / "build.py"
        if not script.parent.exists():
            script.parent.mkdir()
        script.write_text(
            "import json, os\n"
            "from pathlib import Path\n"
            "root = Path(os.environ['ARCH_HISTORY_ROOT'])\n"
            "assert root == Path.cwd()\n"
            "shard = root / 'assets/data/catalog/wikidata-hydration.json'\n"
            "assert json.loads(shard.read_text())['people'][0]['name_en'] == 'Updated Architect'\n"
            "print('canonical candidate read by build')\n"
            f"raise SystemExit({exit_code})\n",
            encoding="utf-8",
        )

    def test_custom_full_export_rejected_but_can_stage(self):
        payload = self._prepare()
        before = self.shard.read_bytes()
        target = self.data / "catalog" / "custom.json"
        result = self._cli("export", "--shard", str(target))
        self.assertEqual(result.returncode, 2, result.stderr)
        self.assertIn("--no-build", result.stderr)
        self.assertFalse(target.exists())
        self.assertEqual(self.shard.read_bytes(), before)
        result = self._cli("export", "--no-build", "--shard", str(target))
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(db.load_json(target), payload)
        self.assertEqual(self.shard.read_bytes(), before)

    def test_full_export_requires_provenance_but_draft_does_not(self):
        payload = self._prepare(provenance=False)
        before = self.shard.read_bytes()
        result = self._cli("export")
        self.assertEqual(result.returncode, 2, result.stderr)
        self.assertIn("generated_from", result.stderr)
        self.assertEqual(self.shard.read_bytes(), before)
        result = self._cli("export", "--no-build")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(db.load_json(self.shard), payload)

    def test_build_failure_restores_old_shard_or_removes_new_one(self):
        payload = self._prepare()
        before = self.shard.read_bytes()
        self._stub_build(7)
        result = self._cli("export")
        self.assertEqual(result.returncode, 7, result.stderr)
        self.assertIn("canonical candidate read by build", result.stdout)
        self.assertEqual(self.shard.read_bytes(), before)

        self.shard.unlink()
        result = self._cli("export")
        self.assertEqual(result.returncode, 7, result.stderr)
        self.assertIn("canonical candidate read by build", result.stdout)
        self.assertFalse(self.shard.exists())

        self._stub_build(0)
        rel_shard = self.shard.relative_to(self.root)
        result = self._cli("export", "--shard", str(rel_shard))
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("canonical candidate read by build", result.stdout)
        self.assertEqual(db.load_json(self.shard), payload)


if __name__ == "__main__":
    unittest.main()
