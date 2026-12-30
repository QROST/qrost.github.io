# Updating the industrial software catalog

## Catalog entries

Edit the appropriate bundle in `assets/data/categories/`. Use a recent entry in that file and `tools/schema.json` as references. The category bundles feed the published manifest. Older research shards may lack manual corrections. The optional `--merge-research` and `--force-merge` modes can overwrite the bundles.

- Give each product a stable ID and check its vendor, kernel and benchmark references. Each entry has one primary workflow and category. The same category can occur in multiple workflows.
- Check both Chinese and English names. Preserve the vendor prefix on generic names and short acronyms such as ERP, MES or PLM. Unique names such as Revit, NX and CATIA can stand alone. Resolve duplicate-name warnings across vendors.
- Keep open source as a separate origin in the current classification. Country totals exclude products assigned to that group.
- Record the review month in `last_verified` only after checking the product. Cite the exact URL and access month. Keep `confidence` as internal editorial metadata. A pilot deployment and core production use have different `localization_depth` values.
- Only add a `capabilities` object after checking individual functions. Its `full` and `partial` arrays override all keyword rules, including for capabilities omitted from both arrays. Omitted capabilities display as unknown. Other products are marked as inferred.

## Source checks

For each new URL check the publisher and page content. Match the exact URL and publisher metadata in `tools/source-authority-registry.json` and declare its support scope on the record. An identity page establishes that a product exists. Cite a dated release or specification when describing a feature. Identify vendor claims. Keep leads that still need evidence as candidates.

For release notes and policies update `assets/data/breakthroughs.json` and `assets/data/policies.json`. Check the generated migration diff. The default timeline hides candidate records. Verify changes to expected counts against the added evidence before adjusting any test fixtures.

Keep the original identity reference. For each additional product specification or official manual, use a separate exact URL, "claim_evidence", an access date, brief Chinese and English descriptions, and "capability_keys" listing the functions that page supports. Together those lists must cover exactly the recorded capabilities. Record partial coverage for a documented subset or a companion module and name the relevant edition or module. The access date applies to these functions only. Keep the general product review date unless the whole entry has been checked.

## Revenue series

Use the industrial software product line and the overall software product line in the same [MIIT software industry report](https://www.miit.gov.cn/jgsj/yxj/xxfb/art/2026/art_dcd9decf2ded4937a402ac49bc07fa5d.html). In `assets/data/market-stats.json` keep the preceding full year as the first reference row, then one cumulative January–February report followed by each successive year-to-date release.

Record both year-on-year rates in percent. Enter the industrial software amount in 亿元 when published and `null` otherwise. Keep the observation period and publication date separate. Set `data_as_of` to the last reporting month. The English chart divides amounts by ten to display CNY billions.

## Build and review

From the repository root, run the catalog build to refresh the manifest, the frontend cache token and validation reports. Inspect generated changes alongside the source edits.

```sh
python3 -B demos/china-industrial-software/tools/build.py --manifest-only
python3 -B demos/china-industrial-software/tools/test_build_idempotence.py
node node_modules/@playwright/test/cli.js test demos/china-industrial-software/tools/compare.spec.cjs --workers=1
```

The page tests exercise desktop and touch layouts, catalog navigation, matrix filters, product comparison, revenue periods and unavailable data. They verify source metadata locally. Reopen the linked reports separately to confirm figures and publication dates.
