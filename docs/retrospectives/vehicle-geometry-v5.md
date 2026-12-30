# Vehicle geometry V5 retrospective

**Decision at [checkpoint 15](../experiments/vehicle-realism-v5/README.md#checkpoint-15--spokes-bolt-seats-and-wheel-transfer)** · Keep the editable construction, camera diagnostics and export checks. Leave all four vehicles in research. Before another round of component work, establish whether a single body can explain independent views of one car.

We tried to transfer the Fabia II reconstruction to the Golf VI, Octavia II liftback and Kodiaq Scout. We learned how to build and test parts more reliably than we learned how to recover the shape of a complete car. That distinction explains why a long series of measurable improvements still felt incremental.

[Original Golf retrospective](vehicle-retrospective.md) · [Evidence and intervention log](../experiments/vehicle-realism-v5/README.md) · [Reproduce V5](../../tools/vehicle-v5/README.md) · [Vehicle guidance](../../.agents/skills/world-building/assets.md#vehicles)

![Geometry review of the Fabia II and Golf VI above the Octavia II and Kodiaq Scout](vehicle-geometry-v5.jpg)

Read across each row. The Fabia’s rear bumper looks swollen and its lamp details are shallow. The Golf has an abrupt shoulder below the lamp and a thin lower bumper. The Octavia’s rear pillar and deck need another comparison against the same trim. The Scout still lacks the sharp divisions between the tail light elements. These are untextured exports in Fabia 4, Golf 3, Octavia 4 and winter 20. Only the last is a fit view. See the [photo register](../experiments/vehicle-realism-v5/README.md#evidence) and [winter shoot](../experiments/vehicle-realism-v5/README.md#checkpoint-7--kodiaq-scout-in-one-winter-shoot) for the matching sources.

## What the numbers establish

The target was a mean below 3 px in each fit photo and below 5 px in each withheld photo, plus major component errors below 5 px, all at 920 px wide. The body envelope had to be within 0.5% of intended dimensions. Motion, intersections and visual review from at least twelve additional angles were separate requirements. We measured geometry only.

These are per-photo means from the saved exports through commit `4d4b2b9f`. A check photo was excluded from a solve. Several informed later changes and no longer qualify as blind tests. Each row uses its own registered points. The rows cannot rank the cars by realism.

| Model and evidence | Fit means (px) | Check means (px) | What still fails |
|---|---|---|---|
| [Fabia II, standard](../experiments/vehicle-realism-v5/rear/fabia-errors.json) | 4.16 / 4.22 | 7.27 / 10.76 / 11.91 / 15.65 | Both fits and every check |
| [Fabia II, alternate dealer fit](../experiments/vehicle-realism-v5/dealer/fabia-errors.json) | 2.97 / 2.90 | 6.61 / 11.11 / 12.00 / 16.81 | Three checks got worse |
| [Golf VI](../experiments/vehicle-realism-v5/wheels/golf-errors.json) | 1.62 / 1.39 | 14.16 | Rear check, no independent front score |
| [Octavia II](../experiments/vehicle-realism-v5/wheels/octavia-errors.json) | 1.31 / 1.55 | 23.00 / 20.40 / 11.82 | All three checks |
| [Winter Scout on the original cameras](../experiments/vehicle-realism-v5/wheels/kodiaq-errors.json) | 9.21 / 7.94 | 21.85 / 31.89 / 9.90 | Different shoot and configuration |
| [Same winter Scout on its six winter cameras](../experiments/vehicle-realism-v5/wheels/winter-errors.json) | 2.06 / 1.31 / 1.14 / 0.92 | 3.54 / 3.60 | Component edges, including 13.32 px at the intake in frame 18 |

The winter series gave us the most useful comparison. Four angles show the same plate. Both profiles agree on trim and wheels, though their plates are unreadable. We changed the evidence, poses and fit together, so we cannot attribute the gain to any one of them. Frame 20 illustrates why the measurement matters. Its landmark mean was 0.92 px. The full glass mesh extended 20.03 px beyond a photographed boundary, but the [visible glass](../experiments/vehicle-realism-v5/panes/visible.json) missed by at most 4.33 px once the surrounding panels obscured part of the pane. Moving the entire pane by 20 px would have chased a hidden edge.

## Why we stalled

**We asked geometry to resolve contradictory observations.** In [six of eleven photo pairs](../experiments/vehicle-realism-v5/registration/pair-bounds.json), the frozen cameras and clicks could not meet both mean targets for shared physical points. This result depends on correspondence and symmetry. It does not identify the faulty camera or prove the mesh correct. On the grey Fabia rear, correcting one lamp click moved the mean from 15.65 to 15.17 px. [Refitting the camera](../experiments/vehicle-realism-v5/rear/rear-registration.json) from independent body and wheel features reduced it to 8.11 px without changing a vertex. That still missed the target.

**We reused construction points as evidence of accuracy.** In some seven-point views four lamp corners came from traces of the very image being scored. A corner can sit almost anywhere along its camera ray. A second view exposed errors in depth. An attempted [whole-front correction](../experiments/vehicle-realism-v5/review/field.jpg) compressed local directions by as much as 72% and pinched the grille. We rejected it.

**We improved what was easy to measure.** The old Scout wheel had ten spokes where the photo showed fifteen. Even its worst nearest-edge distance on one sampled ring was under 5 px. Measuring which parts of the ring were solid revealed 42.4% disagreement. Rebuilding the pattern reduced it to 8.7%. That is evidence about one ring in one fitted view. It says nothing about the roof or the rear lights.

![Earlier and revised wheel geometry for Scout, Golf and Octavia](../experiments/vehicle-realism-v5/wheels/wheels.jpg)

## What transferred

- **One editable body with separate moving parts.** Generate the leaf and surrounding panel from the same surface. Rebuild the glass, returns and attached trim together. The [Scout arch comparison](../experiments/vehicle-realism-v5/valance/rear-sections.png) shows the benefit of changing the quarter and rear door together. The opposite profile improved from 20.64 to 3.63 px mean error across ten heights, with one still off by 9.67 px.
- **A shared method with variant-specific geometry.** Twelve wheel castings across three cars had paired edges, positive signed volume and no detected nonadjacent triangle contacts. The Fabia originally used a seven-opening cover for both cars. [Checkpoint 17](../experiments/vehicle-realism-v5/fabia-wheels/fabia-wheels.jpg) split the silver car’s six-opening cover from the yellow car’s five-spoke alloy. The whole-car landmark errors stayed unchanged.
- **Testing the export separately from the source.** A bright wedge above a tyre turned out to be the cargo floor and lining protruding through the housing. Raising the floor caused 136 lining-to-hatch triangle contacts at rest. Shortening and moving the lining cleared those [specific pairs](../experiments/vehicle-realism-v5/valance/kodiaq-finish.rear.json). The driving test alone missed the problem. Other closed contacts remain unresolved. Discrete motion samples cannot certify continuous clearance.

## What would justify another push

Choose one exact vehicle with enough coverage to reserve genuinely unseen angles. Freeze the photos, calibration features and validation features before modelling. Compare the current cage with a different source of primary geometry, such as a rights-cleared mesh or multi-view reconstruction. Use the same cameras and a fixed effort budget for each. Record human interventions, visible failures and elapsed time alongside the errors.

Inspect unmarked clay at street distance, then use reflection bands and component sections to explain the defects. Advance the method only if it improves the whole car in fresh views while retaining usable openings and scene motion. If both approaches fail in the same place, revisit evidence and calibration before another detailing pass. Then try the winning method on the other three cars. V5 did not establish which alternative will win.
