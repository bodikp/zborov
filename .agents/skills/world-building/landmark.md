# Reconstruct a landmark

[World building](SKILL.md) · [Asset records](layout.md#asset-brief) · [Construction examples](assets.md#landmarks) · [Landmark judge](review.md#landmark-judge-v2)

**One shared model should explain the same physical place at the agreed date, from the widest promised view to the closest detail.** A visitor who walks through a door should arrive in the room the exterior implies.

**Choose any modelling order.** Geometry, camera fitting, individual details and materials can proceed in parallel or in any sequence. The agreed target and final validation determine acceptance. The techniques below are optional.

## Give every requirement a visible test

Create or update `target.md` beside [`brief.md`](layout.md#asset-brief) and link it from the brief. Propose the scope, ARC targets and camera-to-feature map for user agreement. Keep existing checklist IDs and stricter goals. Record agreed changes and preserve earlier decisions.

- **Scope** covers the physical state, spaces, access, fixed fittings, surroundings, exclusions, viewing distances, required renderers, registration tolerances and independent evidence.
- **[ARC targets](SKILL.md#quality-goals)** specify accuracy (A), realism (R) and coverage (C) independently for the whole landmark, every required camera, feature and instance. Use levels 1–3 with explicit defaults and exceptions. Mark deferred axes. For example, A2/C2 with R deferred leaves realism open.
- **Required cameras** have stable IDs linked to exact original photos or frames, scale, state and evidence role in `evidence.json` and `cameras.json`. Cover each in-scope area with wide views, including applicable elevations, corners, roofs, interiors, levels, both sides of entrances and reverse views. Include close-ups for checks the wide views cannot resolve.
- **Required features** have stable IDs, including distinct instances and exceptions. Map each to every camera required to judge it and specify what that view must show. Derive each camera’s checklist from the same mapping. Every camera needs checks and every check needs a decisive view at the intended scale. Record gaps explicitly.

For example, a north portal could have these checks. Left and right are as seen from the square.

| Instance | N01 · street view | N02 · close oblique | N03 · interior reverse |
| --- | --- | --- | --- |
| P01.L · Left pinnacle | Position and height | Stepped base, tip and attachment | — |
| P01.R · Right pinnacle | Position and height | Broken tip, setback and attachment | — |
| D01 · Door opening | Position and clear width | Reveal depth and threshold | Same passage, floor level and swing |

A dash means no check is assigned. Three cameras cover three instances in seven assignments. A good street match leaves both attachments to be judged in N02. Keep counts of unique features, instances and assignments separate.

## Decide whether the landmark passes

**Final validation applies to one frozen model revision, camera register and set of output settings.** Development reviews may cover any subset. Only fresh results for the frozen candidate count toward acceptance.

1. **Verify registration and evidence.** Check each required camera against its tolerances. Report fit and withheld errors separately, including the worst location. Distinguish withheld marks from independent views. Document source IDs, dates, rights, uncertainty and any exposure during tuning. A crop, generated guide or adjacent frame cannot substitute for independent evidence.
2. **Inspect every required view.** Provide a labelled comparison grid with one row per camera, original and neutral render side by side. Show fit status, revision and gaps. Respect [publication rights](layout.md#publication-boundaries). Use permitted locators for restricted images. Judge full-size outputs against originals.
3. **Score the camera and all assigned features together.** Use [one independent review per required camera](review.md#landmark-judge-v2), covering every required renderer. Record target and achieved ARC on each active axis for the camera and each assigned feature, with instance-specific findings. Include reserved views. Inspect the full frame for omissions beyond the checklist.
4. **Reconcile the [review](review.md#asset-review-record) with the target.** Check assignments in both directions and resolve conflicting views of the same part. A required part visible in the source but absent from the model fails. Missing or estimated matches, hidden requirements and unverified claims stay open. Record unsupported or deferred scores as `null` with reasons. Never average away a failure.
5. **Verify the shared assembly independently.** Judge proportions, supports, joins, depth, circulation and connections across views at the agreed distances. Assess geometry in neutral clay. When realism is active, also judge the finished outputs and verify that materials and lighting preserve accuracy and coverage.

**Pass only when** every required registration passes, every camera, feature and instance meets its active targets across all required checks, and an independent whole-model reviewer confirms the overall targets. Report any failed or open requirement and what would settle it. Approval covers only the axes reviewed.

## Optional techniques

Choose methods that help resolve the largest uncertainties. A study can answer one question while the landmark remains unfinished.

### Know what the evidence can establish

[Place discovery](discovery.md#discover-a-place-and-era), existing assets, surveys and reviews can reveal useful [sources](discovery.md#selection-for-an-asset-or-world). Distinguish measured dimensions, observed traits, estimated values and inferred forms. Reserve independent views and disclose any reuse for tuning.

| Question | Evidence and techniques to consider |
| --- | --- |
| What stood here at this date? | Compare dated photographs, historical plans and alteration records. Separate surviving fabric from replacements and temporary works. |
| What fixes scale and shape? | Check dimensions and endpoints against measured plans, sections, elevations, surveys, scans and LiDAR. Test distorted drawings against a second span. |
| How do the spaces connect? | Seek photographs from every side, above the roof and in both directions through each interior. Look for drone or walking footage, including YouTube and local archives. Index each useful continuous shot under its source with times, cuts and visibility. |
| What distinguishes this instance? | Locate close-ups in wider views. Seek an oblique or reverse view for relief, depth, attachments and exceptions to repetition. |

### Separate camera error from shape error

- [Calibrate cameras](discovery.md#camera-calibration) with permanent marks across depth, height and image area. If unrelated parts shift together, test the camera with geometry fixed. For a persistent local miss across views, test geometry with cameras fixed. In [Košice](../../../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/retrospective.md), a camera passed both error limits yet placed a step over 90 pixels too low. It had no ground-level controls.
- For overlapping photos or shots with parallax, try masked COLMAP or GLOMAP. Check track support, reprojection, verticals, trajectory jumps and focal sensitivity. A pivot can constrain rotation while leaving depth unknown. Separate shots need common controls for alignment.
- Track masks across views, associate them with 3D points and fit planes or profiles. Predict a detail in views excluded from that fit. A clock rim can support a circle while leaving the surrounding carving untested.
- [SceneAnything](https://research.nvidia.com/labs/rtr/project/sceneanything/) techniques such as Lyra 2 camera, depth and Gaussian priors can suggest surfaces and component locations. Cross-check independent dimensions and views. Record what ran, what failed and which results informed construction.

### Make the parts agree in three dimensions

- Tie footprint, roof, floors, exterior and interior to shared controls. State when only relative scale is known. Try procedural bays, ribs, openings and stairs with local exceptions. Inspect sections, cutaways, sightlines and both sides of openings.
- Treat a portal, statue, altar or organ as a smaller reconstruction with linked subfeatures, local evidence and close cameras. Combine reusable profiles with bespoke Blender geometry. Check supports and clearances in the parent assembly.
- Use [matched renders](assets.md#render-matched-views), overlays, silhouettes, edge differences, mesh depth and normals to locate discrepancies. For a generated clay guide, try one aligned output per original and check crop, fixed points and occlusions. Generated surfaces supply no new evidence.
- Compare [finishes](photorealism.md), wear, light, reflections and contact under different conditions. Neutral overrides help distinguish shape changes from shading. Isolate a recurring defect and try a different measurement or construction technique.
