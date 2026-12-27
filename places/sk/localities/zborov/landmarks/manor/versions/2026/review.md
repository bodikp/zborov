---
revision: null
achieved:
  accuracy: null
  realism: null
  coverage: null
---

# Šerédy manor · Kaštieľ Šerédiovcov · 2026

[Brief and decisions](brief.md) · [Evidence](evidence.json)

**Shared finish pass based on `e1c9fe5`.** Inspected S21 and S22 at their registered poses in successive Cycles renders. The first roof looked pink. Reducing the reflected sky and raising roughness restored the red-brown slope. The tower field is quieter over the cuts. The dormer still sits differently and the windows need more recess depth. In S23 the inner surfaces remain dry and the threshold is too high. Ignore visitors and display content. See the [shared tests](../../../../../../../../assets/materials/architectural-finishes/versions/base/surface-review.md).

**Released finishes**

Compared the 2026 working tree based on `7834dad` by eye against S21 and S22 and the exposed masonry and floor in S23. Kept cameras, crop, doors and Cycles lighting fixed. The [shared finish code](../../../../../../../../assets/materials/architecture.js) gives the restored walls less grain and the hall paler flagstone joints.

- **S21 and S22** · The tile rows recede more smoothly on the slope. The return dormer still appears high, the upper roof compressed and the dark windows too flat. Check the upper pitches from both directions before refining individual tile lips.
- **S23 · Partial** · The pale joints are closer to the visible floor. Units remain too regular and the threshold looks high. Hall displays and wall lights remain simplified and were excluded from the fit.


### Baseline camera checks

Baseline at [92bcb4d](https://github.com/bodikp/zborov/commit/92bcb4d). The [existing fits](../../../../../../../../.agents/skills/calibrate-camera/references/photo-lab.md#how-close-is-the-fit) average 1.24% of image width on S21, 1.47% on S22 and 2.69% on S23. These are fitted-point residuals on the original views. The entrance reads deep and the exhibits and railings are simplified.

LM-117-7866 was identified after this model pass. It has no fitted camera. Use it for a new check of arch width and entrance offset, then seek a lateral view for the staircase. Preserve the walkable clearance when altering either flight.

### Manual comparison at [07682ce](https://github.com/bodikp/zborov/commit/07682ce)

Inspected all 2 Compare and 4 Partial views side by side in the offline Photo Lab. Each used the saved pose, crop, aspect, door state and Cycles daylight. The links reopen the corresponding live cameras and may show a later build. The notes describe the baseline, before the local material trial.

Check the roof controls before changing any height. Compare the upper hip, dormer feet and tower junction independently. The [roof generator](../../../../../../../../packages/world/heritage.js) places dormers on the positive local Z and negative X faces. The return seen on the left in S22 needs its own position and depth check.

**Where to recheck the marks.** At the 800 px register width, the projected main peak is 7 px left and 6 px high in S21 but 1 px right and 27 px high in S22. Recheck the pitch break and camera correspondences before lowering the entire roof.

The saved tower control at local (−6.5, 15.15, 10.5) differs from the isolated model’s cap apex at height 15.56. The [camera projection](../../../../../../../../apps/asset-lab/landmark-camera.js) gives the following residuals relative to the same marks, with both camera poses held fixed.

| View | Saved point at 15.15 | Mesh apex at 15.56 |
| --- | --- | --- |
| S21 | 4 px left, 14 px low | 4 px left, 4 px low |
| S22 | 7 px left, 2 px low | 7 px left, 7 px high |

Confirm whether the marked feature is the roof tip or an ornament before updating the control. No cameras were refitted. The [surface trial](../../../../../../../../assets/materials/architectural-finishes/versions/base/surface-review.md) supports adapting existing roof, plaster and floor recipes. The vestibule still lacks a fitted second angle.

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
