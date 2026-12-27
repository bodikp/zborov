---
revision: 1561af3
achieved:
  accuracy: 2
  realism: 1
  coverage: 2
comparisons:
  - {camera: LM-158, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: LM-158, renderer: cycles, accuracy: 2, realism: 1}
  - {camera: LM-159, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: LM-159, renderer: cycles, accuracy: 2, realism: 1}
  - {camera: LM-ANNE-08, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: LM-ANNE-08, renderer: cycles, accuracy: 2, realism: 1}
---

# St Anne’s Chapel · Kaplnka sv. Anny · 2000+

**Photo coverage** · 21 assigned · 3 camera-matched · 3 inspected in WebGL · 3 in Cycles. Count each image or panorama ID once across support, independent checks and direct comparisons. Context, exclusions and pending items are separate.

WebGL judgments (Pass / Partial / Fail) · photo realism 0 / 0 / 3 · resemblance 0 / 3 / 0.

## Camera scores · 1561af3

I was the independent Codex reviewer in the earlier WebGL pass. I reopened the three WebGL captures and three archived Cycles frames at native size, then compared each with the registered 2012 photograph under Landmark judge v1. I checked the two joint street views separately. The fitted sources test the exterior shape. The later ochre scheme has separate support.

I verified the round 15 Cycles inputs against a fresh export from `tools/render-landmark.mjs`. The camera records, rotation, grade, eleven chapel meshes, three closed-door meshes, sky and all surface maps match. The changed church meshes are hidden in these three isolated jobs. The Cycles scripts are unchanged from `6cf36b7`. These are the original 720-pixel-wide Blender 4.3.2 daylight frames at 18 samples.

All three faces support A2 in each output. LM-158 establishes the stacked arches, LM-159 the low split pediment and four rings, and LM-ANNE-08 the lunette between blank returns. The entry recess, slab proportions and roof joints still differ. WebGL shows heavy edge shading and uniformly mottled plaster. Cycles gives a clearer shadow under the fanlight but its speckled pane, squared backing behind the memorial and hard roof fold keep the three views at R1. C2 reflects the contrasting faces and lantern. The unresolved overlap in M02 precludes verifying the whole setting.

## Visual decision · 1561af3

