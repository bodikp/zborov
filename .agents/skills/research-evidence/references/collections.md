# Existing source collections

Use [the new collection format](../SKILL.md#source-collection) for new research. Existing catalogues keep their own IDs, links and consumers. Search them before assigning IDs, including dates and alternate languages. `node research/find.mjs` searches the paired tables and new `sources.json` records by ID, collection key (`--theme`), type or words. English-only entries remain English when searching in Slovak. Search legacy image inventories separately. The Lab uses an [explicit public selection](../../compose-scene/references/towns.md#adding-a-town-to-the-lab).

## Existing research index

The [research index](../../../../research/README.md) links bilingual source tables. The existing [reader](../../../../research/find.mjs) checks IDs, types and the ordered URLs across both copies. Preserve that correspondence when correcting a legacy row or supplying data a current reader specifically requires. Keep original titles and credits. Write the interpretation once in English in the owning study. No parallel translation of new research notes is required.

The table shape for existing data is illustrated below.

```md
## House plans

| ID | Type | Date | Source | Credit and notes |
| --- | --- | --- | --- | --- |
| EX-01 | plan | 1922 building | [House plan](https://example.org/plan) · [Figure 2](https://example.org/survey.pdf#page=4) | Museum, survey year and figure number. Describe any later alterations. |
```

- The legacy English types are `image`, `map`, `article`, `panorama`, `pdf`, `doc`, `catalogue`, `dataset`, `plan`, `gallery`, `material`, `video` and `licence`.
- Keep one item per row. Choose a unique ID and leave existing IDs unchanged. Add alternate links to that row, separated by ` · `. Avoid vertical bars in cells.
- Link to the publisher and, when useful, a direct image, precise PDF page, map position or video timestamp. Preserve the original URL and add a working alternative when available.
- Distinguish construction, capture, publication and recollection dates. Use `Undated` when the date is unknown. Record credit, location, relevant detail and any uncertainty. Mark museum displays and comparisons from other villages.

## Zborov photo inventory

1. Add an English object to one collection, retaining proper names, author credits and original URLs. Keep the public publisher page and direct image link separate where available. Never commit third-party image files, tokens or private household material.
2. Only `id`, `title`, `source` and `sourceUrl` are required. Retain existing IDs. Prefer a stable publisher ID for new records. A reference can have several citations in `references` as objects with `label` and `url`. Reuse a record via `aliases` for duplicate IDs and use `cropOf` for a related detail.
3. Add `date`, `imageUrl`, `thumbnailUrl`, `credit`, `license`, `tags` and `notes` when supported. Omit unknown values. Prefer ISO capture dates when known. Keep uncertain dates and original context explicit. Missing licences are unverified. The Lab only requests previews for items with a supported rights label and a thumbnail URL. Consult the publisher for attribution, restrictions and the original rights statement.
4. Optional `location` has numeric WGS84 `lat`, `lon`, a `kind` of `geotag`, `camera` or `requested viewpoint`, and optional `heading` in degrees clockwise from north. Leave unlocated scans unplaced.
5. Run `npm run build:images`, `node --test tests/images.test.js` and `node research/find.mjs --check`. Offline checks validate shape, links, identifiers, crop parents and research coverage. Check remote availability separately. A working URL can change or expire.

## Other inventories

The [district inventory](../../../../evidence/collections/bardejov-district/README.md) keeps a sample separate from Zborov. A village name can be a camera location or a comparison. Keep those uses distinct from direct evidence of an address. The [Košice register](../../../../evidence/collections/kosice/README.md) uses its own canonical KE IDs directly. Native IDs and source locators remain authoritative. An offline link check says nothing about image availability or accuracy.

For [the existing survey](../../../../evidence/surveys/zborov/README.md), `npm run build:images` and `node --test tests/studies.test.js tests/survey.test.js` check inventories. See [survey plates](../../create-building-template/references/houses.md#reproduce-a-review) for rendering.

### Maintaining the Zborov survey

The [compiler](../../../../tools/discovery/survey.mjs) uses [local](../../../../evidence/surveys/zborov/local.json) and [road](../../../../evidence/surveys/zborov/road.json) observations keyed by canonical ID. Space-separated IDs can share a note when the same feature is visible. Reuse ZS, material and tree references. A `group` clusters related views for evaluation and makes no parcel claim. Move inspected context IDs out of [screening](../../../../evidence/surveys/zborov/screening.json) when detailing them. Unseen additions stay pending. Keep uninspected pages and Street View derivatives outside this modern design sample.

Use `periods` for historical applicability. An empty list leaves it open. A modern reference assigned to the 2026 study still needs evidence of survival. The legacy [requirements](../../../../tools/discovery/requirements.mjs) use visible examples from at least two groups, parameters and a check. Re-establish a preset’s choices against eligible sources. Run `node --test tests/images.test.js tests/discovery.test.js tests/survey.test.js` and `node research/find.mjs --check` for survey changes.

### Maintaining Košice

Use canonical KE IDs directly. Keep archive duplicates as aliases with references and identify actual crops via `cropOf`. Preserve original names, captions, dates and conflicting identifications. Use English tags for discovery. Mark inspection only after looking at the image. Retain individual copies in the ledger, grouped by exposure. Link subjects and periods locally. Register a separate publication where its text matters. Preserve an independent view from another visit.

From the repository root, `node places/sk/localities/kosice/inventory.mjs` checks the inventory. Add `--html` for a local catalogue in `places/sk/localities/kosice/kosice.html`. If needed, serve that directory locally with `python3 -m http.server 8006 --bind 127.0.0.1 --directory kosice`. Publisher previews use the network.

## Example observation

| Feature and scope | Source ID and locator | Observation and date basis | Decision and confidence | Test or missing evidence |
| --- | --- | --- | --- | --- |
| Košice cathedral nave, rebuilt state | LM-KE01, section 1877–1896 and KE-WM-23233798, fig. 1 | Parish reports new vaults and changed aisle count after the 1866 plan | Exclude the old pier grid for 1910 and 2026. Strong chronology, dimensions unknown. | Seek a measured post-rebuild section and check opposing views. |
