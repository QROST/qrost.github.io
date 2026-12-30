# Architecture Lineages / 建筑谱系

`architecture-history` is the CuriousArc lab's bilingual, source-first atlas of architects,
practices, built works, places, credits, and documented knowledge-transfer
relationships.

The browser opens on a building–architect–relationship index. Select a
building to see its named contributors and project phases. Select a person
to move between their works, colleagues, teachers, and students. Search accepts
Chinese and English names, transliterations, and Wikidata IDs. The catalog
and relationship lists also cover results outside the featured profiles.

## Scope and provenance

The base release contains 17,078 works, 11,418 people, 247 practices, 135
places, 3,547 relationship records, and 142,055 source claims. Direct P31
mapping classifies 14,027 works. Another 2,749 are unmapped and 302 are
ambiguous. The verified total of 2,681 covers 135 places, 247 practices,
2,132 people, and 167 works. All base relationships remain candidates.
The release manifest and map counts refer to this base collection.

The browser joins two supplemental indexes in memory. Neither changes
verification status, invents a coordinate, or writes to the published JSON.

- `assets/js/reading.js` contains bilingual project and relationship readings.
  Each cites a specific publication. Dates refer to the phase in that source.
  Project credits can include competition entries, separate extensions and
  restoration work. Chinese transliterations also serve as search terms.
- `assets/js/reading-candidates.js` includes candidate architect credits (P84)
  and explicit opening dates (P1619), study records (P1066, P802), doctoral
  advising (P184, P185), influences (P737) and professional collaborators
  (P1327). Each record links to a Wikidata revision. The base release remains
  available if the candidate file is unavailable. Opening dates are labeled
  separately from design and completion. An opening before a contributor’s
  birth, before their 16th birthday or after death flags the phase for review.
  A later extension or posthumous opening can explain an apparent mismatch.
  The supplement uses the original exact building types and a separate
  [revision-pinned type list](tools/reading-building-types.tsv). It adds
  9,738 candidate works and 10,492 credits, including 632 opening years.
  Some work IDs also have editorial readings, so totals are deduplicated.
  Early periods and non-European architects remain underrepresented.
- To rebuild the supplemental projection, use
  `python3 tools/reading_candidates.py --scratch PATH --fetch --extend`.
  A refresh resolves new Wikidata revisions. Use the same raw responses without
  `--fetch` to reproduce a given pass. The published records are sufficient
  for offline checks with `python3 tools/reading_candidates.py --check`.
  Regenerate the home counts with `node tools/test_reading_index.js --write`,
  refresh the HTML asset tokens, and run `python3 tools/build.py` at the site root.

The [current joined index](tools/reading-summary.json) covers 27,075 works,
11,514 people and 31,364 credit records. Of these people, 10,021 have at
least one linked project. There are 3,684 person-to-person records across
3,520 pairs. The 6,135 pairs with a shared project are counted separately.
These totals include candidates. The editorial selection links 331 people
to 390 projects through 637 credits. It also documents 300 relationships.
Its [436 sources](assets/js/reading.js) include archives, institutional
histories and interviews.

## Looking up a project or a person

- Search can combine a name with a building, place or recorded phase year.
  Try “Paulick 1955 Berlin” or “Taniguchi MoMA 2004”. Selected projects
  use their own intervention date when available. Pick a named result
  to distinguish people who share a surname. Project details can be shared
  even when there is no map point. A count of zero mapped results leaves
  the project and its sources accessible here.
- The two-person search finds one shortest chain in the enabled data. It
  traverses both directions and keeps each arrow in the source direction.
  The default includes unreviewed records. Switching them off leaves sourced
  readings and verified links. Co-credits are optional and link to the work.
  A missing chain only describes the current index. The overview groups
  connected nodes for readability. Neither distance nor placement is evidence.
- `assets/js/reading-index.js` joins on IDs. A shared credit is an undirected
  link through a building. It does not assert collaboration, acquaintance,
  or teaching. Direct links retain their individual sources. The reading
  layer distinguishes studio employment, teaching, mentorship, influence,
  project succession, joint projects, joint teaching, and shared practices.
  Teaching, influence and office links in this layer begin at the teacher,
  influence or employer. The graph projects a worked-for record from the
  employer to the employee. The detail retains the original record and
  direction. A shared project remains visible in the pair panel when
  co-credits are excluded from the path search. Select additional layers in the relationship browser.
