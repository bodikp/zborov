# From a survey to a model decision

[World building](../../world-building/SKILL.md) · [Source IDs and downloads](../../../../research/maps/README.md) · [Zborov](../../../../places/sk/localities/zborov/periods.md) · [Košice](../../../../evidence/collections/kosice/README.md)

Start with a feature and an allowed error. For example, the position of a cathedral buttress needs much finer evidence than the balance of trees and roofs in a neighbourhood. Keep four questions separate. Does the source cover the place? What did it measure? Was the feature there in our period? How well does the model agree?

## What each layer can answer

| Evidence | Extract | Check before use |
| --- | --- | --- |
| Cadastral sheet, building register or survey vectors | Parcel divisions, footprint candidates, address history, ownership or use if expressly recorded | Legal boundary, eaves and wall base may all differ. Retain source feature ID, edition, scale and survey date. |
| Classified airborne LiDAR | Ground returns, discontinuities, roof planes, ridge and tree crown candidates | Check classification, point spacing, gaps, vegetation, scaffolding and acquisition strip. Airborne returns rarely resolve façades or interiors. |
| Bare terrain (DMR) | Slopes, road grade, water banks and ground around doors | Interpolation under buildings and bridges can invent a surface. Inspect profiles and adjacent returns. |
| Surface (DMP) | Top of visible roof, vegetation or equipment | Subtract compatible terrain for height above local ground. Identify the surface first. |
| Orthophoto | Roof outline, dormers, walls at ground, paving boundaries and tree crowns | Check acquisition, seams, displaced roofs, occlusion and shadows. Pixel size and positional accuracy are different. |
| Historical map or aerial | Earlier alignments, former structures, open ground, river changes | Record survey, update and print dates separately. A generalised building symbol gives presence at best. |
| Sentinel-2 L2A | Seasonal vegetation, open water, fields and broad change at neighbourhood scale | Red and near infrared bands B04 and B08 sample at 10 m. SCL samples at 20 m. Mixed pixels cannot locate a tree trunk, paving edge or roof detail. |
| Copernicus GLO-30 (MP-100) | Distant relief and skyline continuity | A coarse surface model that includes cover. Keep the local measured terrain authoritative inside its coverage. |

### Locate the data before downloading rasters

On 26 December 2026 we intersected **200 m squares** at the search centres below with official polygons MP-094, MP-095 and MP-166. MP-096 supplies dates for the entire first-cycle lot. These points are search aids, unsuitable as control points. The second-cycle footprint archive MP-175 listed neither 61 nor 62. Check MP-097 and the current MP-098 download table before switching cycles.

| Research window, longitude and latitude | First-cycle lot and scanning interval | Second-cycle index | Orthophoto sheets |
| --- | --- | --- | --- |
| Original cathedral search, 21.2576, 48.7202 | 35 Košice · 10–26 April 2021 | 61 Košice | KOSICE_5-9 |
| [Lab block](../../../../scenes/locations/kosice/cathedral-square/2026/README.md), 21.258198, 48.720281 | 35 Košice · 10–26 April 2021 | 61 Košice | KOSICE_5-9 |
| Village, 21.309299, 49.366253 | 37 Bardejov · 7 January–29 May 2022 | 62 Bardejov | BARDEJOV_2-3 and BARDEJOV_2-4 |

The 2023–25 report MP-165 gives a 15 cm delivered pixel and the eastern campaign year 2025. Record the local flight date from MP-168 or provider metadata before asserting a particular day. The [Košice roof study](../../../../places/sk/localities/kosice/cathedral-survey.md) now includes a terrain and surface cut, four plane fits and the 2025 RGB sheet. Zborov already has [resampled terrain and aerial measurements](../../../../places/sk/localities/zborov/survey.md) and a [reproducible parish roof comparison](../../../../places/sk/localities/zborov/landmarks/margaret/2026/reviews/parish-survey.md).

Download the three small index ZIPs from the [register](../../../../research/maps/README.md) to a working directory outside Git. With Python 3 and GDAL's osgeo bindings, run these commands from the repository root. The lookup uses each layer's own metric projection and keeps all intersecting sheets. Omit the half-width for point lookup. For large corridors split the area into smaller searches and inspect the combined footprints.

```sh
survey=/path/to/local/survey
python3 tools/survey-coverage.py 21.258198 48.720281 --half-width 100 \
  "$survey/prehlad_lokalit_lls_1_cyklus.zip" "$survey/prehlad_lokalit_lls_2_cyklus.zip" "$survey/klad_ml_ortofoto_shp.zip"
python3 tools/survey-coverage.py 21.309299 49.366253 --half-width 100 \
  "$survey/prehlad_lokalit_lls_1_cyklus.zip" "$survey/prehlad_lokalit_lls_2_cyklus.zip" "$survey/klad_ml_ortofoto_shp.zip"
```

GDAL 3.10.3 returned EPSG:8353 for the lot indexes and EPSG:5514 for the sheet index. The numbers can look almost identical. Use the proper Slovak transformation grids and independent controls for metric work. A default approximate transformation is sufficient only for locating data away from sheet boundaries. Check adjacent sheets when in doubt.

