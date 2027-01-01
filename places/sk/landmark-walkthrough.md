# Visitor walk-through before texture work

**Geometry paused for realism after the Prešov review.** The detailed models are on main. None has a full accuracy sign-off. Carry these findings into future geometry work. The first finish pass can proceed across all three by decision of the project owner. Keep the unchanged references below as controls. See the [church finish study](church-finishes/README.md) for the separate R2 goal.

| Church and geometry commit | Outstanding issues and status |
| --- | --- |
| Košice · `da77606` | Triage only. The crypt web count, missing stair approaches, nave diamonds and bell framing remain open. Recheck the choir sightline from closer to the dais. |
| Prešov · `a21186c` | [Independent walk, 66 views and 43 sources](localities/presov/landmarks/mikulas/2026/accuracy/route/visit/README.md). Three areas cleared. Hold the north panel sightline and upper stair turn for geometry follow-up. |
| Zborov · `3979b2e` | Triage only. Check the lectern projections, window heads, last polygonal bay and the closed door state. |

## Original geometry plan and baseline

| Church | Street, overview and interior references | Decision |
| --- | ---: | --- |
| [St Elisabeth, Košice](localities/kosice/landmarks/ke-elisabeth/2026/target.md) | 33 | Open · [41 provisional views and follow-ups](localities/kosice/landmarks/ke-elisabeth/2026/accuracy/walk/README.md) |
| [St Nicholas, Prešov](localities/presov/landmarks/mikulas/2026/target.md) | 31 | Open · [south entrance](localities/presov/landmarks/mikulas/2026/accuracy/route/south/README.md) · [exterior and side aisles](localities/presov/landmarks/mikulas/2026/accuracy/route/README.md) · [nave](localities/presov/landmarks/mikulas/2026/accuracy/nave/walk/README.md) |
| [St Margaret, Zborov](localities/zborov/landmarks/margaret/2026/target.md) | 8 | Open · [14 views and west entrance](localities/zborov/landmarks/margaret/2026/accuracy/walk/README.md) · [earlier vestibule work](localities/zborov/landmarks/margaret/2026/accuracy/sculpture/README.md) |

## Rough review and order of work

[Six photo comparisons with WebGL and Cycles](landmark-walkthrough.webp) · [Credits, source links and revision hashes](landmark-walkthrough.json) · [Zborov roof and interior checks](localities/zborov/landmarks/margaret/2026/accuracy/walk/returns/README.md)

**Hold all three for now.** Three independent reviewers inspected the existing development views, one reviewer per church. The sheets span several revisions. These findings set priorities. They confer no new building score. Only a visible error large enough to change the visitor experience or force substantial surface work belongs in this round of repairs.

| Priority | Repair first | Check before changing more geometry |
| --- | --- | --- |
| 1 · Prešov | E08 and E15 show a second low north doorway and a deep arcaded porch with paired supports. In the trial a tall window takes the doorway's place. E06 and E07 also need the lower choir roof, blind opening and smaller lights. Check H01, H07 and H09 together for the diamond ribs and full altar crown. | The revised south porch connects. H03 and D01 hide the aisle and a tall side light in projection. Check the camera pair against the same posts before moving pews or supports. Inspect the west passage, organ, north interior, tower flights and bells. |
| 2 · Košice | Trace one complete ribbed bay from below before repeating it. KE-FM-335227 and KE-WM-43591043 lose the deep diamond pattern. In KE-WM-81303443 and KE-WM-11243155 two rear fields meet above the central tomb. The model has three. KE-FM-335215 needs a crossbeam and bracing under the bells. | Confirm whether pews actually crowd the choir in KE-WM-43587403 by moving a step forward and checking eye height. The paired north openings and spires are present. Verify open clearance, crypt stairs and the tower route. |
| 3 · Zborov | Inspect the two triangular projections behind the lectern and the tall nave window frames against the vault. Check the inside and outside of a single bay in section, then correct any impossible connections. | The west openings, roof joins, porch and gallery have changed. Check the last polygonal bay in LM-MARG-07 against the other obliques. Confirm the closed entrance state as well as the open walk. The north and east returns have sparse photo coverage. |

**Stopping rule.** Fix confirmed large errors in shared geometry, then recheck them from nearby positions. Freeze each church once and have a fresh independent reviewer walk every area below in both renderers. Record a short decision for each area. Reopen only for a major visible defect or an area that could not be judged. Keep numerical refinement, fine sculpture and ornament, small profile differences and individual score upgrades for the later accuracy review. The register stays intact.

**First realism pilot after clearance.** Use the Zborov side entrance and nave. The exterior tests plaster, metal, plinths and glazing together. The interior tests wood, floor and stone relief. Keep the neutral cameras as controls so material effects can be distinguished from geometry changes.

The comparison uses full, resized photographs. The first four are [CC BY-SA 4.0][sa] and the Zborov pair are [CC BY 3.0][by]. Original links, dates, authors, licences and file hashes are in the comparison record. The terrain under Zborov uses the [local survey](localities/zborov/survey.md). The Košice crypt and Prešov comparison rows precede the latest entrance work. Confirm the same faults on current geometry before editing.

[sa]: https://creativecommons.org/licenses/by-sa/4.0/
[by]: https://creativecommons.org/licenses/by/3.0/

## What stops texture work

