# St Nicholas · Prešov exterior and side aisles

**Hold for geometry.** The [14-view development grid](grid.webp) adds ten exterior positions and four interior positions to the [three earlier nave comparisons](../nave/walk/README.md) on the identical mesh. The first H05 view faces the wrong wall. [The south entrance study](south/README.md) corrects the direction and revisits H03 and D01. Keep it here as a record of a failed camera. The [visitor route](../../../../../../../landmark-walkthrough.md) and [accuracy target](../../target.md) remain open.

## What needs attention

| Position | Finding | Review status |
| --- | --- | --- |
| PO-S, E01, E02, E05, E06, E10, E11 | The tower, steep roofs and polygonal east end can be compared from the park and the street. Check roof breaks, corner supports and the height of each light across views. | Development views only |
| E07, E08, E15 | E08 shows a second low entrance past the first tall light. In the renders the repeated tall openings continue across it. The projected porch also narrows substantially. Verify the return from E07 and E15. Both poses have large discrepancies and lack separate check marks. | [E08 independent review](E08.md) · A1/C1 in WebGL and Cycles |
| H02, H03, H04 | Trace the side shrines and stalls, cross aisle, window reveals and vaults against H01, H07 and H09. H02 passes the fit marks alone. Its other marks miss by more than 3% of width. | Development views only |
| H05 | The lower row shows a blank north wall despite a fit error of only 1.36% on average. H03 and D01 place the paired doors and projecting screen on the south side. See the [revised south entrance and eight inspection views](south/README.md) for the corrected direction and the remaining conflicts. | [Independent diagnosis of the first pose](H05.md) · A1/C1 for framing in both engines. Three features remain open on this view. |

The comparison uses the opt-in church reconstruction. The town scene retains its earlier mesh. No new results are claimed on the reserved E12, E14 or H08 views. The gallery, tower and all visitor spaces still require a single frozen review. Realism is deferred.

## Sources and trial cameras

[Original metadata, geometry and render hashes](manifest.json) · [Camera poses and marks](controls.json) · [Per-point offsets](residuals.json)

All 14 originals match the archived source hashes. The 13 CC photographs appear in full, oriented and resized, under the licences shown below. E10 is linked only. The provisional marks and poses come from the earlier calibration study. PO-S uses its original site camera transformed with the church into local coordinates. Positions are east, up, south in metres. Pose angles are yaw, pitch, vertical field of view and roll in degrees, with a vertical frame shift before roll. Image marks are in native pixels. The other marks have been seen during development. No fresh withheld set is claimed. A dash means no separate marks.

| Source | Credit and licence | Fit mean / max % width | Other marks mean / max % width |
| --- | --- | ---: | ---: |
| [PO-S](https://commons.wikimedia.org/?curid=62103685) | Palickap · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 1.64 / 4.00 | 1.41 / 2.23 |
| [E01](https://commons.wikimedia.org/?curid=186115445) | Jozef Kotulič · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 1.83 / 3.42 | 5.20 / 7.29 |
| [E02](https://commons.wikimedia.org/?curid=186115449) | Jozef Kotulič · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 1.70 / 3.52 | 7.26 / 7.26 |
| [E05](https://commons.wikimedia.org/?curid=116626982) | Jozef Kotulič · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 0.85 / 2.69 | 0.94 / 1.22 |
| [E06](https://commons.wikimedia.org/?curid=148252323) | Ing. Mgr. Jozef Kotulič · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 1.67 / 5.36 | 1.72 / 3.27 |
| [E07](https://www.freemap.sk/#map=18/48.998329/21.240219&layers=X~I&show=gallery-viewer/547013) | \*Martin\* · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 3.62 / 9.98 | — |
| [E08](https://www.freemap.sk/#map=18/48.998358333333336/21.23973888888889&layers=X~I&show=gallery-viewer/730944) | Alderamín · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 2.63 / 5.51 | 9.64 / 9.64 |
| [E10](https://commons.wikimedia.org/?curid=538480) | Anna Regelsberger · Linked only | 0.97 / 1.51 | 3.67 / 3.81 |
| [E11](https://www.freemap.sk/#map=18/48.997787/21.239725&layers=X~I&show=gallery-viewer/547040) | \*Martin\* · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 1.56 / 3.15 | 2.40 / 2.41 |
| [E15](https://www.freemap.sk/#map=18/48.998287/21.240225&layers=X~I&show=gallery-viewer/565836) | Filip009 · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 6.49 / 15.98 | — |
| [H02](https://commons.wikimedia.org/?curid=186117493) | Jozef Kotulič · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 0.46 / 0.69 | 3.35 / 3.72 |
| [H03](https://commons.wikimedia.org/?curid=186117501) | Jozef Kotulič · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 1.06 / 2.07 | 6.02 / 6.53 |
| [H04](https://commons.wikimedia.org/?curid=153985172) | Jozef Kotulič · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 0.75 / 1.11 | 3.30 / 3.56 |
| [H05](https://commons.wikimedia.org/?curid=16524824) | Ing.Mgr.Jozef Kotulič · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 1.36 / 2.19 | 3.44 / 6.09 |

## Reproduce the first grid

Use the geometry commit in the manifest and the published controls below. Keep the controls available when using an earlier checkout.

```sh
d=exports/mikulas-route
node tools/mikulas-nave.mjs "$d" places/sk/localities/presov/landmarks/mikulas/2026/accuracy/route/controls.json 1024
set -- PO-S E01 E02 E05 E06 E07 E08 E10 E11 E15 H02 H03 H04 H05
python3 tools/parish-webgl.py "$d" "$@"
blender -b -t 3 -noaudio --factory-startup --python-exit-code 1 -P tools/parish-clay.py -- "$d" "$@"
```
