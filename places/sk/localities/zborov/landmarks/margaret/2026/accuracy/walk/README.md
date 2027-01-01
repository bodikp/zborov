# St Margaret · West doors, nave and sanctuary

**Open for texture work.** The latest independent route review found a clear path through the west doors and along the aisle in both renderers. From the position of the original photograph the gallery still hides too much of the sanctuary arch. The photographed view remains A1/C2. Check the gallery depth and lens height together before moving the sanctuary. The other exterior approaches and the full church still need a fresh check on one revision.

[Original, WebGL and Cycles at the same camera](grid.webp) · [13 stops in both renderers](route.webp) · [Camera, model and render records](manifest.json) · [Visitor route](../../../../../../../landmark-walkthrough.md)

## What changed

Each row links to two independent development reviews. The first compares LM-153 and all ten assigned feature groups. The second checks continuity from neighbouring positions. Each camera grade is the same in WebGL and Cycles. Realism is deferred.

| Trial | East from under the gallery | Visitor route | Decision |
| --- | --- | --- | --- |
| 12 · f057459 | [A1/C1](LM-153-12.md) | [9 stops](path-12.md) | The two sanctuary lights now penetrate the east wall. Three of the 14 visible left pew backs are missing. Looking back, the transverse arch disappears into the nave ceiling. |
| 14 · 6c22f42 | [A1/C2](LM-153-14.md) | [11 stops](path-14.md) | The wider middle altar tier, open tabernacle, ambo, side table, 14 left and 10 right pews and continuous arch restore the main arrangement. The pulpit misses the overlap with the pews. Seat backs have no seats and pews intersect the piers. |
| 15 · 6c90fd9 | [A1/C2](LM-153-15.md) | [13 stops](path-15.md) | A projecting pulpit desk, inferred side seats and shorter pew ends clear the piers. No major continuity error is visible along this route. Inspect the thickened western rib and the ends of two sanctuary ribs from below. The near pew caps remain heavy. |

## Limits of the evidence

At x ≈ 1235 the arch becomes visible at y ≈ 705 in the 2304 × 3072 photograph and y ≈ 743 in both trial 15 renders. The nearby boss ends around y ≈ 520 in all three. The fixed camera has twelve fit marks with mean and maximum errors of 0.381% and 0.778% of width. Four previously exposed checks give 0.402% and 0.586%. Those marks concentrate on the sanctuary and do little to constrain the gallery. They provide no fresh holdout.

The walk shows both sets of doors folded back. In [the other two photographs](../sculpture/evidence.json) LM-155 shows the inner pair closed and LM-MARG-08 shows the right outer leaf closed. Door motion and clearances remain unverified. The views back down the nave and outside the east wall check how the model connects. Their shapes still need direct photographic evidence. Preserve the [full target](../../target.md) and [earlier scores](../base14/README.md).

## Reproduce the comparisons

Use the trial commit in a separate checkout. The [manifest](manifest.json) records the full commit, mesh and station hashes, poses and output checksums. The PNG names in the reports refer to local exports. For trial 14 omit the two pier stops. For 12 also omit the two off-axis return stops.

```sh
d=exports/parish-walk
node tools/parish-walk.mjs "$d"
set -- LM-153 entry threshold under-gallery aisle pier-left pier-right front-pews sanctuary return return-left return-right west-door east-wall
python3 tools/parish-webgl.py "$d" "$@"
blender -b -t 3 -noaudio --factory-startup --python-exit-code 1 -P tools/parish-clay.py -- "$d" "$@"
```

[LM-153, Zborov11Slovakia49.JPG](https://commons.wikimedia.org/wiki/File:Zborov11Slovakia49.JPG) © Ing. Mgr. Jozef Kotulič, 5 August 2011, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The grid repeats the full photograph resized to 900 × 1200. The route contains only model renders.
