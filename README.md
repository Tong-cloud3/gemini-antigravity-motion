# Gemini × Antigravity Motion · 手绘双人协作 30 秒全代码动效

> A 30-second (900 frames @ 30fps, 1080p) hand-drawn paper-craft SVG motion film built entirely in **React + TypeScript + Remotion**, starring **Gemini 4-Point Star × Antigravity Soaring-A** coding, cutting bugs, tuning stage FX, going 0.0g zero-gravity, and launching live — synced to an original 120 BPM sampled studio soundtrack.

<p align="center">
  <img src="assets/preview.gif" alt="Gemini x Antigravity 30s Hand-Drawn Motion Preview" width="760" />
</p>

<p align="center">
  <em>100% deterministic code-driven SVG animation · Zero After Effects · Includes both 1080p MP4 export & double-click offline HTML player</em>
</p>

---

## ✨ Highlights / 核心亮点

- **Pure-Function Single-Clock Engine (`src/timeline.ts`)**: Every frame `0..899` is computed deterministically via `stateAt(frame)` and a stateless 14-frame damped camera `cameraAt(frame)` — works seamlessly under parallel/out-of-order Remotion rendering and interactive scrubbing.
- **120 BPM Single Source of Truth (`src/timing.json`)**: Shared by both TypeScript animation (`src/timeline.ts`) and Python audio sequencing (`scripts/build_soundtrack.py`) for **0 ms A/V drift**.
- **Authentic Hand-Drawn Paper Craft (`src/components/Drawing.tsx`)**: Double-offset ink strokes, warm cream paper grain, 8 fps cel-boil (`boilAt`), 2-frame hitstop + peripheral manga focus lines (`MangaFocusLines`), and subsetted **LXGW WenKai** handwriting (`public/handwriting.woff2`, 75 KB).
- **Real-Sampled Studio DAW Soundtrack (`scripts/build_soundtrack.py`)**: Sequences real close-miked upright piano, LinnDrum/choir clap/finger snaps, sharp pencil-on-paper writing, scissors snips, rubber stamp, Corsair mechanical keys, and rocket launch foley with automatic BGM micro-ducking & Parseval stereo reverb.
- **Zero-Server Offline HTML Player (`npm run build:preview`)**: Bundles React + Remotion Player + embedded handwriting font into a standalone `dist/index.html` you can double-click in any browser.

---

## 🎬 9-Beat Storyboard / 30 秒 9 拍编舞一览

| Beat | Time | Highlights |
| :--- | :--- | :--- |
| **1. Opening Hook** | `0.00–2.00s` | Frame-0 dual-logo collision burst → live wooden pencil sketching the paper UI → elastic phone pop → duo landing & high-five **`GO!`** |
| **2. Module Rush** | `2.00–5.00s` | 120 BPM quarter-note leaping grabs slamming `规划.md`, `核心代码.ts`, `UI动效.tsx`, `成品演示.mp4` onto the timeline |
| **3. Bug Surgery** | `5.00–8.20s` | DJ low-pass drop → double scissor snips (`咔嚓! / 唰!`) → throwing `BUG!!` into a comic poof → magnetic ripple snap (`啪!`) |
| **4. Skill FX** | `8.20–11.80s` | Whip-throwing 3 Skills onto exact seams: `ARCH SYNC ✦` blueprint spin, `12/12 PASS ✓` emerald laser peel, `60fps TURBO!` glitch |
| **5. Ctrl+Z Save** | `11.80–15.50s` | Live caption typo (`FAIL!`) → leaping `Ctrl+Z` slam with physical playhead rewind & swirling undo arrow → rubber stamp `已修正 ✓` |
| **6. Duo Tuning** | `15.50–20.00s` | Close-up `双人调优` panel: `舞台星光` spotlight bloom, `色彩氛围` `2.0x` **`过曝!`** comedy overshoot + dial-back, `动效弹性` squash & stretch, `重力系数` **`0.0g`** full-scene levitation |
| **7. Zero-G Drop** | `20.00–23.50s` | 250 ms drop breath → 120 BPM zero-gravity orbit dance, sweeping stage spotlights & floating music notes |
| **8. Rocket Launch** | `23.50–26.00s` | Close-up Deploy click → build laser scanner lighting green `✓` badges → Antigravity rocket launch (`LIVE ✓`) erupting into golden/blue stardust |
| **9. Finale** | `26.00–30.00s` | Hero showcase phone + taped handwritten notebook (`30 秒交付，Gemini × AGY — 双人协作 收工`) + waving duo & confetti |

