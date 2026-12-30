#!/usr/bin/env python3
"""Refresh local cache tokens and validate the AI x Art (ai-art-preso) deck."""

from __future__ import annotations

import argparse
import hashlib
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse


DEMO_DIR = Path(__file__).resolve().parents[1]
REPO_ROOT = DEMO_DIR.parents[1]
DEMO_HTML = DEMO_DIR / "index.html"
DEMO_ASSETS = (
    "assets/css/deck.css",
    "assets/css/pooling.css",
    "assets/js/pooling.js",
    "assets/js/path-picks.js",
    "assets/js/diagrams.js",
    "assets/js/timeline.js",
    "assets/js/lineage.js",
    "assets/css/lineage.css",
    "assets/js/problems.js",
    "assets/js/technology-index.js",
    "assets/css/problems.css",
    "assets/js/slides.js",
    "assets/js/online.js",
    "assets/js/sr-diagram.js",
    "assets/css/sr-diagram.css",
    "assets/js/stereo.js",
    "assets/css/stereo.css",
    "assets/js/gan-story.js",
    "assets/css/gan-story.css",
    "assets/js/guidance.js",
    "assets/css/guidance.css",
    "assets/js/thesis.js",
    "assets/css/thesis.css",
    "assets/css/spatial-layout.css",
    "assets/js/deck.js",
)
EXPECTED_CANONICAL = "https://qrost.github.io/demos/ai-art-preso/"
WORKS_DIR = DEMO_DIR / "assets/img/works"
DETAIL_DIR = DEMO_DIR / "assets/img/detail"
BUNDLED_VIDEO = tuple(DEMO_DIR / "assets/media" / name for name in (
    "ganbreeder.mp4", "ganbreeder-flow.mp4", "energy-model.mp4", "deep-traffic.mp4",
    "ruy-klein-turn.mp4", "cai-flash.mp4", "cai-live.mp4",
))
MAX_WEBP_BYTES = 350 * 1024
# Include the published cAI studies, archival works and film posters.
MAX_WORKS_TOTAL_BYTES = 24 * 1024 * 1024
# Separate budget for responsive and on-demand detail plates. They do not
# participate in the slide or print preload.
MAX_DETAIL_BYTES = 8 * 1024 * 1024
MAX_DETAIL_TOTAL_BYTES = 10 * 1024 * 1024
FORBIDDEN_IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".gif", ".avif", ".bmp", ".tiff", ".pdf", ".mp4", ".mov", ".webm"}
# Avoid publishing the excluded client and project names in the checker itself.
# Each entry records the length and SHA-256 of a lower-case ASCII substring.
EXCLUDED_MARKERS = (
    (5, "4c6df723b80cefc02e903f14f7b4973b02373a37a1cf355ea654e96ff661cbf9"),
    (7, "c4f8a012ef3a49d57ea5b1029e8a5abf0147d530e3a43a17cd7b1d3fe1ab8ccc"),
    (11, "1164dbc5f173ead656526f3a3f6730fc7d3e61f2c8683ef068f24589d58d3607"),
    (18, "37385e3d7eeb22edb5afa019eb3f65a084d91a6279ade6532c26db9cca0bd478"),
    (15, "9bb1cd1748781b1ad8365fa9f0b503266862505ea6f9a340ee1ae03a0a3005ad"),
    (13, "f36758ff8cb3882bf341471b7f1e4d4c4128c6d678bd7300a3c64ac4e52844d3"),
)


def contains_excluded_marker(text: str) -> bool:
    data = text.lower().encode("utf-8")
    for match in re.finditer(rb"[a-z]", data):
        start = match.start()
        for length, digest in EXCLUDED_MARKERS:
            if hashlib.sha256(data[start:start + length]).hexdigest() == digest:
                return True
    return False


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.links: list[dict[str, str]] = []
        self.scripts: list[dict[str, str]] = []
        self.styles: list[dict[str, str]] = []
        self.metas: list[dict[str, str]] = []
        self.ids: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = {key: value or "" for key, value in attrs}
        if values.get("id"):
            self.ids.append(values["id"])
        if tag == "a":
            self.links.append(values)
        elif tag == "script":
            self.scripts.append(values)
        elif tag == "link":
            self.styles.append(values)
        elif tag == "meta":
            self.metas.append(values)


