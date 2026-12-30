#!/usr/bin/env python3
"""Rebuild the public Architecture Lineages share card from the reading index.

This entry point keeps the original font arguments. The shared renderer uses
the official CuriousArc mark and the same drawing as the home project list.
Install the site's locked npm dependencies and Playwright Chromium first.
"""

from __future__ import annotations

import argparse
from pathlib import Path
import subprocess


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    fonts = ("cjk", "serif", "sans", "sans-bold")
    for font in fonts:
        parser.add_argument("--" + font, type=Path)
    args = vars(parser.parse_args())
    root = Path(__file__).resolve().parents[3]
    command = ["node", str(root / "tools/share-cards.mjs"), "--only", "architecture-history"]
    for font in fonts:
        if path := args[font.replace("-", "_")]:
            command.extend(["--" + font, str(path.resolve(strict=True))])
    return subprocess.run(command, cwd=root, check=False).returncode


if __name__ == "__main__":
    raise SystemExit(main())
