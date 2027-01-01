# Dlhá Lúka · Bardejov

Dlhá Lúka is a neighbourhood of Bardejov in Bardejov district, Slovakia. The English label retains the Slovak name. The [2021 district table](../../../../evidence/collections/bardejov-district/coverage.csv) lists the parent city as SK0411519006. This rectangular study covers both sides of lower Kamenec and is not a cadastral boundary.

[Target](../../../../worlds/sk/dlha-luka/2026/target.md) · [World](../../../../worlds/sk/dlha-luka/2026/world.json) · [Review](../../../../worlds/sk/dlha-luka/2026/review.md) · [St Anne’s](landmarks/anna/2026/brief.md) · [Local sources](../../../../evidence/collections/dlha-luka/sources.json) · [National maps](../../../../research/maps/README.md)

[1 m LiDAR measurements by building](lidar.csv) · [Source grids, checks and limitations](../../../../research/maps/property-lidar.md)

## Which route reaches the church?

From Pánska, ways 1447721674, 1447721673 and 1447721672 lead to Dlhá. The bridge span in plan is about 22 m. The short offset by stop 4842294299 leads to Kostolná 57744268. Its two junctions with Hlavná are staggered. Crossing node 13469087363 and way 1468574906 lead to pavement 436930810. The western leg now crosses the verge from the assumed 3.6 m road half-width to the mapped footway junction. Its paving and kerb heights are inferred. MP-167 shows the zebra markings, western pavement and pale path by the church. DL-FM-511738 shows the belfry above the street in July 2023. The exact gate and the 2026 state need a contemporary check. No fitted cameras are available.

## Survey and reproduction

[Derived survey](survey.json) · [Reader](../../../../tools/dlha-luka.py) · [Composition](../../../../assets/scenes/dlha-luka.js)

Run `GTIFF_SRS_SOURCE=EPSG python3 tools/dlha-luka.py INPUT` using the files below. Keep source media outside the repository. The frame uses WGS84 origin 21.293 E, 49.3312 N with 72,700 m per longitude degree and 111,230 m per latitude degree. X points east and Z south. This local linear approximation and map alignment limit absolute precision. Heights near the walk use Bpv minus 286 m.

- **osm** is DL-OSM-01 from 28 December 2026. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The derived database retains way IDs. Discovery selected 1,030 building ways by vertex mean, including 473 tagged for Dlhá Lúka. Polygon intersection adds one southern edge building tagged for Bardejov. These are not parcel or dwelling counts. The ring gives the source plan in metres. The minimum rectangle faces a nearby street and the lot ID seeds L1 choices. One site, 70825723, uses the dedicated church. Road widths, vegetation types and frontage details are inferred.
- **2-5.tif, 2-6.tif and 3-6.tif** with matching TFW files are BARDEJOV sheets from MP-167. Ortofotomozaika SR 2025 © GKÚ Bratislava, NLC, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). MP-168 gives 12 August 2025 at frame 15_3012. The 15 cm mosaic in EPSG:5514 was sampled on a 1 m grid. Centre colour is an adjusted median and can include shade, neighbouring roofs or a tree. Green patches supply canopy candidates. No aerial pixels are included.
- **DMR.tif and DMP.tif** refer to the corresponding MP-182 and MP-183 JTSK03 rasters. © ÚGKK SR, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). MP-094 and MP-096 place the cut in Bardejov lot 37, 7 January through 29 May 2022. Read local TIFF tiles by byte ranges. Only the cut was decoded and checked. Complete national archive checksums were not verified. Bilinear reprojection from EPSG:8353 covers X −200 to 280 and Z −180 to 160 at 1 m. Smooth ground by 2.5 m sigma and retain every other sample as signed centimetres. The deck uses both bank heights. Local surface minus terrain informs 188 roof estimates via the 92nd percentile in a 6 × 6 m window. Canopy and prior alterations can bias this proxy. It does not measure eaves.
- **dl.tif** is [MP-100, N49 E021](https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N49_00_E021_00_DEM/Copernicus_DSM_COG_10_N49_00_E021_00_DEM.tif), sampled at 40 m for surrounding hills. Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA. The transition outside the walk approximates the difference between regional surface elevations and ground.

### SHA-256

