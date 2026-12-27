# Existing landmark tables

These details apply to the [existing inventories](../../../../places/sk/landmarks.md) parsed by [the offline reader](../../../../tools/landmark-evidence.mjs). New asset records use [the common record](../../world-building/references/deliverables.md) and [selected evidence](../../research-evidence/references/records.md#selection-for-an-asset-or-world). No new subject needs a duplicate historical table.

The reader resolves the original research register and Košice image IDs. For a change within a legacy table, preserve the stable site key and revision history. Use `npm run check:evidence` for a read-only check. Inspect any generated diff before committing.

Open the [inventory and every affected period file](../../../../places/sk/landmarks.md) before changing geometry, materials, furnishings or placement. Add new observations to the inventory as `| ID | Observation and limits |`. Run `npm run check:evidence -- --write` to refresh links, dates and camera labels. It preserves the observation and reports incomplete selections until all states account for the ID. A dash means there is no camera record for this landmark. **Unplaced** means the study carries the record but lacks a pose.

The existing reader requires a disposition for every ID in the site's **curated inventory** per state. This inventory is a selection from the wider catalogue. Shared limits allow grouped IDs. A held-out test can be marked in the limits. The partial label corresponds to a scoped comparison in new selections.

| Use | Meaning for this feature and period |
| --- | --- |
| Compare | Check the named stable features at a fitted camera for this state. Photo Lab fits belong to the specific geometry used for registration. A [local study fit](../../research-evidence/references/heritage.md) belongs to the year of that study. |
| Partial | Check only the visible part of a fitted view. Write “Ignore …” or “Exclude …” in Limits and mask those areas before measuring errors. |
| Support | Specify a constraint from a plan, date, detail or analogy without claiming an overlay match. |
| Context | Explain surroundings or changes. No independent justification for a model choice. |
| Exclude | State why the evidence does not apply, such as a replacement roof. |
| Pending | Identify the missing step, such as retrieval, dating, rights or room identification. Leave the claim open. |

For video, keep one parent ID and a row per useful shot. For supporting uses include a positive time range such as `00:01:12–00:01:18` in Feature or Limits. Describe motion, cuts, visibility and the selected frame. A matched still needs its own crop and calibration.

Record the choice in **Decisions**. Cite only Compare, Partial or Support sources. Separate what is visible, inferred and artistic. Explain confidence, contrary evidence and what would change the decision. For example, R36 allows a partial check around scaffolding. The likely pre-fire roof in S01 can support the 1955 study despite its fitted camera belonging to a different state.

**Example scope.** At St Margaret in the 2000+ study, the wall crucifix, tower crosses and the separate chapel exterior count. The roadside crucifix and fence are context. Flash in a 2011 photo tells us little about daylight in the vestibule. That photo can still establish which side of a figure holds a child. Judge the photographed furnishings directly. The hidden side of the gallery remains provisional.

## Legacy Markdown fields

The following section names and columns are for a record still consumed by that reader. The brief itself can be short prose. Keep the actual era distinct from its runtime model key.

```md
## Parity brief

- **Target** — Name the era, state, visit goal, distance, interior or exterior, lighting and stop rule.
- **Judge** — Define the boundaries in prose, including which attached objects belong.
- **Context only** — Name adjacent objects and boundaries, and where they will be reviewed.
- **Ignore** — Exclude camera effects, temporary changes and concealed areas.
- **Evidence limits** — Name the comparison views, dates and chosen features. Separate incompatible states and unverified details.

## Source selection

| Sources | Use | Feature | Limits |
| --- | --- | --- | --- |
| ID | Support | Visible feature or figure | Date basis and uncertainty |

## Decisions

| Feature | Sources | Model choice | Confidence and reason | Verification or gap |
| --- | --- | --- | --- | --- |
| Component | ID | Proposed or existing action | Evidence for and against | Independent check or missing view |

## Review

Record revision, brief changes, judge version, source limits and lighting. Include each checked camera and output. Preserve failures and say which evidence or test is needed next.

| View and output | Fit and withheld checks | Realism and first clue | Resemblance and mismatch | Change since last pass and next check |
| --- | --- | --- | --- | --- |
| ID · Live | Controls, check points or estimate | Verdict and location | Verdict and evidence | Improvement, regression or open question |
```
