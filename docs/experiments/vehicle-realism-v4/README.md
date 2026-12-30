# Fabia II geometry trials

[Rebuild and tests](../../../tools/vehicle-v4/) · [Per-feature measurements](scores.json) · [V3 baseline](../vehicle-realism-v3/)

**Keep the subdivision body and constrain changes to the geometry of individual parts.** The selected Blender revision moves the handles, rubbing strips and side repeaters along the body, reshapes the grille and adds side walls, 6 mm panel recesses and inset glazing. The opaque clay comparison shows where V3 depended on paint to separate the panels. The new geometry still needs better lamp contours, bumper transitions and window corners.

![V3 above, constrained revision below, common Blender clay override](blender.jpg)

## Evidence and split

The fitting images are the [silver front](https://commons.wikimedia.org/wiki/File:Skoda_Fabia_front_20080612.jpg) and [yellow rear](https://commons.wikimedia.org/wiki/File:Skoda_Fabia_rear_20080524.jpg). The other two frames are the [yellow front](https://commons.wikimedia.org/wiki/File:Skoda_Fabia_front_20080524.jpg) and [silver rear](https://commons.wikimedia.org/wiki/File:Skoda_Fabia_rear_20080612.jpg), mirrored for consistent sides. Each pair comes from different dates and trims. We assume symmetry and shared body hard points. The observations are manual estimates, especially at rounded corners. The yellow car has different front optics.

The last two views were withheld from geometry fitting. They were inspected during model selection. They are not a blind test. Their camera fits use wheel centres, rim bounds and approximate glass corners. The same cameras apply to every candidate. The 19 front and 15 rear test points per pair cover handles, rub strips, mirror, repeater, lamps, grille and plates. Their mean Euclidean distance is measured in pixels at 920 px width. These points cannot establish full-panel curvature or factory accuracy. Small differences are well within click and camera uncertainty.

| Assembly trial | Fit front | Fit rear | Other front | Other rear |
| --- | ---: | ---: | ---: | ---: |
| V3 | 9.12 | 7.10 | 10.58 | 11.98 |
| Two-view triangulation | 7.35 | 4.67 | 9.36 | 10.39 |
| Photo landmark fit | 5.13 | 3.63 | 8.99 | 10.09 |
| Clay front plus real rear | 5.61 | 3.59 | 8.97 | 10.12 |
| Differentiable landmark rendering | 5.15 | 3.68 | 8.97 | 10.11 |
| Wider deformation with curvature penalty | 7.13 | 5.45 | 10.43 | 11.17 |
| Differentiable depth and normal rendering | 11.98 | 9.00 | 11.66 | 14.21 |
| **Constrained Blender revision** | **6.51** | **5.67** | **8.46** | **11.14** |

The unconstrained photo fit scored well but compressed the front plate to 487–493 mm across its two edges and stretched the rear plate to 541 mm. The selected revision retained 520 mm on both plates. The held-out front side-feature mean fell from 7.59 to 4.93 px and the rear from 13.50 to 11.70 px. Lamp corners stayed at 12.68 and 5.11 px respectively. The rear plate still misses by 16.21 px. The body and apertures were preserved deliberately. Most measured progress is in trim and grille placement.

![Two additional views of V3 above and the revised assembly below](compare.jpg)

## What the twelve approaches produced

1. **Procedural cross sections.** Rebuilt the cubic loft and checked evaluated Blender faces. Seven nonadjacent overlap candidates around the end caps and an abrupt ledge across the front ruled it out.
2. **Subdivision cage.** Rebuilt the original cage and refined V3 master. Both had zero nonadjacent overlaps in the same check. Rounded returns on the refined shell worked best.
3. **Photo calibration.** Fit 15 symmetric displacement fields from the original two views. Plate distortion demonstrates why deforming the whole assembly is risky.
4. **Multiple viewing angles.** Ray-cast each proposal from the fitted poses, the two reverse views and a high opposite oblique. The [full sheet](held.jpg) includes all eight assembly trials. Unlabelled shell and reconstruction trials lack homologous parts, so they have separate visual and physical checks.
5. **AI clay reference.** A single generated view drifted up to 6.76 px across 19 landmarks after resizing to the original frame. Substituting those clicks for the silver front gave nearly the same transfer error as real clicks. The clay helped identify missing panel depths.
6. **Depth and normal integration.** Back-projected the generated depth, then solved a sparse log-depth gradient problem with perspective rays. Scale and offset were fitted to the V3 shell. Median absolute depth disagreement with that shell went from 151 to 140 mm. Median normal disagreement was 30.9°. These are consistency diagnostics against the template. The rotated view exposes the missing surfaces.
7. **AI mesh initialization.** Ran [TripoSR](https://github.com/VAST-AI-Research/TripoSR) on the isolated photo and generated clay at 144³ extraction resolution on CPU. At 4 m length the largest photo component measured 2.65 m wide and 2.56 m tall, the clay one 2.56 m wide and 2.50 m tall. Rescaling all axes to a 4 × 1.89 × 1.498 m box including approximate mirror width left the wheels, roof and back malformed. These results apply to this checkpoint, pose and preprocessing.
8. **Differentiable rendering.** Tested both analytical Gaussian landmark images and a triangle renderer with perspective depth, face normals and visibility recomputed every step. After 40 Adam steps the robust depth term dropped from 0.1672 to 0.1621 m, while normal loss rose from 0.1942 to 0.1956 and every real-photo error increased. Rejected.
9. **Multi-view reconstruction.** Triangulated seven shared side features from the two real views using symmetry. Transferred the recovered positions to a regularized 3D deformation. The largest raw correction was 83 mm at the rear strip. This sparse reconstruction provides useful guides. It cannot recover unobserved panels.
10. **Agent critique and Blender revision.** Reviewing plain clay showed flush windows and door seams. Added real recessed openings and solved bounded part controls. A second render exposed slivers where the windscreen met the A-pillar. Corrected the cut, welded matching boundary keys for the returns and moved the centre pillar inwards. Re-extracted the landmark coordinates from the rebuilt assembly.
11. **Curvature-controlled surfacing.** Tested a deformation penalty and separately penalized third divided differences on 11 longitudinal bonnet cage curves. The latter moved controls up to 9.42 mm. The RMS third derivative of height on seven evaluated longitudinal sections rose from 2.915 to 3.000 m⁻². This check is sensitive to tessellation. Smoothing control points alone did not improve the evaluated surface.
12. **Hybrid reconstruction and editable topology.** Fitted a 9 × 5 × 5 cubic spline deformation from 6,161 compatible recovered samples to the existing quad cage. This template-based retopology produced an editable Blender master with no observed overlaps, but moved some controls by 34 mm and raised the same roughness measure to 3.056 m⁻². Retained as an experiment.

![Different surface constructions under identical views](surface.jpg)

![The single-view reconstruction breaks down when rotated](depth.jpg)

![Neural proposals after correcting overall dimensions](neural.jpg)

## Integration

The selected export has 367,023 triangles and 83 batched meshes. It exercised forward and reverse, both turns, stopping, braking and the existing equipment controls. Sampled wheel gaps remained 22.37 mm front and 44.50 mm rear. No paint, textures, Lab views or deployed defaults changed. The repository stores source, measurements and diagnostic inputs. Generated Blender and GLB binaries remain local.
