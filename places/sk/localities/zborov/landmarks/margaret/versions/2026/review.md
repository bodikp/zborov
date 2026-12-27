---
revision: 1561af3
achieved:
  accuracy: 2
  realism: 1
  coverage: 2
comparisons:
  - {camera: M01, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: M01, renderer: cycles, accuracy: 2, realism: 1}
  - {camera: M02, renderer: webgl, accuracy: 1, realism: 1}
  - {camera: M02, renderer: cycles, accuracy: 1, realism: 1}
  - {camera: M03, renderer: webgl, accuracy: 2, realism: 2}
  - {camera: M03, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: LM-153, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: LM-153, renderer: cycles, accuracy: 2, realism: 1}
  - {camera: LM-155, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: LM-155, renderer: cycles, accuracy: 2, realism: 1}
---

# St Margaret · Kostol sv. Margity Antiochijskej · 2000+

**Photo coverage** · 35 assigned · 5 camera-matched · 5 inspected in WebGL · 5 in Cycles. Count each image or panorama ID once across support, independent checks and direct comparisons. Context, exclusions and pending items are separate.

WebGL judgments (Pass / Partial / Fail) · photo realism 0 / 1 / 4 · resemblance 0 / 4 / 1.

## Camera scores · 1561af3

Codex, independent Landmark judge v1, returning after the first comparison and review of the draft. I reopened all five photographs and both sets of renders at the registered poses, using the masks and door states below. The WebGL frames are the saved Lab captures. I regenerated the render inputs for Cycles. The round 15b interior study (SHA-256 prefix `020748474ac6`), sky and 13 maps matched byte for byte, so I inspected those two saved frames. The round 15a exterior meshes differed. I rendered M01–03 again with `WIDTH=720 SAMPLES=18 THREADS=4 node tools/render-landmark.mjs M03 M01 M02` in Blender 4.3.2 with OIDN, producing 720 × 960 frames. The older exterior observations below are historical only. The new frames preserve the same visible overlaps.

- M01 earns A2 in both views for the lantern in front of the tower and the smaller turret beyond it. The narrow clock stage and short visible nave limit the match. WebGL outlines the bands uniformly and Cycles leaves the plaster and roof very smooth. Both read as R1.
- M02 earns A1 in both. The tower lines up, but the chapel doorway occupies the area where the photograph shows the annex. Even allowing for the uncertain station, this undermines the whole composition. Outlined cornices in WebGL and broad blank buttresses in Cycles keep both at R1.
- M03 reaches R2 at street size. The light across the corner in WebGL and the deep recess shadows in Cycles make the tower convincing. The diffuse stain still looks artificial. The tower stages and second spire support A2, with some doubt about the width of the turret.
- LM-153 and LM-155 each support A2 in both outputs. The runner leads to the correct sequence of altar tiers and the vestibule figures flank the centre join. The missing upper painting and shallow glazing limit verification. Cycles adds warmth to the vault and highlights to the glass, but the repetitive gilding and angular clothing still read as R1, as in WebGL.

Taken together the exterior and interior landmarks support A2. The M02 conflict rules out verification. M03 is the strongest approach, while the simpler finishes elsewhere set R1 overall. C2 reflects the range of approaches and interior directions, with side spaces still untested.

## Visual decision · 1561af3