- The original links to CCTV Headquarters, the Barcelona Pavilion and
  Museo Jumex now resolve to their mapped records. The pavilion separates
  the 1929 design from the 1981–86 reconstruction. Records from COAC and
  an interview with Richard Meier identify Fernando Juan Ramos Galino as
  associate architect on MACBA. The incorrect namesake remains only in
  the underlying claims.
- The public index also hides two father/son mistakes and a misplaced credit from navigation.
  A disputed Sullivan–Lloyd Wright record is available through the teaching
  review note. The Palace of Westminster keeps the original evidence and
  shows Parliament’s attribution to Charles Barry alongside a correction.
  Boston Public Library links to its McKim and Boylston Street buildings
  separately. Philip Johnson’s credit belongs on Boylston Street. A shared
  institution alone adds no connection between the two buildings’ designers.
  Repeated identical roles and phases are displayed once. Source claims
  remain unchanged.

Run `node tools/test_reading_index.js` to check the join and report its
current coverage. Run `python3 tools/reading_candidates.py --check` to check
the Wikidata subset offline. After changing any local script or stylesheet,
refresh asset versions with
`PYTHONPATH=tools python3 -c 'import build; build.refresh_html_tokens()'`
and run `python3 tools/test_page_contract.py`. The browser tests are in
`tools/reading.spec.cjs` and `tools/reading-lookup.spec.cjs`. See `tools/README.md` for the release pipeline.

## Data authority

The **local SQLite store** (`data/architecture-history.db`, gitignored) is the
single editable source of truth for the base release. Edits flow one direction — SQLite → catalog
shard → public JSON — via `python3 tools/db.py export` (which also runs the
full validate/test gate). The public JSON below is a projection; never hand-edit
it. See `tools/README.md` for the complete edit flow and the Wikidata re-hydrate
path.

Evidence is accepted only from publishers registered as
`independent_external`. Research briefs written by qrost are never an information
source or evidence authority. / 证据只接受登记为 `independent_external`
的独立外部发布者；qrost 自写研究简报不作为信息来源或证据权威。

The public data graph lives in `assets/data/`:

- `source-registry.json` — source access, reuse, attribution, and bias decisions;
- `reviewers.json` — explicitly authorized human or agentic editorial reviewers;
- `people.json`, `practices.json`, `places.json`, `works/shard-*.json` — entities;
- `claims/` — field- and relation-level evidence, sharded by subject id
  (`claims/shard-00.json` … `shard-31.json`, bucketed via
  `tools/claims_shards.py`);
- `relations.json` — typed relationships, never inferred from visual similarity;
- `manifest.json` — content hashes, counts, and coverage derived by the build.

The browser loads the entity graph first and fetches one claims shard only
when a reader opens an entity or relation detail (a shard is a few hundred
kilobytes gzipped, not the whole table). The deferred request is still bound
to the manifest SHA-256 and record count; a failed evidence request leaves the
summary usable, shows a retryable error, and never falls back to unverified
bytes. The catalog filters and sorts the full in-memory entity set, then renders
100 records per page (at most 200 record views across the desktop table and
mobile card container).

Work records preserve each named contributor, role, project phase, and claim.
`credit_set_completeness` separately records whether that list is unknown,
partial, merely complete according to one source, or independently reviewed as
complete. A missing name is never silently treated as a sole-author credit.

Source availability is not adapter readiness. `adapter_status` reports
implementation evidence (`not_implemented`, `fixture_only`, `tested`, or
`production_ready`) independently from API keys, subscriptions, and legal reuse.
Discovery-only sources may locate bibliography but cannot directly publish facts.
`allowed_operations` is this project's fail-closed decision after considering
source rights, access terms, and local policy; it does not describe every action
the provider might technically or legally permit.

The local schema follows Getty CDWA/CONA cataloging guidance and keeps crosswalks
to Getty Vocabularies, Wikidata, and other authority files where available.
Linked Art and CIDOC CRM are integration references; the site schema is a compact
product model, not a replacement standard.

## Wikidata hydration pilot

The pilot reuses 559 deliberately curated, source-derived QIDs across nine
macroregions. They are mapping seed works, not a popularity ranking or a
representative global sample. For each seed and direct dependency, the adapter:

1. fetches the latest `Special:EntityData` JSON and reads `lastrevid`;
2. refetches the exact revision through the `revision` query parameter;
3. rejects redirects, merges, missing entities, or revision mismatches;
4. saves the pinned URL, canonical minimized-record hash, qualifiers, and
   references;
5. derives a source-scoped catalog whose records all remain candidates.

A separate six-record work-type authority sidecar pins the exact Wikidata class
revisions used by the newest P31 mappings. It is bound to the active work
snapshot, and its P279 statements are retained only for audit context. The
importer never traverses P279 to classify a work.