<p align="center">
  <img src="assets/contact-sheet.jpg" alt="16-Frame Storyboard Contact Sheet" width="840" />
</p>

---

## 🚀 Quick Start / 快速上手

### Prerequisites
- **Node.js** `>= 18`
- **FFmpeg** on `PATH` (optional, only needed if you want to regenerate the soundtrack or run the QC strip script)
- **Python 3.10+** with `numpy`, `scipy`, `fonttools`, `pillow` (optional, only for rebuilding audio/font/QC sheets)

### 1. Install & Preview in Remotion Studio
```bash
npm install
npm start
```

### 2. Build Standalone Offline HTML Player
```bash
npm run build:preview
# Open dist/index.html directly in your browser (no web server required!)
```

### 3. Render 1080p H.264 MP4
```bash
npm run render
# Output: out/gemini-antigravity-1080p.mp4 (1920x1080, 30fps, H.264 + AAC)
```

### 4. (Optional) Rebuild Soundtrack, Font Subset, or QC Contact Sheet
```bash
# Regenerate 30s 120 BPM soundtrack (public/soundtrack.m4a) & waveform (src/waveform.ts)
python scripts/build_soundtrack.py

# Re-subset LXGW WenKai handwriting font whenever you edit Chinese copy in src/
python scripts/build_font.py

# Extract 16-frame contact sheet & audio volume metrics after rendering
python scripts/inspect_render.py
```

---

## 📁 Project Structure

```text
gemini-antigravity-motion/
├── src/
│   ├── timing.json              # Single source of truth (120 BPM cues for video + audio)
│   ├── timeline.ts              # Pure-function stateAt(frame), cameraAt(frame), boilAt()
│   ├── Film.tsx                 # Top-level composition, LiveCanvas, RocketStardust, Ending
│   ├── Root.tsx / index.ts      # Remotion entry (1920x1080 @ 30fps, 900 frames)
│   ├── preview.tsx / .css       # Standalone offline interactive HTML player
│   ├── waveform.ts              # Generated audio envelope bars for timeline track
│   └── components/
│       ├── Drawing.tsx          # Hand-drawn SVG primitives, GeminiStar, AntigravityBot
│       ├── Artwork.tsx          # 4 animated phone-screen art scenes
│       └── Workspace.tsx        # Toolbar, Sidebar, ParamsPanel, AgentTimeline, DuoActors
├── scripts/
│   ├── render-mp4.mjs           # H.264 1080p Remotion renderer
│   ├── build-preview.mjs        # esbuild single-file offline HTML bundler
│   ├── build_soundtrack.py      # Real-sampled Python DAW engine (120 BPM)
│   ├── build_font.py            # LXGW WenKai TC auto-subsetter -> woff2
│   └── inspect_render.py        # FFmpeg loudness + storyboard contact-sheet QC
├── public/
│   ├── soundtrack.m4a           # Pre-built 30s studio soundtrack
│   ├── handwriting.woff2        # 75 KB subsetted handwriting font
│   ├── kit_cc0/ & sfx_cc0/      # Bundled CC0/CC-BY/MIT real studio samples
├── assets/                      # README preview GIF, poster & contact sheet
├── CREDITS.md                   # Full audio/font/inspiration licenses & credits
└── LICENSE                      # MIT License
```

---

## 🙏 Credits & License

- **Code**: Licensed under the [MIT License](LICENSE).
- **Audio, Font & Inspiration**: Inspired by [wisewong6/claude-video-editing-remotion](https://github.com/wisewong6/claude-video-editing-remotion); full font (SIL OFL 1.1) and audio sample (CC0 / CC BY / MIT) attributions are documented in [CREDITS.md](CREDITS.md).
- *Disclaimer: Independent fan-made open-source creative motion project; not affiliated with or endorsed by Google.*
