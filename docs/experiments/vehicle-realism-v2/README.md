# Vehicle realism v2

**In progress · First vehicle — five-door Volkswagen Golf VI 77TSI.** Build a new exterior from scratch. Keep the old Golf available as a control and reuse the parts of the pipeline that earn their place. E03 has a measured construction shell. The production model remains V1.

[Plan](plan.md) · [Working log](log.md) · [Decisions](decisions.md) · [Results](results.md) · [Comparison boards](comparisons/README.md) · [Tool inventory](tooling.md) · [V1 retrospective](../../retrospectives/vehicle-retrospective.md)

The question is whether the **same asset** looks right as it turns through a street, changes colour, opens its doors and catches moving reflections. A good fit to one photograph is insufficient. Keep evidence and inspection in the standard Lab. Keep modelling sources, scripts and test inputs reproducible outside it.

## Start here

1. Read the [last log entry](log.md) and [known failure cases](../../../assets/object/vehicle/golf/experiments.md). Check the [tool inventory](tooling.md) before reimplementing anything.
2. Start **E01** by identifying a consistent set of photographs and reserving a genuinely unseen view. In parallel establish a dimensioned, neutral v2 shell and verify round-trip scale and camera projection. Do not import the v1 body, deformation grids or photographic highlights as the starting surface.
3. Use one experiment ID across the log, results, decisions and boards. Write down the prediction and what would disprove it **before** rendering. Append the outcome even when a trial fails. At handoff leave a commit, exact command, remaining uncertainty and the next discriminating test.

## Proposed first milestone

A new dimensioned shell with both front corners, shown in neutral light and moving in the existing [modern street scene](../../../scenes/studies/living-streets/2026/scene.json). Compare against v1 at matched cameras and on the reserved angle. Keep the production asset intact during the experiment. The [plan](plan.md) separates this milestone from a finished, independently reviewed vehicle.
