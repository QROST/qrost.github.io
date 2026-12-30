#!/usr/bin/env python3
"""Static page-contract tests for the Architecture Lineages browser."""

from __future__ import annotations

import hashlib
import json
import re
import struct
import unittest
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
HTML = ROOT / "index.html"
I18N = ROOT / "assets" / "js" / "i18n.js"
LOADER = ROOT / "assets" / "js" / "data-loader.js"
APP = ROOT / "assets" / "js" / "app.js"
MAPS = ROOT / "assets" / "js" / "maps.js"
CSS = ROOT / "assets" / "css" / "architecture-history.css"
MANIFEST = ROOT / "assets" / "data" / "manifest.json"


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.ids: set[str] = set()
        self.id_counts: Counter[str] = Counter()
        self.i18n_keys: set[str] = set()
        self.asset_refs: list[str] = []
        self.scripts: list[dict[str, str]] = []
        self.images: list[dict[str, str]] = []

    def handle_starttag(
        self,
        tag: str,
        attrs: list[tuple[str, str | None]],
    ) -> None:
        row = {key: value or "" for key, value in attrs}
        if row.get("id"):
            self.ids.add(row["id"])
            self.id_counts[row["id"]] += 1
        for attr in ("data-i18n", "data-i18n-placeholder", "data-i18n-aria-label"):
            if row.get(attr):
                self.i18n_keys.add(row[attr])
        if tag == "script":
            self.scripts.append(row)
        if tag == "img":
            self.images.append(row)
        for attr in ("src", "href"):
            ref = row.get(attr, "")
            if ref.startswith("assets/js/") or ref.startswith("assets/css/"):
                self.asset_refs.append(ref)


class PageContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.html = HTML.read_text(encoding="utf-8")
        cls.i18n = I18N.read_text(encoding="utf-8")
        cls.loader = LOADER.read_text(encoding="utf-8")
        cls.app = APP.read_text(encoding="utf-8")
        cls.maps = MAPS.read_text(encoding="utf-8")
        cls.css = CSS.read_text(encoding="utf-8")
        cls.manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
        cls.parser = PageParser()
        cls.parser.feed(cls.html)

    def test_required_browser_surfaces_exist(self) -> None:
        required = {
            "world-map",
            "coordinate-list",
            "catalog-search",
            "region-filter",
            "period-filter",
            "status-filter",
            "catalog-table-body",
            "catalog-card-list",
            "catalog-prev",
            "catalog-next",
            "catalog-page-status",
            "lineage-graph",
            "lineage-list",
            "coverage-matrix",
            "source-grid",
            "source-registry-copy",
            "detail-modal",
            "detail-close",
            "init-error",
        }
        self.assertEqual(required - self.parser.ids, set())
        self.assertEqual(
            {key: count for key, count in self.parser.id_counts.items() if count > 1},
            {},
        )

    def test_every_static_i18n_reference_is_declared(self) -> None:
        declared = set(
            re.findall(
                r"^\s{4}([A-Za-z][A-Za-z0-9_]*):\s*\{",
                self.i18n,
                flags=re.MULTILINE,
            )
        )
        self.assertEqual(self.parser.i18n_keys - declared, set())

    def test_local_assets_are_content_hash_stamped(self) -> None:
        self.assertEqual(len(self.parser.asset_refs), len(set(self.parser.asset_refs)))
        for ref in self.parser.asset_refs:
            match = re.fullmatch(r"([^?]+)\?v=([0-9a-f]{10})", ref)
            self.assertIsNotNone(match, ref)
            path = ROOT / match.group(1)
            self.assertTrue(path.is_file(), path)
            expected = hashlib.sha1(path.read_bytes()).hexdigest()[:10]
            self.assertEqual(match.group(2), expected, ref)

    def test_echarts_is_exactly_pinned_with_sri(self) -> None:
        matches = [
            script
            for script in self.parser.scripts
            if "echarts" in script.get("src", "")
        ]
        self.assertEqual(len(matches), 1)
        script = matches[0]
        self.assertEqual(
            script["src"],
            "https://cdn.jsdelivr.net/npm/echarts@6.1.0/dist/echarts.min.js",
        )
        self.assertEqual(
            script.get("integrity"),
            "sha384-C2iskrW/uPW46KzOjrvJIQo4YkV8lkD+QS0CrDN18IIPIpT/g2USu8bTP3nvmIAD",
        )
        self.assertEqual(script.get("crossorigin"), "anonymous")

    def test_script_dependency_order_is_explicit(self) -> None:
        sources = [script.get("src", "").split("?", 1)[0] for script in self.parser.scripts]
        expected = [
            "assets/js/world-geo.js",
            "https://cdn.jsdelivr.net/npm/echarts@6.1.0/dist/echarts.min.js",
            "assets/js/i18n.js",
            "assets/js/touch-gate.js",
            "assets/js/data-loader.js",
            "assets/js/maps.js",
            "assets/js/reading.js",
            "assets/js/reading-candidates.js",
            "assets/js/reading-index.js",
            "assets/js/focus.js",
            "assets/js/app.js",
        ]
        self.assertEqual([source for source in sources if source], expected)

    def test_loader_version_matches_manifest(self) -> None:
        match = re.search(
            r"const DATA_VERSION = '([0-9a-f]{64})';",
            self.loader,
        )
        self.assertIsNotNone(match)
        self.assertEqual(match.group(1), self.manifest["data_version"])
        manifest_hash = re.search(
            r"const MANIFEST_SHA256 = '([0-9a-f]{64})';",
            self.loader,
        )
        self.assertIsNotNone(manifest_hash)
        self.assertEqual(
            manifest_hash.group(1),
            hashlib.sha256(MANIFEST.read_bytes()).hexdigest(),
        )
        self.assertIn(
            f"const SCHEMA_ID = '{self.manifest['schema_id']}';",
            self.loader,
        )
        self.assertIn(
            f"const SCHEMA_VERSION = '{self.manifest['schema_version']}';",
            self.loader,
        )

    def test_loader_uses_public_arrays_not_private_or_snapshot_payloads(self) -> None:
        for filename in (
            "manifest.json",
            "works",
            "people.json",
            "practices.json",
            "places.json",
            "relations.json",
            "claims",
            "source-registry.json",
            "methodology/wikidata-coverage-config.json",
        ):
            self.assertIn(filename, self.loader)
        self.assertNotIn("source-snapshots/", self.loader)
        self.assertNotIn("catalog/", self.loader)

    def test_claims_are_lazy_shards_fetched_per_subject(self) -> None:
        initial_files = re.search(
            r"const INITIAL_FILES = \{(?P<body>.*?)\n  \};",
            self.loader,
            flags=re.DOTALL,
        )
        self.assertIsNotNone(initial_files)
        self.assertNotIn("claims/", initial_files.group("body"))
        self.assertIn("const CLAIMS_SHARD_COUNT = 32;", self.loader)
        self.assertIn("const CLAIMS_DIR = 'claims';", self.loader)
        self.assertIn("async function loadClaimsShard(index)", self.loader)
        self.assertIn("async function loadClaimsForSubject(subjectId)", self.loader)
        self.assertIn("Object.entries(INITIAL_FILES)", self.loader)
        self.assertIn("loadClaimsForSubject: loadClaimsForSubject", self.loader)
        for phrase in (
            "fetchJson(filename, expected)",
            "assertArray({ claims: expanded }, 'claims', filename)",
            # Evidence rows are stored slim and expanded against the shard's
            # sources table before the count check (see claims_shards.py).
            "Unknown source reference in claims shard",
            "assertCount(",
            "claimsShardPromises.delete(index)",
            # The bucket function must stay byte-identical to
            # tools/claims_shards.py (FNV-1a over UTF-8 bytes).
            "hash ^= bytes[i];",
            "hash = Math.imul(hash, 0x01000193) >>> 0;",
            "return hash % CLAIMS_SHARD_COUNT;",
        ):
            self.assertIn(phrase, self.loader)
        self.assertIn("loader.loadClaimsForSubject(subjectId)", self.app)
        self.assertIn("Architecture claims failed:", self.app)
        self.assertIn("data-retry-claims", self.app)

    def test_loader_verifies_manifest_hashes_and_counts(self) -> None:
        for phrase in (
            "response.arrayBuffer()",
            "window.crypto.subtle.digest('SHA-256', bytes)",
            "actual !== expectedFile.sha256",
            "records.length !== expected.count",
            "fetchJson(MANIFEST_FILE, { sha256: MANIFEST_SHA256 })",
            "manifest.hash_algorithm !== 'sha256'",
        ):
            self.assertIn(phrase, self.loader)

    def test_runtime_failure_boundaries_are_explicit(self) -> None:
        self.assertIn("Architecture world map failed:", self.app)
        self.assertIn("Architecture lineage graph failed:", self.app)
        self.assertGreaterEqual(self.maps.count(".dispose()"), 4)
        self.assertIn("if (!event.persisted) dispose();", self.maps)
        self.assertIn("window.addEventListener('pagehide', handlePageHide)", self.maps)

    def test_lineage_search_covers_edgeless_catalog_people(self) -> None:
        """The lineage search must find every catalog architect.

        Searching edges alone hides the ~40% of people with no
        person-to-person review edges; the edgeless fallback group keeps
        them reachable and links to their records.
        """
        for phrase in (
            "lineageEdgelessPersonMatches",
            "state.data.people.filter",
            "renderLineageEdgeless",
            "data-open-entity",
            "lineage-edgeless",
        ):
            self.assertIn(phrase, self.app)
        self.assertIn('id="lineage-edgeless-list"', self.html)
        for label in ("lineageEdgelessTitle", "lineageEdgelessNote"):
            self.assertIn(label, self.i18n)

    def test_hash_restore_is_fail_closed(self) -> None:
        self.assertIn("const SECTION_IDS = new Set(", self.app)
        self.assertIn("try {\n      const id = decodeURIComponent(", self.app)
        self.assertIn("return SECTION_IDS.has(id) ? id : '';", self.app)

    def test_relation_and_rights_evidence_are_auditable(self) -> None:
        for phrase in (
            "data-open-relation",
            "openRelationDetail",
            "source.allowed_operations",
            "source.reuse_class",
            "source_record_sha256",
            "native_field_path",
            "evidence.references",
        ):
            self.assertIn(phrase, self.html + self.app)

    def test_field_level_claims_are_folded_by_default(self) -> None:
        wrapper = '<details class="detail-section claims-disclosure"><summary>'
        self.assertIn(wrapper, self.app)
        self.assertNotIn(
            '<details class="detail-section claims-disclosure" open>',
            self.app,
        )
        self.assertIn("i18n.t('detailClaims')", self.app)
        self.assertIn("i18n.t('claimsCount', { count: claims.length })", self.app)
        self.assertIn("</ul></details>", self.app)

    def test_architects_without_catalogued_works_are_labelled(self) -> None:
        self.assertIn("i18n.t('worksPending')", self.app)
        self.assertIn("i18n.t('worksPendingNote')", self.app)
        self.assertIn("worksPending: { zh: '作品待补', en: 'Works not yet catalogued' }", self.i18n)
        self.assertIn("worksPendingNote: { zh:", self.i18n)
        # The label is for architects only: critics, historians and patrons
        # are not expected to have works.
        self.assertIn("role === 'architect' || role === 'landscape_architect'", self.app)
        self.assertIn("entity.entity_type === 'person' && architect", self.app)

    def test_catalog_rendering_is_bounded_but_filters_the_full_catalog(self) -> None:
        for phrase in (
            "const CATALOG_PAGE_SIZE = 100;",
            "const rows = filteredEntities();",
            "rows.slice(startIndex, startIndex + CATALOG_PAGE_SIZE)",
            "body.innerHTML = pageRows.map",
            "mobile.innerHTML = pageRows.map",
            "state.catalogPage = 1",
        ):
            self.assertIn(phrase, self.app)
        for element_id in ("catalog-prev", "catalog-next", "catalog-page-status"):
            self.assertIn(f'id="{element_id}"', self.html)
        self.assertIn(
            "grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) minmax(0, 1fr)",
            self.css,
        )
        self.assertIn("overflow-wrap: anywhere", self.css)

    def test_public_counts_are_derived_from_current_data(self) -> None:
        combined = self.html + self.i18n
        for stale in ("719/754", "719 of 754", "11 条 Getty", "11 reciprocal Getty"):
            self.assertNotIn(stale, combined)
        for phrase in (
            "state.data.works.filter(hasCoordinates).length",
            "state.data.people.filter",
            "person.external_ids.ulan",
            "source-registry-copy",
        ):
            self.assertIn(phrase, self.app + self.html)
        self.assertNotIn(
            'id="source-registry-copy" data-i18n="sourceRegistryCopy"',
            self.html,
        )

    def test_public_methodology_excludes_qrost_self_authored_briefs(self) -> None:
        for phrase in (
            "independent_external",
            "qrost 自写研究简报不作为信息来源或证据",
            "research briefs written by qrost are never an information source",
        ):
            self.assertIn(phrase, self.html + self.i18n)

    def test_source_derived_period_filter_is_wired_without_claiming_coverage(self) -> None:
        for phrase in (
            "period: 'all'",
            "function renderPeriodOptions()",
            "entity.period !== filters.period",
            "i18n.t('detailPeriod')",
        ):
            self.assertIn(phrase, self.app)
        for phrase in (
            "periodFilter",
            "periodFilterAria",
            "periodAll",
            "detailPeriod",
            "source-derived period",
        ):
            self.assertIn(phrase, self.i18n)
        self.assertEqual(self.manifest["coverage"]["cells_total"], 72)
        self.assertIn(self.manifest["coverage"]["status"], {"not_run", "partial"})
        self.assertGreaterEqual(self.manifest["coverage"]["cells_run"], 0)
        self.assertLessEqual(
            self.manifest["coverage"]["cells_run"],
            self.manifest["coverage"]["cells_total"],
        )
        self.assertEqual(
            len(self.manifest["coverage"].get("cells", [])),
            self.manifest["coverage"]["cells_run"],
        )
        if self.manifest["coverage"]["cells_run"] == 0:
            self.assertEqual(self.manifest["coverage"]["status"], "not_run")

    def test_truth_boundaries_are_visible_in_both_languages(self) -> None:
        for phrase in (
            "不是全球建筑史全集",
            "not a complete global history",
            "关系线索不等于已确认师承",
            "relation clues are not verified lineage",
            "人物↔人物",
            "person-to-person",
            "核验状态与原始记录分离",
            "verification stays separate from source records",
            "72 个",
            "72 region × period",
        ):
            self.assertIn(phrase, (self.html + self.i18n).lower())
        for forbidden in ("游戏", "塔防", "升级树", "game", "gaming", "tower-defense"):
            self.assertNotIn(forbidden, (self.html + self.i18n).lower())
        self.assertRegex(
            self.html,
            rf'id="hero-verified">{self.manifest["counts"]["verified_entities_and_relations"]}</strong>',
        )
        self.assertIn("agentic reviewer", self.html + self.i18n)
        self.assertIn("agentic verification", self.html + self.i18n)

    def test_lineage_graph_is_person_to_person_only(self) -> None:
        self.assertIn('data-lineage-type="student_of_recorded"', self.html)
        self.assertIn('data-lineage-type="documented_influence"', self.html)
        self.assertIn('data-lineage-type="worked_at_practice"', self.html)
        self.assertIn('data-lineage-type="worked_for"', self.html)
        self.assertIn('data-lineage-type="cofounded_with"', self.html)
        self.assertIn("const ALL_RELATION_TYPES", self.app)
        self.assertIn("const graphRelations = relations.filter", self.app)
        for phrase in (
            "isPersonLineageEndpoint",
            "personLineageReviewRelations",
            "practiceAffiliationsHtml",
            "detailPracticeAffiliations",
            "PRACTICE_AFFILIATION_TYPES",
        ):
            self.assertIn(phrase, self.app + self.i18n)
        self.assertIn("isPersonLineageEndpoint(relation.from_id) &&", self.app)
        self.assertIn("entity_type !== 'person'", self.maps)

    def test_social_preview_is_declared_and_present(self) -> None:
        expected = ROOT / "assets" / "img" / "architecture-history-og.png"
        self.assertTrue(expected.is_file(), expected)
        self.assertGreater(expected.stat().st_size, 10_000)
        payload = expected.read_bytes()
        self.assertEqual(payload[:8], b"\x89PNG\r\n\x1a\n")
        width, height = struct.unpack(">II", payload[16:24])
        self.assertEqual((width, height), (1200, 630))
        self.assertIn("architecture-history-og.png", self.html)

        # The visible reading index includes candidates. The smaller base
        # catalogue and its coverage metadata remain independently auditable.
        metadata = self.png_text_chunks(payload)
        self.assertEqual(metadata["topic"], "architecture-history")
        self.assertEqual(metadata["site"], "CuriousArc")
        self.assertEqual(
            json.loads(metadata["reading"]),
            json.loads((ROOT / "tools/reading-summary.json").read_text(encoding="utf-8")),
        )
        manifest = json.loads(
            (ROOT / "assets" / "data" / "manifest.json").read_text(encoding="utf-8")
        )
        grid = json.loads(
            (
                ROOT
                / "assets"
                / "data"
                / "methodology"
                / "wikidata-coverage-config.json"
            ).read_text(encoding="utf-8")
        )["coverage_grid"]
        self.assertIn("counts", metadata)
        embedded = json.loads(metadata["counts"])
        for key in ("works", "people", "verified_entities_and_relations"):
            self.assertEqual(
                embedded[key], manifest["counts"][key],
                f"og card {key} does not match the manifest",
            )
        self.assertEqual(
            json.loads(metadata["cells"]),
            {"run": len(manifest["coverage"]["cells"]), "total": grid["cell_count"]},
        )

    @staticmethod
    def png_text_chunks(payload: bytes) -> dict[str, str]:
        """Return the tEXt chunks of a PNG as key -> value."""
        chunks: dict[str, str] = {}
        offset = 8
        while offset < len(payload):
            length, kind = struct.unpack(">I4s", payload[offset:offset + 8])
            body = payload[offset + 8:offset + 8 + length]
            if kind == b"tEXt":
                key, value = body.split(b"\x00", 1)
                chunks[key.decode("latin-1")] = value.decode("latin-1")
            offset += 12 + length
        return chunks

    def test_site_header_matches_qrost_research_shell(self) -> None:
        self.assertRegex(
            self.html,
            r'<a class="brand"[^>]*>CuriousArc</a>',
        )
        self.assertNotIn("brand-mark", self.html + self.css)
        for rule in (
            "width: min(72rem, 100%);",
            "min-height: 3.5rem;",
            "border-radius: 0.5rem;",
            "html.dark #theme-toggle .sun-icon",
        ):
            self.assertIn(rule, self.css)

    def test_coarse_pointer_nested_scroll_overrides_win_cascade(self) -> None:
        self.assertIn(
            "@media (max-width: 900px), (pointer: coarse), (any-pointer: coarse)",
            self.css,
        )
        capped = self.css.rfind(".lineage-edgeless .lineage-list {\n  max-height: 300px;")
        override = self.css.rfind(".lineage-edgeless .lineage-list {\n    max-height: none;")
        self.assertGreater(capped, 0)
        self.assertGreater(override, capped)
        table_cap = self.css.rfind(".catalog-table-wrap {\n  max-height: min(520px")
        table_override = self.css.rfind(".catalog-table-wrap {\n    max-height: none;")
        self.assertGreater(table_cap, 0)
        self.assertGreater(table_override, table_cap)


if __name__ == "__main__":
    unittest.main()
