# qrost.github.io

## Demo structure

- `demos/architecture-history/` — 建筑谱系 · Architecture Lineages. A source-first bilingual browser for 17,078 revision-pinned works, 11,418 people, 247 practices and 135 places — searchable map, field-level evidence, raw relation review and a 9 × 8 coverage ledger, with 2,681 verified entity/relationship records. The combined index covers 27,075 works, 11,514 people and 3,684 person-to-person records, with 6,135 pairs of co-credited people counted separately.
- `demos/wfoe-china/` contains the China WFOE + hiring costs interactive page.
- `demos/china-housing/` — dated housing examples, comparable asking prices, 70-city NBS price indices and local services. See the [review](demos/china-housing/docs/specs/REVIEW-2026-12.md) and [geographic sources](demos/china-housing/data/access-sources.md).
- `demos/china-auto/` — China auto city atlas: 28 cities (17 core + 11 specialist), 168 organizations, 128 facility records, and 56 auto media titles (including national review-video KOLs) grouped by beat; every org has a headquarters city, explicit founded/ownership/listing/headcount/sales/plant states, pinyin/initials search, HQ vs plant vs battery/software roles, clusters and sourced 2025 local output figures.
- `demos/pebble-beach-2027/` — Bilingual day-by-day calendar, admission, featured classes, auctions and travel notes for the August 15 Concours. [Main event tickets](https://www.pebblebeachconcours.net/plan-your-visit/tickets/) are on sale. Transport details still pointing to 2026 are identified separately.
- `demos/pebble-beach-2026/` — Pebble Beach 2026 · frozen historical archive of the complete public guide. Its itinerary, prices, Tour route, parking diagrams, brand programs, and travel judgments apply to that edition only and are not carried into 2027.
- `demos/china-industrial-software/` — China industrial software survey.
- `demos/pharm-companies/` — Global pharmaceutical atlas with 1,916 companies, 3,036 sites, 2,584 product records, 89 deals and 83 milestones.
- `demos/visual-page/` — 数渊 · Data Abyss (generative-art cosmos fusing housing + industrial + pharma + shelter-cats data into a self-organizing star field, with a waking intro, an emergent generative lo-fi soundtrack, and a tape-flip "radio side" mechanic that periodically turns to a new mix).
- `demos/neon-abyss/` — 霓虹渊 · Neon Abyss, the after-dark twin of Data Abyss: the same chaotic-attractor star field + SOM, set to a generative 138 BPM trance soundtrack with a 15–25 min DJ-set arc (warmup → lift → peak → afterglow) and an optional silent-mode "bring your own DJ" mic-driven beat pulse.
- `demos/cat-and-mouse/` — Cat & Mouse · 猫鼠之间, a top-down interactive cat that watches, stalks and chases through an articulated four-phase gait, then sits, loafs, lies down, rolls or curls up when left alone.
- `demos/shelter-cats/` — world platform for shelter-cat adoption.

## Public identity and hosting

- This lab's canonical origin is `https://qrost.github.io/`. The project does not own or use `qrost.com`.
- CuriousArc is the brand. This repository is its public lab and experiment index. qrost is the maker credit. `https://curiousarcs.com/` is the studio site. Its SVG mark and Apple touch icon are shared by all public entry pages.
- Individual demos may later use ChatGPT Sites or another runtime host, while this repository remains the source, data, build, and validation authority. Do not change a demo's canonical URL until its migration and legacy-link compatibility are complete.

## Public-page inventory

- `site-inventory.json` is the tracked publication decision for every repository HTML file: current demo, frozen archive, supporting prototype page, test harness, app-support page, or internal-only reference.
- The inventory records whether a page is published, indexable, canonical, eligible for the XML sitemap, and required to carry a full social-sharing card.
- There are 11 current demo entry pages. `demos/pebble-beach-2026/` is the single frozen demo archive; the incomplete 2027 planning page remains `noindex,follow` until its year-specific facts are sufficiently complete.
- `sitemap.xml` contains only published, indexable inventory entries. `robots.txt` deliberately permits crawling so per-page `noindex` directives can be observed.
- Briefs, summaries, and build notes written by qrost are never external evidence for research claims. Public research records must cite an independently published source with an explicit support scope.

## URL note

- The legacy root URL `/china-business.html` has been removed on purpose.
- Use `/demos/wfoe-china/index.html` instead.

## Checks

- `npm ci --ignore-scripts` installs the locked Tailwind compiler, Playwright, and same-version chart fixtures used by offline browser tests.
- `npm run build:css && python3 tools/build.py` rebuilds the committed homepage CSS, generates the Architecture History and China Auto summaries from their public manifests, and refreshes content-addressed CSS/JavaScript cache tokens.
- `npm run check:css` recompiles the root, China Auto, Housing, Pharma, Shelter Cats, and WFOE Tailwind outputs in a temporary directory and compares them byte-for-byte with the committed CSS.
- `python3 tools/build.py --check` verifies manifest-backed summaries across homepage HTML, both languages and this README, plus root cache tokens, without writing.
- `npm run build:cards` renders the 15 branded link previews with Chromium, the homepage drawings and the official SVG. Use Node 20.15+ or 22.2+, Playwright Chromium, and CJK fonts such as Songti SC or Noto Serif CJK SC. AI Art keeps the studio artwork as its cover. Run `node tools/share-cards.mjs --check` to verify the committed previews without launching a browser. Regenerate a single card with `npm run build:cards -- --only architecture-history` when its reading summary changes.
- `python3 tools/check_public_metadata.py` verifies the complete inventory, canonical/robots decisions, OG/Twitter fields, local sharing-image dimensions, sitemap, robots policy, and homepage demo cards.
- `python3 tools/test_public_metadata.py` runs mutation fixtures proving that missing fields, stray HTML, bad images, and sitemap/indexing contradictions fail closed.
- `python3 tools/check_all.py` runs the stable root, research-data, public-demo cache/runtime, accessibility-contract, and repository-syntax gates used by GitHub Actions. Run it after `npm ci`; every gate must leave tracked content unchanged.
- `npx playwright install chromium` prepares the browser; `npm run test:browser` checks desktop and touch maps, catalogs, retries, and calculator fallbacks against a local fixture server. External requests are intercepted; these tests do not verify current provider data or production deployment. To use installed Chrome locally, set `PLAYWRIGHT_CHANNEL=chrome`.
