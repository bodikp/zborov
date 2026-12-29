# Vehicle realism v2 · Experiment plan

**First bet.** Build a dimensionally constrained Golf VI shell in Blender with an editable subdivision cage. Give the bonnet, fender, bumper, lamp and grille separate surfaces. Compare it with an independently sourced or reconstructed shell before detailing the cabin. V1 remains the control. Use [the working log](log.md) to record each alternative, including negative results.

## E01 · Establish evidence before fitting

- Follow [the specimen record](../../../assets/object/vehicle/golf/evidence.json). Confirm year, body code, five doors, trim, steering side, wheels, lamp option and facelift. Group by the actual car using plate, damage, location and sequence. Flag anything uncertain.
- Seek a walkaround of one stationary car, ideally with fixed focal length, diffuse light, a level horizon, overlapping front, rear and side arcs, elevated views, and close-ups of the grille and lamp returns. Look for factory section drawings, repair dimensions or measured scans. Record source, rights, capture conditions, dimensions and file hashes.
- Reserve an opposite oblique **before** fitting. A neighboring video frame is a weak test. Hold out an arc if the sequence is dense. Keep the white Australian front and rear as known fit views. The grey Rome car provides only a secondary shape check. If we only have those three, proceed with a provisional shape trial and leave independent validation open.
- Trace outer boundaries, wheel contacts, centres, glass, panel seams and lamp rails. Mark uncertainty, occlusion and actual transparency. Keep the original RGB. Test manual masks against assisted segmentation such as SAM 2, then review the gaps under mirrors and around tyres. Treat AI cleanup as a separate diagnostic.

## E02 · Calibrate and establish a clean control

Use metres, +X forward and +Y up in the Lab. Check length, width excluding mirrors, height, both tracks, overhangs and wheelbase against cited measurements. Verify scale, axes, winding, pivots and normals with a simple round trip through Blender, GLB and Three.js. Render a dimensioned shell with wheel centres and compare their projections before fitting any panels.

Estimate intrinsics from EXIF or known lens calibration. Test distortion using straight background lines. Fit camera extrinsics with wheel ellipses, measured landmarks and silhouettes. With enough overlapping photos, compare COLMAP or OpenMVG bundle adjustment with the existing solver. Check tracks on the car separately from the background, especially if the car moved. Align reconstruction scale using measured dimensions. Freeze cameras for geometry trials. Evaluate any camera revision as its own experiment against both meshes.

**Deliverable.** A reproducible camera and evidence manifest with splits, geometry controls, uncertainty and a v1 rerender. Measure repeat-render noise before selecting acceptance tolerances. Preserve raw renders before WebP encoding.

## E03 · Compare ways to build a new shell

Start with A. Select a challenger according to evidence and compute. Give each the same reference set and report time spent cleaning the result. Stop a path early if it cannot yield editable parts or usable rights.

| Approach | Experiment | What would justify continuing |
| --- | --- | --- |
| A · Blender subdivision | Build a mirrored half-body from measured cross-sections. Trace roof, beltline, wheel openings and corner sweep. Use curvature and moving stripe reflections to inspect continuity. | Smooth transitions and independent control over panel gaps and lamp depth. |
| B · CAD and section lofts | Use verified blueprints or scans with Bézier or NURBS sections. Compare longitudinal and transverse sections with A. Retopologize for runtime. | Better corner and glass curvature at comparable editing cost. |
| C · Licensed production mesh | Evaluate an exact-trim mesh with source history and rights to modify and distribute in a web world. Inspect scale, panel separation, underside, hidden surfaces and normals. | A measured head start after cleanup, retopology and rigging. Keep evaluation-only assets outside the repo. |
| D · Multi-view reconstruction | With one consistent capture, test masked photogrammetry, multi-view stereo or visual hulls. Compare learned correspondences from DUSt3R, MASt3R or VGGT with conventional tracks. | Reliable sections and camera poses on opaque surfaces. Reject floating glass, reflections and inconsistent scale. |
| E · Learned priors | Compare Depth Anything V2 with another depth or normal estimator. Try a single-image mesh proposal such as SAM 3D Objects or a multi-view generator for coarse form. | Improved independent landmarks after scale alignment. Mark invented surfaces and check trim separately. |
| F · Novel-view reconstruction | With dense captures try Gaussian splatting or a NeRF as a reference for unseen angles, then extract or trace sections. | Independent views reveal useful shape. A static capture alone cannot supply paint changes, opening doors and turning wheels. |

