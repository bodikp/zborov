---
revision: null
achieved:
  accuracy: null
  realism: null
  coverage: null
---

# St Sophia · Kostol sv. Žofie · 2026

[Brief and decisions](brief.md) · [Evidence](evidence.json)

**Shared finish pass based on `e1c9fe5`.** Compared R38 and every view from R46 through R57 by eye at the saved poses. The updated roof reads redder against the pale field in R38. R46, R56 and R57 show warmer vaults on the last pass, though the simulated galleries still have too much dark edging. R47, R48 and R49 retain a dry pier base and less floor speckle. The chairs and windows differ in R50, R51 and R55. R52, R53 and R54 still show a skewed platform edge, an overly regular memorial and missing local wall losses. Leave those losses unpainted until their date and position are secure. See the [shared tests](../../../../../../../../assets/materials/architectural-finishes/versions/base/surface-review.md).

**Released finishes**

Compared the 2026 working tree based on `7834dad` by eye against all 13 Compare views, using the registered poses, door states and Cycles lighting. The [shared finish code](../../../../../../../../packages/world/landmarkFinish.js) now distinguishes the floor, gallery and veined trim on the original daylight charts. The village and the isolated study use the same surface assignments. No camera moved.

| Views | Observed result and remaining work |
| --- | --- |
| R38 | More variation across the metal caps and quieter plaster improve separation from the red roof. The tower edges and junction with the nave still lack the photographed depth. |
| R46 R48 R49 R56 R57 | Dark veined bases stand out against pale plaster without board grain. The arch returns and gallery still look shallow. Windows remain too bright. |
| R47 R50 R51 R55 | Short warm blocks now read as paving along the aisle. The sheen is too uniform. Warm light and the colour and count of the seats still differ. |
| R52 R53 R54 | The platform carries the paving on top. Check the pale edge, stage depth and clearance between the memorial and pier before changing control points. |


### Baseline camera checks

Baseline at [92bcb4d](https://github.com/bodikp/zborov/commit/92bcb4d). The [recorded fits](../../../../../../../../.agents/skills/calibrate-camera/references/photo-lab.md#how-close-is-the-fit) give mean point offsets of 0.93% of image width on R38, 2.35% on R36 and 1.69% on R50. These include the original points before any new exclusions. R54 still puts the pier too close to the surround. R59 reaches 5.37%. The front seating appears low in R50.

The newly catalogued March event views are independent candidates for the next check. They have no registered cameras yet. Check the painting and pier bands first, then record the tested revision, visible region, discrepancies and any revised decision here.

### Manual comparison at [07682ce](https://github.com/bodikp/zborov/commit/07682ce)

Inspected all 13 Compare and 8 Partial views side by side in the offline Photo Lab. Each used the saved pose, crop, aspect, door state and Cycles daylight. The links reopen the corresponding live cameras and may show a later build. The notes describe the baseline, before the local material trial.

Start with a single side bay seen in R46, R48 and R56. The barrel and flat gallery underside in [the hall mesh](../../../../../../../../packages/world/insideVillage.js) cannot make the curved intersections in these views. Recheck the sanctuary returns before moving a pier. Keep the dates and temporary fittings in **Source selection** above separate from these structural checks.

**Where to recheck the marks.** These are projections of the saved 3D points relative to their marked image positions, rounded to pixels at the register width. They can expose a bad correspondence as well as a mesh error.

- At 800 px in R38 the two cap tips miss by at most 5 px on either axis. The left ridge point is 12 px left and 14 px low.
- At 485 px in R52 the panel base is 23 px low and the sills are 18 and 15 px low. The two 4.03 capital points are 60 and 72 px high. A vertical translation cannot reconcile those signs.
- At 485 px in R53 the lintel centre is 4 px left and 2 px high. The rear floor corner is 72 px left and 11 px low. Check the identity of the corner and the wide-angle crop.
- At 485 px in R54 the medallion point is 1 px left and 3 px high. The adjacent 4.03 pier point is 86 px left and 51 px high. Preserve the three bay centres until the pier can be checked from the reverse view.

The [surface trial](../../../../../../../../assets/materials/architectural-finishes/versions/base/surface-review.md) favours short warm pavers, veined grey trim and quieter plaster in R47, R48, R50 and R53. R38 still needs a shaped metal edge. Dimensions, stone type and pigment remain provisional.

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
