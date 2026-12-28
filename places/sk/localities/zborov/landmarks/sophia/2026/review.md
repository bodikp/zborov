---
revision: 1561af3
achieved:
  accuracy: 2
  realism: 1
  coverage: 2
comparisons:
  - {camera: R24, renderer: webgl, accuracy: 1, realism: 1}
  - {camera: R27, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: R28, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: R36, renderer: webgl, accuracy: 1, realism: 1}
  - {camera: R37, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: R38, renderer: webgl, accuracy: 2, realism: 2}
  - {camera: R39, renderer: webgl, accuracy: 1, realism: 1}
  - {camera: R46, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: R47, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: R48, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: R49, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: R50, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: R51, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: R52, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: R53, renderer: webgl, accuracy: 1, realism: 1}
  - {camera: R54, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: R55, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: R56, renderer: webgl, accuracy: 1, realism: 1}
  - {camera: R57, renderer: webgl, accuracy: 1, realism: 1}
  - {camera: R58, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: R59, renderer: webgl, accuracy: 2, realism: 1}
---

# St Sophia · Kostol sv. Žofie · 2026

**Photo coverage** · 50 assigned · 21 camera-matched · 21 inspected in WebGL. Count each image or panorama ID once across support, independent checks and direct comparisons. Context, exclusions and pending items are separate.

WebGL judgments (Pass / Partial / Fail) · photo realism 0 / 0 / 21 · resemblance 0 / 21 / 0.

## Camera scores · 1561af3

As the independent Codex reviewer from the previous pass, I revisited all 21 Lab WebGL frames at native size and compared them with the photographs using Landmark judge v1. I kept the registered doors, lighting and visibility limits in the table below. This review covers the restored hall and surviving fabric. The Cycles bake belongs to the WebGL frames.

The opposing axial views and the offsets in R48–49 support A2 for the hall layout. R27 and R54 agree on three pointed bays. R52 and R58–59 place the stage between the piers, with its precise depth still open. I give A1 to the cross offset in R24, the incomplete return in R36 and the flattened doorway and soffit in R39. The wider R28 and R37 establish the opening groups better. In R56–57 the gallery is so compressed that the tall upper arches become narrow slits. R53 also stays at A1 because neither the angle of the step nor the door clearance holds up close.

R38 reaches R2 at street distance. The light under the eaves, recessed windows and distinct metal and tile surfaces give convincing depth despite the angular caps. R36 exposes repeated shallow frames, and the other close views show thin trim, rigid pier junctions or weak floor contact as detailed below. Those limitations keep the whole hall at R1. The exterior, both aisles and views from above support C2, with the current event layout still uncertain.

## Visual decision · 1561af3