These are candidates, not installed dependencies. Check availability, model licences and GPU requirements before each trial. Start with existing CPU tools. Record whether an idea was evaluated on paper, run, or retained.

## E04 · Solve the hard corner first

Build both front corners in the new shell. Separate the bonnet lip, fender crown, bumper return, grille recess, slats, badge mounting, clear lens, gasket, dark housing, bowls and bulbs. Mirror the actual parts. Do not paint the far lamp dark or bake photographed highlights into the new base colour.

1. Test matte silhouettes and internal edges from every fit camera. Check near and far rails, exposed reflector width and grille slope separately. Use profile sections and alternating bright and dark strips to reveal pinches.
2. Compare solid dummy lenses with a clear outer shell and recessed bowls. Change one depth, bevel or optical property per run. Inspect normals, refraction, back faces and shadow leaks.
3. Rotate the car under fixed illumination, then rotate the light around a stationary car. Watch the highlights cross the lens and bonnet. Check in WebGL early. Compare a simplified runtime approximation against Cycles.
4. Have a reviewer inspect unlabeled A/B boards and error plots before seeing the averages. Record where the reviewer would change the model. Reveal the reserved angle only after selecting a candidate.

## E05 · Automate fitting where it buys accuracy

- Establish a cheap loop using the existing rasterizer, silhouette distance, landmarks, edge orientation, normals and depth. Optimize a small set of meaningful dimensions first. Cache camera rays and visible samples. Include the whole shell periodically to catch side effects.
- Compare finite differences and robust least squares with differentiable rendering. Try PyTorch3D for silhouettes, nvdiffrast for fast raster gradients, Mitsuba 3 for optical or material parameters, and nvdiffrec for joint mesh and material reconstruction with dense calibrated captures. Record GPU memory, time and export quality. Validate gradients on a known synthetic shape before trusting them.
- Fit pose, shape, material and illumination in separate passes. Penalize folded faces, lost symmetry, inconsistent panel gaps and movement of fixed dimensions. Attempt joint refinement only after single-variable controls. Compare runs with and without estimated depth.
- Keep a separate score for each camera and component. Use masks for occlusion, glass and highlights. Report full unmasked-in-car RGB too, so exclusions cannot hide a bad region. A low-res prediction is a screening result until rerendered from the mesh.

## E06 · Finish, moving parts and transfer

After the shell passes, test paint with neutral and metallic finishes, clearcoat roughness, glass thickness, rubber and chrome. Use neutral and street light, white and dark paint, and unseen lighting. Compare the same material across views before adding exposure controls. Test cabin visibility, right- and left-hand drive, seats, dash, door cards, jambs and seals. Preserve separate slots for paint, wheels, upholstery and lamps. People are out of scope.

Connect the winning body to the existing vehicle interface. Check doors, bonnet, hatch, steering, wheel spin, indicators, headlights, brake lights and wipers at rest and through motion. Try starts, slow turns, full lock, reversing, parking, braking, stopping and restarting in the existing modern scene. Check moving shadows, intersections, camera distances, triangle count, draw calls, texture memory and frame time on a phone and desktop. Consider LODs, instancing, compressed textures and simplified hidden parts after correctness.

Repeat the winning process on the Octavia estate with its own evidence. Record authoring hours, how much tooling transferred unchanged and the first failure. Use that result to decide whether to scale to more vehicles.

## Decision rules

Use the [scorecard](results.md). Accept a geometry change only when improvements exceed repeatability and annotation uncertainty, both front corners hold up, other calibrated views avoid meaningful regressions and the rig still works. Keep the same image grid and compare RGB on shared pixels. Report missing and extra pixels separately. Require an independent angle for generalization claims. A consumed holdout becomes a fit view if used to tune the next model.

After two trials with the same tradeoff, change the hypothesis or collect different evidence. If the new surface wins only with custom lighting or one camera, keep it provisional. Record failures before switching. A street-ready release and Level 3 require their own review.
