---
revision: 1561af3
achieved:
  accuracy: 2
  realism: 1
  coverage: 2
comparisons:
  - {camera: S18, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: S19, renderer: webgl, accuracy: 2, realism: 2}
  - {camera: S20, renderer: webgl, accuracy: 2, realism: 2}
  - {camera: S21, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: S22, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: S23, renderer: webgl, accuracy: 1, realism: 1}
---

# Šerédy manor · Kaštieľ Šerédiovcov · 2026

**Photo coverage** · 38 assigned · 6 camera-matched · 6 inspected in WebGL. Count each image or panorama ID once across support, independent checks and direct comparisons. Context, exclusions and pending items are separate.

WebGL judgments (Pass / Partial / Fail) · photo realism 0 / 0 / 6 · resemblance 0 / 6 / 0.

## Camera scores · 1561af3

I previously checked this version as an independent Codex reviewer. For this reassessment I reopened all six registered WebGL captures at native size, then compared the photographs under Landmark judge v1 using the masks and door settings below. Only the WebGL result with baked light is scored.

S18–22 support A2 for the chimney, dormer, tower and roof sequence. The compressed dormer opening in S18 and the missing return dormer in the S22 projection leave dimensions uncertain. On the exposed roof and tower alone, S19–20 reach R2. The chimney meets the roof convincingly and the eave shadows separate both cap tiers. S18 shows little depth in the tile courses. S21–22 reveal detached trim, dark flat windows and weak contact at the base. These hold the finished exterior at R1.

S23 shows the expected paired openings but the threshold, stair turn and pier width together give only a plausible entrance at A1. The paving and lights look diagrammatic at R1. The completed approaches and threshold, challenged by the earlier works views, support C2. Exhibition rooms beyond the stair remain outside the matched coverage.

## Visual decision · 1561af3