[Brief](brief.md) · [Evidence selection](evidence.json) · [Prior record](#prior-record)

Codex, Landmark judge v1. An independent reviewer assessed the version and checked the initial self-review against the evidence. The reviewer checked all designated WebGL pairs before reading the draft. Earlier Cycles observations and additional village checks are supplementary. No model changes.

Keep the 2000+ church and chapel group for orientation. A2 for the hierarchy of spires, tower stages, sanctuary and vestibule confirmed across municipal and 2011 photographs. The disagreement in M02 blocks verified placement. R1 for repeated gilding and flat sculpture even when M03 works at street size. C2 spans both approaches and both directions inside. These views leave the side spaces and hidden junctions unresolved.

The chapel and fixed crosses count. Disregard the fence, freestanding cross, plants, movable items, flash, exposure and wires. M01 only checks visible fabric. M02 fits the tower alone. Do not move the chapel to fix one projection. Check both footprints and eye height against an independent street station first. Then check altar depth in a side view and door transmission from inside and outside.

LM-153 has 4 withheld points at 1.63% against 0.83% fitted. LM-155 has 3 at 0.30% against 0.91% fitted. No equivalent holdout on the three exterior fits. I also opened the earlier Cycles LM-154 against the chandelier photograph. The brass arms catch light convincingly, but curls bunch around the centre and the candles lack irregular detail. Partial realism and partial shape only, estimated pose. The additional Cycles rows below are the archived round 15 exterior and final interior studies, not a new offline render. The earlier M03 success and M02 conflict persist.

I also checked the local production engine in WebGL lite at 840 × 572 (540 × 477 canvas), 2026 village stop 5. The separate chapel overlaps the tower and the low wing remains visible behind it in this view. This different station does not resolve M02. This is an unmatched check of the asset.

[Camera selection](cameras.json) · Lab WebGL, registered crop, 1740 × 1040 viewport, original pose and door preset. Lighting baked in Cycles is part of the WebGL result. Fit is mean error as a percentage of image width. A dash marks a supplementary output at the registered pose.

| View | Output | Fit | Photo realism | Resemblance | Visible clue and comparison |
| --- | --- | --- | --- | --- | --- |
| [M02](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M02) | WebGL | 1.14%, open | Fail | Fail | Uniform plaster and inked cornices. The chapel fills the lower right, hiding the annex that remains visible in the photo despite the tight tower fit. |
| [M02](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M02) | Cycles | — | Fail | Fail | Faceted blank buttresses. Same major overlap error with the chapel doorway in frame. |
| [M03](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M03) | WebGL | 1.28%, open | Partial | Partial | Believable sunlit corner at street size, regular seams on close inspection. Tower tiers agree, nave turret reads broad and the wall stain is diffuse. |
| [M03](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M03) | Cycles | — | Partial | Partial | Recess shadows work, shaded wall looks airbrushed. Correct relation of spires, return and turret width uncertain. |
| [M01](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M01) | WebGL | 2.29%, open | Fail | Partial | Evenly outlined trim and plain roof. Lantern overlaps the tower, but the clock stage looks narrow and too little nave shows beyond the chapel. |
| [M01](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M01) | Cycles | — | Fail | Partial | Flat ochre bands. Foreground scale plausible, tower appears slender behind it. Base obscured in photo. |
| [LM-153](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-153) | WebGL | 0.83%, open | Fail | Partial | Repeating square pew ends, gilt loops and flat figures. Aisle and crucifix align broadly, upper painted field and depth of carvings are lost. |
| [LM-153](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-153) | Cycles | — | Fail | Partial | Warm vault light, stiff crucifix figure. Same tier sequence but much simpler panel and rib junctions. |
| [LM-155](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-155) | WebGL | 0.91%, closed | Fail | Partial | Hazy panes and sharp break at springing. Arch and flanking figures sit well, stone and glazing lack depth. |
| [LM-155](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-155) | Cycles | — | Fail | Partial | Highlights return to glass, fabric remains angular. Centre join agrees, lower glazing still reveals little beyond. |

## Prior record

[Brief and decisions](brief.md) · [Evidence](evidence.json)

**[Rounds 6–15 from `0b7dffa`](reviews/parish-rounds-6-15.md).** The tower in M03 rose to Partial for realism in Cycles. It retains Partial in WebGL. Closing the roof return removed the extra triangle, though the turret still stands too high above the eave. Keep the measured plan. M02 still obscures the annex in both outputs. Inside, only the chandelier reaches Partial realism in either output. The ceiling mount now closes against the vault and the ribs meet the chancel reveals. The repeating pews and carved margins, rigid figures and cloudy glass around the central door stile remain conspicuous. Check the silhouette of the lower brasswork in LM-155 as well as the estimated LM-154 crop.

**[Five rounds from `ce6f755`](reviews/parish-iterations.md).** The live LM-154 chandelier improved to Partial realism, joining the Cycles chandelier and live M03. All other church outputs still fail realism. The new gestures and crucifix are clearer. Repeated altar figures and dark panes still stand out. Resemblance is Partial except for M02, with LM-154 limited to shape. The nearer M02 trial earns Partial by exposing the annex but hides the tower’s side. Keep both stations and check a measured elevation before rescaling either building.

**2000+ reassessment of `75963a3`.** An independent reviewer rechecked the same WebGL and Cycles frames. LM-153 and LM-155 show part of the 2011 layout correctly, but the altar panels, repeated figures, vault ribs and opaque door glass still differ. LM-154 is Partial for shape only. The live M03 tower and Cycles LM-154 fixture are the two Partial realism results. M02 fails resemblance in both outputs. Check the camera against the visible south wing before revising the footprint. See the [results for all 18 outputs](reviews/parish-judgment.md).

**Parish pass based on `c664850`.** Read the [independent review](reviews/parish-judgment.md) for the [judge v1](../../../../../../../../.agents/skills/reconstruct-landmark/SKILL.md) verdicts, camera checks and next tests. The reviewer inspected the WebGL and path-traced views separately. None passed photographic realism.

Compared the nave, vestibule and chandelier against the 2011 photographs and the three church exteriors against the municipal views. Replaced the shallow altar, plain entry and seating with stepped tiers, stone returns, glazed inner doors and open pew ends. The estimated LM-154 now frames a two-tier fixture. In LM-155 a second inspection against LM-MARG-30 identified a misplaced child. Moved the child to the viewer’s left and raised it. Retained ordinary lighting and excluded flash. The carving, glass and vault still look synthetic. The photographed arrangement is in scope even if the fittings later changed.

M02 still fits 20 tower points at 1.14% while the chapel eave projects about 212 pixels left and 118 pixels low at 768 × 1024. Forcing a joint fit produced an implausible underground station. Preserved the mapped separation and exposed the disagreement in the shared view. M03 shows clearer opening depth but too many roof breaks. The [aerial check](reviews/parish-survey.md) also weakened slightly. Seek a measured section and a dated reverse view.

**Shared finish pass based on `e1c9fe5`.** Compared M02 and M03 over three surface and lighting passes. Rechecked the visible upper stages in M01, excluding the occluded base. The upper block now meets the sides and entry across the full 8.5 m width. A faint line remains in close views. Reducing the sky fill separates the M03 return from the lit entrance. The lower stain remains fainter than in the photograph. The photographed turret, buttress offsets and portal depth are still more complex. Rebuilt the isolated daylight map and verified both survey exports against the original roof samples. See the [shared tests](../../../../../../../../assets/materials/architectural-finishes/versions/base/surface-review.md).

Compared the renders before and after the modern changes based on `7834dad` by eye. Used the full frames with Cycles lighting, the church door open and both buildings visible for M01. Percentages are mean control point errors divided by image width. The municipal views have no verified capture year.

| Camera | Observations, changes and remaining differences |
| --- | --- |
| [M02](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M02) · 20 points · 1.14% | The round entry now has a stepped moulding and split pediment below four pointed openings. The fourth horizontal band has gone. The diagonal supports frame the door and the low red roof is visible beyond the right one. Upper louvres still look wide and dark. The clock face and finial are simplified. Ignore the foreground cross, pier and fence. |
| [M03](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M03) · 21 points · 1.28% | Removed the false lower openings on the side. The alternating corner stones, metal weather caps, triangular clock gables and spire vents now continue around the corner. A faint line still crosses the front. The shaded face is too bright, the ridge turret sits low and the north return is approximate. |
| [M01](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M01) · Partial · 26 points · 2.29% | A tower-only fit gave 0.89% but made the foreground chapel much too small. Refit with eight chapel points at the separate mapped position. The occlusion is closer. The spire tip projects low and the nave roof angle and turret setback still differ. Exclude wires, foliage, boundary and concealed walls. |

LM-MARG-05 stayed outside the fit. This 2011 street view supports the light main spire and separation of lantern and turret. LM-MARG-06 and LM-MARG-31 show the low entrance beside the projecting bay. An initial [aerial check](reviews/parish-survey.md) deteriorated until these wings were added. The rear junctions, clock artwork and modern interior remain provisional. Obtain the drawings listed by LM-MARG-20 and a dated view of the north side next.
