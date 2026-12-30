#!/usr/bin/env python3
"""Package the built lecture and studio videos for offline viewing."""

from __future__ import annotations

import argparse
import re
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZIP_STORED, BadZipFile, ZipFile

from build import BUNDLED_VIDEO


DEMO = Path(__file__).resolve().parents[1]
FILMS = tuple(re.search(r'data-films="([^"]+)"', (DEMO / 'index.html').read_text(encoding='utf-8'))[1].split())
REFERENCE_FILMS = ("coke", "sora", "genie3", "atlas", "genie4")
AVAILABLE = FILMS + tuple(f for f in REFERENCE_FILMS if (DEMO / "tmp/class-media" / f"{f}.mp4").is_file())
ASSETS = ("assets/js/*.js", "assets/css/*.css", "assets/img/works/*.webp", "assets/img/detail/*.webp")


def offline_html(html: str) -> str:
    """Adjust only the archived copy, preserving the site's canonical URL."""
    html = html.replace('data-films="' + ' '.join(FILMS) + '"', 'data-films="' + ' '.join(AVAILABLE) + '"')
    if html.count("<body ") != 1 or "data-media-root=" in html:
        raise ValueError("unexpected body or media root in index.html")
    return html.replace("<body ", '<body data-media-root="media/" ')


def inputs() -> dict[str, Path]:
    files = {
        "index.html": DEMO / "index.html",
        "favicon.svg": DEMO / "favicon.svg",
        "assets/apple-touch-icon.png": DEMO / "assets/apple-touch-icon.png",
        "CREDITS.md": DEMO / "CREDITS.md",
    }
    for pattern in ASSETS:
        for path in sorted(DEMO.glob(pattern)):
            if not path.name.startswith("."):
                files[path.relative_to(DEMO).as_posix()] = path
    for clip in BUNDLED_VIDEO:
        files[clip.relative_to(DEMO).as_posix()] = clip
    for film in AVAILABLE:
        files[f"media/{film}.mp4"] = DEMO / "tmp/class-media" / f"{film}.mp4"

    for name, path in files.items():
        if path.resolve() != path or not path.is_file() or not path.stat().st_size:
            raise ValueError(f"missing, empty or linked input: {path}")
        if name.endswith(".mp4"):
            with path.open("rb") as video:
                if video.read(12)[4:8] != b"ftyp":
                    raise ValueError(f"invalid MP4 header: {path}")
    return files


def pack(output: Path) -> None:
    if output.suffix != ".zip" or not output.resolve().is_relative_to(DEMO / "tmp"):
        raise ValueError("output must be a .zip file under the demo's tmp/ directory")
    files = inputs()
    html = offline_html(files.pop("index.html").read_text(encoding="utf-8"))
    for asset in re.findall(r'(?:src|href)="(assets/[^"?]+)', html):
        if asset not in files:
            raise ValueError(f"unpackaged asset in index.html: {asset}")

    # Build next to the destination so a failed run preserves the last usable ZIP.
    output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=output.parent) as scratch:
        candidate = Path(scratch) / "lecture.zip"
        with ZipFile(candidate, "w", compression=ZIP_DEFLATED) as archive:
            archive.writestr("index.html", html)
            for name, path in files.items():
                compression = ZIP_STORED if name.endswith((".mp4", ".webp")) else ZIP_DEFLATED
                archive.write(path, name, compress_type=compression)
        with ZipFile(candidate) as archive:
            if archive.namelist() != ["index.html", *files]:
                raise ValueError("ZIP contents differ from the allowlist")
            damaged = archive.testzip()
            if damaged:
                raise ValueError(f"ZIP integrity check failed for {damaged}")
        candidate.replace(output)
    print(f"{output} ({len(files) + 1} files, {len(AVAILABLE) + len(BUNDLED_VIDEO)} videos, {output.stat().st_size:,} bytes)")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("tmp/AI-Art-Preso.zip"),
                        help="ZIP destination relative to the demo directory")
    args = parser.parse_args()
    try:
        pack(DEMO / args.output)
    except (OSError, ValueError, BadZipFile) as exc:
        parser.exit(1, f"Cannot package lecture: {exc}\n")


if __name__ == "__main__":
    main()
