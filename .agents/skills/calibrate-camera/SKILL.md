---
name: calibrate-camera
description: Use when locating a photograph, panorama or video frame in a model, registering controls, fitting or diagnosing a camera, or producing reproducible photo versus WebGL or Cycles comparisons.
---

# Calibrate a comparison view

[World building](../world-building/SKILL.md) · [Shared work and releases](../world-building/SKILL.md#resume-or-share-work)

The result is a reproducible view of one physical state and an honest account of its uncertainty. Calibrate the [selected comparisons](../research-evidence/SKILL.md#selection-for-an-asset-or-world). A detail, another era or a scaffolded elevation can still supply useful supporting evidence. A matching screenshot alone cannot establish a camera.

## Camera record

Store `cameras.json` for the asset or reference the existing [place register](references/photo-lab.md#maintain-the-register) by stable ID. For a new register key entries by camera ID. Include `source`, `asset` (canonical ID), `frame` (named coordinate system and units), `width`, `aspect`, `status`, `pose` and, for a fit, `points` and `checks`. Record original dimensions, crop bounds, mask, shot time, lens corrections, door state and neighbours where relevant. Recheck a new crop even when aspect is unchanged.

- `unplaced` has a null pose. `estimated` stores an approximate position and lens without fitted controls. `fitted` has measured correspondences. An empty reserved set means there is no independent point check.
- With the Zborov convention, `pose` is `[x,height,z,yaw,pitch,verticalFov,shift,roll]` in local metres and degrees, with vertical shift as a fraction of height. Zero yaw looks down negative Z, positive yaw toward positive X, positive pitch up. Define any other frame explicitly. Preserve the original solver’s conventions.
- Points and reserved checks pair `[x,y,z,photoX,photoY]` in the declared local frame and pixels from the top left at the registered width. Store counts, mean Euclidean pixel error as a percentage of full width for each set separately, and any withheld coordinates absent from the runtime register in the review.

## Check a feature away from the fit

Hold the camera fixed. Pick an unmarked feature such as a sill, cornice or step. Compare its position with the source at the recorded image size. Trace a span, silhouette or neighbouring level as well as the point. Repeat from another station. Check whether the discrepancy follows one feature, a depth plane or the entire frame. Test camera and geometry changes separately. A wrong count or a blocked passage can be established without another fit.

For example, [WM-192132](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-192132) at the [Košice round 70 revision](../../../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/reviews/checkpoint-70.md) fits nine marks at 0.49% of width. The lower glass edge immediately left of the porch is near row 1,638 in the 2,560 × 1,920 source. The model projects it near 1,781. WM-25282218 shows the same direction of error. Test the wall plane and height before treating a pixel offset as a dimension.

Use working notes for exploratory measurements. Keep them out of the fit and distinguish them from reserved checks. Add a camera to the maintained register only for a lasting comparison.

## Transfer a landmark camera to a world

For every placed landmark, resolve all camera matches for its compatible physical state. Key the view by asset, placement and camera ID. Preserve the source, date limits, crop, mask, lens, roll, aspect and reserved checks. Keep one canonical fit. Store additional world views such as a street panorama with the world.

Map the eye, orientation and controls from the registered frame through the actual placement into the visitor frame. Apply a shared survey transform only once. Verify the projection against fixed landmarks. Flag an unsupported state, missing transform or obstructed view explicitly. Keep the original fit intact while diagnosing the discrepancy.

For a [world review](../assemble-world/SKILL.md), choose informative views from this set and compare the actual visitor render with neighbours, terrain and ordinary visibility enabled. Record the build, station, settings, source and result. A fitted view in the Lab establishes neither a comparison nor a pass in the world.

## Interior checks

Keep outer width and internal clear span separate. A measured plan and section, or spans along and across the room with a height control, help fix scale. Otherwise state relative dimensions. Check the shell with permanent points at several depths, including aisle axis, pier centres, springing and termination. Fit the reverse view independently with the shell held fixed. Reserve corners or arch peaks for checking. Report discrepancies in pixels and as a fraction of image width. Revisit lens assumptions before changing the building. Movable furniture is a poor structural control.

## Evidence of a usable fit

Use a consistent shell, survey anchors, horizon and converging lines. The [Photo Lab controls](references/photo-lab.md#match-a-photograph) support placing, aiming, pairing points and fitting. For this solver seek six or more permanent features distributed across depth, height and image area. Keep some marks out of the fit. Confirm plausible eye height and station in plan and section. Reject a photographer in the wall or underground. Inspect residual direction and an opposing angle with geometry fixed.

For browser fits export accepted values. Prešov has a [local fit procedure](../../../places/sk/localities/presov/README.md#camera-measurements). See [Košice](references/photo-lab.md#košice) for refitted native measurements and [heritage studies](references/heritage.md) for Rákóczi, the belfry and St John. Tie the view to the exact state used. Preserve stable links when moving between towns.

Manually inspect unmarked output, full source, side-by-side, wipe and overlay where relevant. Compare at the same resolution, aspect, lens, visible context, lighting assumptions and door state across iterations. Keep separate [matched offline outputs](references/photo-lab.md#render-matched-views). M02 fits the tower closely yet misplaces the neighbouring chapel. Report that discrepancy even with low residuals. Keep the [visual judgment](../review-reconstruction/SKILL.md) separate from calibration and [publish accepted changes](../publish-world/SKILL.md).
