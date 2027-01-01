# St Margaret · Portal, vestibule and chandelier

[Target](../../target.md) · [Previous entrance study](../entry/README.md) · [Fourteen-camera baseline](../base14/README.md) · [Camera records](stations.json) · [Portal observations](portal-checks.json) · [SHA-256 identities](manifest.json)

**Open against A2/C2.** Three independent reviewers each compared one original with both unmarked renders of the same frozen geometry. Their reports cover 12 camera–feature assignments and account for 105 local instance IDs including exclusions and obscured details. The other 11 cameras and the whole assembly still need fresh reviews. Realism is deferred.

| Camera and instance report | WebGL | Cycles | Fit mean / max | Extra mean / max | Main finding |
| --- | --- | --- | --- | --- | --- |
| [West portal](LM-MARG-08.md) | A2/C2 | A2/C2 | 0.161 / 0.422% | **0.716** / 0.955% | P01–04 reach A2/C2 where visible. Registration is open. The flanking base ends too early at left. Shadow hides the passage. |
| [Vestibule](LM-155.md) | A1/C2 | A1/C2 | 0.352 / 0.867% | 0.480 / 0.738% | P04, V02 and V03 reach A2/C2 on visible evidence. V01 fails at both returns. V04 and V05 miss the gestures and gaze. |
| [Vault and lamp](LM-154.md) | A1/C1 | A1/C1 | 0.165 / 0.402% | 0.454 / 0.617% | V01 loses the curved vault boundaries. V06 lacks the suspension eye, faces beneath the cups and flowers inside the scrolls. |

![Uncropped portal, vestibule and chandelier photos alongside WebGL and Cycles views](grid.webp)

Photographs [55](https://commons.wikimedia.org/wiki/File:Zborov11Slovakia55.JPG), [47](https://commons.wikimedia.org/wiki/File:Zborov11Slovakia47.JPG) and [48](https://commons.wikimedia.org/wiki/File:Zborov11Slovakia48.JPG) © Ing. Mgr. Jozef Kotulič, 5 August 2011, via Wikimedia Commons, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). All panels resized for comparison. No crops or warps. Reviews used the original dimensions. No reference pixels enter the model.

## What the measurements establish

Errors are percentages of source width. Each set must independently meet the 0.5% mean and 1% maximum limits. The mark sets constrain specific parts of a view. In LM-154 the twelve cups fit within 13 pixels, yet the right vault edge at x=3050 misses by roughly 740 pixels. The camera and both assigned features remain below target.

- **Portal.** The 17 fit marks and camera are unchanged. A reviewer marked six locations before inspecting the renders or station data. The two imposts repeat zero-based fit indices 5 and 6 and are excluded. Four observations remain on this same photo. The lower shelf ends are uncertain by about 8–10 px across and 5 px vertically. The board field corners are uncertain by 3–5 px.
- **Two edges at the board field.** The declared points use the frame corners behind the applied moulding. Substituting the front lip for these two model points gives 0.484 / 0.615%. The reviewer independently located the visible WebGL seam ends at (1303, 2670) and (1603, 2672). The lip is a useful diagnostic. The table retains the failed declared set. The separate portal file preserves both projections, measured pixels and repeated controls.
- **Vestibule.** All 13 observations and three earlier extra marks remain. The 3D points follow the rebuilt opening, glazing and rails. Independent horizontal and vertical scaling from the rounded thumbnail restores the missing row at 2421 × 2298. The [section test](../../../../../../../../../tests/parish-reconstruction.test.js) checks clearance and levels with both leaves folded and with the right leaf shut. This cannot verify real wall depth.
- **Lamp.** Twelve rim centres constrain a common circle with small variations in cup spacing, radius and height. The six upper lights and transverse arch helped initialise the pose. The lower assembly tilts about 1.1° from the rod. The rose, socket and pendant were excluded from final pose refinement. They informed development of the model. Neither interior has an unseen validation set.

Four trial cameras meet both limits on fit and exposed extra marks (LM-MARG-01, LM-153, LM-154 and LM-155). M02 meets the fit limits alone and lacks extra marks. The other nine miss at least one limit. These are development results only.

## Reproduce this freeze

Use the introducing commit, the repository lockfile, Node 24, Chromium, Python Playwright and Blender 4.3. Run at the repository root.

```sh
node tools/render-parish.mjs exports/parish
python3 tools/parish-webgl.py exports/parish LM-MARG-08 LM-155 LM-154
blender -b -t 4 -noaudio --factory-startup --python-exit-code 1 -P tools/parish-clay.py -- exports/parish LM-MARG-08 LM-155 LM-154
node --test tests/parish-reconstruction.test.js
```

The manifest identifies the uncompressed mesh, full 14-camera file, separate portal audit and the individual original and render files. The linked camera records are the three reviewed rows. Both renderers select the same rigid door poses from one isolated assembly. The village visitor model is unchanged.
