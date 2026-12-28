---
revision: 1561af3
achieved:
  accuracy: 2
  realism: 1
  coverage: 2
comparisons:
  - {camera: RK-01, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: RK-01, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: R04, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: R04, renderer: cycles, accuracy: 2, realism: 1}
  - {camera: K25, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: K25, renderer: cycles, accuracy: 2, realism: 2}
---

# Rákóczi manor · Rákociho kaštieľ · 1910

**Photo coverage** · 14 assigned · 3 camera-matched · 3 WebGL and 3 Cycles pairs inspected. Count each image or panorama ID once across support, independent checks and direct comparisons. Context, exclusions and pending items are separate.

WebGL judgments (Pass / Partial / Fail) · photo realism 0 / 0 / 3 · resemblance 0 / 3 / 0.

## Reinspection · 1561af3

Landmark judge v1. I returned as the independent Codex reviewer with prior findings known. I reopened all three photos and both outputs per view. For the archived 6b62017 Cycles frames I regenerated the study inputs. Mesh, camera and material exports matched after normalizing paths, and decoded texture pixels matched. This checks reuse of those daylight renders only.

A2 and C2 hold across the entrance, courtyard and garden. Trees hide the church junction and the postcard leaves the grade uncertain. The repeated open shutter outlines and conspicuous drainpipe at courtyard distance keep the whole at R1.

| View | Accuracy in both outputs | WebGL | Cycles |
| --- | --- | --- | --- |
| RK-01 | A2. Roof breaks and upper lights agree. The right pavilion has two prominent openings where one dominates the source. | R1. Bright passage and flat shutter surrounds. | R2. Shadow under the eave and between balusters gives convincing depth at this distance. |
| R04 | A2. The arch and wing line up with the church but empty shutter frames replace closed slats. | R1. A pipe crosses the upper sash left of the passage. | R1. Deeper dormer shadows help, but the pipe still cuts across the window and the shutter frames look bare. |
| K25 | A2. Round ends and wall leading to the gate hold. Pavilion and terrace look low against the printed card. | R1. Identical window outlines flatten the long return. | R2. Corner shadow and visible courses in the retaining wall establish a credible change of level. |

## Visual decision · 1561af3

[Brief](brief.md) · [Evidence selection](evidence.json) · [Prior record](#prior-record)

Codex, Landmark judge v1. An independent reviewer assessed the version and checked the initial self-review against the evidence. The reviewer inspected the primary renders and references before the draft. Additional context checks followed. The earlier Cycles observations are supplementary. No model changes.

Retain the pre-fire exterior as an evidence-based study. A2 for the roof sequence, upper openings and relation to St Sophia across three archival views around 1910. R1 for dark outlined shutters and repeating surfaces across long walls. C2 for entrance, connection and garden, with the hidden joins and garden levels still uncertain. Monochrome evidence cannot settle finish colour. The different dates and obstructions rule out a precise single-year claim.

Keep the main roof. Check the pavilion openings obliquely against RK-01 and R04 before altering them. Then resolve terrace depth in K25, the weakest fit. The older offline frames help separate shading from geometry, with no new offline release tested.

[Camera selection](cameras.json) · Lab WebGL in an 1180 × 828 viewport. The error column separates fitted and check points as percentages of image width. Cycles rows refer to the earlier 6b62017 study and apply only to that output.

| View | Output | Fit | Photo realism | Resemblance | Visible clue and comparison |
| --- | --- | --- | --- | --- | --- |
| [RK-01](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/RK-01) | WebGL | .872/1.152 | Fail | Partial | Bright hole in the passage. Four upper lights and tiered roof hold, right pavilion reads as two main openings where one dominates. |
| [RK-01](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/RK-01) | Cycles | — | Fail | Partial | Eave has more depth but equally repeated shutters. Right end still over-divided. |
| [R04](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/R04) | WebGL | .930/1.151 | Fail | Partial | Thin drainpipe and dark dormers. Upper rhythm survives, but blank open shutters replace closed slats. Poplar and crop hide the joint and cap. |
| [R04](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/R04) | Cycles | — | Fail | Partial | Repeated dark dormer mouths. Main line to church plausible, junction hidden in source. |
| [K25](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/K25) | WebGL | 1.697/1.599 | Fail | Partial | Flat terrace against wavy ground. Corners and two spires locate the garden, retaining depth and crown look low. |
| [K25](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/K25) | Cycles | — | Fail | Partial | Soft light helps the corners, terrace edge still a straight strip. Low silhouette persists. |

## Prior record

[Brief and decisions](brief.md) · [Evidence](evidence.json)

Working base a3898ea. Reviewed the isolated meshes in five passes using the Lab software renderer. The final study including the court has 62,687 triangles across ten material batches. All poses are estimates in a local frame. Neither the early ground level nor the parcel transform has been surveyed.

- [RK-01](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/RK-01) initially clipped the arch. Reframed the view, moved the four upper openings away from the blank corner pier and added the round relief and roof finial. The range still appears longer between the arch and the inner corner than in the original. The balustrade looks low.
- [R04](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/R04) showed too few bays west of the gate. Extended that end by two bays and turned the paired towers towards the range. Both crowns remain visible. The nearer tower still hides too much of the centre gable. Ignore tree cover and figures.
- [K25](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/K25) exposed the missing step below the balustrade. Added a coursed return and provisional ground fall. The terrace is still shallower and the far roof less steep than on the card. RK-08 repeats this view.

Next, rectify LM-004 against surviving church corners and check the resulting span against an independent estate survey. Keep the c. 1910 state isolated until then. R13 shows ruined walls in 1944. R14 and the conflicting clearance accounts cannot resolve their survival in 1955.

### Camera and building review from de33f7c

Compared the three original frames with the starting Lab renders, then inspected successive software and Cycles renders of the same study mesh. LM-004 gives approximately 51 units of tower width and 117 between centres for 158 across the nave in the digitised drawing. Using the 15.8 m modern nave as a scale prior gave initial estimates of 5.1 m and 11.7 m. The model uses 5.2 m and 11.2 m. The partial hatching constrains the junction at one tower. It cannot settle the estate length. The ground fall, rear return and local pose still need a surveyed tie.

| Frame | Fit marks · mean | Reserved marks · mean | Visual comparison |
| --- | --- | --- | --- |
| [RK-01](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/RK-01) | 12 · 0.87% | 6 · 1.15% | Narrowed the chimney pair, enlarged and projected the round pavilion, moved the hip breaks and raised the rail. The four sashes track the photo. Two openings read strongly on the pavilion where one dominates the print. The arch is too bright against the empty ground. |
| [R04](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/R04) | 14 · 0.93% | 6 · 1.15% | The first render hid the centre gable. The setback exposes the door and gable. Rounded the lanterns, separated two lights and brought the dormers forward after the first Cycles comparison. The near cap is still high. The tree hides the physical seam. |
| [K25](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/K25) | 13 · 1.70% | 7 · 1.60% | Deepened the terrace return and checked the gate beneath the pier. The far crown and main ridge project low, and the far chimney remains left of the mark. The low-resolution print leaves the outer wall uncertain. |

Errors are percentages of image width as described in [Checking a camera](../../../../../../../.agents/skills/world-building/discovery.md#camera-calibration). All three images informed proportions. The reserved points test projection within each image. RK-08 duplicates K25. The isolated mesh has 61,093 triangles in 11 batches with ground. Check the garden end against an independently dated plan before changing the parcel or inferring ruins for 1955.
