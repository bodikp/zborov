# Prešov · Visitor view along the nave

[Photo, WebGL and Cycles grid](grid.webp) · [Route](../../../../../../../../landmark-walkthrough.md) · [First comparison](../README.md) · [Frozen inputs and images](manifest.json)

**Hold for geometry.** The three views agree on the aisle and the general position of the cross beam. The north pulpit now leaves the St Joseph roundel in view. At the same time, the choir vault still loses its interlacing, the crown of the high altar reads as an open triangle and the seating extends into a gap on the right. These shapes matter from the pews.

| View | WebGL | Cycles | Independent finding |
| --- | --- | --- | --- |
| [H01](H01.md) | A1/C2 | A1/C2 | Check the gallery edge and last nave crossing. The paving bands, main arch and suspended rings read clearly. |
| [H07](H07.md) | A1/C2 | A1/C2 | The nave crossing is closer here. Behind the beam, the diamond chain breaks up and the lamp stops too high in projection. |
| [H09](H09.md) | A1/C2 | A1/C2 | Beam, Christ and attendants retain their positions. The south pier altar has a round head in place of shoulders. Two rises show beside the carpet where the model has three. |

H01 still suggests three rises. Keep the discrepancy open until an unambiguous angle shows the risers and landing. Check the two gallery views together before moving the gallery or the lamp. A camera error may explain some of the apparent vertical shift. H07 alone cannot settle the crossing visible in H01.

The revised assembly has straight pier heads, short rib returns, a shallower gallery edge, a smaller pulpit tied to its pier, open pew cheeks, chairs forward of the benches and flush, adjacent paving pieces. Rays from all three study eyes check the visible roundel and basket independently. Aisle and tread tests check clearances. The other visitor areas and the whole-building walk-through remain open.

## Scope and reproduction

Three fresh independent reviews used the original photos and 1400 px high development renders in both engines. All 26 camera–feature assignments are reported, including unresolved or obscured parts. Scores apply to these views only. Realism is deferred. The [photo sources](../evidence.json) and [credits and licences](../README.md#photo-credits) apply to the complete resized frames in this grid.

The [three poses](controls.json) retain the earlier camera parameters. The projection checks use the new pulpit rim coordinates against the same image marks. [Fit errors](residuals.json) increased despite clearing the roundel. The mean and maximum are 1.55% and 4.40% for H01, 1.39% and 4.24% for H07 and 2.03% and 6.44% for H09. The supplemental altar points have been exposed. All three cameras remain estimates with no withheld result.

Run from the repository root at the introducing commit.

```sh
node tools/mikulas-nave.mjs exports/mikulas places/sk/localities/presov/landmarks/mikulas/2026/accuracy/nave/walk/controls.json 1400
python3 tools/parish-webgl.py exports/mikulas H01 H07 H09
blender -b --factory-startup --python-exit-code 1 -P tools/parish-clay.py -- exports/mikulas H01 H07 H09
```
