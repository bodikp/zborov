# Landmark evidence and model decisions

Start here before changing any of these buildings. Each **inventory** lists the available sources and leads for a place. Each **period file** selects the useful parts, explains what the model does with them and records what still needs checking. Git tracks edits within a period. Create a new file for a different physical state, such as the manor after the 1969 fire.

| Landmark | Inventory | Existing models | Proposed study |
| --- | --- | --- | --- |
| St Sophia · Kostol sv. Žofie | [Church and adjoining estate](sophia/evidence.md) | [1955](sophia/versions/1955.md) · [2026](sophia/versions/2026.md) | [1910](sophia/versions/1910.md) |
| Šerédy manor · Kaštieľ Šerédiovcov | [Manor and exhibition](manor/evidence.md) | [1955](manor/versions/1955.md) · [2026](manor/versions/2026.md) | — |
| St Margaret · Kostol sv. Margity Antiochijskej | [Parish church](margaret/evidence.md) | [1955](margaret/versions/1955.md) · [2026](margaret/versions/2026.md) | — |
| St Anne · Kaplnka sv. Anny | [Chapel](chapel/evidence.md) | [1955](chapel/versions/1955.md) · [2026](chapel/versions/2026.md) | — |

The 1955 village and 2026 models share [construction code](../../packages/world/heritage.js). The [camera register](../../assets/scenes/landmark-views.json) describes the isolated 2026 models. An earlier photograph fitted to one of those buildings still needs a new check against the historical state. See [the period choices](../../research/methods/periods.md) and [the camera guide](../photo-lab.md).

See the [shared surface review](surface-review.md) for the material audit and authoring instructions. Each 2026 version records its own camera checks. All four 1955 exteriors are provisional. Open a **Study · 1955** entry in the Lab’s Production scene picker to check the older shells under live light.

For St Margaret and St Anne, compare the [aerial roof checks](parish-survey.md) with the [street elevations](../photo-lab.md#how-close-is-the-fit). The two checks measure different features.

## Before editing a model

1. Identify the building, state, component and affected views. For shared code, list every affected period. Search both the inventory and [research register](../../research/README.md) for contrary evidence, earlier construction and independent angles. For example, run `node research/find.mjs LM-117-7866` to retrieve the source, publication context and credit.
2. Open the sources. Describe what can actually be seen, the image region or sequence, the date basis and any obstruction. Separate event, capture, restoration and publication dates. Verify the building before transferring a feature from elsewhere. A material reference from another village can suggest texture scale without establishing local use.
3. Update **Source selection** before modelling. Classify every inventory ID, including the inconvenient or unavailable views. Split groups if their limits differ. Prefer an independent source for verification and keep it out of fitting. If only one angle exists, state what it cannot establish.
4. Record a proposed choice in **Decisions**. Cite IDs and identify the component, distinguishing observed detail, inferred dimensions and artistic choices. Explain the confidence and what evidence could change it. A contrary source belongs in the file even when the decision stands.

## Assign a use per feature

| Use | Meaning |
| --- | --- |
| Compare | A camera fitted to this state can check the named stable features. Specify the check. |
| Partial | Only a visible subset of a fitted view is usable. Name the visible portion and explicitly say “Ignore …” or “Exclude …” in Limits. Mask excluded regions before computing image errors. |
| Support | Use as a constraint, plan, detail, chronology or material analogy. No direct overlay claim. Include the relevant page, frame, angle or feature. |
| Context | Explains a change or surroundings. Cannot justify a model decision on its own. |
| Exclude | Give a positive reason to leave it out of this state, such as a replacement roof. |
| Pending | Identify the missing step, such as retrieval, rights, dating or room identification. No model claim yet. |

For example, R36 has a fitted camera and shows a clear north tower cap. Scaffolding hides part of the same tower. Use the clear edges for a **Partial** check, and R38 for the restored exterior. S01 has a fitted camera too, yet its likely pre-fire roof belongs in the **1955** study as **Support**. A80 could be the most valuable same-year view despite being unplaced. It remains **Pending** until the page can be inspected.

## After editing

- Check the selected views at the registered pose, crop, aspect and door state. For fitted views report the region checked, any ignored geometry and the remaining error. A residual on fitted points measures those points only. Record checks on independent views separately. Count repeated crops and frames from a single capture once.
- Update the decision and **Review** in the same change. Include the revision or working tree base, affected asset or function, views inspected, discrepancies and next evidence needed. If no check was possible, record why and leave the claim provisional. Keep an earlier disagreement visible when new evidence changes a decision.
- Run `npm run check:evidence` and the relevant [geometry and camera checks](../photo-lab.md#maintain-the-register). The offline check validates traceability. Visual inspection and rights review remain manual.

The starting reviews reconstruct existing model choices from code, registered fits and available comparisons. Newly indexed photographs are candidates for verification. Their presence here does not imply the original modeller saw them. The 1910 study records hypotheses only.

## Add evidence

1. Add the source once to both [research registers](../../research/README.md#add-a-source), retaining the same ID, ordered URLs and credit. Link to publishers. Do not commit downloaded images or video. Referencing a photograph gives no permission to reuse its pixels in textures.
2. Add a short row such as `| ID | Observation and limits |` under an appropriate table in each affected inventory. Run `npm run check:evidence -- --write` to populate links, register dates and camera labels. The command preserves your observation. A dash means there is no camera record for this landmark. **Unplaced** means the study carries the record but lacks a pose.
3. Account for the ID explicitly in every affected version. The refresh will report incomplete selections until you do. Use space-separated IDs in the Sources column. A source may support different feature checks, such as R38 for both silhouette and contrast. Each decision must cite selected evidence.
4. For video, keep a single parent ID and one row per useful shot. For any supporting use, put a time range such as `00:01:12–00:01:18` in Feature or Limits. Describe camera motion, cuts, visibility and the particular frame used. A still for matching needs its own crop and calibration. LM-176 is currently a player link only.
5. Rerun the check without `--write`. It checks bilingual records, source links, camera eligibility, explicit coverage in every version and decision references. No part of this workflow publishes the inventories to the Lab.

## New period file

Use `<site>/versions/<state>.md`, link it from the inventory and add it to the index above. Copy the three sections below. Replace the example fields and classify all inventory IDs before committing.

```md
## Source selection

| Sources | Use | Feature | Limits |
| --- | --- | --- | --- |
| ID | Support | Visible feature or figure | Date basis and uncertainty |

## Decisions

| Feature | Sources | Model choice | Confidence and reason | Verification or gap |
| --- | --- | --- | --- | --- |
| Component | ID | Proposed or existing action | Evidence for and against | Independent check or missing view |

## Review

Record the model and revision, observations, discrepancies and remaining work.
```
