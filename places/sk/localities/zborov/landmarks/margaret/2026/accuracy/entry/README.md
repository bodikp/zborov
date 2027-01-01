# St Margaret · West entrance study

[Target](../../target.md) · [Earlier fourteen-camera result](../base14/README.md) · [Two station records and residuals](stations.json) · [SHA-256 identities](manifest.json)

**Open at A2/C2.** One independent reviewer per photograph inspected both neutral renderers. The covered subjects are the two frames, ten camera–feature assignments and 77 local instance IDs. Realism is deferred. This development round cannot stand in for the final fourteen cameras or a whole-assembly review.

| View and findings | WebGL | Cycles | Fit mean / max | Extra mean / max | Remaining problem |
| --- | --- | --- | --- | --- | --- |
| [West portal](LM-MARG-08.md) | A2/C2 | A2/C2 | 0.161 / 0.422% | None | P01–03 reach A2/C2 on exposed details. The inner rise and passage are hidden in shadow. |
| [Vestibule](LM-155.md) | A1/C2 | A1/C2 | 0.459 / 0.912% | 0.361 / 0.677% | Both shelves lose their outer posts. Check the lamp height, figures, stone profiles and rails. The render is one row short. |

![Photographs of both sides of the entrance beside their WebGL and Cycles geometry renders](grid.webp)

Photographs [55](https://commons.wikimedia.org/wiki/File:Zborov11Slovakia55.JPG) and [47](https://commons.wikimedia.org/wiki/File:Zborov11Slovakia47.JPG) © Ing. Mgr. Jozef Kotulič, 5 August 2011, via Wikimedia Commons, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). All panels resized to fit. No crops, realignment or source pixels in the model. The entrance mat outdoors and the visitor fall outside the target.

## Shared geometry

The isolated model restores the shared tower, nave, south annex and chapel from the baseline study. Both openings now have separate leaves. The west portal has opposed volutes, a stepped pedestal and finial, six boards and a continuous step face. The vestibule has a wider clear return, paired fanlight bars, a stone rise and a separate sill. The ordinary village keeps its existing geometry. Dimensions and hinge angles are estimates.

The [section test](../../../../../../../../../tests/parish-reconstruction.test.js) intersects both doorways with a clear volume from the paving to the nave. It spans 0.604 site units across the centre with both doors folded and 0.505 units on the open side with the right leaf closed. The closed inner doors block the same path. The approach, stone lip, sill and inner rise have distinct levels. This tests the model's internal consistency. The photographs cannot establish the actual wall depth or the usable width in metres. P04 stays open in both views.

Errors are percentages of frame width. The maximum and mean apply separately to each set. The vestibule retains all 13 fit observations, with five world points following the rebuilt crown, spring points and feet. The three extra marks were excluded from fitting but exposed in earlier work on the same image. The 960 × 911 thumbnail ratio gives 2421 × 2297 instead of the original 2421 × 2298. The exterior has 17 fit observations and no separate set. No new independent holdout is claimed.

Across all fourteen trial poses, five fall within limits on the available sets. Those are M02, LM-MARG-01, LM-MARG-08, LM-153 and LM-155. The other nine exceed at least one limit. Twelve cameras have no new visual verdict here.

## Reproduce the reviewed revision

Use the commit that introduced this record, Node 24 with the repository lockfile, Blender 4.3, Chromium and Python Playwright. Both renderers read one mesh and the same station set. The manifest hashes uncompressed geometry, the complete station file and each original and render. Run at the repository root.

```sh
node tools/render-parish.mjs exports/parish
python3 tools/parish-webgl.py exports/parish LM-MARG-08 LM-155
blender -b -t 4 -noaudio --factory-startup --python-exit-code 1 -P tools/parish-clay.py -- exports/parish LM-MARG-08 LM-155
node --test tests/parish-reconstruction.test.js
```

The Blender file contains all cameras. Use the script to select the matching door state and dimensions for each render. WebGL uses geometry normals and depth. Cycles uses a neutral occlusion material. Neither output assesses finishes.