- **Major visible error.** An important part is absent, miscounted, in the wrong place or visibly the wrong size or shape. Examples include a missing pair of portal spires, the wrong vault pattern, a pulpit hiding its neighbouring altar, a statue group with a different defining gesture, or a gallery cutting through an opening.
- **Broken connection.** A doorway leads into solid masonry, the interior contradicts the entrance or roof, stairs have no clearance, a fixture floats, or geometry clips or disappears as the observer moves. Honour the photographed state of closed doors.
- **Uninspected area.** A visitor area lacks a useful comparison or continuity check. If framing or missing evidence could conceal a major error, keep the decision open and say which view is needed.

Keep **A2** for major forms and relationships, with the existing **A1** exceptions for small details. Simplified carving, minor profile or pose differences and small camera residuals can wait when they leave the visitor judgment clear. Record them for the later pass. A small object can still have a large visual effect.

## Route and evidence

Use the 72 views above as a coverage map. The first reference column below accounts for every one, including reverse views and reserved evidence. The last column identifies useful close views for the named checks. Use the other close-ups from each target wherever a major form cannot otherwise be judged. Keep the target's source roles, masks, dates and rights. Hold reserved views for the frozen review.

### Košice

| Stop and comparison | Area views | Check up close |
| --- | --- | --- |
| Walk the south frontage, transept and east end. Check the apse, roofs, porch and return bays | KE-WM-192132, KE-WM-11372359, KE-WM-8189793, KE-WM-3915086, KE-WM-8540696, KE-WM-10959273, KE-WM-25282218, KE-WM-53530624, KE-WM-54777435, KE-WM-80649081 | KE-WM-11119443, KE-WM-73485574 |
| Approach the west and north entrances. Turn back through the north doors. Check both spire clusters | KE-WM-11314642, KE-WM-192136, KE-WM-11395408, KE-WM-93843435, KE-WM-139698967, KE-DSA-21, KE-WM-41185517, KE-WM-180760604 | KE-WM-11083245, KE-WM-41185511, KE-WM-53024365, KE-WM-43743100 |
| Cross the nave and side aisles. Look west under the gallery and up at the organ, pulpit and crossing | KE-FM-335231, KE-FM-335233, KE-DSA-07, KE-WM-41185472 | KE-FM-335234, KE-FM-335227, KE-WM-43674207, KE-WM-62898223 |
| Walk east to the choir. Check the sanctuary, windows, altar wings, figures, stalls and subsidiary fittings | KE-WM-43591043, KE-DSA-09, KE-WM-43587403, KE-FM-335229, KE-DSA-33, KE-WM-4250905, KE-FM-335230, KE-WM-41185476 | KE-WM-11083270, KE-WM-53025457, KE-WM-11119311, KE-WM-131363182 |
| Inspect the crypt gate, stairs, vault and tomb spacing | KE-WM-81303443, KE-WM-11243155 | KE-WM-11119496, KE-WM-11355037 |
| Follow the tower stair, bell frame, oratory and elevated views back across the nave | KE-FM-335215 | KE-WM-11315009, KE-WM-57758781, KE-WM-41185465, KE-WM-11314964, KE-WM-11355024 |

### Prešov

| Stop and comparison | Area views | Check up close |
| --- | --- | --- |
| Circle the tower, porch, long walls, roof and polygonal east end. Check both north openings | PO-S, E01, E02, E05, E06, E07, E08, E10, E11, E12, E14, E15 | PO-M, E03, E16, E17 |
| Enter from the south and check the west passage, gallery, reverse organ view and aisle connection | H03, H05 | H06, D01, D03, D22, D23 |
| Approach the choir on axis and from both sides. Check the pews, arches, lamps, pulpit, beam, pier altars and main sanctuary | H01, H02, H07, H08, H09 | D02, D05, D12, D17, D21 |
| Follow both side vessels. Check the stalls, side organs, shrine locations, lights, vaults and tribune | H04, D04, D11, D13, D18 | D06, D08, D09, D10, D15, D16 |
| Follow the spiral and upper flights through six platforms and the bell frame. Look down at the return | T03, T04, T06, T07, T10, T11, T12 | T01, T02, T08, T09 |

### Zborov

| Stop and comparison | Area views | Check up close |
| --- | --- | --- |
| Approach from the hillside and circle the tower, chapel, annex, buttresses and roof | M01, M02, M03, LM-MARG-01, LM-MARG-05, LM-MARG-07 | LM-MARG-06, LM-MARG-31 |
| Check the west portal, threshold, vestibule, vault, light and the wall figures beside the inner doors | LM-155 | LM-MARG-08, LM-154, LM-MARG-14, LM-MARG-15 |
| Look east from the gallery soffit. Walk between the pews to the altar and look back at the entry | LM-153 | Use LM-155 for the corresponding door side |

## Sign-off for each church

Freeze one model, view list and render settings per church. Provide labelled, rights-aware comparisons of the originals and both neutral WebGL and Blender Cycles renders. Mark approximate cameras. Check nearby eye positions or a continuous path through transitions. A stair or sightline test supports the visual check.

Record each stop, revision, views, reviewer, blocking errors, smaller deferred issues and uncertainties. Use the [landmark judge](../../.agents/skills/world-building/review.md#landmark-judge-v2) for independent camera reviews and an independent whole-building inspection. A church is ready only when every stop is checked, every major error is resolved in the shared model and the whole building passes in both renderers. No averaging or carrying reviews to a changed model.

**Full accuracy remains separate.** Preserve the original 151 cameras, 889 assignments, individual instances, coverage targets and scores. Full acceptance still requires the individual fit and withheld limits of 0.5% mean and 1% maximum of image width, plus the complete independent review in the [landmark skill](../../.agents/skills/world-building/landmark.md). A walk-through decision confers no full accuracy score.
