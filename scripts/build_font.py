#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Download/locate LXGW WenKai (or fallback STKAITI) and subset to public/handwriting.woff2 covering all glyphs in src/."""

from __future__ import annotations

import string
import subprocess
import urllib.request
from pathlib import Path

from fontTools.subset import Options, Subsetter, load_font, save_font

PROJECT_ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = PROJECT_ROOT / "src"
PUBLIC_DIR = PROJECT_ROOT / "public"
CACHE_DIR = PROJECT_ROOT / "_font_cache"
WENKAI_URL = "https://github.com/google/fonts/raw/main/ofl/lxgwwenkaitc/LXGWWenKaiTC-Regular.ttf"
FALLBACK_FONTS = [
    Path(r"C:\Windows\Fonts\STKAITI.TTF"),
    Path("/System/Library/Fonts/Supplemental/Songti.ttc"),
    Path("/usr/share/fonts/truetype/noto/NotoSerifCJK-Regular.ttc"),
]


def get_source_font() -> tuple[Path, str]:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cached = CACHE_DIR / "LXGWWenKaiTC-Regular.ttf"
    if cached.is_file() and cached.stat().st_size > 2_000_000:
        return cached, "LXGW WenKai TC (cached)"
    try:
        print("Downloading LXGWWenKaiTC-Regular.ttf (OFL) via curl...", flush=True)
        subprocess.run(
            ["curl.exe", "-fsSL", "--max-time", "30", "-o", str(cached), WENKAI_URL],
            check=True,
        )
        if cached.is_file() and cached.stat().st_size > 2_000_000:
            return cached, "LXGW WenKai TC (curl)"
    except Exception as exc:
        print(f"curl download skipped ({exc}); trying urllib...", flush=True)
    try:
        req = urllib.request.Request(WENKAI_URL, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=25) as resp:
            data = resp.read()
        if len(data) > 2_000_000:
            cached.write_bytes(data)
            return cached, "LXGW WenKai TC (urllib)"
    except Exception as exc:
        print(f"WenKai download skipped ({exc}); using Windows STKAITI fallback.", flush=True)
    for fb in FALLBACK_FONTS:
        if fb.is_file():
            return fb, f"{fb.name} (system fallback)"
    raise FileNotFoundError("Could not download LXGWWenKaiTC-Regular.ttf and no local fallback font was found.")


def collect_chars() -> str:
    chars = set(string.ascii_letters + string.digits + string.punctuation + " \n\t")
    chars.update("·—…✓✦★☆▶ⅡⅠ♪▽＋×：，。！？（）「」【】、％")
    if SRC_DIR.is_dir():
        for p in SRC_DIR.rglob("*"):
            if p.suffix.lower() in {".ts", ".tsx", ".css", ".json"}:
                chars.update(p.read_text(encoding="utf-8"))
    return "".join(sorted(chars))


def main() -> None:
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    src_font, label = get_source_font()
    text = collect_chars()
    print(f"Subsetting {label} ({src_font.name}) for {len(text)} unique glyphs...", flush=True)

    font = load_font(str(src_font), Options(flavor="woff2"))
    options = Options(flavor="woff2")
    options.layout_features = ["*"]
    subsetter = Subsetter(options=options)
    subsetter.populate(text=text)
    subsetter.subset(font)

    out_woff2 = PUBLIC_DIR / "handwriting.woff2"
    save_font(font, str(out_woff2), options)
    print(f"Saved {out_woff2} ({out_woff2.stat().st_size / 1024:.1f} KB)", flush=True)


if __name__ == "__main__":
    main()
