# Reconstruct a landmark

[World building](SKILL.md) · [Asset records](layout.md#asset-brief) · [Construction examples](assets.md#landmarks) · [Landmark judge](review.md#landmark-judge-v2)

**One shared model should explain the same physical place at the agreed date, from the widest promised view to the closest detail.** A visitor who walks through a door should arrive in the room the exterior implies.

Choose the goal that needs work. The target defines success. The techniques below are options. Combine them, or change approach when a different observation would settle the question. A study can answer one question while the landmark remains unfinished.

## Know what the evidence can establish

**Explain which features define this place, what changed and what remains unknown.** Start with [place discovery](discovery.md#discover-a-place-and-era), existing assets, surveys, fits and reviews. Inspect originals. Record source IDs, provenance, dates, rights, resolution, uncertainty and contradictions in the [existing records](discovery.md#selection-for-an-asset-or-world).

| Question | Evidence and techniques to consider |
| --- | --- |
| What stood here at this date? | Compare dated photographs, historical plans and alteration records. Separate surviving fabric from replacements and temporary works. |
| What fixes scale and shape? | Check dimensions and endpoints against measured plans, sections, elevations, surveys, scans and LiDAR. Test distorted drawings against a second span. |
| How do the spaces connect? | Seek photographs from every side, above the roof and in both directions through each interior. Look for drone or walking footage, including YouTube and local archives. Index each useful continuous shot under its source with times, cuts and visibility. |
| What distinguishes this instance? | Locate close-ups in wider views. Seek an oblique or reverse view for relief, depth, attachments and exceptions to repetition. |

Reserve independent evidence before tuning. Crops, generated guides and neighbouring frames in one shot share evidence. Distinguish within-shot checks from independent validation. If a reserved photo changes the build, record that use and seek a fresh check.

## Give every requirement a visible test

**A reviewer should be able to judge the landmark from its target and evidence.** Propose `target.md` beside [`brief.md`](layout.md#asset-brief) after discovery. Link it from the brief and agree the target with the user before modelling. Keep existing checklist IDs, decisions and higher goals when defining a milestone. Agree scope changes explicitly.

- Specify the physical state, included spaces, access, fixed fittings, surroundings, exclusions, viewing distances, required renderers, registration tolerances and independent checks. Name the unresolved evidence.
- Set [accuracy, realism and coverage](SKILL.md#quality-goals) for the landmark, required cameras and feature instances. Use defaults with explicit exceptions. A geometry milestone might require A2/C2 with R deferred. Preserve any stricter agreed targets.
- Map each in-scope area to wide views. Include elevations, corners, roof, interiors, levels, entrances from both sides and reverse views where applicable. Add detail cameras wherever the wide views cannot resolve a check.
- Use `evidence.json` and `cameras.json` to link stable camera IDs to originals, scale, evidence role and state. Map each feature and instance ID to all required cameras and the checks each view supports. Derive the camera checklists from this mapping.

For example, a north portal could have these checks. Left and right are as seen from the square.

| Instance | N01 · street view | N02 · close oblique | N03 · interior reverse |
| --- | --- | --- | --- |
| P01.L · Left pinnacle | Position and height | Stepped base, tip and attachment | — |
| P01.R · Right pinnacle | Position and height | Broken tip, setback and attachment | — |
| D01 · Door opening | Position and clear width | Reveal depth and threshold | Same passage, floor level and swing |

A dash means the target assigns no check in that view. If the agreed goal is A2/C2 for each instance, a good street match still leaves both attachments to be judged in N02. These three cameras cover three instances in seven assignments.

Every required camera needs a source and checks. Every promised instance needs a decisive view at its intended scale. If a check has no usable view, name the evidence needed and keep it open. Count unique features, instances and camera assignments separately.

## Separate camera error from shape error

**Establish a common frame and trustworthy views before committing to detail.** Explain which dimensions are **measured**, which traits are **observed**, which values are **estimated** and which hidden forms are **inferred**. Link important parameters to the evidence and its limits. Tie inside and outside to shared controls. State when only relative scale is known.

**Techniques to consider**

- Start with a survey or simple shell. [Calibrate cameras](discovery.md#camera-calibration) with permanent marks spread across the frame, heights and depths. Check the crop, lens, horizon and physical station. Report fit and withheld errors separately, including the worst location. A withheld point still shares its photograph's camera.
- For overlapping photographs or a moving shot with parallax, try masked COLMAP or GLOMAP. Check track support, reprojection, verticals, trajectory jumps and sensitivity to focal length. A pivot can constrain rotation while leaving depth unknown. Reject unstable depth even when reprojection error is small. Keep shots separate until common controls support alignment.
- Track instance masks across views, associate them with supported 3D points and fit planes to individual faces. Fit a profile or primitive and predict its appearance in views excluded from that fit. A clock rim can verify a circle while leaving the surrounding carving untested.
- Where available, [SceneAnything](https://research.nvidia.com/labs/rtr/project/sceneanything/) techniques such as Lyra 2 camera, depth and Gaussian priors can suggest surfaces and component locations. Check them against independent dimensions and views. Record what ran, what failed and which results actually informed construction.

If several unrelated parts shift together, test the camera with the model fixed. If the same part fails from different stations, test its geometry with the cameras fixed. Check a feature away from the controls. In [Košice](../../../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/retrospective.md), a camera passed both error limits yet placed the top step over 90 pixels too low. It had no ground-level controls.

Use accepted measurements to constrain the model. For example, drive pier spacing from a scaled plan and test the resulting sightlines from the opposite aisle. Preserve the original fit and recheck affected views after changing a shared anchor.

## Make the parts agree in three dimensions

**The same assembly should hold together from matched and unfamiliar angles.** Inspect neutral, texture-free geometry at the intended distances. Establish overall proportions first. Before repeating a bay, verify its profile, joins and any local exceptions.

**Techniques to consider**

- Constrain footprint, roof breaks, floor heights and structural grid together. Use procedural bays, openings, ribs and stairs with explicit exceptions. Inspect sections, cutaways and sightlines. Walk through shared openings and look back.
- Treat a complex portal, statue, altar or organ as a smaller reconstruction within the landmark. Give it linked subfeatures, local evidence and close cameras. Combine reusable profiles with bespoke Blender geometry. Check its supports, clearances and depth in the parent assembly.
- Compare the original with the unmarked [matched render](assets.md#render-matched-views). Use overlays, silhouettes and edge differences to locate errors. Render depth and normals from the registered mesh when useful. Inspect local mismatches, counts, negative spaces and returns even when the outline agrees. If generating a clay guide, request one aligned output per original, preserve the crop, check fixed points and mark occlusions. Judge geometry against the original. Generated surfaces supply no new evidence.

During development, review changed views and likely regressions. Compare the same views before and after a change. Test a second angle before adopting a fix. If the same defect persists, isolate one component and try a different measurement or construction technique.

## Decide whether the landmark passes

### Geometry milestone

Freeze one model revision, camera register and output settings. Follow [Landmark judge v2](review.md#landmark-judge-v2). Give each required camera **one independent review** covering the full view, each required output and all assigned features together. Score the camera and every assigned feature on each active axis. Cite each instance and any exceptions. Include fresh checks of reserved views at the agreed time.

Provide a comparison grid with one row per required camera, original and neutral render side by side. Label IDs, revision, fit status and gaps. Respect [publication rights](layout.md#publication-boundaries). Where images cannot be shared, give source IDs and permitted locators. Review the full-size pairs before deciding.

Keep scores, reasons and gaps in the [review](review.md#asset-review-record). Reconcile it against the target in both directions. Inspect omissions beyond the checklist. A required part visible in the source but absent from the model fails. An obscured or unverified requirement stays open. Resolve conflicting views of the same instance. Never average away a failure.

**Accept the milestone only when all three conditions hold.**

- Every required match meets the agreed registration limits. Estimated or missing views stay open.
- Every required camera, feature and instance meets its active targets across all assigned checks.
- An independent reviewer confirms that the shared assembly meets the overall targets, including connections between views and spaces.

### Realism milestone

Material studies can proceed separately. Keep the approved geometry available in neutral clay. Test [finishes](photorealism.md), wear, light, reflections and contact at the promised scales and in each required renderer. Recheck accuracy and coverage after integration. Reopen affected findings if displacement, glazing or lighting changes the apparent shape. Apply the same final review to the finished model, including realism at the agreed level.