[Brief](brief.md) · [Evidence selection](evidence.json) · [Prior record](#prior-record)

Codex, Landmark judge v1. An independent reviewer assessed the version and checked the initial self-review against the evidence. The reviewer checked all designated WebGL pairs before reading the draft. Earlier Cycles observations and additional village checks are supplementary. No model changes.

Keep the 2000+ exterior. A2 for the octagon, lantern, differing faces and fixed memorial supported on three sides. R1 for ruler-straight trim, repeated broad plaster shading and hard base contact. C2 covers entrance, rear, side and relationship to St Margaret. No interior claim. Use the 2012 walk for shape, not the date or exact colour of the warmer repaint. Fence, street cross, planting and temporary effects are outside scope.

In the church’s M01 the lantern overlaps the tower plausibly. In M02 the chapel obscures the annex and sits much farther inside the frame than in the municipal photo in both outputs. These are supporting views here. Preserve mapped placement until an independent street angle tests both buildings together. Check the memorial width against the rear returns and vary the base wear across side and rear without copying the earlier paint. No withheld control set for these three fits. Archived round 15 Cycles frames below still show the same regular finish.

I also checked the local production engine in WebGL lite at 840 × 572 (540 × 477 canvas), 2026 village stop 6. The lantern stands clear against the tower and the door is partly hidden by the fence. The meeting with the ground is obscured. This is an unmatched check of the asset.

[Camera selection](cameras.json) · Lab WebGL, registered crop, 1740 × 1040 viewport, original pose and door preset. Lighting baked in Cycles is part of the WebGL result. Fit is mean error as a percentage of image width. A dash marks a supplementary output at the registered pose.

| View | Output | Fit | Photo realism | Resemblance | Visible clue and comparison |
| --- | --- | --- | --- | --- | --- |
| [LM-158](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-158) | WebGL | 1.20%, closed | Fail | Partial | Heavy even cornice shading. Fanlight and lantern line up, door surround reads narrower and darker. Closed leaf hides opening depth. |
| [LM-158](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-158) | Cycles | — | Fail | Partial | Flat facets and sharp capital shadows. Main axis holds, arch recess and eave depth less convincing. |
| [LM-159](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-159) | WebGL | 1.84%, closed | Fail | Partial | Clean plinth and regular ring relief. Broken pediment and four pulls recognizable, memorial reads narrower and taller than the reference. |
| [LM-159](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-159) | Cycles | — | Fail | Partial | Roof seams resemble dark rules. Memorial stays slender, sides meet the base without the irregular return. |
| [LM-ANNE-08](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-ANNE-08) | WebGL | 1.31%, closed | Fail | Partial | Repeating mottling across faces. Half-round light sits slightly high, roof seams differ across the facets. |
| [LM-ANNE-08](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-ANNE-08) | Cycles | — | Fail | Partial | Even surfaces above an abrupt base. Opening type and lantern agree, lower wall lacks local variation. |

## Prior record

[Brief and decisions](brief.md) · [Evidence](evidence.json)

**[Rounds 6–15 from `0b7dffa`](../../../margaret/versions/2026/reviews/parish-rounds-6-15.md).** All three chapel views in WebGL and Cycles still have Partial resemblance and Fail realism. The two arches, door joinery and four hanging rings read more clearly. The marble no longer shows through the first board joint. Cloudy live plaster, a noisy dark pane in Cycles and square edges behind the split pediment stand out. The 2012 walk constrains shape. Keep its paint damage out of the warmer state. Check the backing from LM-159 and LM-ANNE-08, the recess against LM-ANNE-05 and roof seams from M01. The relief subject remains unresolved.

**[Five rounds from `ce6f755`](../../../margaret/versions/2026/reviews/parish-iterations.md).** All three chapel views in both outputs retain Partial resemblance and Fail realism. The lantern spacing, capitals, ochre base and circular relief are closer. The flat plaster, dark pane and blank memorial still give the model away. Cycles shows more noise at the entrance. Compare the arch relief and projecting sill in LM-158 and LM-ANNE-08. The M02 camera trial improves overlap at a cost to the church silhouette. Both survey positions stay fixed.

**2000+ reassessment of `75963a3`.** Both outputs have Partial resemblance and Fail realism on all three isolated views. Compare the number and width of visible lantern openings, heavy capitals and oval rear relief against the 2012 photographs. In LM-ANNE-38 the warm paint also extends across the visible base where the model has a grey plinth. The broad paint division agrees, but the precise colour is uncertain. Check overlap separately in M01 and M02. M02 still hides the church’s south wing. See the [results for all 18 outputs](../../../margaret/versions/2026/reviews/parish-judgment.md).

**Parish pass based on `c664850`.** Read the [independent review](../../../margaret/versions/2026/reviews/parish-judgment.md) for the [judge v1](../../../../../../../../.agents/skills/reconstruct-landmark/SKILL.md) verdicts, camera checks and next tests. The reviewer inspected the WebGL and path-traced views separately. None passed photographic realism.

Compared the full 2012 door, side and rear views, then checked the later paint pattern and shared silhouette against the church views. Refined the lantern, entrance frame, handle and rear oval without copying early paint damage. The capitals remain heavy, glazing looks flat and roof transitions are too angular. M01 and M02 now both show the chapel in its mapped position by default. M02 hides a south wing visible in the photograph. Preserve the discrepancy until a second measured view can separate placement from camera error. This review covers the exterior only.

**Shared finish pass based on `e1c9fe5`.** Visually rechecked LM-158, LM-159 and LM-ANNE-08 at fixed poses and the partially visible chapel in M01. The altered daylight initially blew out a roof facet in the side view. Raising the minimum sheet roughness retained the seams. The entry shadow and rear slab read more clearly than the relief on the lantern. The octagon is still too even and the roof shoulder too straight. Retained the later warm scheme and did not transfer 2012 flaking or the earlier white trim. Rebuilt the isolated daylight map and rechecked the aerial roof samples. See the [shared tests](../../../../../../../../assets/materials/architectural-finishes/versions/base/surface-review.md).

Compared the original model at `7834dad` and the revised modern renders by eye in Photo Lab. All three angles are from Mazanec’s August 2012 visit. Used the full image including the caption margin for projection, isolated geometry, Cycles lighting and closed doors. Percentages are mean control point errors divided by image width.

| Camera | Observations, changes and remaining differences |
| --- | --- |
| [LM-158](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-158) · 14 points · 1.20% | The first pass left the door too wide. Narrowed the opening and separated the radial fanlight from the round-headed boarded door by a sill. The glazed panel and hardware are simplified. The fence hides the lower leaf in this view, so check it against LM-ANNE-05. Closed leaves belong to the study. The village stays walkable. |
| [LM-159](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-159) · 14 points · 1.84% | Replaced the false tall window with the low slab, four rings, central round relief and a split curved pediment. The band above is now plain. The pediment angle and slab edge differ. Left the inscription blank because its detail is indistinct. |
| [LM-ANNE-08](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-ANNE-08) · 14 points · 1.31% | Replaced the high rectangle with a shallow lunette, lowered its sill and left the diagonals blank. Straightened the roof shoulder and narrowed the drum. The cap is still angular, the folded joints conspicuous and the base cleaner than the flaking 2012 plaster. |

M01 and LM-ANNE-38 support warm ochre mouldings and a light frieze, reversing the earlier contrast. Use this division for the 2000+ study. The repaint date and extent of wear on the warm finish remain unknown. M01 also provides a joint placement check with the church. See the [roof measurements](../../../margaret/versions/2026/reviews/parish-survey.md) for the small gain in edge agreement and loss in footprint overlap. Seek a dated rear close-up and a current interior survey before adding relief detail or revising the altar.