The planned discovery frame is fixed at 9 macroregions × 8 periods (72 cells),
and the first coverage discovery snapshot has now run all 72 cells (67 sampled, 5 empty_observed). No global coverage percentage is claimed from seed works alone.
The discovery ontology uses an exact P31 allowlist and explicitly avoids an
unbounded online P279 traversal.

## Getty ULAN identity pilot

The active catalog crosswalk scans P245 for every person and practice already
imported, then selects exactly 24 review anchors by region/period coverage and a
stable hash. Selected P245 statements are pinned to exact Wikidata revisions
before any Getty request. The crosswalk is authority-only and cannot publish
identity claims by itself.

A live Getty fetch on 2026-08-07 against `https://vocab.getty.edu/ulan/{id}`
(JSON-LD) and the RDF download redirect both returned HTTP 499. The HTML ULAN
display pages still respond, but they are not an accepted identity adapter. No
new `getty-ulan-identity` snapshot was written for the expanded catalog; public
people keep `ulan` absent until Getty LOD recovers and the reciprocal importer
re-runs.

Earlier pilot fixtures and offline tests still exercise the accept/screen
boundary: only an exact Getty → Wikidata reciprocal link may patch an existing
person. Missing or conflicting backlinks become screening rejections and never
create entities or lineage edges.

## Verification states

- `candidate` — discovered from a source, not yet reviewed as a public fact;
- `verified` — schema, provenance, foreign keys, and editorial review passed;
- `contested` — reliable evidence conflicts;
- `declined` — the proposed claim is not supported.

Only explicitly documented `direct_mentor`, `master_of_apprentice`, and
`formal_teacher` relationships may become verified lineage records.
Employment, co-location, shared schools, collaboration, chronology, and stylistic
similarity do not imply mentorship.

All directional knowledge-transfer edges run from predecessor to successor:
mentor → mentee, master → apprentice, and teacher → student. The relation type is
`master_of_apprentice`, avoiding the ambiguous direction of “apprenticed under.”
Raw Wikidata P1066 discovery is stored separately as `student_of_recorded` and is
not treated as mentorship without human reclassification and stronger evidence.
Editorial verification is deliberately stored separately from source records.
The library preserves candidate, contested, and declined states so readers can
inspect uncertainty without silently rewriting the historical evidence.

Curated person seeds are display-admission records, not lineage-expansion
anchors. Only architecture-occupation people, credited contributors, and
architecture practices can anchor the bounded relation traversal. An unmapped
P106 occupation is published as `unknown`, never silently relabeled
`historian`; curated theorists, historians, critics, and engineer-builders do
not pull their unrelated neighbors into the graph merely because they were
selected for display.

A relationship keeps a one-hop neighbor of an architect or practice only when
the neighbor's own occupation has a place in the catalog: a mapped role, or an
architecture-writing occupation. Painters, philosophers, composers and everyone
else the traversal met only as somebody's teacher, employer or influence are
not published, and neither is anybody whose whole career produced no work.
Architecture critics and historians stay, and so do architects whose works are
not yet catalogued; the page labels the latter `作品待补` / Works not yet
catalogued. Person-seed QIDs known to resolve to somebody else are withheld in
`tools/people_policy.py` until the seed is corrected.

## Build

```bash
python3 tools/build.py
```

The build regenerates `assets/data/manifest.json`, validates the full foreign-key
graph, refreshes content-derived asset tokens when the page exists, and fails
closed on provenance or verification errors. Generated public arrays are merged
from source-scoped `assets/data/catalog/*.json` shards; failed builds restore all
generated outputs instead of leaving a half-written tree.

The 1200 × 630 share card (`assets/img/architecture-history-og.png`) uses the
reading index shown on the homepage. The visible figures include candidates.
The PNG stores the base catalogue counts and coverage separately. After a data
publish, run `python3 tools/build_og_card.py` in this directory with the root
Node dependencies and Playwright Chromium installed. The command delegates to
the shared HTML renderer and still accepts the four font paths. The page
contract checks the reading summary and base manifest against the card.

Before committing or publishing a data update, also run the
[required root publication gate](tools/README.md#required-root-publication-gate)
to regenerate the repository homepage summaries, run the root checks, and commit
any changed root outputs together with the module update.

Research notes and raw working material live under `tmp/research/` and are
gitignored. Redistributable, minimized source snapshots used for reproducible
public builds may be committed under `assets/data/source-snapshots/`.
