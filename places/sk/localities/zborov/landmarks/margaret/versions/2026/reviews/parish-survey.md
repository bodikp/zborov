# St Margaret and St Anne from above

[Church review](../review.md) · [Chapel review](../../../../chapel/versions/2026/review.md) · [Map register](../../../../../../../../../research/maps/README.md)

We checked the 2026 meshes against the 15 cm RGB sheet `BARDEJOV_2-3` from [MP-167](https://opendata.skgeodesy.sk/static/Ortofotomozaika_SR/3_cyklus_2023-2025/Ortofoto_2025_vychod_rgb_2.zip) (GKÚ, eastern Slovakia, 2025). The local flight day is unknown. The comparison measures where visible contrast falls near projected eaves. The same sheet informed modelling, so it cannot serve as independent validation.

| Building and way | At 7834dad | Revised | Second sample, before → after | Roof overlap with mapped footprint |
| --- | ---: | ---: | ---: | ---: |
| St Margaret · 51103422 | 98/228 (43.0%) | 177/297 (59.6%) | 96/228 → 183/297 | 0.725 → 0.783 |
| St Anne · 51103425 | 40/56 (71.4%) | 41/56 (73.2%) | 39/56 → 40/56 | 0.636 → 0.624 |

The first church revision dropped to 101/262 (38.5%). The side extensions visible from above and in LM-MARG-06, LM-MARG-07 and LM-MARG-31 were missing. Adding the low red-roofed entrance and attached bays changed the length and shape of the tested perimeter. The church still has mixed agreement. For the chapel, just one more sample matched. Its wider eaves reduced the intersection over union with the mapped building, which can describe a wall line. Keep that discrepancy visible. Median absolute offsets among detectable edges were 0.45 m on both revised buildings.

## Parish review based on `c664850`

After the buttress and roof return changes, St Margaret matches 177 of 301 samples (58.8%), down from 177 of 297 (59.6%). The repeat falls from 183 of 297 to 177 of 301. The perimeter changed and the north return remains unresolved. St Anne retains 41 of 56 and 40 of 56 on the repeat. Both median offsets remain 0.45 m. These figures refer to the public survey export. Recheck the separate archive-backed survey before a visitor release.

## Reproduce the check

Keep the original TIFF and matching world file outside Git and both sites. With the project dependencies installed, use Python with NumPy, Pillow, pyproj and Shapely 2.1 or later. Run from the repository root.

```sh
python3 tools/check-parish-roofs.py /path/to/sheet-directory
npm run check:world
```

The [checker](../../../../../../../../../tools/check-parish-roofs.py) exports the current 2026 faces, projects the visible roof perimeter and transforms the sheet origin from EPSG 5514 to the EPSG 8353 village grid. It samples at intervals of at most 0.48 m, at fractions 0.27 and 0.915 along each interval. Both passes use the same image. Each normal profile tests colour contrast across 0.60 m, attenuating distant and leafy edges. A weighted contrast above 47 and an offset of at most 0.61 m count as a match. Shadows, trees and parallax can all move the strongest edge.

The script verifies the emitted geometry hash, projected rings, primary metrics and packed samples, and secondary counts against the published [audit](../../../../../../../../../packages/world/geo/release/audit.json) and [review](../../../../../../../../../packages/world/geo/release/review.json). It writes no release files. We reproduced the previous signals first and confirmed the only changed survey poses were these two IDs in both the public and archive-backed exports. The full village check remains necessary for roads, other buildings, contacts and walkability.
