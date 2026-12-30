#!/usr/bin/env python3
"""Mutation tests proving the public metadata gate fails closed."""

from __future__ import annotations

import hashlib
import json
import re
import struct
import tempfile
import unittest
import zlib
from html import unescape
from pathlib import Path
from urllib.parse import unquote

import check_public_metadata as checker


ORIGIN = "https://qrost.github.io/"


def png(width: int, height: int) -> bytes:
    def chunk(kind: bytes, payload: bytes) -> bytes:
        return struct.pack(">I", len(payload)) + kind + payload + struct.pack(">I", zlib.crc32(kind + payload) & 0xFFFFFFFF)

    header = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    scanline = b"\x00" + (b"\x20\x40\x60" * width)
    pixels = zlib.compress(scanline * height, 9)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", pixels) + chunk(b"IEND", b"")


def html(canonical: str = ORIGIN, width: int = 1200, height: int = 630) -> str:
    image = f"{ORIGIN}assets/og.png"
    return f"""<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fixture page</title><meta name="description" content="Fixture description">
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="website"><meta property="og:site_name" content="CuriousArc">
<meta property="og:title" content="Fixture page"><meta property="og:description" content="Fixture description">
<meta property="og:url" content="{ORIGIN}"><meta property="og:image" content="{image}">
<meta property="og:image:width" content="{width}"><meta property="og:image:height" content="{height}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Fixture page">
<meta name="twitter:description" content="Fixture description"><meta name="twitter:image" content="{image}">
</head><body></body></html>"""


class PublicBrandTests(unittest.TestCase):
    def test_lab_contact_addresses_and_app_subjects(self):
        address = "support@curiousarcs.com"
        contact_pages = {
            "index.html": "",
            "demos/pebble-beach-2026/index.html": "",
            "demos/pebble-beach-2027/index.html": "",
            "pbcplanner/support.html": "?subject=PBCPlanner%20Support",
            "pbcplanner/privacy.html": "?subject=PBCPlanner%20Privacy",
        }
        inventory = json.loads((checker.ROOT / "site-inventory.json").read_text(encoding="utf-8"))
        published = {page["path"] for page in inventory["pages"] if page["published"]}
        self.assertFalse(contact_pages.keys() - published)
        for name in sorted(published):
            with self.subTest(page=name):
                source = (checker.ROOT / name).read_text(encoding="utf-8")
                head = checker.HeadParser()
                head.feed(source)
                links = [href for href in head.anchors if href.strip().lower().startswith("mailto:")]
                expected = "mailto:" + address + contact_pages.get(name, "")
                self.assertTrue(all(href == expected for href in links), "unexpected mail recipient or subject")
                # Also catch obsolete addresses in plain text and escaped markup on new pages.
                decoded = unquote(unescape(source))
                addresses = re.findall(r"[\w.+-]+@curious-?arcs?\.com\b", decoded, re.I)
                self.assertTrue(all(item == address for item in addresses), "unexpected studio contact")
                if name in contact_pages:
                    self.assertTrue(links)
                    self.assertIn(">" + address + "<", source)

        # Public data importers also identify the site to upstream providers.
        for tool in ("china-housing/tools/enrich.py", "china-housing/tools/fetch_hist_temp_extremes.py",
                     "china-housing/tools/fetch_lulu.py", "china-housing/tools/gridfield.py",
                     "pebble-beach-2026/tools/fetch-event-thumbs.py"):
            with self.subTest(tool=tool):
                source = (checker.ROOT / "demos" / tool).read_text(encoding="utf-8")
                self.assertIn("contact " + address + ")", source)

    def test_brand_resources_match_the_site_even_in_standalone_demos(self):
        root = Path(__file__).resolve().parents[1]
        pages = [root / "index.html", root / "404.html", *(root / "pbcplanner").glob("*.html"),
                 *(root / "demos").glob("*/index.html")]
        for page in pages:
            head = checker.HeadParser()
            head.feed(page.read_text(encoding="utf-8"))
            for rel, name in (("icon", "favicon.svg"), ("apple-touch-icon", "apple-touch-icon.png")):
                with self.subTest(page=page.relative_to(root), icon=rel):
                    expected = (root / name).read_bytes()
                    refs = [link.get("href", "") for link in head.links if link.get("rel") == rel]
                    self.assertEqual(len(refs), 1)
                    resource, _, token = refs[0].partition("?v=")
                    path = root / resource[1:] if resource.startswith("/") else page.parent / resource
                    self.assertEqual(path.resolve().relative_to(root).name, name)
                    self.assertEqual(path.read_bytes(), expected)
                    self.assertEqual(token, hashlib.sha1(expected).hexdigest()[:10])