[Brief](brief.md) · [Evidence selection](evidence.json) · [Prior record](#prior-record)

Codex, Landmark judge v1. An independent reviewer assessed the version and checked the initial self-review against the evidence. The reviewer checked all designated WebGL pairs before reading the draft. Earlier Cycles observations and additional village checks are supplementary. No model changes.

Keep the restored concert hall for orientation. A2 for the twin caps, bay spacing, aisle, gallery and platform established from opposing angles. R1 because continuous dark outlines and rigid vault intersections read as manufactured even across the hall. C2 covers the street, construction glimpses, both directions in the hall and elevated views. The earlier finding on dark edging persists. No new offline frame or dated confirmation of the hanging painting.

R24–39 test only exposed permanent features within each mask. Exclude excavation, infill, scaffold, poles and the changing ground. Treat movable seating, panels and lights separately from masonry. No independent check points in these fits. The larger residuals near the stage limit depth judgments. First check the projected slope of the step in R53 from R52 and R58, then rebuild the vault springing against R46 and R56. Recheck the memorial relief in R54 before accepting any close view.

I also checked the local production engine in WebGL lite at 840 × 572 (540 × 477 canvas), 2026 village stop 1. The two caps, bright nave roof and front cross remain clear at village distance. The arcade detail is too small to judge. This is an unmatched check of the asset.

[Camera selection](cameras.json) · Lab WebGL, registered crop, 1740 × 1040 viewport, original pose and door preset. Lighting baked in Cycles is part of the WebGL result. Fit is mean error as a percentage of image width.

| View | Output | Fit | Photo realism | Resemblance | Visible clue and comparison |
| --- | --- | --- | --- | --- | --- |
| [R24](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R24) | WebGL | 1.93%, closed | Fail | Partial | Sharp-edged pilasters. Cross sits left of the entrance but lines up with both slits instead of sitting nearer the inside corner. Excavation excluded. |
| [R27](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R27) | WebGL | 2.32%, closed | Fail | Partial | Flat trim around the roundel. Three pointed openings survive, with too little reveal at the surround. |
| [R28](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R28) | WebGL | 1.61%, open | Fail | Partial | Rigid upper box. Central light sits above the arch, whose curve appears shallow. |
| [R36](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R36) | WebGL | 2.35%, closed | Fail | Partial | Sharp repeated frames. Inward tower face reads blank where a round opening and window show. Lower rear pediments absent from this projection. Scaffold excluded. |
| [R37](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R37) | WebGL | 3.45%, closed | Fail | Partial | Rail and trim read as strips. Stage-end lights pair correctly but their proportions differ. |
| [R38](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R38) | WebGL | 0.93%, closed | Fail | Partial | Flat cap facets and dark doubled eave stand out even at street scale. Both caps, red nave and four bays read well, eave thickness still draws the eye. |
| [R39](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R39) | WebGL | 1.36%, open | Fail | Partial | Flat lintel. Passage is there, far arch and its soffit ring are lost. |
| [R46](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R46) | WebGL | 3.57%, closed | Fail | Partial | Rib bands cross the smooth vault. Correct bay rhythm, near right opening too wide. |
| [R47](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R47) | WebGL | 2.48%, closed | Fail | Partial | Busy, tiny paving joints. Aisle converges well but right doorway stretches sideways. |
| [R48](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R48) | WebGL | 3.69%, closed | Fail | Partial | Square pier feet. Upper lights drift relative to the pier line on this oblique. |
| [R49](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R49) | WebGL | 3.43%, closed | Fail | Partial | Hard rectangular soffits. Bay spacing is recognizable, arcades lose their curved transitions in reverse. |
| [R50](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R50) | WebGL | 1.69%, closed | Fail | Partial | Identical pin-thin chair frames give away scale. Axis holds, high lights at the end are too large. |
| [R51](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R51) | WebGL | 3.14%, closed | Fail | Partial | Sanctuary reads as a flat panel. Nearest framing arch is lost from this angle. |
| [R52](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R52) | WebGL | 4.90%, closed | Fail | Partial | Thin slab edge. Left opening appears wider and higher in frame. Step height understated. |
| [R53](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R53) | WebGL | 4.17%, closed | Fail | Partial | Missing stone edging. The step projects towards the lower right in both views but looks much steeper here. The door reads wider. Verify the pose before changing dimensions. |
| [R54](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R54) | WebGL | 4.48%, closed | Fail | Partial | Flat plus signs replace flared crosses. Triple division survives, projecting base and plaque profile do not. |
| [R55](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R55) | WebGL | 3.59%, closed | Fail | Partial | Uniform maroon seats. End position holds, missing curved head above the small rear door. |
| [R56](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R56) | WebGL | 2.52%, closed | Fail | Partial | Triangular corners at the upper wall. Parapet present with an extra band beneath the smooth vault. |
| [R57](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R57) | WebGL | 3.26%, closed | Fail | Partial | Memorial reads as an uncapped block. Rail runs too far into the wall. |
| [R58](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R58) | WebGL | 2.47%, closed | Fail | Partial | Boxed highlights in the arch corners. Pier feet and stage width read well where visible, uncertain edge behind seating. |
| [R59](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R59) | WebGL | 5.37%, closed | Fail | Partial | Flat jambs. Stage depth plausible, too much of the left door is visible. Largest fit error, weak evidence for moving the edge. |

## Prior record

[Brief and decisions](brief.md) · [Evidence](evidence.json)

**Shared finish pass based on `e1c9fe5`.** Compared R38 and every view from R46 through R57 by eye at the saved poses. The updated roof reads redder against the pale field in R38. R46, R56 and R57 show warmer vaults on the last pass, though the simulated galleries still have too much dark edging. R47, R48 and R49 retain a dry pier base and less floor speckle. The chairs and windows differ in R50, R51 and R55. R52, R53 and R54 still show a skewed platform edge, an overly regular memorial and missing local wall losses. Leave those losses unpainted until their date and position are secure. See the [shared tests](../../../../../../../assets/materials/architectural-finishes/history/base/surface-review.md).

**Released finishes**

Compared the 2026 working tree based on `7834dad` by eye against all 13 Compare views, using the registered poses, door states and Cycles lighting. The [shared finish code](../../../../../../../packages/world/landmarkFinish.js) now distinguishes the floor, gallery and veined trim on the original daylight charts. The village and the isolated study use the same surface assignments. No camera moved.

| Views | Observed result and remaining work |
| --- | --- |
| R38 | More variation across the metal caps and quieter plaster improve separation from the red roof. The tower edges and junction with the nave still lack the photographed depth. |
| R46 R48 R49 R56 R57 | Dark veined bases stand out against pale plaster without board grain. The arch returns and gallery still look shallow. Windows remain too bright. |
| R47 R50 R51 R55 | Short warm blocks now read as paving along the aisle. The sheen is too uniform. Warm light and the colour and count of the seats still differ. |
| R52 R53 R54 | The platform carries the paving on top. Check the pale edge, stage depth and clearance between the memorial and pier before changing control points. |


### Baseline camera checks

Baseline at [92bcb4d](https://github.com/bodikp/zborov/commit/92bcb4d). The [recorded fits](https://github.com/bodikp/zborov/blob/74e151dc2a5952c25253ab8ff8c67ee4ebb03f78/.agents/skills/discovery/references/photo-lab.md#how-close-is-the-fit) give mean point offsets of 0.93% of image width on R38, 2.35% on R36 and 1.69% on R50. These include the original points before any new exclusions. R54 still puts the pier too close to the surround. R59 reaches 5.37%. The front seating appears low in R50.

The newly catalogued March event views are independent candidates for the next check. They have no registered cameras yet. Check the painting and pier bands first, then record the tested revision, visible region, discrepancies and any revised decision here.

### Manual comparison at [07682ce](https://github.com/bodikp/zborov/commit/07682ce)

Inspected all 13 Compare and 8 Partial views side by side in the offline Photo Lab. Each used the saved pose, crop, aspect, door state and Cycles daylight. The links reopen the corresponding live cameras and may show a later build. The notes describe the baseline, before the local material trial.

Start with a single side bay seen in R46, R48 and R56. The barrel and flat gallery underside in [the hall mesh](../../../../../../../packages/world/insideVillage.js) cannot make the curved intersections in these views. Recheck the sanctuary returns before moving a pier. Keep the dates and temporary fittings in **Source selection** above separate from these structural checks.

**Where to recheck the marks.** These are projections of the saved 3D points relative to their marked image positions, rounded to pixels at the register width. They can expose a bad correspondence as well as a mesh error.

- At 800 px in R38 the two cap tips miss by at most 5 px on either axis. The left ridge point is 12 px left and 14 px low.
- At 485 px in R52 the panel base is 23 px low and the sills are 18 and 15 px low. The two 4.03 capital points are 60 and 72 px high. A vertical translation cannot reconcile those signs.
- At 485 px in R53 the lintel centre is 4 px left and 2 px high. The rear floor corner is 72 px left and 11 px low. Check the identity of the corner and the wide-angle crop.
- At 485 px in R54 the medallion point is 1 px left and 3 px high. The adjacent 4.03 pier point is 86 px left and 51 px high. Preserve the three bay centres until the pier can be checked from the reverse view.

The [surface trial](../../../../../../../assets/materials/architectural-finishes/history/base/surface-review.md) favours short warm pavers, veined grey trim and quieter plaster in R47, R48, R50 and R53. R38 still needs a shaped metal edge. Dimensions, stone type and pigment remain provisional.

#### Compare

| Camera | Photograph and render | Next check |
| --- | --- | --- |
| [R38](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R38) · Twin towers and nave roof | Both tower tips and the four side windows line up well. The left end of the nave ridge sits low and left. The caps look uniformly dark, with conspicuous blocks underneath. The photo has flared, blue-green edges and a deeper gutter. | Keep the tower heights. Check the ridge and eaves against R36, then shape the lip, vary the patina and reduce the speckle on the white walls. |
| [R46](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R46) · Vault over the nave | Looking up, the photo shows curved cells meeting above the capitals. The render has a long barrel with pale bands, flat side ceilings and little light at the springing. The two foreground surrounds crowd the image. | Build one intersecting vault bay from the pier heads. Check it in R48, R56 and R57 before extending it along the hall. |
| [R47](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R47) · Paving and platform edge | From the stage the rear door falls near the axis. Broad, warm, interlocking blocks and a pale stone lip in the photo become thin, regularly outlined chevrons and a weak step. The memorial extends too far into the left foreground. | Separate the paving and the nosing. Measure the block repeat against the door in R53. Check each side of the platform against R53 and R54 before moving the edge. |
| [R48](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R48) · Side aisle and pier foot | The photograph shows a curved ceiling over the left aisle and a projecting, veined blue-grey base. The render has a flat soffit, applied arch bands, dark box-shaped trim and a bright shallow window. | Model the side vault and roll the base and capital profiles. Continue the veining around the corners. Verify the other aisle in R49. |
| [R49](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R49) · Gallery and side windows | The opposite aisle confirms the missing vault. Small split windows in deep, curved recesses become white rectangles. A second dark rail and panels interrupt the photographed single pale parapet. | Cut the reveals, set the frames back and check the coping height from R48 and R56. Leave light fittings out of the pier measurements. |
| [R50](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R50) · Centre aisle | The aisle points at the correct wall. The windows are wide and bright, with low sills. The pale rectangular aisle insets are hard to see. Front chairs look larger and lower and cast little contact shadow. | Use R51 and R52 for the openings and R58 for the floor. Only then adjust the movable chairs, their rounded edges and the shadows at their feet. |
| [R51](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R51) · Arch and high windows | The arch cutting across the top corners of the photo is missing. The capitals sit high in frame. The two tall windows have little of the deep, curved plaster visible around the real frames. | Check the near arch return and the height of both capital courses together with the window splays. Keep the R50 centre line fixed for the check. |
| [R52](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R52) · Sanctuary wall | The photo has a shallow panel with a shouldered head. The model has a raised rectangular frame. The panel foot and window sills project low, but the near capital bands project high. The step appears thin. | Recheck the marked courses and recess depths separately. Use R51 for the head and R53 for the step. Keep the later event painting in LM-143-8736 removable. |
| [R53](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R53) · Door beside the platform | The photo sees through a veined surround into a cool side room. The render ends in a dark plane. The lintel nearly aligns, but the rear floor corner lies far to the left. The step runs too steeply and the right foreground pier is missing. | Verify the corner and crop against R47 and R52. Give the opening a jamb, threshold, wall depth and interior return. This is a side opening, independent of the main door toggle. |
| [R54](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R54) · Memorial and adjacent pier | The medallion and three bays are close. The right pier cuts into the surround. Small finials, flared crosses, narrow profiles and shield-shaped inscriptions become plain bars, thick outlines and dark plaques. The base reads as blockwork. | Solve the pier clearance against R57 before refining the sill, carved mouldings and finials. Preserve the shield shapes without inventing lettering. |
| [R55](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R55) · Entrance from the platform | The aisle and rear arch are roughly centred. The rear passage looks broad and flat. Its dark door is too low and square, the upper window clips and the near bases disappear. | Check the front pier returns and the arch behind the gallery. Use R28 and R39 only for surviving edges around the door and transom. |
| [R56](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R56) · Upper arcade | A blank plane interrupts the upper right where the photo shows a continuation of the gallery, slender supports and lights. Slivers show at arch intersections. The doubled rails look heavy. | Trace the wall cut-off from R46 and R57. Join the vault surfaces to the pier heads and check the single coping line before adding lamps. |
| [R57](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R57) · Memorial in reverse | The reverse angle reveals the missing projection of the crest, small finials and rounded profiles. The upper wall masks part of the pilaster and shallow arches above the aisle. | Keep the three bay centres from R54. Verify the depth of the projecting crest from this direction and restore the opening above it. |

#### Partial views within the limits above

| Camera | Photograph and render | Next check |
| --- | --- | --- |
| [R24](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R24) · Entrance cross | The cross sits a little low relative to the wall band. A square vent appears to overlap its stem in the model. | Check the separation in R38 before moving either feature. |
| [R27](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R27) · Surviving memorial | The medallion sits over the three bays. The pointed profile appears compressed and the small finials are absent. | Use R54 and R57 for the restored finish and clearance. |
| [R28](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R28) · Entrance arch | The outer crown is close. The inner opening is boxy and the upper window looks flat. | Cross-check the arch return against R39 and the restored R55. |
| [R36](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R36) · North cap and rear corner | The cap and corner are close. A round opening on the clear return appears blank in the model. The pediments sit low and a horizontal band is hard to find. | Check which face carries the oculus and confirm it survived restoration before cutting it. |
| [R37](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R37) · Upper openings | The two openings have low sills and flat luminous faces in the model. The photographed arch returns are visible and the pier caps sit lower in frame. | Compare the same courses in R51 and R52 before changing heights. |
| [R39](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R39) · Door transom | The opening is broadly aligned. The photo shows depth under the arch and a curved transom where the model is shallow and square. | Use the surviving curve to check R28 and R55. |
| [R58](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R58) · Elevated platform view | The platform corners look plausible. The centre floor inset is missing and the pier bases read as dark rectangular blocks. | Check the visible edge and inset against R50 and R59. |
| [R59](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#R59) · Pier depth and stage | The step reads thin. The end wall reaches the floor too low in the image and the bases do not line up in depth. The paving blocks look elongated. | Recheck the marked corners first. This view has a large fit error and cannot set the platform dimension on its own. |