def short_hash(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:10]


def tokenized(asset: str) -> str:
    return f"{asset}?v={short_hash(DEMO_DIR / asset)}"


def replace_token(document: str, asset: str) -> tuple[str, int]:
    pattern = rf'((?:src|href)="{re.escape(asset)})(?:\?v=[^"]*)?(")'
    return re.subn(pattern, rf"\g<1>?v={short_hash(DEMO_DIR / asset)}\g<2>", document)


def sync_hashes() -> list[str]:
    html = DEMO_HTML.read_text(encoding="utf-8")
    stamped = html
    for asset in DEMO_ASSETS:
        stamped, count = replace_token(stamped, asset)
        if count != 1:
            raise RuntimeError(f"expected one cache token for {asset}, found {count}")
    if stamped == html:
        return []
    DEMO_HTML.write_text(stamped, encoding="utf-8")
    return [str(DEMO_HTML.relative_to(REPO_ROOT))]


def one(pattern: str, document: str, label: str, errors: list[str]) -> str:
    matches = re.findall(pattern, document, flags=re.IGNORECASE)
    if len(matches) != 1:
        errors.append(f"expected one {label}, found {len(matches)}")
        return ""
    return matches[0]


def validate() -> list[str]:
    errors: list[str] = []
    required = [DEMO_HTML, *(DEMO_DIR / asset for asset in DEMO_ASSETS)]
    for path in required:
        if not path.is_file():
            errors.append(f"missing required file: {path.relative_to(REPO_ROOT)}")
    if errors:
        return errors

    html = DEMO_HTML.read_text(encoding="utf-8")
    for asset in DEMO_ASSETS:
        expected = tokenized(asset)
        if expected not in html:
            errors.append(f"cache token mismatch: expected {expected}")

    parser = PageParser()
    parser.feed(html)
    if len(parser.ids) != len(set(parser.ids)):
        duplicates = sorted({value for value in parser.ids if parser.ids.count(value) > 1})
        errors.append(f"duplicate HTML ids: {', '.join(duplicates)}")

    for link in parser.links:
        if link.get("target") == "_blank":
            rel = set(link.get("rel", "").split())
            if not {"noopener", "noreferrer"}.issubset(rel):
                errors.append(f"external link lacks noopener noreferrer: {link.get('href', '')}")
        href = link.get("href", "")
        if href.startswith("#") and href != "#" and href[1:] not in set(parser.ids):
            errors.append(f"internal link target does not exist: {href}")

    local_assets: list[str] = []
    local_assets.extend(script["src"] for script in parser.scripts if script.get("src"))
    local_assets.extend(
        link["href"] for link in parser.styles
        if link.get("rel") == "stylesheet" and link.get("href")
    )
    for asset in local_assets:
        parsed = urlparse(asset)
        if parsed.scheme or parsed.netloc:
            errors.append(f"external runtime asset is not allowed: {asset}")
            continue
        if not (DEMO_DIR / parsed.path).is_file():
            errors.append(f"referenced local asset does not exist: {asset}")

    canonical = one(r'<link\s+rel="canonical"\s+href="([^"]+)"', html, "canonical link", errors)
    if canonical and canonical != EXPECTED_CANONICAL:
        errors.append(f"canonical {canonical!r} != {EXPECTED_CANONICAL!r}")

    if '<meta name="robots" content="noindex,follow">' not in html:
        errors.append("prototype deck must remain noindex,follow")

    if "qrost.com" in html.lower():
        errors.append("phantom qrost.com reference")

    # Probe even on clean checkouts where the raw folders do not exist.
    if (REPO_ROOT / ".git").exists():
        for folder in ("source", "tmp"):
            tracked = subprocess.check_output(
                ["git", "ls-files", "--", folder + "/"], cwd=DEMO_DIR
            )
            if tracked:
                errors.append(f"private folder has tracked files: {folder}/")
            for probe in ("probe.pdf", "subdir/slide.png", "raw.html"):
                result = subprocess.run(
                    ["git", "check-ignore", "-q", "--no-index", f"{folder}/{probe}"],
                    cwd=DEMO_DIR,
                )
                if result.returncode:
                    errors.append(f"missing Git ignore rule for {folder}/{probe}")

    # Asset size & format guardrails
    video_total = 0
    for clip in BUNDLED_VIDEO:
        if not clip.is_file() or clip.resolve() != clip:
            errors.append(f"missing or linked video: {clip.name}")
            continue
        with clip.open("rb") as stream:
            if stream.read(12)[4:8] != b"ftyp":
                errors.append(f"invalid video header: {clip.name}")
        size = clip.stat().st_size
        video_total += size
        if size > 10 * 1024 * 1024:
            errors.append(f"video exceeds 10 MiB: {clip.name}")
    if video_total > 24 * 1024 * 1024:
        errors.append("bundled videos exceed 24 MiB")

    # The portable deck carries the same touch icon as the site, even when offline.
    touch_icon = DEMO_DIR / "assets" / "apple-touch-icon.png"
    if (touch_icon.is_symlink() or not touch_icon.is_file()
            or touch_icon.read_bytes() != (REPO_ROOT / "apple-touch-icon.png").read_bytes()):
        errors.append("offline touch icon must match the shared CuriousArc icon")

    works_total = detail_total = 0
    for path in (DEMO_DIR / "assets").rglob("*"):
        if not path.is_file():
            continue
        ext = path.suffix.lower()
        if ext in FORBIDDEN_IMAGE_EXTS and path != touch_icon and path not in BUNDLED_VIDEO:
            errors.append(f"unexpected binary asset in assets/: {path.relative_to(REPO_ROOT)}")
        elif ext == ".webp":
            size = path.stat().st_size
            if path.parent == DETAIL_DIR:
                detail_total += size
                if path.is_symlink() or size > MAX_DETAIL_BYTES:
                    errors.append(f"Linked or oversized detail plate: {path.name}")
                continue
            if path.parent != WORKS_DIR:
                errors.append(f"Unexpected WebP location: {path.relative_to(REPO_ROOT)}")
            works_total += size
            if size > MAX_WEBP_BYTES:
                errors.append(f"WebP exceeds {MAX_WEBP_BYTES // 1024} KB: {path.name} ({size // 1024} KB)")

    if detail_total > MAX_DETAIL_TOTAL_BYTES:
        errors.append(f"Detail plates exceed {MAX_DETAIL_TOTAL_BYTES // 1024} KB")
    if works_total > MAX_WORKS_TOTAL_BYTES:
        errors.append(f"assets/img/works/ total exceeds {MAX_WORKS_TOTAL_BYTES // 1024} KB ({works_total // 1024} KB)")

    # Sensitivity guardrail across all public files
    public_files = [
        DEMO_HTML,
        DEMO_DIR / "README.md",
        DEMO_DIR / "CREDITS.md",
        *(DEMO_DIR / "assets/css").glob("*.css"),
        *(DEMO_DIR / "assets/js").glob("*.js"),
    ]
    for pfile in public_files:
        if not pfile.is_file():
            continue
        if contains_excluded_marker(pfile.read_text(encoding="utf-8")):
            errors.append(f"private source material in {pfile.relative_to(REPO_ROOT)}")

    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="validate without rewriting cache tokens")
    args = parser.parse_args()

    if not args.check:
        changed = sync_hashes()
        if changed:
            print("updated cache tokens:")
            for path in changed:
                print(f"- {path}")
        else:
            print("cache tokens already current")

    errors = validate()
    if errors:
        print(f"ai-art-preso build validation failed ({len(errors)}):", file=sys.stderr)
        for error in errors:
            print(f"- {error}", file=sys.stderr)
        return 1

    for js_file in (asset for asset in DEMO_ASSETS if asset.endswith(".js")):
        subprocess.run(["node", "--check", js_file], cwd=DEMO_DIR, check=True)

    subprocess.run(["node", "tools/validate.cjs"], cwd=DEMO_DIR, check=True)
    print("ai-art-preso deck validation passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
