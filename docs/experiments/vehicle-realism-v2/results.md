# Results and scorecard

## V1 control · 7992684a

These are saved Lab measurements, not new v2 runs. Lower RGB is better, in mean absolute channel levels out of 255 over the shared car area. IoU measures silhouette overlap. The original photographs and the cleaned derivative are different targets.

| View | RGB | IoU | Missing | Extra |
| --- | ---: | ---: | ---: | ---: |
| [White front](../../../apps/asset-lab/photos/LS-GOLF-5K-01-pixels.json) | 26.35 | 98.88% | 12,023 | 58,747 |
| [White rear](../../../apps/asset-lab/photos/LS-GOLF-5K-02-pixels.json) | 25.15 | 98.68% | 31,575 | 57,660 |
| [Grey profile, different car](../../../apps/asset-lab/photos/LS-GOLF-ROME-pixels.json) | 33.10 | 97.21% | 28,930 | 46,092 |

The [v1 log](../../../assets/object/vehicle/golf/experiments.md) records the original front near lamp at 20.37, far corner at 53.68 and grille at 27.28. At 4272 × 2856 use rectangles `x y width height` of `2156 1488 890 463`, `3754 1307 251 503` and `3046 1550 705 380` respectively. The AI-cleaned front scored 17.642 overall. Keep it separate.

## V2 · Construction trials

For each trial, append one row per view and split. Link the board, commands and machine-readable metrics. Compare control and candidate rerendered with identical inputs.

| ID / revision | View / split | Outline missing + extra, IoU | Edge median / p95 px | Shared pixels, RGB, count above 80 | Both lamps and grille | Reviewer / outcome |
| --- | --- | --- | --- | --- | --- | --- |

Record scale and wheel errors in mm, panel and glass offsets, surface continuity, moving highlights, motion and clearance failures, export size and runtime cost alongside the table. Report elapsed time per accepted change. Establish repeatability with repeated renders and a second trace before deciding what difference matters.

### E03 · Lab-size silhouette screening

Values give missing / extra pixels and IoU. Different grid from the native control. The [working log](log.md) records the cameras and commands. Opaque placeholder materials preclude a finish judgment.

| Trial | Front | Rear | Profile |
| --- | --- | --- | --- |
| B | 3944 / 7697 · 95.43% | 5850 / 13153 · 93.17% | 1963 / 7249 · 92.69% |
| C | 2098 / 4755 · 97.28% | 9366 / 3224 · 95.31% | 2214 / 2149 · 96.39% |
| D, camera trial | 2694 / 3308 · 97.60% | 7211 / 3221 · 96.11% | 2384 / 1666 · 96.64% |
| E | 2392 / 4424 · 97.29% | 5226 / 4168 · 96.51% | 2090 / 2363 · 96.32% |
| F | 1913 / 3637 · 97.78% | 5587 / 1620 · 97.30% | 2284 / 1976 · 96.47% |
| G | 2145 / 3823 · 97.62% | 5399 / 1572 · 97.38% | 2279 / 1906 · 96.53% |

G, four-sample Cycles at Lab size, uncontrolled placeholder materials. [Front](comparisons/E03g-front.jpg) shared 244743 px, MAE 38.875, 26596 over 80. [Rear](comparisons/E03g-rear.jpg) shared 259600 px, MAE 28.419, 24811 over 80. The profile used white paint against grey and has no valid colour comparison. Neither score establishes photographic accuracy.

| Trial | Front | Rear | Profile |
| --- | --- | --- | --- |
| H | 1991 / 3766 · 97.70% | 5070 / 1599 · 97.50% | 2095 / 1904 · 96.68% |
| I | 2023 / 3817 · 97.67% | 5262 / 1625 · 97.42% | 2220 / 1925 · 96.56% |
