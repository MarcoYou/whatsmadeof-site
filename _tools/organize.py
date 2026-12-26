#!/usr/bin/env python3
"""Organize a flat GitHub Pages export. Never edit the input or publish it."""
import argparse
from pathlib import Path
import re
import shutil

ROOT = {"index", "404", "explore", "globe", "compare", "chip", "memory-process", "supply"}
REDIRECTS = set("ael aem afc cowos ddr5 ess hbm lfp li pafc pemel pemfc soec sofc ssd zoom".split())


def folder(stem):
    if stem in ROOT:
        return Path(".")
    if stem in REDIRECTS:
        return Path("redirects")
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)+", stem):
        raise ValueError(f"Classify the new page first: {stem}.html")
    group = "fuel-cell" if stem.startswith("fuel-cell-") else stem.split("-", 1)[0]
    return Path("products") / group


def organize(src, dest):
    if not (src / "index.html").is_file() or not (src / ".nojekyll").is_file():
        raise ValueError("Expected a flat public export with index.html and .nojekyll")
    if dest.is_relative_to(src) or dest.exists():
        raise ValueError("Use a new destination outside the input folder")
    pages = {}
    for path in src.glob("*.html"):
        group = folder(path.stem)
        if group == Path("."):
            continue
        content = path.read_bytes()
        if content.startswith(b"---") or b"{% endraw %}" in content:
            raise ValueError(f"Unexpected template in {path}")
        header = f"---\nlayout: none\npermalink: /{path.name}\n---\n".encode()
        # Compressed SVG data can contain Liquid delimiters (e.g. ai-pcb.html).
        if b"{{" in content or b"{%" in content:
            content = b"{% raw %}" + content + b"{% endraw %}"
        pages[group / path.name] = header + content

    for path in src.iterdir():
        if path.name in {"assets", "vendor"}:
            shutil.copytree(path, dest / path.name)
        elif path.suffix == ".html" and path.stem in ROOT:
            dest.mkdir(exist_ok=True, parents=True)
            shutil.copyfile(path, dest / path.name)
        elif path.name not in {".git", ".nojekyll", "README.md"} and path.suffix != ".html":
            raise ValueError(f"Review new export entry: {path}")
    for path, data in pages.items():
        (dest / path).parent.mkdir(parents=True, exist_ok=True)
        (dest / path).write_bytes(data)
    repo = Path(__file__).resolve().parents[1]
    for name in ("README.md", "_config.yml", "_tools/organize.py", "_tools/sage.py", "_tools/check_pages.py"):
        (dest / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(repo / name, dest / name)
    print(f"Organized {len(pages)} pages in {dest}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    organize(args.source.resolve(), args.destination.resolve())