[Brief](brief.md) · [Evidence selection](evidence.json) · [Prior record](#prior-record)

Codex, Landmark judge v1. An independent reviewer assessed the version and checked the initial self-review against the evidence. The reviewer checked all designated WebGL pairs before reading the draft. Earlier Cycles observations and additional village checks are supplementary. No model changes.

Keep the restored exterior as an A2 reference for the roof breaks, tower attachment, entrance and gallery. The threshold, detailing and light still limit this to R1. C2 includes both finished obliques, the open vestibule and three earlier construction angles. The interior arrangement after the opening and rooms behind the stair remain uncertain. No fresh offline comparison.

First check the threshold height, pier width and stair against the reverse LM-117-7866 before changing the geometry from S23 alone. Test tower trim continuity in S21 and S22. S18–20 constrain completed roof and exposed corners only. Exclude temporary joinery, scaffolding, bare walls, signs, trees and exhibits. No withheld points in this set.

I also opened the three historical camera pairs against this restored output. S01 shows a much more open upper loggia, S02 a similar steep roof and a less obstructed corner. S12 has empty upper openings and no roof. Each is a cross-period observation only. Their fits cannot verify restoration or the separate 1955 model.

I also checked the local production engine in WebGL lite at 840 × 572 (540 × 477 canvas), 2026 village stop 0. The tower, roof step and canopy read together. The gallery is too dark to establish arch depth. This is an unmatched check of the asset.

[Camera selection](cameras.json) · Lab WebGL, registered crop, 1740 × 1040 viewport, original pose and door preset. Lighting baked in Cycles is part of the WebGL result. Fit is mean error as a percentage of image width.

| View | Output | Fit | Photo realism | Resemblance | Visible clue and comparison |
| --- | --- | --- | --- | --- | --- |
| [S18](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#S18) | WebGL | 1.56%, closed | Fail | Partial | Flat roof texture. Dormer and tower locate well, dormer opening compressed vertically. |
| [S19](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#S19) | WebGL | 1.38%, closed | Fail | Partial | Repetitive serrated eaves beneath the cap. Tower corner and chimney agree broadly, lower tier of cap reads thin. |
| [S20](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#S20) | WebGL | 1.37%, closed | Fail | Partial | Flat dormer glazing and floating U-shaped trim. Ridge and exposed tower corner hold, dormer face looks shallow. Hidden junction omitted. |
| [S21](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#S21) | WebGL | 1.24%, closed | Fail | Partial | Thin projecting trim appears detached. Canopy and arch group align, missing continuity of the storey band around the tower. |
| [S22](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#S22) | WebGL | 1.47%, closed | Fail | Partial | Even dark glazing, weak tile highlights. Main opening pattern agrees. Left return dormer visible in the photo is missing from this projection. |
| [S23](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#S23) | WebGL | 2.69%, open | Fail | Partial | Uniform stone grid and graphic lamps. Two openings and right door present, central pier thin, threshold too high and stair return hard to read. Crop and exhibits excluded. |

## Prior record

[Brief and decisions](brief.md) · [Evidence](evidence.json)

**Shared finish pass based on `e1c9fe5`.** Inspected S21 and S22 at their registered poses in successive Cycles renders. The first roof looked pink. Reducing the reflected sky and raising roughness restored the red-brown slope. The tower field is quieter over the cuts. The dormer still sits differently and the windows need more recess depth. In S23 the inner surfaces remain dry and the threshold is too high. Ignore visitors and display content. See the [shared tests](../../../../../../../assets/materials/architectural-finishes/history/base/surface-review.md).

**Released finishes**

Compared the 2026 working tree based on `7834dad` by eye against S21 and S22 and the exposed masonry and floor in S23. Kept cameras, crop, doors and Cycles lighting fixed. The [shared finish code](../../../../../../../assets/materials/architecture.js) gives the restored walls less grain and the hall paler flagstone joints.

- **S21 and S22** · The tile rows recede more smoothly on the slope. The return dormer still appears high, the upper roof compressed and the dark windows too flat. Check the upper pitches from both directions before refining individual tile lips.
- **S23 · Partial** · The pale joints are closer to the visible floor. Units remain too regular and the threshold looks high. Hall displays and wall lights remain simplified and were excluded from the fit.


### Baseline camera checks

Baseline at [92bcb4d](https://github.com/bodikp/zborov/commit/92bcb4d). The [existing fits](https://github.com/bodikp/zborov/blob/74e151dc2a5952c25253ab8ff8c67ee4ebb03f78/.agents/skills/discovery/references/photo-lab.md#how-close-is-the-fit) average 1.24% of image width on S21, 1.47% on S22 and 2.69% on S23. These are fitted-point residuals on the original views. The entrance reads deep and the exhibits and railings are simplified.

LM-117-7866 was identified after this model pass. It has no fitted camera. Use it for a new check of arch width and entrance offset, then seek a lateral view for the staircase. Preserve the walkable clearance when altering either flight.

### Manual comparison at [07682ce](https://github.com/bodikp/zborov/commit/07682ce)

Inspected all 2 Compare and 4 Partial views side by side in the offline Photo Lab. Each used the saved pose, crop, aspect, door state and Cycles daylight. The links reopen the corresponding live cameras and may show a later build. The notes describe the baseline, before the local material trial.

Check the roof controls before changing any height. Compare the upper hip, dormer feet and tower junction independently. The [roof generator](../../../../../../../packages/world/heritage.js) places dormers on the positive local Z and negative X faces. The return seen on the left in S22 needs its own position and depth check.

**Where to recheck the marks.** At the 800 px register width, the projected main peak is 7 px left and 6 px high in S21 but 1 px right and 27 px high in S22. Recheck the pitch break and camera correspondences before lowering the entire roof.

The saved tower control at local (−6.5, 15.15, 10.5) differs from the isolated model’s cap apex at height 15.56. The [camera projection](../../../../../../../apps/asset-lab/landmark-camera.js) gives the following residuals relative to the same marks, with both camera poses held fixed.

| View | Saved point at 15.15 | Mesh apex at 15.56 |
| --- | --- | --- |
| S21 | 4 px left, 14 px low | 4 px left, 4 px low |
| S22 | 7 px left, 2 px low | 7 px left, 7 px high |

Confirm whether the marked feature is the roof tip or an ornament before updating the control. No cameras were refitted. The [surface trial](../../../../../../../assets/materials/architectural-finishes/history/base/surface-review.md) supports adapting existing roof, plaster and floor recipes. The vestibule still lacks a fitted second angle.

#### Compare

| Camera | Photograph and render | Next check |
| --- | --- | --- |
| [S21](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#S21) · Tower base and porch | The tower peak is close. The photographed foot flares out, while the model has straight walls and an abrupt diagonal change in shade. Window trim and bars project strongly. The dormer rides high and the canopy edge and steps are slight. | Check the tower normals, then shape the battered base, recess the windows and widen the stair. Check the dormer sill and canopy return in S22 and S20. |
| [S22](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#S22) · Dormers and roof break | The left slope lacks the dormer visible in the photo. The entrance dormer sits too far up the pitch. The main peak is high and the small upper tier is compressed. The tower roof is much closer. The little ground-floor window nearly touches the horizontal band. | Verify the return dormer on the hidden slope before copying its shape. Solve the two roof pitches with S21 and the exposed edges in S18 and S20. Check the small window against the band. |

#### Partial views within the limits above

| Camera | Photograph and render | Next check |
| --- | --- | --- |
| [S18](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#S18) · Upper hip | The apex is plausible. The visible upper roof is tall in the photo and compressed to a thin strip in the model. The dormer starts high. | Use the exposed roof break to test a change to the two pitches separately. |
| [S19](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#S19) · Tower junction | The tower position is close, but the roof joins it at a different point and the chimney projects high. | Check the visible corner and chimney against S21 before adjusting the pitch. |
| [S20](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#S20) · Dormer sill | The photographed dormer sits almost on the eaves with a broad side return. The model leaves a strip of roof below it. The chimney projects high. | Check the cheek depth, sill and chimney flashing against S22. |
| [S23](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#S23) · Vestibule threshold | The two openings are recognisable. The step appears about twice as high in the image, the middle pier is thin, the stairs look steep and the right door looks tall and narrow. The paving is orange with dark joints. | Register the reverse view LM-117-7866 before moving the flights. Confirm the visible riser, pier and right jamb. Test paler joints and review the missing wall lights separately. |
