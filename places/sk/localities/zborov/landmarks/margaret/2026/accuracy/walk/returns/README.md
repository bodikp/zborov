# St Margaret · From the west tower to the side entrance

**Hold for the side walls and sanctuary.** Trial 19 looks coherent from the west street, the south approach and the centre aisle. Two oblique views raise questions about whether the inside of the church fits its outside. The Zborov visitor review remains open.

[Five fixed views across three revisions](changes.webp) · [Ten inspection positions in WebGL and Cycles](inspection.webp) · [Three churches with the original photographs](../../../../../../../../landmark-walkthrough.webp) · [Sources, camera poses, mesh hashes and render records](manifest.json)

## Where to look

| Camera | Independent development findings | Result of the changes |
| --- | --- | --- |
| [M02][M02] | [15](../M02-15.md) and [18](M02-18.md) · A1/C2. The west opening was behind a nearer wall. After the repair the square light read correctly but the upper slope remained too low. | Trial 19 raises the upper rake independently of the low hip and enlarges the terminal cross. |
| [M03][M03] | [15](M03-15.md) and [18](M03-18.md) · A1/C2. The setback, small doorway and stepped buttress returned. Excessive exposure of the turret remained. | The new north roof hides more of the stage. Check the joint from the north approach as well as the tower view. |
| [LM-MARG-31][31] and [LM-MARG-06][06] | [31 in trial 15](LM-MARG-31-15.md), [06 in trial 15](LM-MARG-06-15.md) and [31 in trial 18](LM-MARG-31-18.md) · A1/C2. The deeper recess and shallow landing read clearly in 18. The nearly level ground made the annex appear short at the far end. | Trial 19 follows the measured fall beside the annex and lowers the high wing light into the roof overlap. LM-MARG-07 still needs its far bay checked against the other two views. |
| [LM-153][153] | [15](../LM-153-15.md) · A1/C2. [18](LM-153-18.md) · **A2/C2 for the frame and ten feature groups** in both engines. | The raised gallery opening reveals the sanctuary arch. The pew banks, aisle, steps, rib pattern and open table base read correctly on axis. The left capital and near pew ends remain approximate. |

Trial 19 has an independent rough inspection by `zb_triage`, without new camera scores. From `gallery-soffit` compare the tall rectangular frames with the narrow pointed lights in `south-porch` and blank wing at `north-wall`. Check whether the mullions extend into the vault or below the sills. From `chancel-right` inspect the two triangular projections behind the lectern and where the ribs meet the smooth shell. Both renderers show these shapes. Confirm the cross-section before editing. The open approach does not validate the shut leaves in LM-155. The chapel study concerns the exterior seen beside the church.

## Evidence limits

The outlines follow the [mapped church footprint](../../../../../../geo/source.json) for way 51103422. The photos constrain the visible roof lines and openings. The hidden slopes and back of the frame remain inferred. Trial 15 had no comparison ground. Trial 18 used a simple apron. Trial 19 samples the 4 m bare-earth grid from [MP-182](../../../../../../survey.md), DMR 5.0 first cycle © ÚGKK SR, GKÚ Bratislava, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). At 12 m south and 16 m east in the parish frame the interpolated level lies about 0.32 m below the church datum. The diagnostic surface blends into estimated levels at thresholds and the lower chapel and stays below the church floor. The grid cannot establish individual riser heights.

The first three sources below are links only. The other two full photographs in the comparison are by Ing. Mgr. Jozef Kotulič, 5 August 2011, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), resized. Camera poses stayed fixed across the changes. Earlier fit and extra marks have been seen, and some mark positions describe earlier geometry. Do not infer fresh fit or independent withheld results from them. No material changes or full approval.

Run `node tools/parish-walk.mjs exports/parish-walk` at the corresponding geometry commit. Use `python3 tools/parish-webgl.py exports/parish-walk` and `blender -b -t 3 -noaudio --factory-startup --python-exit-code 1 -P tools/parish-clay.py -- exports/parish-walk` with the camera IDs appended. The manifest lists the views actually rendered in each trial. The regression suite traces foreground visibility from the native image positions through the new openings.

[M02]: https://www.zborov.sk/evt_image.php?img=8965&v=1779428873
[M03]: https://www.zborov.sk/evt_image.php?img=8966&v=1779428885
[31]: https://www.pamiatkynaslovensku.sk/zborov-kostol-sv-margity-antiochijskej-11-foto-viliam-mazanec-8-2012
[06]: https://commons.wikimedia.org/wiki/File:Zborov11Slovakia53.JPG
[153]: https://commons.wikimedia.org/wiki/File:Zborov11Slovakia49.JPG
