#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Extract a 4x4 full contact sheet + 4x2 Beat-3 Cut/Delete strip and verify MP4 + audio punch."""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw

PROJECT_ROOT = Path(__file__).resolve().parent.parent
MP4 = PROJECT_ROOT / "out" / "gemini-antigravity-1080p.mp4"
OUT_SHEET = PROJECT_ROOT / "out" / "contact-sheet.jpg"
OUT_CUT_STRIP = PROJECT_ROOT / "out" / "cut-strip.jpg"
OUT_OPEN_STRIP = PROJECT_ROOT / "out" / "opening-strip.jpg"
OUT_GRAB_STRIP = PROJECT_ROOT / "out" / "grab-strip.jpg"
TMP = PROJECT_ROOT / "_qc_tmp"

FFMPEG = os.environ.get("FFMPEG_PATH") or shutil.which("ffmpeg") or "ffmpeg"
FFPROBE = os.environ.get("FFPROBE_PATH") or shutil.which("ffprobe") or "ffprobe"

SAMPLES = [
    (7, "B1 Logo Collision"),
    (68, "B2 Gem Leap"),
    (83, "B2 AGY Leap"),
    (170, "B3 Bug Alert"),
    (189, "B3 Cut#1 Snip"),
    (197, "B3 Cut#2 Slash"),
    (211, "B3 Throw+Void"),
    (219, "B3 Comic Poof"),
    (227, "B3 Snap! 7.5s"),
    (272, "B4 Spin 9.0s"),
    (303, "B4 Peel 10.0s"),
    (407, "B5 Ctrl+Z Undo"),
    (515, "B6 Side Sliders"),
    (588, "B6 0.0g Float!"),
    (628, "B7 0g Drop+Notes"),
    (738, "B8 Rocket+Scan"),
]

CUT_SAMPLES = [
    (180, "6.00s Windup"),
    (189, "6.30s Cut#1"),
    (197, "6.57s Cut#2"),
    (205, "6.83s Grab+Lift"),
    (211, "7.03s Throw+Void"),
    (219, "7.30s Poof!"),
    (223, "7.43s MagSlide"),
    (227, "7.57s Snap!"),
]

OPEN_SAMPLES = [
    (0, "0.00s Logo Hook"),
    (8, "0.27s Collision!"),
    (14, "0.47s Burst+Pencil"),
    (24, "0.80s Panels Pop"),
    (32, "1.07s Phone Pop"),
    (45, "1.50s Duo Landed"),
    (53, "1.77s High-Five!"),
    (68, "2.27s Leap Grab"),
]

GRAB_SAMPLES = [
    (257, "8.57s Gem Leap"),
    (264, "8.80s Gem Whip"),
    (271, "9.03s Slam+Spin!"),
    (287, "9.57s AGY Leap"),
    (294, "9.80s AGY Whip"),
    (302, "10.07s Slam+Peel!"),
    (323, "10.77s Gem Whip#3"),
    (331, "11.03s Slam+TURBO!"),
]


def render_grid(items: list[tuple[int, str]], cols: int, out_path: Path, prefix: str) -> None:
    tw, th = 480, 270
    tiles = []
    for idx, (f, tag) in enumerate(items):
        out_png = TMP / f"{prefix}_{idx:02d}.png"
        subprocess.run(
            [FFMPEG, "-y", "-v", "error", "-ss", f"{f / 30:.4f}", "-i", str(MP4), "-frames:v", "1", str(out_png)],
            check=True,
        )
        im = Image.open(out_png).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        d = ImageDraw.Draw(im)
        d.rectangle((6, 6, 215, 32), fill=(25, 28, 34))
        d.text((12, 12), f"f={f} {tag}", fill=(242, 207, 101))
        tiles.append(im)

    rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new("RGB", (tw * cols, th * rows), (24, 24, 24))
    for i, im in enumerate(tiles):
        r, c = divmod(i, cols)
        sheet.paste(im, (c * tw, r * th))
    sheet.save(out_path, quality=92)
    print(f"Saved {out_path}")


def main() -> None:
    TMP.mkdir(parents=True, exist_ok=True)
    try:
        info = json.loads(
            subprocess.check_output(
                [FFPROBE, "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(MP4)]
            ).decode("utf-8")
        )
        v = next(s for s in info["streams"] if s["codec_type"] == "video")
        a = next(s for s in info["streams"] if s["codec_type"] == "audio")
        p = subprocess.run(
            [FFMPEG, "-v", "info", "-i", str(MP4), "-vn", "-af", "volumedetect", "-f", "null", "-"],
            capture_output=True,
            text=True,
            check=True,
        )
        mean_db = re.search(r"mean_volume:\s*([-\d.]+)\s*dB", p.stderr)
        max_db = re.search(r"max_volume:\s*([-\d.]+)\s*dB", p.stderr)
        print(
            json.dumps(
                {
                    "duration": float(info["format"]["duration"]),
                    "size_mb": round(int(info["format"]["size"]) / 1048576, 2),
                    "resolution": f"{v['width']}x{v['height']}",
                    "fps": v["r_frame_rate"],
                    "nb_frames": int(v["nb_frames"]),
                    "v_codec": v["codec_name"],
                    "a_codec": a["codec_name"],
                    "mean_db": float(mean_db.group(1)) if mean_db else None,
                    "max_db": float(max_db.group(1)) if max_db else None,
                },
                indent=2,
            )
        )
        render_grid(SAMPLES, 4, OUT_SHEET, "all")
        render_grid(CUT_SAMPLES, 4, OUT_CUT_STRIP, "cut")
        render_grid(OPEN_SAMPLES, 4, OUT_OPEN_STRIP, "open")
        render_grid(GRAB_SAMPLES, 4, OUT_GRAB_STRIP, "grab")
    finally:
        shutil.rmtree(TMP, ignore_errors=True)


if __name__ == "__main__":
    main()
