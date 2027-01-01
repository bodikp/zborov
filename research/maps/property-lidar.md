# First-cycle LiDAR for residential assembly

The paired 1 m **ground** (DMR 5.0) and **surface** (DMP 1.0) grids cover every mapped ring in these surveys. Each CSV joins on the OpenStreetMap way ID. The grids cover 8,109,568 paired cells including surrounding land. This is evidence for the modern worlds. The first-cycle survey predates the 2025 orthophoto and the 2026 building inventory.

| Survey | Footprints with cells | No screening flag | Simple ridge candidates | Paired grid, columns × rows |
| --- | ---: | ---: | ---: | ---: |
| [Zborov](../../places/sk/localities/zborov/lidar.csv) | 1,718 | 1,518 | 549 | 1,857 × 2,176 |
| [Dlhá Lúka](../../places/sk/localities/dlha-luka/lidar.csv) | 1,031 | 857 | 314 | 1,343 × 2,688 |
| [Bardejov](../../places/sk/localities/bardejov/lidar.csv) | 250 | 225 | 43 | 512 × 896 |

The Bardejov table includes seven more rows marked `context` outside the counts. Its survey covers the centre and southern walk only. Counts refer to building polygons, including sheds, attached volumes and nonresidential structures. Even a clean sample can belong to a canopy or an older structure.

## Read a measurement

- `cells` counts cell centres strictly inside the mapped outline. `ground_*` measures bare earth in metres Bpv. `height_*` measures surface minus ground at each cell before taking percentiles. P95 is a high surface estimate. Use the original grid for a particular corner, verge or slope. A one-metre grid cannot locate individual steps, gates or property boundaries.
- `flags` marks fewer than 12 samples (`small`), median height below 2 m (`low`), negative P10, P95 over 20 m or a P95 to median gap above 5 m (`mixed`). Review these before using heights. A blank field means the test did not trigger.
- `ridge_deg` is an undirected bearing clockwise from EPSG:8353 grid north, modulo 180°. Convert to the local survey axes before use. `pitch_deg` is the candidate roof slope from horizontal. `fit_median_abs_m` is the median absolute residual. The extractor tries symmetric two-plane profiles along both rectangle axes with three offsets. It fits absolute surface elevation, requires at least 32 cells and both sides, and rejects a 90th percentile residual above 0.65 m. A blank fit leaves the roof unresolved. Preserve better evidence for hips, extensions and complex roofs.
- Do not copy a tree height from the highest cell near a building. Check the surrounding elevated patch, separation from the roof and the survey date. A raised patch outside a ring can indicate a missing building, a tree, or a mapping offset.

## A check in Dlhá Lúka

![Dlhá Lúka height above ground and mapped outlines](dlha-luka-lidar.png)

The 63 m square is rotated to the earlier aerial comparison. White polygons are DL-OSM-01. Way 70825480 has 102 cells, P95 of 9.23 m and a candidate 41° slope. Way 756875676 has 141 cells and P95 of 6.41 m. Its roof fit is unresolved.

The previously identified small grey roof at the bottom has no corresponding OSM ring. Checking the independently traced 2025 outline against the earlier laser survey gives 53 cells, median 2.93 m and P95 3.62 m. The four local X,Z corners in metres are (93.1736,513.0622), (92.9071,519.2617), (84.0306,519.1124) and (84.2944,513.0082). This supports a structure at that position. Its purpose and association with either neighbour remain unknown. The trace was used for this check only.

## Reproduce

Use Python 3 with NumPy, Pillow with libtiff, pyproj and Shapely 2. From the repo root, use an external directory for the cached ranges and derived grids.

```sh
python3 tools/extract-property-lidar.py /tmp/lls-cache /tmp/lls-output
for town in bardejov dlha-luka zborov; do
  diff -q "places/sk/localities/$town/lidar.csv" "/tmp/lls-output/$town.csv"
done
```

Use `--town dlha-luka` for one locality. The [extractor](../../tools/extract-property-lidar.py) reuses [the national archive reader](../../tools/dmr5.py). The [range manifest](../../tools/property-lidar-ranges.json) gives zero-based, half-open TIFF tile bounds and SHA-256 of the selected compressed tiles in row order. The two directory ranges and data bands total 249,710,000 bytes on a clean run. These are local integrity checks for these revisions. No entire national ZIP was downloaded or verified.

Each NPZ contains `dmr`, `dmp`, `x0`, `y0`. Index [row, column] has centre (x0 + column, y0 − row) in EPSG:8353. Ground and surface grid centres coincide to 0.2 mm. Use the extractor's `project(town)` on source survey metres. Zborov's visitor terrain uses a different frame. Keep the grids separate from any authored pavement or bridge heights.

## Cross-checks and limits

- Bilinear sampling at all 88 Bardejov ground controls agrees within 0.005 m. The enlarged cut includes the western edge. The earlier [surface table](../../places/sk/localities/bardejov/surface.csv) used a 0.75 m inset. Median absolute P95 difference on the 247 common rings is 0.06 m.
- In Zborov, 237,925 overlapping nodes of the older 4 m extended grid agree within 0.006 m after the registered transform. In Dlhá Lúka, the median absolute difference across 40,800 previously smoothed 2 m samples is 0.043 m. These checks establish registration against derivatives of the same survey.
- Of 78 [Zborov aerial ridge interpretations](../../places/sk/localities/zborov/geo/ridges25.json), 48 also have numeric candidates. All 48 chose the same axis within 3.2° using the local box X bearing of 90° minus box yaw in degrees and another 90° for Z. Both methods share footprint geometry. This checks axis selection on that subset only. Pitch needs independent review.

## Public sources and point-cloud availability

[MP-182, MP-183, MP-094, MP-096](README.md) © ÚGKK SR, GKÚ Bratislava, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). First-cycle lot 37, Bardejov, January–May 2022. Derived by clipping, registration, footprint sampling and fitting. Mapped geometry and derived building tables © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The small-roof check uses MP-167 © GKÚ Bratislava, NLC, CC BY 4.0.

The [LAS index matches](property-las-index.csv) give the percentage of the convex hull of all building vertices covered by each flight strip, including contextual rings. Strips overlap. The downloaded [MP-184 index](README.md) contains 17 distinct intersecting filenames in LOT37. The downloaded MP-175 second-cycle index has no overlapping lot. The two ZIP SHA-256 values are `15f7303c864af88cf97e7f7a5493d0f4a1a90fad84a9aa1a23cdc6d0fefa386f` and `eb3b691d47a05033dd69017233d57087adb53ef49ac9f344e6cfd5bdace69c80`.

The [publisher](https://www.gku.sk/gku/produkty-sluzby/na-stiahnutie/zbgis.html) offers classified cloud cuts up to 4 km² via [MAPKA Terén](https://zbgis.skgeodesy.sk/mapka/sk/teren/export) and offline delivery for larger batches. The export page repeatedly returned HTTP 503 from the extraction environment. No LAS or LAZ point records were retrieved. The 1 m products do not preserve return classifications.
