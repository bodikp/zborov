# LM-MARG-31 · Zborov, St Margaret · Side entrance

**Hold at visitor scale.** Both renders lift the far end of the building too high relative to the doorway. The annex base runs from about y674 to y640 in WebGL, against y677 to y655 in the photograph. The outermost polygon buttress ends near y622 against y648, despite a close roof match. Cycles shows the same shortening. The increasing difference towards the right makes the rear wall and supports look short. The grade is inferred. Check the exposed plinths and sill-to-foot distances in LM-MARG-06 under the same geometry, then test ground slope and camera height before changing the roof or shortening the wing.

## Geometry scores

Landmark judge v2 · side18, independent development review · modern church, close view. R is `null` throughout. Each row's scores apply to the listed visible instances in both engines unless separated below. No whole-church judgment.

| Scope | WebGL A/C | Cycles A/C | Visible instances and exceptions |
| --- | --- | --- | --- |
| Frame | 1/2 | 1/2 | Partial. Preserve the turret, receding eave, overlapping hips and recessed entrance. The contact error affects the right third of the composition. |
| E01 | 2/2 | 2/2 | The descending nave eave masks the turret foot and meets the polygon roof in the right order. The turn is slightly farther right. The hidden ridge, tower and choir connections remain open. |
| E02 | 2/2 | 2/2 | One turret, both arched stage faces, flared cap and stem agree. The cap kicks out a little high and left. Cycles resolves the slats more clearly. Ball and simplified cross each 1/2. |
| E03 | 1/2 | 1/2 | Polygon faces, upper hips, annex attachment and cropped left return each 2/2 for the exposed form. The far wing's visible height down to grade is short, 1/2. The roof peak near (368,358) holds. |
| E04 | 1/2 | 1/2 | From left, one tall divided nave light, two partly hidden heads, both intervening capped buttresses, cropped left support, then the polygon light and its nearer support each 2/2. The polygon light starts about 11 px high. The two receding right supports lose exposed height at the foot, each 1/2. Visible cap and drip profiles 1/2. |
| E05 | 1/2 | 1/2 | Low hip, closed pair of leaves, divided fanlight, shallow sill, front contact and all three narrow arched lights each 2/2. The middle head sits left and the three tops run too level. Rear contact 1/2. Left wall, high junction and rear annex drains present, each 1/2 for simplified fittings. The rear bend reads weakly. |

The finer differences in cap flare, crosswork, drain offsets and window spacing carry less weight than the base line. The additional WebGL south-porch and side-door views confirm the recessed threshold, three reveals and rear pipe. They cannot verify the terrain. Concealed returns, yard finish and temporary objects are outside this comparison.

## Evidence and registration

Inspected both unmarked 600 × 800 frames before the full [original photograph](https://www.pamiatkynaslovensku.sk/zborov-kostol-sv-margity-antiochijskej-11-foto-viliam-mazanec-8-2012), © Viliam Mazanec, August 2012, link only. No earlier reviews consulted. Source SHA-256 verified against the evidence record, `d596ca96285ce506f6215c39d6f810c6475317e4d4fc0a5d8a750aa798ff1143`. Verified walk18 mesh `9989603234261aaf702167d431c38af399c1cb8ddc66b6b802022567818b0583` and stations `287da4640e68dcd9feebf7ce1b054e9fca7af0f272bfd2be8977d764581a17fb`.

LM-MARG-31 is a full-frame pinhole trial, vertical field 61.495°, shift −0.07487, roll −0.843°. Lens distortion and pose uncertainty are unresolved. Both sets were exposed during development and include archived engineering coordinates. Neither supplies independent validation. At 600 px width the limits are 3 px mean and 6 px maximum.

- The 15-point fit fails at 3.12 / 7.80 px (0.519 / 1.300%). Worst near the turret skirt at (143,247), 5.24 px left and 5.78 down.
- The five-point extra check fails at 4.19 / 7.51 px (0.698 / 1.252%). Worst at the middle annex head (410,562), 7.51 px left and 0.10 down. The doorway sill and crown are both within 2.2 px. Recheck the correspondence of each mark to the visible edge independently of the grade issue.