The laser hashes cover the 480 × 340 little-endian Float32 reprojected cuts before smoothing or subtraction.

    DL-OSM-01 66b9e1000849cfa7fafb33f5b7eec83859e280332cdb1adfb8e142af99a0ea9b
    DMR cut   0c504f742b2a5c45593066c4c265e140e2a8c2d9673e1f39ca573d3eaecc7ce9
    DMP cut   052b3abf86070c548b4aa04d6f6105355f43040a61ca366bc868f0f45759a980
    2-5       6fa09a35ae33a29c4cb4ffe3b29f8117a6468660136bea12be1bab87041370fd
    2-6       aec02748faf733a6d0f66aa8a0734a8cea9947c3e2874b2eb449882162dcc401
    3-6       0f7b241fe006cfd962134d5ba435de0f496c84df9ed1dc57ed2ed9c62b49727e
    GLO-30    5a687404bf0bbbc0d3d9c5fc99eafb520a441d42605d856b25da7a1c86e6c185

## L1 assembly

Each of the 1,031 distinct building ways intersecting the frame has one assignment. The reader preserves whole rings. Way 1234309509 crosses the south limit at Z 1245.776 m. Only 43.6% of its area lies inside. MP-167 shows the long blue roof and western apron in the one-metre mosaic at columns 766–795 and rows 2515–2578. The shared secondary building approximates the offset outline with one rectangle. Its eave, pitch, openings and use in 2026 remain uncertain. A short extension of the road extract follows service ways 1234309507 and 1234309508 to I/77 way 368586939. This keeps the entrance connected outside the building frame without adding visitor access. The apron and full yard limits need separate verification.

The reader compares source rings with minimum rotated rectangles before rounding dimensions. No pair of source polygons overlaps by more than 0.01 m². There are 312 rectangle pairs above that threshold, including 32 above 1 m². The largest are 70825148 with 1447721671 (117.11 m²) and 70825233 with 70825645 (57.31 m²). These are potential conflicts in the L1 fit. Adjacent ways may belong to one property. Missing map features and complete edge parcels have no independent count. Of the selected ways, 882 carry only the generic building type `yes`.

Of 1,030 ordinary assignments, 929 use 16 shared house and service families. Another 100 use [secondary structures](../../../../assets/architecture/secondary.js), including apartments and buildings outside the catalogue dimensions. The remaining way 70825895 encloses spring node 10296912725. The pavilion, blue trim, hedge walk and birches draw on DL-FM-409444, DL-FM-511745 and MP-167. The frame, species and exact locations are estimates. See [local fits](frontage.json) for the roofs, shop and opposite house informed by DL-FM-511738. These are interpretations of earlier views. Business occupancy, use, storeys and colours remain uncertain.

Run `python3 tools/dlha-frontages.py` with Shapely 2 after updating the survey or local fits. The [generated table](inferred-frontages.json) adds 121 candidate frontages to 14 local layouts. The generator screens street alignment, building polygons, road clearances and earlier layouts. Placement uses shared gate, garden and driveway builders. The 135 plans include 353 garden plants. These are plausible public edges, with no cadastral or entrance survey. Check for paths ending short of doors or crossing neighbouring lots when changing templates. The terrain, stream bank and footbridge profiles remain estimates between measurements.

### Pánska and the churchyard

The [local fits](frontage.json) use metres in the survey frame. The 15 Kamenec rows give south coordinate, model water elevation and approximate half-width on DL-OSM-01 way 803031721. The centre follows the 191.72 m interval between Z −82.4 and 109.32. For the profile, compare the median of columns 354–360 of the unfiltered MP-182 cut at row 180 + Z, subtracting 286 m. At Z 31, 35 and 39 the sampled elevations are approximately −6.8, −7.2 and −7.5 m. MP-167 shows a transverse pale band and exposed gravel downstream. The model preserves the drop and varies the wet margin with the mosaic. The water surface sits above the smoothed terrain to clear its triangles. Neither source gives a summer 2026 water level or confirms a particular hydraulic structure.

The deck follows the mapped span between (145.90, 17.64) and (167.84, 18.56). The final two metres of each approach blend to the deck. Width, abutments, rails and surfacing are estimates. The MP-183 cross-section includes returns from objects above the deck.

MP-167 shows two rows of small crowns, a south path and a paved apron outside St Anne’s. The model places eleven shared rounded shrubs and turns the boundary along the pavement of way 436930810. The approach replaces the first leg of way 1500251589 where the two would overlap. The surveyed footway fork anchors the fit. Exact limits, shrub sizes, gate hardware and public access remain open.