class MetadataMutationTests(unittest.TestCase):
    def setUp(self) -> None:
        self.scratch = tempfile.TemporaryDirectory(prefix="qrost-metadata-fixture-")
        self.root = Path(self.scratch.name)
        (self.root / "assets").mkdir()
        (self.root / "assets/og.png").write_bytes(png(1200, 630))
        (self.root / "index.html").write_text(html(), encoding="utf-8")
        inventory = {
            "schema_version": 1,
            "origin": ORIGIN,
            "pages": [{
                "path": "index.html", "kind": "home", "status": "current",
                "published": True, "indexable": True, "canonical": ORIGIN,
                "metadata": "social", "sitemap": True,
            }],
        }
        (self.root / "site-inventory.json").write_text(json.dumps(inventory), encoding="utf-8")
        (self.root / "sitemap.xml").write_text(
            '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'
            + ORIGIN + "</loc></url></urlset>", encoding="utf-8",
        )
        (self.root / "robots.txt").write_text(
            f"User-agent: *\nAllow: /\n\nSitemap: {ORIGIN}sitemap.xml\n", encoding="utf-8",
        )

    def tearDown(self) -> None:
        self.scratch.cleanup()

    def errors(self) -> list[str]:
        return checker.validate(self.root, enforce_catalog=False)

    def test_valid_fixture_passes(self) -> None:
        self.assertEqual(self.errors(), [])

    def test_local_links_follow_pages_paths_and_reject_broken_targets(self) -> None:
        path = self.root / "index.html"
        markup = ('<section id="fees"></section><a href="/?lang=en#fees">View</a>'
                  '<a href="https://example.org/book#remote">External</a>'
                  '<img alt="" src="assets/og.png?v=abc"><a href="mailto:help@example.org">Contact</a>')
        path.write_text(html().replace("<body>", "<body>" + markup), encoding="utf-8")
        self.assertEqual(self.errors(), [])
        bad = ('<div id="fees"></div><a href="./#unknown">Missing</a>'
               '<script src="assets/gone.js?v=abc"></script><a href="/_docs/notes.html">Internal</a>')
        path.write_text(html().replace("<body>", "<body>" + markup + bad), encoding="utf-8")
        errors = self.errors()
        for problem in ("duplicate id", "missing fragment", "missing local target", "unpublished local target"):
            self.assertTrue(any(problem in error for error in errors), problem)

    def test_wrong_canonical_is_detected(self) -> None:
        (self.root / "index.html").write_text(html(f"{ORIGIN}wrong/"), encoding="utf-8")
        self.assertTrue(any("canonical" in error for error in self.errors()))

    def test_inventory_cannot_redefine_a_pages_canonical(self) -> None:
        wrong = f"{ORIGIN}wrong/"
        path = self.root / "site-inventory.json"
        inventory = json.loads(path.read_text(encoding="utf-8"))
        inventory["pages"][0]["canonical"] = wrong
        path.write_text(json.dumps(inventory), encoding="utf-8")
        page = html(wrong).replace(f'<meta property="og:url" content="{ORIGIN}">', f'<meta property="og:url" content="{wrong}">')
        (self.root / "index.html").write_text(page, encoding="utf-8")
        (self.root / "sitemap.xml").write_text(
            '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'
            + wrong + "</loc></url></urlset>", encoding="utf-8",
        )
        self.assertTrue(any("must match page path" in error for error in self.errors()))

    def test_missing_twitter_field_is_detected(self) -> None:
        page = (self.root / "index.html").read_text(encoding="utf-8")
        page = page.replace(f'<meta name="twitter:image" content="{ORIGIN}assets/og.png">', "")
        (self.root / "index.html").write_text(page, encoding="utf-8")
        self.assertTrue(any("twitter:image" in error for error in self.errors()))

    def test_body_metadata_does_not_count(self) -> None:
        path = self.root / "index.html"
        page = html()
        for label, tag in (
            ("title", "<title>Fixture page</title>"),
            ("canonical link", f'<link rel="canonical" href="{ORIGIN}">'),
            ("description meta", '<meta name="description" content="Fixture description">'),
            ("og:title", '<meta property="og:title" content="Fixture page">'),
        ):
            with self.subTest(label=label):
                moved = page.replace(tag, "", 1).replace("<body>", f"<body>{tag}", 1)
                path.write_text(moved, encoding="utf-8")
                self.assertIn(f"index.html: expected one non-empty {label} in <head>, found 0", self.errors())

    def test_unlisted_html_is_detected(self) -> None:
        (self.root / "stray.html").write_text("<!doctype html><title>Stray</title>", encoding="utf-8")
        self.assertTrue(any("tracked HTML decisions drifted" in error for error in self.errors()))

    def test_malformed_inventory_fails_cleanly(self) -> None:
        path = self.root / "site-inventory.json"
        inventory = json.loads(path.read_text(encoding="utf-8"))
        del inventory["pages"][0]["path"]
        path.write_text(json.dumps(inventory), encoding="utf-8")
        errors = self.errors()
        self.assertTrue(any("missing keys" in error for error in errors))

    def test_noindex_page_cannot_enter_sitemap(self) -> None:
        path = self.root / "site-inventory.json"
        inventory = json.loads(path.read_text(encoding="utf-8"))
        inventory["pages"][0]["indexable"] = False
        inventory["pages"][0]["metadata"] = "noindex"
        path.write_text(json.dumps(inventory), encoding="utf-8")
        self.assertTrue(any("sitemap pages must be published and indexable" in error for error in self.errors()))

    def test_sitemap_omission_is_detected(self) -> None:
        (self.root / "sitemap.xml").write_text(
            '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>',
            encoding="utf-8",
        )
        self.assertTrue(any("sitemap.xml: URL set drifted" in error for error in self.errors()))

    def test_duplicate_sitemap_url_is_detected(self) -> None:
        (self.root / "sitemap.xml").write_text(
            '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
            f"<url><loc>{ORIGIN}</loc></url><url><loc>{ORIGIN}</loc></url></urlset>",
            encoding="utf-8",
        )
        self.assertTrue(any("duplicate URL entries" in error for error in self.errors()))

    def test_home_catalog_rejects_unexpected_and_duplicate_cards(self) -> None:
        parser = checker.HeadParser()
        parser.feed(
            '<html><head><title>Fixture page</title></head><body>'
            '<a class="card-link" href="demos/one/index.html">one</a>'
            '<a class="card-link" href="demos/one/index.html">duplicate</a>'
            '<a class="card-link" href="demos/typo/index.html">typo</a>'
            '</body></html>'
        )
        errors: list[str] = []
        checker.validate_home_catalog(parser, {"demos/one/index.html"}, set(), errors)
        self.assertTrue(any("unexpected" in error for error in errors), errors)
        self.assertTrue(any("duplicate current demo cards" in error for error in errors), errors)

    def test_unpublished_page_must_stay_under_docs_boundary(self) -> None:
        path = self.root / "site-inventory.json"
        inventory = json.loads(path.read_text(encoding="utf-8"))
        inventory["pages"][0].update({
            "published": False,
            "indexable": False,
            "canonical": None,
            "metadata": "internal",
            "sitemap": False,
            "kind": "internal-reference",
            "status": "internal",
        })
        path.write_text(json.dumps(inventory), encoding="utf-8")
        self.assertTrue(any("must stay under" in error for error in self.errors()))

    def test_inventory_kind_typo_is_detected(self) -> None:
        path = self.root / "site-inventory.json"
        inventory = json.loads(path.read_text(encoding="utf-8"))
        inventory["pages"][0]["kind"] = "demmo"
        path.write_text(json.dumps(inventory), encoding="utf-8")
        self.assertTrue(any("kind must be one of" in error for error in self.errors()))

    def test_incomplete_png_is_detected(self) -> None:
        path = self.root / "assets/og.png"
        image = path.read_bytes()
        header_end = 8 + 12 + 13
        for label, contents, diagnostic in (
            ("only the first 24 bytes", image[:24], "truncated PNG"),
            ("missing IHDR", image[:8] + image[header_end:], "PNG missing its initial IHDR"),
            ("missing IDAT", image[:header_end] + image[-12:], "PNG missing IDAT"),
            ("missing IEND", image[:-12], "PNG missing IEND"),
            ("truncated last chunk", image[:-1], "truncated PNG"),
        ):
            with self.subTest(label=label):
                path.write_bytes(contents)
                errors = self.errors()
                self.assertTrue(any(f"social image {diagnostic}" in error for error in errors), errors)

    def test_small_social_image_is_detected(self) -> None:
        (self.root / "assets/og.png").write_bytes(png(300, 200))
        (self.root / "index.html").write_text(html(width=300, height=200), encoding="utf-8")
        self.assertTrue(any("reasonable large sharing card" in error for error in self.errors()))


if __name__ == "__main__":
    unittest.main(verbosity=2)
