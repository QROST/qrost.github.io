# Neon Abyss · 霓虹渊

The dance-floor sibling of [Data Abyss](../visual-page/) (`demos/visual-page/`).
Same chaotic-attractor cosmos, same data-driven self-organizing map — re-scored as
**Trance / Progressive** with beat-synced bloom and an optional strobe.

> 数据深渊的夜店变体。同一套混沌吸引子星海、同一份自组织神经地图，换上
> **Trance / Progressive** 的生成配乐、节拍同步的辉光和可选的频闪。

## What changed vs. Data Abyss

| | Data Abyss (`visual-page/`) | Neon Abyss (`neon-abyss/`) |
|---|---|---|
| **Music** | lo-fi hip-hop (76–87 BPM, Rhodes, boom-bap) | Trance / Progressive (128–146 BPM base range, four-on-the-floor, supersaw, sidechain) |
| **Pulse source** | microphone amplitude (`getUserMedia`) | generated beat pulse or optional mic input while muted |
| **Bloom** | none | `UnrealBloomPass` (desktop only; off on mobile) |
| **Beat-sync visuals** | — | camera shake, FOV punch, bloom-strength pulse, drop-section strobe |
| **Palette** | off-color, restrained | neon-saturated (magenta / cyan / lime / orange) |
| **Arrangement** | 4-bar phrases + sparse breakdown | Trance structure (intro → build → drop → breakdown → loop) |
| **Mic / gyro** | mic rhythm mode + gyro nav | optional mic after mute and device orientation when available |

The two projects are **fully independent forks** — editing one does not touch the other.
They share no application code with each other at runtime. Both reuse the sibling datasets
and the public Housing conversion module (`../china-housing/assets/js/i18n.js`) read-only.

## Files

- `index.html` — page shell, meta, photosensitivity gate, importmap
- `app-club.js` — Three.js scene + SOM + attractors + bloom + beat-sync (forked from `visual-page/app.js`)
- `audio-club.js` — generative Trance engine + `beatPulse` output (rewritten from `visual-page/audio.js`)
- `style-club.css` — neon palette, weaker grain, tighter vignette, strobe + gate styles
- `i18n.js` — EN/中文 UI strings (forked, neon copy)
- `assets/og-image.png` — Neon Abyss preview rendered from its own homepage illustration by the root `npm run build:cards` command

## Interaction

- Read the bilingual warning, then choose **Enter with sound**. To leave, use **Home** or **Data Abyss**. Loading the entry page alone starts neither scene animation nor sound.
- Drag or use the arrow keys to orbit. Pinch, use the wheel or press **+ / −** to zoom. A tap selects a star. **Enter** or **Space** on the scene looks for the nearest star close to its centre.
- The inspector names the record, shows its data mappings and links to the source page. For listings, industrial products and kernels it uses the corresponding record link.
- Select **Layers** or press **D**. Group totals come from the actual loaded stars. The filter also affects selection, inspection, line visibility and the visible set used for the view summary. Disabling a group leaves its underlying data and the learned layout intact. **Esc** closes the panel or inspector.
- The sound switch in the panel and the bottom playback button share the same mute state. While muted, microphone input is a separate opt-in. Pausing visuals releases an active or pending microphone capture.
- Use **中 / EN** to switch languages or click the title to cycle hidden / English / 中文. Explicit page preferences take precedence over the home-page language.
- If the 3D module times out or WebGL fails, the entry screen offers a retry and direct links to the four source pages. A failed source request marks the panel as partial and leaves other layers usable.

## Motion and flashing lights

The strobe starts off on every visit. Enabling it requires a separate action after entry. The optional white overlay responds to rising edges, with a 420 ms minimum interval shared by microphone and sequencer triggers. Switching tabs, losing the graphics context, pausing motion or enabling the system's reduced-motion preference turns it off. It remains off when the scene resumes.

The system preference is observed during the session. It locks **Pause motion** on. The same option can be selected manually in Layers. The paused view allows manual inspection and navigation. The soundtrack has a separate clock.

The artwork also has moving lights and colour changes. The overlay rate limiter does not certify the complete image against flash thresholds. See [W3C guidance on flashing](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) and [animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).

## Performance

- Bloom is **desktop-only** (`IS_MOBILE` → no `UnrealBloomPass`); mobile renders directly.
- Pixel ratio capped at 1.5 on mobile.
- The Trance engine runs ~7-voice supersaws + 16th-note arp + sidechain on the Web Audio
  graph — native nodes, low CPU on desktop; on mid-range mobile it is acceptable but the
  supersaw voice count can be lowered in `audio-club.js` (`_supersaw`, `v < 7`) if needed.

## Data

Reuses the same baked globals as Data Abyss, sourced from the sibling sub-sites:

- China housing (cities) — `../china-housing/assets/data/{listings,enriched,hazards}.js`
- Industrial software (products / kernels / milestones / policies / vendors) — `../china-industrial-software/assets/data/`
- Pharma (companies / sites / drugs / modalities) — `../pharm-companies/assets/data/`
- Shelter cats (cats / shelters) — `../shelter-cats/assets/data/`

This page reads those source files without writing to them. Housing size and price labels use
CNY/m² after conversion with Housing’s bundled, dated rates. No live FX request is made.
Larger base sizes mean higher unit prices, capped for display. Missing price or area uses
a neutral size and an explicit unavailable label. Cross-currency details show the rate date
and “not live” note. Run `node demos/visual-page/tools/check-housing.mjs` to verify both forks.
Stamp Housing first, then this page, to keep the shared conversion module cache token in sync.

The housing layer counts listings. Industrial product maturity uses all four source levels. Maturity affects size, speed and trail length. Localization depth drives twinkle, and haze increases as confidence decreases. Pharmaceutical companies use the revenue percentile within the same currency, with a market-cap percentile fallback and neutral size for missing or single-company groups. Different financial years can occur in a currency group. Only same-year, same-currency values inform the R&D ratio. The cat layer combines historical cat profiles with organisations. Availability reflects the June 2026 archive.

## Targeted checks

From the repository root with the project's development dependencies installed:

```bash
node demos/neon-abyss/tools/stamp-cache.mjs --check
node demos/neon-abyss/tools/check-controls.mjs
node demos/visual-page/tools/check-entry-focus.mjs
node demos/visual-page/tools/check-module-watchdog.mjs
node demos/visual-page/tools/check-housing.mjs
node demos/visual-page/tools/check-layer-mappings.mjs
node demos/visual-page/tools/check-mic-lifecycle.mjs
```

The controls check uses a local Chromium page, the production overlay and synthetic layers. It checks keyboard and touch operation, the retry route, focus restoration, counts and strobe timing without rendering flashes or starting audio. Test the full scene separately when evaluating GPU or audio behaviour.

## Dev

Serve the repo root over HTTP (ES modules + classic data-globals require it):

```bash
cd /path/to/qrost.github.io
python3 -m http.server 8000
# open http://localhost:8000/demos/neon-abyss/
```

Add `?debug` to the URL for console diagnostics.
