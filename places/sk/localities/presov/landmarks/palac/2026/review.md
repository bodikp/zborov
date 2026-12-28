---
revision: "6f3c9d6"
achieved: {accuracy: 2, realism: 1, coverage: 2}
comparisons:
  - {camera: PO-B, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: PO-B, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: PO-A, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: PO-A, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: PO-F, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: PO-F, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: PO-D, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: PO-D, renderer: cycles, accuracy: 2, realism: 1}
---

# Hlavná 86 · 2026 public exterior

[Brief](brief.md) · [Evidence](evidence.json) · [Fitted cameras](cameras.json) · [Street frame and errors](../../../README.md#camera-measurements)

## Decision at [6f3c9d6](https://github.com/bodikp/zborov/commit/6f3c9d6)

Independent Landmark judge v2, first exposure. See [Hlavná review scope and conditions](../../../README.md#review-and-rendering). All fitted comparisons below show partial resemblance in both renderers (A2). Keep the exterior in the Lab at A2, R1, C2.

The strongest agreements concern the projecting bays and attic. Keep the nine scallops and return glazing. At pavement level the finishes, grilles and neighbour junctions remain simplified. The street face has representative coverage. Its current signage, workmanship and adjoining structures still need close verification.

- **PO-A · 53347076.** Three projecting bays and returns read clearly. The arcade and slot at No. 84 are simplified. Allow for changes since 2007. Uniform panes betray WebGL. Reflections and bay shadows improve Cycles.
- **PO-B · 86568983.** The long crest and red band break register. No. 88 loses relief. The arcade reads shallow in WebGL and has better depth under Cycles. Exclude masked fittings and doorway.
- **PO-F · 21622803.** Triplets, seven inner vents and paired front lights agree. Repeated stems and crest profiles look graphic. Cycles resolves flutes and reveals. For A, B and F, photographic realism fails in WebGL (R1) and is partial in Cycles (R2).
- **PO-D · 64025527.** The oval sign, two plaques, threshold and diamond grille register. The arch recess is shallow and metalwork simplified. Grille bars disappear in WebGL shade. Morning Cycles loses plaque detail and the afternoon exposes bright red wood and a blocky latch. Both fail photographic realism (R1).

Fourteen photographs were examined. Independent 1186142 supports the silhouette. Images 64027609 and 21528514 share a capture. The arcade in 56824210 and 62079194 and the steps and planting in 110097374 are more differentiated. Compare deeper flutes and grille ties in 29987881, patina, shield, lettering and studs in 11458117, 11490124 and 56936849. Neither PO-A nor 62079194 is independent of development. The front looks similar to the earlier model. A current close oblique could check the details and changes since 2021.

## Decision at [cc433e3](https://github.com/bodikp/zborov/commit/cc433e3)

Keep the corrected frontage for the [Hlavná street study](https://zborov-lab.bodikp.chatgpt.site/presov.html#palac). The approach, window groups and skyline identify the palace from across the square. Level 3 remains open on all three axes.

- **Accuracy 2.** The openings, scallops, hip roofs and changes at both adjoining houses agree with photographs from several visits. The relief, sill wear, metalwork and exact profiles still differ. The 15.58 m crest is an estimate. No survey or dated photograph verifies the 2026 condition.
- **Realism 1.** The entrance and north and front views in Cycles hold up at game scale. In live shade the glass and stone respond too uniformly and the grille disappears against the door. The repeated ornament and the contact between paving, trees and planting give the model away at street distance.
- **Coverage 2.** The entire public front, thresholds, caps and joins can be inspected. Individual motifs, the sculpted undersides, details at hand height, neighbouring relief and the raised approach remain incomplete. The interior, rear court and concealed roof fall outside this decision.

A returning independent reviewer used [Landmark judge v2](../../../../../../../.agents/skills/reconstruct-landmark/references/judge-v2.md). They had reviewed 9772cea and b6142df and seen the sources and prior images. For the final pass they inspected the 40 unmarked native frames before reopening the evidence, then compared b6142df last. The same closed-door state was used throughout. Ten cameras span approximately 5–95 m, each with morning and afternoon sun at 720 × 540 in WebGL and 800 × 600 in Cycles with five samples and Open Image Denoise. No fitted pair is missing.

### Matched photographs

The photo test asks whether a frame passes as a photograph. Likeness compares visible features with the selected source. The numerical levels above cover both light directions for each pair.

| Camera and source | Output | Photo test | Likeness | Finding |
| --- | --- | --- | --- | --- |
| [PO-B](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-B) · [86568983](https://commons.wikimedia.org/?curid=86568983) | WebGL | Fail | Partial | Three faceted bays and the change of colour at 88 agree. In shade the panes and caps look flat. Sun reveals repetitive dentils and shallow ornament next door. |
| PO-B | Cycles | Fail | Partial | Reflected colour distinguishes the glazed returns. Afternoon shadows establish the projections. The narrow crest posts, repeated scallops and sparse garlands at 88 differ from the photograph. |
| [PO-A](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-A) · [53347076](https://commons.wikimedia.org/?curid=53347076) | WebGL | Fail | Partial | The receding hips, far return and stepped join at 84 agree in outline. Repeated pale panes, flat paving and regular beds remain conspicuous in both lights. The border at 84 lacks relief. |
| PO-A | Cycles | Fail | Partial | Shadow under the hoods improves depth. The arcade at 84 is too regular and its central break lacks the stepped base. The tree roots emerge from uninterrupted paving beside shallow planting beds. |
| [PO-F](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-F) · [21622803](https://commons.wikimedia.org/?curid=21622803) | WebGL | Fail | Partial | Each bay has one side light, two front lights and one side light. The intervening triple and pair, nine scallops, 27 recesses and seven vents agree. Identical flutes and repeated pale motifs replace the softer carving. Sun washes out fine work. |
| PO-F | Cycles | Fail | Partial | Reflections separate neighbouring panes in shade. Dentils and pendants cast convincing shadows in sun. The band wraps around the folds, but the ribs are sharp and the alternating motifs and undercuts remain simplified. |
| [PO-D](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-D) · [64025527](https://commons.wikimedia.org/?curid=64025527) | WebGL | Fail | Partial | The inset, arch, two risers, address, signs and vertical grain agree. The oval and ruled plaques look flat. In sun the ties resolve, but the crosspiece looks solid where two open rails are visible. |
| PO-D | Cycles | Partial | Partial | Stone, sign and stud shadows give a credible first impression. Shade merges the grille with the glass. In sun the pristine steps, simple shields, missing raised titles and generic intercom are apparent. The rail discrepancy persists. |

For the masks see [the register](cameras.json). PO-D uses the full portrait for context and a 3216 × 2412 crop starting 1344 pixels down for comparison. The pole, wires, trees, standee, sculpture, temporary advertising and former shop colours limit different views. PO-D has the largest residuals. Do not infer precise plaque or intercom heights from that fit.

### Supporting and separate checks

The reviewer inspected 14 assigned Commons photographs, six GO Prešov images, the plan and the tender. Four Commons photographs have fitted cameras, nine are supporting views and one remains independent. PO-WM-64027609 and PO-WM-21528514 share a capture. Most detail views are by the same photographer.

- **Front and skyline.** In palac, attic and far, the crown continues across 88 while the red band is confined to 86. Independent PO-WM-1186142 supports the permanent window groups and skyline. PO-WM-64027609 and the GO detail IMG_7765_2 show broader shoulders, finer ornament and changes of motif. GO 034b shows an earlier shop state. The interior views do not test the street front.
- **Entrance.** In portal and near, compare the fan, grille and ties with PO-WM-29987881, the jointed jambs and studs with 56936849, the two bronze tones and titles with 11490124 and the projecting sign and shield with 11458117. The current finish and wear cannot be dated from these views.
- **Approach.** In south and PO-A the upper slot and double arcade break at 84 now read through the wall. PO-WM-56824210 and 62079194 show more relief. PO-WM-110097374, 21528514 and GO IMG_0167_2 show clipped crowns, deeper planting and a change of level. The new verge softens the kerb but partly obscures some base vents in PO-F.

**Gate after round 11.** Retain the verified opening counts and revised folds. Stop repeating the same material and carving corrections on these views. A measured street section, current straight-on and oblique photographs with a scale at the entrance, and a raking-light detail of a support and one complete decorated panel would resolve the most consequential uncertainties. Test the glass and threshold in both lights against a separate visit before promotion.

## Repair record

The builder had seen the sources. Rounds 5–7 used projections of generated faces and direct sightline probes. Round 8 used the two production renderers in both lights. Its independent review informed rounds 9–10.

5. Compared PO-WM-21622803 and PO-WM-64027609 with the earlier geometry. Across the nine scallops there are 27 recesses. The middle seven triplets have one vent each. PO-WM-29987881 shows the flutes converging on a single pendant. The new bay windows have an inset face pair and one light on each return. The leaves on the sgraffito stand in for individual motifs. Compare the contrast and repetition at street distance.
6. Compared the portal with PO-WM-64025527 and the two sign details. The left plaques are separate and the right oval carries the museum name. The small inscription lines stand in for lettering. The step edges, narrower grille, fluting and sign clearance were checked from the front and side. The intercom projects about 37 px below the PO-D mark. Recheck the plate height against a scaled straight-on photograph before moving it.
7. Checked the four projections and the junctions. The skyline continues over No. 88 and the shared post belongs to No. 86. A street fixture crosses the centre bay in PO-B. In PO-F a pole partly hides the left projection. Retain both in context and use the other views to check the obscured areas. The neighbouring shops, planting, wires and paving remain approximate.

8. **[e6351fe](https://github.com/bodikp/zborov/commit/e6351fe) to [9772cea](https://github.com/bodikp/zborov/commit/9772cea).** In shadow the sign and the dark timber lost their relief. Replaced the oval face with burnished sheet, warmed the varnish, separated the two stone treads and added the small regional shield. The transoms, grey fields and draped panels on the neighbouring houses follow PO-WM-86568983.
9. **[439a72c](https://github.com/bodikp/zborov/commit/439a72c).** After the reviewer reported horizontal grain in PO-D, traced the loss of the board coordinates through the nested local frame and wall finish. Preserved those coordinates, extended the frieze to the mitres and seated the foot blocks. Added a single street reflection probe to WebGL at local (7.03, 3.38, 1.16) m. It refreshes for light and layer changes. It approximates parallax across the front. The browser and Cycles checks of the entrance show vertical grain and continuous folds. The glazing remains dark.
10. **[b6142df](https://github.com/bodikp/zborov/commit/b6142df).** PO-WM-64025527 and the 2020 PO-B original agree on paired number plates and hardware across the grille. Added both, lengthened the diamonds and raised the hip ridges so their slopes remain visible from the pavement. Used the GO Prešov parapet detail to revise the valleys between posts, the drip outlets, beading and pilasters. PO-WM-62079194 revealed a break at No. 84 in the first assessment. Confirmed it in PO-WM-56824210, cut through the two tiers and upper wall and moved 62079194 to support. Ray checks now cover the breaks, board grain direction, address plates, returns, frieze mitres and stair contact.

11. **[cc433e3](https://github.com/bodikp/zborov/commit/cc433e3).** The returning judge reviewed all 40 views and the evidence at b6142df. The three whole levels and eight comparison levels were unchanged from 9772cea. PO-A and PO-B showed a new horizontal band beside the slot at No. 84. The plaster gradient was restarting at every course. Used a common height datum and tested colour interpolation on both sides of each joint. Replaced the boxy planting along the kerb with two staggered rows from the shared shrub builder. Kept both breaks in the bed.

### First independent assessment of the new model

The new Landmark judge v2 reviewer had no prior exposure to the sources, models or earlier decision at 9772cea. They inspected 40 completed frames, including WebGL at 720 × 540 and Cycles at 840 × 630 with six samples and Open Image Denoise. They inspected the assigned sources next and 15 earlier views at e30b79a last. The builder identified a possible cause of the grain issue after the reviewer had flagged it. The reviewer excluded intermediate files saved before denoising.

**At 9772cea the decision was A2, R1, C2.** All four fitted views in both renderers received A2. All WebGL views and Cycles PO-A received R1. Cycles PO-B, PO-F and PO-D received R2. The resemblance verdict was Partial throughout. The photo test was Partial for Cycles PO-D and Fail elsewhere. PO-B exposed thin roof planes. PO-A showed the uninterrupted arcade and the missing dark pier at No. 84. PO-F resolved the window count, but the supports were too regular. PO-D showed the grain, hardware and number plate discrepancies. Opposite light exposed breaks in the painted band in portal, attic and palac.

Compared with e30b79a, the paired lights replace three on the left, and the fluting, wrapping ornament, plaques and entrance have gained relief. Dark grille detail is harder to see in Cycles shade. The angular planting obscures more of the base. The new framing of palac, attic and PO-B changes how much of the roof is visible. Only the original portal and south estimates allow direct framing comparisons. Earlier PO-A, PO-F, PO-D, near, far and afternoon Cycles equivalents were unavailable for this comparison.

### Reproduce the palace review

Open the [Hlavná study](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-F). Use the four registered views plus palac, attic, south and portal. Keep every layer visible and the door shut. Compare morning and afternoon in the live model. [Render instructions](../../../README.md#review-and-rendering) cover the stills. Use 4:3 frames. Two additional estimated views tested the edges of the distance range. Coordinates are east, up and south in metres. Use centred perspective with no roll for these two views.

| View | Eye | Target | Vertical field |
| --- | --- | --- | --- |
| near | 43.074, 1.68, −10.93 | 47.47, 2.42, −12.77 | 53° |
| far | 16.8, 1.68, 78.5 | 48.3, 7.35, −11.3 | 31° |

### Limits of the comparison

The 17.41 m street chord sets scale. A joint study of the front and two obliques suggested a crest near 15.6 m. There is no surveyed section. The solver estimates roll and vertical shift, so lower errors than the earlier fit alone cannot establish better geometry. The marks cover crest posts, cap fronts, lower window sills, portal, frieze and cornice. The doorway crop uses arch, plaques, step and stone foot positions. Errors use separate points from the same images. Neither 1186142 nor 62079194 entered a fit. Only 1186142 remains an independent check after the No. 84 repair.

No source confirms the finish after the 2021 restoration research tender. Before claiming the 2026 appearance, check the signs, plating, grilles and painted fields against a dated visit. The street is level in the model. The true change in level between the raised approach, verge and roadway remains unmeasured. A single capture with a known scale at the step and a view back along the street would help separate this error from the camera fit.

## Historical decision at e30b79a

The assigned Landmark judge v1 reviewer for the palace assessed the unmarked street views, compared the references and then checked earlier outputs. The reviewer saw the sources in the first assessment at 7794981 and returned for 4d2f124 and e30b79a. One built variant, doors closed. The main test is at approximately 42 m, with the front, both obliques and entrance from roughly 7–23 m. The courtyard, interior and hidden roof are outside the brief.

**A2.** The rhythm, three projections and opening groups are evidence-based. Independent PO-WM-1186142 supports the paired front lights with glazed returns, offset upper groups of three and two, and lower singles then pairs. PO-WM-62079194 supports the hipped caps and shows more depth in the arcade of No. 84. The latest selected frontage view is from 2021. The current plaster, joinery, signs and height have no direct 2026 check.

**R1.** In Cycles the form and contact hold together at normal street distance. The live glass and the ornament at closer range visibly repeat. The near-black panes, blank plaques, angular frieze and striped supports prevent a convincing result across the brief. The reference street has planting missing here.

**C2.** The front, oriels, attic, doorway and both neighbours can be inspected. One fitted photograph leaves the other three proposed comparisons open. No. 84's return, the ends of the roof caps and detail under the bays need closer evidence.

### Earlier inspection

For [PO-WM-86568983](https://commons.wikimedia.org/?curid=86568983), compare the visible front and adjoining street walls. Exclude the obscured door, wires, poles and shadowed road. The fit used nine points with 2.07% mean error and six separate checks at 2.39% of frame width. The right crest projects low. The constrained camera and lack of roll correction leave some slope error ambiguous. Both 696 × 522 outputs use the same geometry and camera.

| View | Engine | Photo | Likeness | Finding |
| --- | --- | --- | --- | --- |
| PO-B | WebGL | Fail | Partial | Little contact in shade. Blue panes stay flat. Direct afternoon light improves the cornice, while the cutouts and scrolls still read as a pattern. |
| PO-B | Cycles | Fail | Partial | Street shadow and base contact are credible at game scale. Cap depth, lower glass and the repeated supports give the render away even in the stronger afternoon light. |
| palac | Both | Fail | Partial | PO-WM-64027609 supports the number of windows. Rounded bases have improved. Cap corners read as dark triangles and the reveals remain shallow. Cycles afternoon shadows expose the coarse grille. |
| attic | Both | Fail | Partial | Glazed returns and undersides have depth. The mechanical ribs, dark overhang and sharp frieze differ from the softer carving. |
| south | WebGL | Fail | Partial | PO-WM-110097374 shows a planted margin and deeper return, with the base largely obscured. |
| portal | WebGL | Fail | Partial | The step is clear. PO-WM-53347076 supports a narrower diamond inset. The lattice and handles attract too much light in the afternoon. |

The independent closing review covered the rows above. The final Cycles south and portal frames were outside that review. The roof overview is context only. The whole-asset decision retains the weaker live result.

### Earlier repair record

1. **ada988d to 9c20338.** A pole concealed the entrance and the arcade stopped at 88. Continued the profile, moved the lamp clear and built the oriel supports. Kept the more readable approach. The scallop count still differed.
2. **9c20338 to 7794981.** Corrected the nine spans, grouped the upper windows and fitted the oblique. Rejected the frontal fit for an impossible camera location. Independent inspection exposed horizontal and rectangular plaster seams and a fanlight inconsistent with 53347076. Moved that image from reserved to support.
3. **7794981 to 4d2f124.** Rebuilt the arches, vents, painted band, caps and recessed door. The plaster is continuous. Close inspection found a plinth vent on the doorstep and an overly wide grille.
4. **4d2f124 to e30b79a.** Removed the stray vent. Narrowed the inset, used a diamond lattice and rounded the bowls with lower pendants. The step and both obliques improve. Keep these changes. Direct light makes the grille more conspicuous.

**Gate at e30b79a.** Two revisions still show repetitive carved work and flat reflections. For the next decision use a dated frontal photograph, both obliques with the street planting and a threshold close-up with a scale reference. Check the curvature and shadow of one real support and the actual grille width before repeating either detail. Retain a separate visit for verification.