For point data, take the matching lot from the LAS footprint index for that cycle. Run the same search against the extracted shapefile, for example `python3 tools/survey-coverage.py 21.258198 48.720281 --half-width 100 "$survey/LOT35_las.shp"` for MP-184. Intersect the actual survey window with every returned polygon. Check invalid rings on a working copy and compare the intersection areas before and after repair. Record filenames and overlaps. [Three files cover both Košice windows](../../../../places/sk/localities/kosice/cathedral-survey.md#first-cycle-point-files). Their footprints establish where to look. Verify density, duplicate returns, classes, dates and strip offsets in the points before measuring.

## First block around the cathedral

For the existing block, resume from [what was measured](../../../../places/sk/localities/kosice/cathedral-survey.md) and [what is still missing](../../../../evidence/collections/kosice/README.md#acquire-next). The steps below describe how to start or repeat a survey.

1. **Acquire a small common extent.** In [MAPKA terrain export](https://zbgis.skgeodesy.sk/mapka/sk/teren/export) choose matching first-cycle products DMR 5.0, DMP 1.0 and classified points where available. Use the square plus a margin for interpolation. Request the same block of sheet KOSICE_5-9 (MP-164). Keep source data, world files and licences together outside both Git and the Lab. Record hashes, lot, product version, capture interval, cell size, point classes, no-data, horizontal and vertical CRS, units and permitted derivative use.
2. **Establish a frame.** Inspect headers with `gdalinfo` and a point-cloud reader. For S-JTSK03 east/north and Bpv height keep EPSG:8353 and the Bpv vertical reference explicit. Do not mix ellipsoidal heights with Bpv. Transform the orthophoto from its actual CRS. Fit stable ground controls distributed around the square. Reserve others on each side. Record origin, axes, rotation, vertical zero, transform pipeline and residuals. For a new metre frame one option is x = E − E₀, y = H − H₀, z = N₀ − N. Zborov already uses [its own transform](../../../../packages/world/atlas.js).
3. **Build the ground first.** Align DMR and DMP on the same extent, pixel centres, spacing, date basis and datum. Resample once, retain masks, and leave voids unknown. Plot ground profiles across the entrances and along Hlavná. Compare clear paving with ground-class points, door thresholds and steps. Record local slope and uncertainty. Do not flatten the whole square to one entrance.
4. **Test the shell.** Calculate DMP minus DMR on jointly valid cells. Check near-zero differences on clear ground. Flag negative values and edge spikes. Separate roofs, trees, crosses and scaffolding using returns and the orthophoto. Fit each pitched plane to consistent roof returns, report count, spread and residuals, intersect planes for the ridge and compare eaves with ground sections. Avoid taking a single maximum as tower or ridge height. Keep the wall footprint separate from the overhang.
5. **Check independently.** Reserve a street elevation, independent returns and aerial control points. Report horizontal and vertical error in metres, roof overlap, masked area and named discrepancies. Compare residuals with the tolerance declared for the feature and the uncertainty of the source. Stop at an approximate envelope when the evidence cannot support finer work. Record failures. Where a product derives from the same scan, count one survey.
6. **Join the interior cautiously.** Use a measured post-1896 plan and section, or controlled interior survey. Tie doors and identifiable windows to the exterior, solve both nave directions and test a third angle. Compare floor, springing, vault crown and roof independently. Airborne roof height cannot supply the vault thickness, organ loft floor or crypt depth. Keep missing dimensions open in the [period file](../../../../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/brief.md).

For a historical sheet, keep the original unwarped scan reference, scale and legend. Start with a similarity transform. Move to affine only when the sheet and held-out residuals justify it. Use surviving ground corners, never a moved fountain or a rebuilt spire. Store control pairs, held-out distances, local distortion and a confidence band. Resolve changes by dated records. A 1950s mosaic may combine several flight years. Modern grade, rail lines or flood defences need explicit continuity evidence before being carried backwards.

## A satellite check we can repeat

Both towns fall on Sentinel-2 tile 34UEV. The cathedral counts below use the original search centre. The [block record](../../../../scenes/locations/kosice/cathedral-square/2026/README.md) gives a smaller sample at the model centre. We sampled the same two summer scenes at both centres. These are **pixel counts in the Level-2A scene classification**, a coarse check on how much vegetation a neighbourhood should suggest. The counts do not measure canopy area, individual trees or change in land use.

| Centre | Scene | Top-left column, row | Class 4 vegetation | Class 5 non-vegetated | Class 2 dark or shadow | Class 4 share of all 2,601 cells |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Cathedral | MP-177 · 2 July 2025 | 923, 5156 | 331 | 2267 | 3 | 12.7% |
| Cathedral | MP-178 · 13 August 2025 | 923, 5156 | 343 | 2254 | 4 | 13.2% |
| Village | MP-177 · 2 July 2025 | 1098, 1565 | 2048 | 553 | 0 | 78.7% |
| Village | MP-178 · 13 August 2025 | 1098, 1565 | 2152 | 449 | 0 | 82.7% |

Contains modified Copernicus Sentinel data (2025). Download the `assets.scl.href` GeoTIFFs named by the two [STAC records](../../../../research/maps/README.md#shared-survey-indexes-and-satellite-scenes). Save each under the item ID below. Both are EPSG:32634. The script counts a native 51 × 51 window centred on the containing pixel, 1,020 m per side. Indices are zero-based. The four samples contained no cloud or no-data classes.

```sh
july="$survey/S2C_34UEV_20250702_0_L2A.tif"
august="$survey/S2B_34UEV_20250813_1_L2A.tif"
python3 tools/sentinel-window.py 21.2576 48.7202 "$july" "$august"
python3 tools/sentinel-window.py 21.309299 49.366253 "$july" "$august"
```

Use this result to check whether the two scenes feel implausibly alike from above. Share species geometry. Select density, gardens and tree placement locally. At 11 × 11 pixels the village vegetation counts change to 73 and 81 out of 121. Always record window and denominator. For seasonal work add leaf-off observations, match acquisition season across years, mask invalid, cloud, cirrus, snow and shadow classes, and compare only common clear areas. For a vegetation index apply the product's reflectance offsets and scales once before computing (B08 − B04) / (B08 + B04). Mask zero denominators. Confirm apparent changes on a dated aerial or ground photo before altering a model.
