# Existing source collections

Use [the new collection format](../SKILL.md#source-collection) for new research. Existing catalogues keep their own IDs, links and consumers. Search them before assigning IDs, including dates and alternate languages. `node research/find.mjs` searches the older paired tables. Neither that script nor the Lab automatically imports new `sources.json` files.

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

The [district inventory](../../../../bardejov/evidence/README.md) keeps a sample separate from Zborov. A village name can be a camera location or a comparison. Keep those uses distinct from direct evidence of an address. The [Košice register](../../../../kosice/evidence/README.md) uses its own canonical KE IDs directly. Native IDs and source locators remain authoritative. An offline link check says nothing about image availability or accuracy.

For [the existing survey](../../../../evidence/survey/README.md), `npm run build:images` and `node --test tests/studies.test.js tests/survey.test.js` check inventories. See [survey plates](../../create-building-template/references/houses.md#reproduce-a-review) for rendering.

## Example observation

| Feature and scope | Source ID and locator | Observation and date basis | Decision and confidence | Test or missing evidence |
| --- | --- | --- | --- | --- |
| Košice cathedral nave, rebuilt state | LM-KE01, section 1877–1896 and KE-WM-23233798, fig. 1 | Parish reports new vaults and changed aisle count after the 1866 plan | Exclude the old pier grid for 1910 and 2026. Strong chronology, dimensions unknown. | Seek a measured post-rebuild section and check opposing views. |
