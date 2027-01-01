# Košice · From a roof survey to the cathedral section

[Square](../worlds/2026/parts/cathedral-square/README.md) · [2026 decisions](../landmarks/ke-elisabeth/2026/brief.md) · [Source register](../../../../../research/maps/README.md) · [Survey method](../../../../../.agents/skills/world-building/discovery.md#ground-surveys)

**Use the first-cycle grids for broad roof slopes and differences of level.** Keep the block on nominal paving until there is ground control at the thresholds. The matching roofs make a useful test of the exterior. They cannot tell us where the vault springs inside.

## What was actually read

On 26 December 2026 we read a 217 × 216 m cut around the 200 m block. MP-094 and MP-096 place it in lot 35, Košice, surveyed 10–26 April 2021. This is a lot interval. There are no classified point returns in the study. MP-095 gives a later index polygon only. The surface and terrain are **LiDAR-derived 1 m rasters**, DMP 1.0 and DMR 5.0 from GKÚ Bratislava, ÚGKK SR, S-JTSK (JTSK03) / Krovak East North, EPSG 8353, heights in Bpv. Ground values below the building interpolate across it.

The national archives are very large. Request a matching cut or supply the two original TIFFs. The working copy used HTTP ranges to read the end directories and recover the required compressed TIFF tiles. We matched sequences of tile byte lengths to the TIFF offsets and decoded the tiles in GDAL. We did not verify the full national ZIP checksums. The two hashes below apply only to the cut, row-major little-endian Float32, before subtraction. Keep all source media outside the repository.

| Layer | File inside archive | SHA-256 of cut |
| --- | --- | --- |
| MP-182 | dmr5_0/dmr5_jtsk03.tif | `499aa3ec295349426204fe22a229d2f098ba0ca579245782ac43b6aeb5cfac42` |
| MP-183 | dmp1_0/dmp1_jtsk03.tif | `5265769b6df910ded409d759912cee9f790c9d4ff18dae9bad3beb757d468f8a` |

Run `python3 places/sk/localities/kosice/measure-cathedral.py /data/dmr5_jtsk03.tif /data/dmp1_jtsk03.tif` with GDAL and NumPy. The script selects the EPSG definition over inconsistent embedded keys, checks pixel phase and rejects missing data. Use the same vertical datum on both inputs. The extent runs from E −262882 to −262665 and N −1239706 to −1239490. The northwest cell centre is at −262881.5, −1239490.5. We accepted the 0.1 mm origin discrepancy. No interpolation or vertical scaling.

Transform the [square origin](../worlds/2026/parts/cathedral-square/README.md) and two 100 m offsets in GDAL. The resulting approximate basis is E = −262818.157 + 0.998794 x − 0.046627 z, N = −1239604.537 − 0.046616 x − 0.998827 z. Invert for every cell centre before selecting the local strips. Street checks independently west and east of the building each give a median surface minus terrain of 0.1 m on 28 cells, with median ground 207.6 and 207.8 m Bpv. This supports the subtraction. The differences do not establish a doorway datum.

## First-cycle point files

The [MP-184 index](../../../../../research/maps/README.md) narrows a point request to three LAS files. On 27 December 2026 we read the ZIP directory and LOT35 group by range. Each extracted member passed its ZIP CRC check. The national archive was not checked in full. The layer `LOT35_las.shp` contains 269 entries in EPSG 8353. The SHA-256 hashes are `7648ed15204a36274f5b086885bb48a6be793939414f13f4a6e61a3e1e4d496b` for the SHP and `90843613c4b59cd4d0e6979a595920464fa9872612898eacac8ce0e6a8bb3509` for the DBF.

| OBJECTID | LAS filename | Nearest footprint edge to square cut | Nearest edge to street cut |
| ---: | --- | ---: | ---: |
| 184 | `35_Kosice_21_517537_5396342_c_c.las` | 268 m | 455 m |
| 224 | `35_Kosice_21_521574_5397306_a_c.las` | 70 m | 107 m |
| 226 | `35_Kosice_21_521625_5395999_a_c.las` | 268 m | 408 m |

Repeat the [footprint search](../../../../../.agents/skills/world-building/discovery.md#ground-surveys) and intersect each match with both rectangles in [measure-cathedral.py](../measure-cathedral.py). The 217 × 216 m square cut and 106 × 80 m [street cut](alzbetina.md) give the full 46,872 m² and 8,480 m² in **each** file. OGR reported a self-intersection in each polygon away from the site. Running `MakeValid()` in memory returned valid polygons with the same covered areas. The distances above measure the shortest distance from the cut to the repaired boundary.

Request these clips with point source ID, GPS time, return number, classification and the height reference intact. Examine the crossing finial, Žigmund dome and west projections separately in each strip. Check overlap on flat paving before combining returns. The three overlapping footprints do not establish three independent observations, usable tip returns or even the point density. We have the index only. The roof and street measurements still use MP-182 and MP-183.

### Extent for a point request

On 27 December 2026 the [GKÚ download page, MP-098](https://www.gku.sk/gku/produkty-sluzby/na-stiahnutie/zbgis.html#lls) described a 4 km² limit for classified point clips. The [MP-099 terrain export](https://zbgis.skgeodesy.sk/mapka/sk/teren/export) and its help page returned HTTP 503 on repeated requests. No points were downloaded. A single rectangle in EPSG 8353 covers both existing windows. Use E −262935 to −262665 and N −1239706 to −1239490, an area of 270 × 216 m or 0.05832 km². Specify the first cycle and Bpv. Keep the point attributes listed above.

## Levels around the cathedral

Run the same two grids with `--approaches`. The centre of each 4 m wide strip starts at an approximate projection of the building. West and east start at x = 16 and 73 with z = −9.5. North and south start at z = −25.4 and 11.9 with x = 38.6. Use the first two axes for the western entrance and the walk behind the choir. The other pair follows the transepts. Each band contains 12 grid centres. Count a low cell where the surface and ground differ by at most 0.25 m in absolute value. The entries give median terrain height in metres Bpv and the number of low cells. A low return can still include a kerb or step.

| Outward distance | West | North | South | East |
| --- | ---: | ---: | ---: | ---: |
| 2–5 m | 207.62 (12) | 207.69 (11) | 207.66 (12) | 207.80 (8) |
| 5–8 m | 207.62 (12) | 207.67 (12) | 207.17 (12) | 207.77 (12) |
| 8–11 m | 207.66 (12) | 207.67 (4) | 206.76 (12) | 207.75 (12) |
| 11–14 m | 207.62 (12) | 207.77 (12) | 206.72 (10) | 207.85 (7) |
| 14–17 m | 207.59 (12) | 207.83 (2) | 206.73 (3) | — (0) |

**The south forecourt drops about 0.90 m.** The surface medians for its first and third bands are 207.68 and 206.79 m. In the middle band the low terrain cells range from 206.80 to 207.58 m. The slope seen in this grid crosses [MP-180 way 917207771](https://www.openstreetmap.org/way/917207771), a strip of steps. A straight ramp through the grid medians would erase them.

Compare the two mapped edges along the straight run. Take centres from 1 to 3 m north of the upper edge and the same distances south of the lower edge. Use the same low-cell test. The counts show retained and total cells. The last two columns are differences before rounding. DMR and DMP share an acquisition.

| Local x, m | Upper, lower counts | Upper / lower DMR medians, m | DMR drop, m | DMP drop, m |
| --- | --- | ---: | ---: | ---: |
| 26–30 | 8/8, 4/8 | 207.65 / 206.76 | 0.89 | 0.89 |
| 30–34 | 8/8, 8/8 | 207.64 / 206.77 | 0.87 | 0.85 |
| 34–38 | 8/8, 8/8 | 207.65 / 206.78 | 0.87 | 0.89 |
| 38–42 | 8/8, 8/8 | 207.68 / 206.76 | 0.92 | 0.91 |
| 42–46 | 8/8, 8/8 | 207.70 / 206.77 | 0.93 | 0.94 |
| 46–50 | 6/8, 8/8 | 207.76 / 206.79 | 0.97 | 0.99 |
| 50–52 | 4/4, 4/4 | 207.79 / 206.81 | 0.98 | 0.98 |

[Way 918269128](https://www.openstreetmap.org/way/918269128) crosses at x ≈ 45 and records five steps up, with no handrail. A 0.93 m rise divided equally would give 186 mm per riser at that crossing. A 1 m grid cannot resolve individual treads. Check the count at the central axis and around the bend independently. Nearby [way 49501243](https://www.openstreetmap.org/way/49501243) records six steps down with a handrail entering the garden from the west. Keep these two flights distinct.

The [camera register](../landmarks/ke-elisabeth/2026/registration.md) puts KE-WM-11119443 at x = 38.64, z = 17.13. Interpolation places the upper edge at z ≈ 17.00. KE-WM-73485574 at (34.72, 39.08) falls close to the western garden flight. Both stations are estimates. The following comparison keeps both stations fixed. The model at 28a3740 uses a flat square with no level change between the two terraces. The steps immediately under the south gate belong to the porch itself.

### Stair edges in the photographs

Use `node places/sk/localities/kosice/south-approach.mjs` with the round 70 [register](../landmarks/ke-elisabeth/2026/registration.md). The [projection script](../south-approach.mjs) takes the first two nearly straight segments of both mapped edges, the five steps from MP-180 and a nominal 0.90 m drop. It places the first nosing on the upper edge at y = 0 and the fifth at y = −0.72 m on the lower edge, with four equal goings between them. The implied lower landing lies one riser below the fifth. A landing width or a different number of steps elsewhere would change this interpretation.

I read successive bright edges from the top down in the two uncropped images. These are additional observations at the existing stations, outside the camera controls. Compare vertical rows at the stated image columns. Positive offsets mean that the projection is lower in the image. The last column compares mean spacing between the visible edges. Some bright strips are several pixels thick. Accuracy to individual pixels is uncertain.

| Photograph | Column | Observed rows | Projected rows | First offset, px | Observed / projected spacing, px |
| --- | ---: | --- | --- | ---: | ---: |
| KE-WM-73485574 | 160 | 986, 994 | 980.0, 989.4 | -6.0 | 8.0 / 9.4 |
| KE-WM-73485574 | 316 | 979, 987, 996 | 973.0, 982.1, 991.6 | -6.0 | 8.5 / 9.3 |
| KE-WM-73485574 | 422 | 973, 981, 990, 998 | 968.2, 977.2, 986.5, 996.2 | -4.8 | 8.3 / 9.3 |
| KE-WM-25282218 | 1980 | 2226, 2238, 2250, 2261, 2273 | 2319.2, 2335.2, 2351.6, 2368.3, 2385.5 | 93.2 | 11.8 / 16.6 |
| KE-WM-25282218 | 2100 | 2224, 2236, 2248, 2259, 2271 | 2319.2, 2335.1, 2351.4, 2368.1, 2385.1 | 95.2 | 11.8 / 16.5 |
| KE-WM-25282218 | 2200 | 2222, 2234, 2246, 2257, 2269 | 2319.3, 2335.1, 2351.3, 2367.8, 2384.7 | 97.3 | 11.8 / 16.4 |

In [KE-WM-73485574](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-73485574) the upper edge projects 5–6 pixels high. The lower part of the flight runs out of frame. In [KE-WM-25282218](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-25282218) five edges are visible between the fence post and foliage. The predicted first row is already below the last row of the 2304 px image. The 93–97 px discrepancy exceeds 2.9% of image width even though both photographs meet the two mean camera thresholds. The second photograph has no fitting or check marks at ground level. Retain the discrepancy. Verify the camera height, field of view, vertical correction and dates of paving changes against features at several depths before moving the stair.

## From the sections to the model

| Feature | Cells | Median / maximum above local ground, m | Interpretation |
| --- | ---: | --- | --- |
| Žigmund | 100 | 43.1 / 56.4 | Peak near (19.7, −22.0). Keep the reported 59 m cross. A thin tip can miss the grid. |
| Matthias | 63 | 28.5 / 34.3 | Peak near (19.8, 3.0). Raise the model point to 34.5 m. |
| Crossing | 20 | 41.2 / 47.4 | Peak near (38.3, −8.8). Model tip 48 m. |
| West / east ridge strips | 8 / 13 | 32.5 / 32.7 and 32.3 / 32.5 | The highest sampled surface is below the intersection of the slopes. |
| Choir strip | 12 | 32.0 / 32.9 | Ridge continues east before dropping into the hip. |
| South porch / north arm | 12 / 27 | 29.4 / 32.4 and 31.7 / 33.6 | Separate the porch from the high transept. The inner edge mixes the two roofs. |
| Lower south / north | 18 / 20 | 12.8 / 12.9 and 13.9 / 14.4 | The lower roofs do not fix aisle vault heights. |

Fit each face separately on x = 25–33 and 46–59, 1 to 4.7 m off the assumed ridge at z = −9.5. The four least-squares models use height = intercept + longitudinal slope × distance from strip midpoint + outward slope × distance from ridge. They exclude the spike, towers, ridge strip and eaves. These are in-sample residuals.

| Face | Cells | Ridge intercept, m | Outward slope | RMS, m |
| --- | ---: | ---: | ---: | ---: |
| West, north | 26 | 33.20 | −1.96 | 0.08 |
| West, south | 30 | 33.66 | −1.94 | 0.11 |
| East, north | 45 | 33.19 | −1.96 | 0.07 |
| East, south | 46 | 33.22 | −1.93 | 0.08 |

The [shell](../../../../../assets/architecture/ke-elisabeth.js) uses a common 33.25 m crest, 1.94 rise per metre and a short flare over the coping. The earlier 29.5 m crest was too low. Preserve the 0.41 m west-south discrepancy pending a centreline check. The model extends this pitch to both arms by analogy. The [ray test](../../../../../tests/kosice-cameras.test.js) compares 16 model samples against the fitted faces, a regression test using the same evidence.

## Horizontal checks and limits

MP-166 selects KOSICE_5-9 in **MP-181, eastern RGB archive 1**. Ortofotomozaika SR 2025, GKÚ Bratislava and NLC Zvolen. The 16,668 × 13,335 TIFF and its TFW passed the individual ZIP CRC checks. TIFF SHA-256 is `5e5305d47ab993ae3ad43f23ff0fde3a85410dd4543218255930875369f469c0`. MP-165 describes this delivered grid in EPSG 5514. The TFW puts the first pixel centre at E −264999.975, N −1238000.025 with 0.15 m pixels. Do the projection separately from EPSG 8353. The local flight day and any seam remain open.

For a visual check use `gdal_translate -srcwin 14600 10610 595 475 KOSICE_5-9.tif check.tif`. MP-180 way 917207771 puts the west end of the steps near crop pixel (100,211) and the southeast turn near (298,223). In the mosaic they fall near the ends of the light band, within several pixels by eye. Shadows and pale stone prevent precise corner picks. The aerial view confirms the little south roof projecting beyond the crossing, flanking lower roofs and a polygonal east end. Tall roofs lean away from their mapped bases. Do not translate ground geometry to the tops. No ground transformation fitted to this sheet, no independent horizontal accuracy claim and no tracing from the satellite vegetation index.

MP-180 way 22895889 spans **61.66 × 41.77 m** on the local axes. The northmost point (22.74, −28.48) and southmost (28.80, 13.29) are on different projections. Approximate wall planes at z = −25.4 and 6.41 give **31.81 m**. Reaching the south porch at 11.89 gives **37.29 m**. The commonly cited 36 m in LM-KE02 lacks endpoints. A footprint bounding box and a measured width between walls answer different questions. Keep these three spans distinct until a dimensioned plan after 1896 identifies the endpoints.

The parish history, the available diocesan page and the image inventory gave no verified post-rebuild measured section. The 1866 plan predates the change of aisle count. For the next survey obtain a clear span across known piers, longitudinal bay spacing, a springing level and a common doorway datum. Reserve independent ground corners and roof returns for validation before moving the entire block.

## Five further rounds · roof check

Compared the same MP-181 aerial window with the recomposed square. The projecting porch still meets the transept and the short tower is at the west end of the southern slope. Its cap now reads grey in both views. The chapel remains oblique and separate, though broad lattice bands and a different apparent roof length stand out. The lower roofs and paving remain darker and more uniform in the render. The aerial crop cuts off the high clock stage. It supplies no evidence for clock depth, the 2026 finish or access below ground. The main ridge and four slope controls are unchanged.

## Third study · roof check

Reopened the same 595 × 475 window of MP-181 against the updated overhead render. The chapel roof runs obliquely across the lower right with a dark lattice and a projection at the west end. The main church has much lighter lower roofs and a narrower patterned porch returning to the transept. The model still renders the lower roofs too dark. The new lantern profile and dial housings require a street view. The aerial crop clips the north tower. No new height inference or change to the ridge fit follows from this comparison.

## Check the built surface

Add `--compare` to the command above. The [model sampler](../roof-surface.mjs) projects the actual exterior triangles onto the same local x,z cell centres and takes the top intersection. It groups samples under the part IDs used for picking and camera subjects. No interpolation or registration shift is applied. Bias is model minus DMP above terrain. Units are metres. The December 27 baseline used the two cuts identified above.

| Part | Centres | Median bias | Median absolute error | 90th percentile absolute error |
| --- | ---: | ---: | ---: | ---: |
| `aisles` | 641 | -0.59 | 0.73 | 8.07 |
| `apse` | 141 | 0.01 | 0.37 | 1.76 |
| `nave.clerestory` | 15 | 0.31 | 0.98 | 4.87 |
| `roof` | 725 | -0.10 | 0.23 | 1.18 |
| `roof.crossing-spire` | 12 | -4.59 | 4.59 | 8.36 |
| `tower.matthias` | 81 | -0.59 | 0.59 | 9.77 |
| `tower.sigismund` | 104 | 2.38 | 3.74 | 14.37 |
| `transept.north` | 10 | -0.76 | 3.81 | 11.17 |
| `transept.north.portal` | 11 | -12.12 | 12.12 | 21.30 |
| `transept.south` | 55 | -0.73 | 0.89 | 4.63 |
| `transept.south.portal` | 5 | -9.77 | 9.77 | 17.59 |
| `west` | 13 | 3.16 | 4.93 | 14.93 |
| `west.portal` | 8 | -6.64 | 6.64 | 13.34 |

The search rectangle is x from 12 to 76 and z from −30 to 15. Of the grid centres at least 8 m above terrain, 156 do not meet cathedral geometry. Six samples of model surfaces 8 m or higher fall above lower grid values. Other buildings, trees, eaves and interpolation mix at this scale. The grid informed the original roof planes, so those residuals measure consistency. They cannot validate the model independently.

The main roof and apse agree best. Look closer at Žigmund’s dome and the break from the tower into the west front. Compare the twelve crossing cells individually before changing the finial height. Their negative bias can also arise from a slender taper, a shifted axis or an interpolated spire. Mixed cells around projecting doors and buttresses are unsuitable for setting the portal height. Use opposing photographs for mouldings and accept any revision only after checking neighbouring parts and the aerial outline.

## Radius checks and the revised towers

Run the same GDAL command with `--compare`. At revision 32602e7 the command also groups all subparts of each tower and reports the measured and predicted median height in successive half-metre annuli. Centres are (20, −21.8) and (38.7, −9.5) m. Fit the broad shoulders from multiple cells, then check the lanterns, dials, pinnacles and stepped returns against the street views. The 2021 grid includes trees, occlusion and mixed returns. The aerial outline shows the long hips meeting the crossing and the southeast turn above the raised approach. It does not resolve the crest or the vault.

| Topmost surface | Baseline cells | Revised cells | Median absolute error before / after, m | Revised P90, m |
| --- | ---: | ---: | ---: | ---: |
| Main roof | 725 | 722 | 0.23 / 0.22 | 1.14 |
| Sigismund including dials, west and cupola | 104 | 104 | 3.74 / 2.00 | 12.70 |
| Crossing spire including outer pins | 12 | 15 | 4.59 / 2.32 | 4.15 |

These are model diagnostics on a reused grid. Grouping the new parts prevents the quieter cupola alone from standing for the entire tower. Cell membership follows the topmost visible triangle and can change at a silhouette. The radius comparison uses the same fixed cells in each ring. Between radii 2.5 and 3 m the nine Žigmund cells give a median of 46.99 m against 47.13 m modelled. At 4–4.5 m, 13 cells give 42.18 against 44.24 m. At 4.5–5 m the model misses part of the observed shoulder, 34.38 against 18.76 m. Check the off-centre turret, the exact plan and registration before changing the main tower again.

At the crossing the 1.5–2 m ring still reads 41.48 against 38.14 m. The outer geometry needs more scrutiny. The 47.4 m peak return remains compatible with a narrow 48 m tip. The apparent height in the western photographs alone does not justify lengthening the spire. The measurement priority is a classified point cloud and a common horizontal and vertical control at the base and crossing. Keep the two grid hashes, raw source provenance and physical controls with the next comparison.

## Lantern and collar · 4f383b6

The earlier stage was transparent through both sides. On KE-WM-11314642 crop x = 1150–1395 and y = 616–1409 from the 2112 × 2816 west photograph. The lower posts show gaps, with a darker central body behind. Higher up there are slatted faces capped by projecting spouts. KE-WM-25282218 and KE-WM-11372359 repeat those features from the south. The apron visible between roof slopes in KE-WM-10959273 belongs to the foot of the lantern. A separate triangular roof behind the choir belongs to Urban Tower in the model. Its current colour and the distant skyline remain unresolved.

Use the same elevation grid, two hashes and `--compare` procedure. The [catalogue hierarchy](../../../../../assets/architecture/ke-elisabeth.js) retains `exterior.roof.crossing-spire` for the apron and tip. The new `.lantern` and `.pinnacles` continue under it. Evaluate the combined surface.

| Test | Round 18 | Round 25 |
| --- | ---: | ---: |
| Highest surveyed surface minus terrain in crossing sample | 47.4 m | 47.4 m |
| Model tip | 48.0 m | 48.0 m |
| Cells whose highest triangle belongs to the spire | 15 | 16 |
| Signed median of model minus measured height | −2.32 m | −2.01 m |
| Median absolute error | 2.32 m | 2.19 m |
| 90th percentile absolute error | 4.15 m | 4.21 m |
| Median model height, six fixed cells at 1.5–2 m radius | 38.14 m | 39.47 m |

The six measured values in the last row have a median of 41.48 m. In the next half-metre ring the measured median remains 37.07 m against 32.53 m in both models. The change in cell membership limits the comparison. In KE-WM-11314642 the current lens puts the projected tip over 200 native pixels below the marked one. In KE-WM-11372359 the difference exceeds 270 px. A one-metre surface product can miss the narrow finial entirely. Keep the silhouette disagreement open pending the underlying classified points or an independent height and a better camera solution.

## West stair and buttresses · b7a6da4

Rerun `--compare` with the same MP-182 and MP-183 grids. The two hashes match the original survey cut. For comparison, use 076938d with its own roof sampler at the same cell centres. At each centre in the window 12 ≤ x < 16 and −26 ≤ z < −17, take the top exterior triangle or record an empty cell. Heights are relative to interpolated terrain. A dash means the vertical ray misses. The [west study](../landmarks/ke-elisabeth/2026/west-stair-and-pulpit.md) describes the separate frontal and northwest tests.

| Sample x, z (m) | Survey (m) | Round 32 (m) | Round 41 (m) |
| --- | ---: | ---: | ---: |
| 12.48, −25.65 | 0.25 | — | 10.90 |
| 12.52, −24.65 | 1.23 | — | 10.92 |
| 13.52, −24.70 | 16.15 | 5.20 | 13.75 |
| 14.52, −24.74 | 17.48 | 10.75 | 13.75 |
| 14.57, −23.74 | 16.99 | — | 10.00 |
| 13.61, −22.70 | 3.20 | — | 9.59 |
| 14.61, −22.75 | 15.33 | — | 10.21 |
| 13.80, −18.70 | 17.33 | 11.31 | 13.75 |
| 14.80, −18.75 | 21.81 | 10.53 | 17.21 |
| 12.85, −17.66 | 2.97 | — | 11.56 |

The central cells along z ≈ −24.7 and −18.7 improve. Both outer edges extend above low returns. The three cells meeting the small stair roof disagree even in sign. The entire Žigmund subtree grows from 106 to 112 sampled cells. Median absolute error increases from 2.02 to 2.27 m while P90 falls from 14.99 to 14.22 m. Across the search rectangle, empty cells with returns of at least 8 m decrease from 139 to 138. Cells where the model alone reaches 8 m increase from 10 to 15. Treat buttress depth as unresolved. Check the projected overlap of the two entrances again before trimming the returns. The main roof retains 720 cells and a median absolute error of 0.22 m.

## Crossing tip from eight cameras

In KE-WM-25282218 the crossing needle ends above the clock tower. The first model comparison reverses their order. In the more distant KE-WM-10959273 the clock remains higher and the gap is overstated. These two photographs already have fitted cameras. The extra observations were made after inspecting the outputs. They are diagnostic only and do not increase any camera or validation count.

For the round 41 result use `node places/sk/localities/kosice/crossing-height.mjs` at fda5771. For each of the six cameras that used the tip, omit it and refit from the original seed with at least six other marks. Use the unchanged control set for the other two. In each case project the current axis (38.70, height, −9.50) and solve for the height that matches the vertical pixel coordinate of the tip. Report the horizontal error separately, positive to the right. Five earlier fit marks used x = 38.60. The same axis is used for all eight diagnostics. No separate check mark or reserved frame enters this procedure.

| Photograph | Source of tip | Pixel x, y | Other marks | Fit % | At 48 m, down px | Implied m | Remaining right px |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| KE-WM-192132 | Omitted | 1189.3, 53.3 | 8 | 1.225 | 197.8 | 55.14 | 38.3 |
| KE-WM-11372359 | Omitted | 1375.2, 36 | 15 | 1.709 | 307.3 | 58.32 | 87.7 |
| KE-WM-8189793 | Omitted | 469.3, 83.2 | 9 | 1.781 | 112.6 | 59.43 | -7.1 |
| KE-WM-11314642 | Omitted | 1262.8, 638 | 9 | 1.898 | 266.0 | 56.18 | 31.9 |
| KE-WM-11395408 | Omitted | 1225, 283.3 | 8 | 1.146 | 139.1 | 57.43 | -102.0 |
| KE-WM-10959273 | Additional | 113, 42 | 6 | 1.397 | 23.1 | 53.85 | -0.3 |
| KE-WM-25282218 | Additional | 1520, 31 | 7 | 0.684 | 235.9 | 54.66 | 64.1 |
| KE-WM-73485574 | Omitted | 276, 8 | 6 | 0.909 | 10.7 | 48.61 | 18.3 |

Seven inferred heights fall between 53.85 and 59.43 m. The close portal photograph gives 48.61 m. Its camera relies on six remaining controls low in the image and a large off-centre shift. The two fits below 1% disagree by 6.05 m. Their remaining horizontal errors are 64 and 18 pixels. Lens, camera distance, axis location and the identification of the tip all matter. The 47.4 m return is the maximum at sampled cells and cannot constrain the entire thin shaft. Keep the model at 48 m during this comparison. A surveyed height or a measured relation between the outer pins, shoulder and finial would discriminate between the alternatives.

## Tip and louvres from the street

In the full photograph KE-WM-11314642 the finial ends at (1262, 618). The earlier point at (1262.8, 638) is near the crossbar. Read the top shaft in the other originals again, from the upper left with no crop. Keep the six new observations distinct from the two additional observations outside the fit. The latter were made after looking at previous renders. All eight inform the model. None is a reserved validation view.

| Frame | Top y | Centre of ball y | Foot of gold cone y | Louvre head y | Louvre sill y |
| --- | ---: | ---: | ---: | ---: | ---: |
| KE-WM-11314642 | 618 | 685 | 745 | 1078 | 1133 |
| KE-WM-11395408 | 283 | 315 | 341 | 496 | 521 |
| KE-WM-192132 | 41 | 93 | 140 | 405 | 455 |
| KE-WM-11372359 | 13 | 80 | 139 | 470 | 529 |
| KE-WM-25282218 | 31 | 102 | 164 | 519 | 578 |

Take the ball about two metres down from the tip. The foot of the cone is another 1.7–1.9 m down. In the two west views the slats extend roughly 1.6 m vertically. Their nearest face is proud of the axis. Compare the slatted stage to the 41.48 m median within the 1.5–2 m ring. Use y = 40.31–42.07 m for the slatted drum, a narrower collar, ribbed taper and gold cone, ball at y ≈ 53.25 m, then a slender shaft and cross to 55.20 m. The crossbar appears broad from Alžbetina and almost end-on from the south. The position and count of crockets are approximate. This is a model choice. Only a survey or classified high points can establish the absolute height.

For the results below, run `node places/sk/localities/kosice/crossing-height.mjs` at 8a465c3 after the [two street marks](../landmarks/ke-elisabeth/2026/registration.md#crossing-from-the-west-and-south). Hold the solved camera fixed between the two height projections. Positive residuals fall below the tip. The rightmost error uses the height inferred from the image row. Neither separate check marks nor reserved photos enter the solve.

| Photograph | Source of tip | Pixel x, y | Other marks | Fit % | At 48 m, down px | At 55.2 m, down px | Implied m | Remaining right px |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| KE-WM-192132 | Omitted | 1188, 41 | 8 | 1.225 | 210.1 | 10.6 | 55.59 | 39.5 |
| KE-WM-11372359 | Omitted | 1374, 13 | 15 | 1.709 | 330.3 | 114.3 | 59.11 | 90.4 |
| KE-WM-8189793 | Omitted | 470, 72 | 9 | 1.781 | 123.8 | 50.6 | 60.69 | -7.4 |
| KE-WM-11314642 | Omitted | 1262, 618 | 10 | 1.882 | 276.3 | 39.2 | 56.41 | 7.1 |
| KE-WM-11395408 | Omitted | 1218, 283 | 9 | 1.430 | 110.3 | -0.4 | 55.18 | -21.2 |
| KE-WM-10959273 | Additional | 113, 42 | 6 | 1.397 | 23.1 | -5.4 | 53.85 | -0.3 |
| KE-WM-25282218 | Additional | 1520, 31 | 7 | 0.684 | 235.9 | -18.9 | 54.66 | 64.1 |
| KE-WM-73485574 | Omitted | 277, 6 | 6 | 0.909 | 12.7 | -113.2 | 48.72 | 17.3 |

Vertical disagreement falls in seven views. The close view KE-WM-73485574 is a counterexample. With the tip omitted the new shaft projects 113 px too high against the old 13 px too low. Its large vertical shift and short distance make an unstable combination. The remaining horizontal errors in the broad views also preclude reading 55.20 m as a measurement.

### After the southern façade refit

The [balustrade and four-light window](../landmarks/ke-elisabeth/2026/registration.md#the-south-gallery-and-window) supply nearer reference planes for the southern photographs. Run the current crossing script to reproduce the table. The largest disagreement in the shifted view persists. Both west pictures retain their pixels. The [revised street constraint](../landmarks/ke-elisabeth/2026/registration.md#the-alžbetina-camera-and-kerb--round-47) in round 47 changes the inferred height for KE-WM-11395408 from 55.18 to 55.72 m.

| Photograph | Source of tip | Pixel x, y | Other marks | Fit % | At 48 m, down px | At 55.2 m, down px | Implied m | Remaining right px |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| KE-WM-192132 | Omitted | 1188, 41 | 8 | 0.429 | 207.0 | 8.1 | 55.50 | 36.4 |
| KE-WM-11372359 | Omitted | 1374, 13 | 15 | 1.511 | 320.5 | 104.0 | 58.75 | 92.5 |
| KE-WM-8189793 | Omitted | 470, 72 | 9 | 1.006 | 121.3 | 48.1 | 60.41 | -2.8 |
| KE-WM-11314642 | Omitted | 1262, 618 | 10 | 1.882 | 276.3 | 39.2 | 56.41 | 7.1 |
| KE-WM-11395408 | Omitted | 1218, 283 | 9 | 1.479 | 117.1 | 7.7 | 55.72 | -28.9 |
| KE-WM-10959273 | Additional | 113, 42 | 6 | 1.397 | 23.1 | -5.4 | 53.85 | -0.3 |
| KE-WM-25282218 | Additional | 1520, 31 | 7 | 0.556 | 241.1 | -12.8 | 54.83 | 63.8 |
| KE-WM-73485574 | Omitted | 277, 6 | 6 | 0.877 | 28.7 | -93.7 | 49.67 | 18.4 |

### Check against fixed grid cells

Use the original MP-182 and MP-183 windows with `--compare`. The added disk report groups every cell centre strictly inside each radius around (38.70, −9.50), including adjacent roof. No point is excluded when a spout replaces a patch of roof. The counts and terrain datum are common to both models. Errors in metres, relative to DMP minus DMR.

| Radius, m | Cells | Earlier median absolute / P90 | Revised median absolute / P90 |
| ---: | ---: | ---: | ---: |
| 1.5 | 7 | 2.21 / 2.91 | 1.12 / 1.78 |
| 2 | 13 | 2.16 / 2.93 | 0.82 / 1.81 |
| 2.5 | 19 | 2.21 / 5.33 | 1.20 / 5.23 |
| 3 | 29 | 2.32 / 4.93 | 1.87 / 4.57 |

Selecting the 16 highest hits belonging to the spire at each revision gives a different comparison. Median absolute error falls from 2.19 to 1.07 m, while P90 rises from 4.21 to 4.60 m. Near (40.20, −10.92) the upper spout projects 5.56 m above the observed height. Near (37.34, −7.79) the apron is 6.08 m too low. A one-metre surface can bridge projecting fittings. These are in-sample checks and cannot establish the details of an individual fitting.

## St Michael’s Chapel and the south sightlines

The earlier block used an angle of −0.36 rad and a 16.98 m ridge. The southern wall on MP-180 way 25720528 runs from approximately (53.89, 38.48) to (65.39, 36.14). Set the west porch origin at (50.12, 34.28) and the longitudinal angle at −0.206 rad, using the north edge as a second check. Positive local v points towards the garden. See the [chapel record](../landmarks/ke-michael/2026/brief.md).

Run the same terrain and surface command with **--chapel**. Use the two unchanged cuts with the sample hashes above. Fit an intercept and slopes across and along the nave at u = 10 m. Only cells with 6 < u < 15 and 0.7 < |v| < 4.45 m enter the fits. Compare the actual roof triangles at the same cell centres using a common 23.35 m crest and 1.80 rise per metre.

| Strip | Cells | Ridge m | Across | Along | Median absolute error m | P90 m |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| North | 33 | 23.365 | −1.793 | −0.012 | 0.095 | 0.172 |
| South | 31 | 23.328 | −1.808 | 0.030 | 0.100 | 0.181 |

These are in-sample errors. The whole nave roof has 120 projected cells with 0.13 m median and 0.91 m P90. Error rises at the east hip (36 cells, 0.61 / 3.14 m), belfry roof (20, 2.43 / 6.24 m), north wing (20, 2.57 / 7.08 m), west portal (8, 2.49 / 6.69 m) and flanks (21, 1.83 / 4.38 m). The highest local return is 27.66 m, below the proposed roof and crosses. Verify their height with a measured section. Nineteen cells reach 8 m without a projection in the wider window. Check vegetation and eaves separately. The grid supports a high crown near (52.03, 64.25), with a maximum of 11.4 m within 2.35 m of this tree. Its precise outline and the 2026 leaf state remain unknown.

## The tree at the southern chapel approach

KE-WM-8540696 shows a low patch of foliage under the chapel lights on 28 June 2007. In the [new fit](../landmarks/ke-elisabeth/2026/registration.md) a crown obscures the patterned roof. The mapped tree is easy to mistake for one of the three small trees near the portal. In the aa573b3 scene, a ray at (290, 40) in the full frame scaled to 315 pixels wide hits foliage at local (50.33, 7.21, 65.51). Its tree is at x = 52.03, z = 64.25 in [MP-180](../plan.js). A ray at (260, 101) encounters the same crown at (49.49, 5.67, 64.71).

Use the same two grid inputs as above and append `--canopy 52.03 64.25 --canopy 50.33 65.51 --canopy 42.37 31.56`. These are disks about tree or sightline positions. Each sample is DMP minus DMR at the same cell centre in 2021.

| Position | Radius | Cells | P10 / median / P90 / maximum, m |
| --- | ---: | ---: | ---: |
| Mapped centre near the camera | 2 m | 13 | 0.04 / 5.94 / 11.22 / 11.42 |
| Ray near the roof | 1 m | 4 | 3.72 / 6.36 / 9.59 / 10.79 |
| One of the small trees near the porch | 2 m | 14 | 4.30 / 4.51 / 4.77 / 4.84 |

For the 2025 check use `gdal_translate -srcwin 14720 10998 360 344 KOSICE_5-9.tif garden.tif`. The mapped centre projects near (152, 142) in that window of MP-181, on the northern edge of a broad crown. Several canopies adjoin. A vertical surface sample can include a neighbouring tree, an awning or the ground. Neither the grid nor the mosaic resolves branch clearance from a pedestrian eye in 2026. Retain the mapped centre. Keep the blocked belfry as an outstanding resemblance problem. A dated ground-level view along this approach would distinguish camera error from growth or pruning.

## Cross on the eastern hip

Read the top, ball centre and foot vertically in the original Commons images. Compare the differences from the foot with the projected height of a pole at (66.6, 33.25, −9.5) in each [registered view](../landmarks/ke-elisabeth/2026/registration.md). Solve for the height where the projected change of y matches the observed difference, keeping the pose fixed. These readings informed the model and cannot serve as independent checks.

| Photo | Top, ball, foot y (px) | Observed / projected foot (x, y) | Ball / top above ridge (m) | Arm span (px) |
| --- | --- | --- | --- | --- |
| KE-WM-54777435 | 400, 537, 574 | 2932, 574 / 2607, 646 | 0.70 / 3.34 | 58 |
| KE-WM-80649081 | 835, 1039, 1100 | 1404, 1100 / 1494, 1058 | 0.69 / 3.02 | 13 |
| KE-WM-8189793 | 375, 405, 412 | 879, 412 / 864, 429 | 0.53 / 2.84 | 11 |

Use a provisional 3.09 m high iron cross and socket with a warm metal ball centred 0.67 m above the hip. The arms nearly disappear from the east. The two less foreshortened views suggest a north–south span of 1.24–1.55 m. Check the leaf and ray pattern from a closer elevation. The foot misses by hundreds of pixels in the first view. Resolve the hip geometry and camera against measured masonry before treating the cross as a control.

## Roof outline after the skyline work

At b090f85 compare the 595 × 475 pixel [MP-181 window](#horizontal-checks-and-limits) again. For an overhead view of the same scene use an orthographic camera looking vertically down from (53.78, 150, 20.09), with up vector (−0.04662, 0, −0.9988). Use an 89.25 × 71.25 m frame. This is an approximate plan comparison. The mosaic has visible roof lean, strongest on the higher fabric. Align the paving first and keep the projected roof edges separate.

Both views show a dark centre at the junction of the ridges, an east hip beyond the change in roof width, a south projection between two lower roofs and the oblique chapel with a diamond pattern. The southern projection appears longer and more sharply divided near its end in the mosaic. The model has dark, almost plain lower roofs where the aerial shows much paler surfaces. East of the chapel the aerial has dense adjoining crowns over the green strip. The model leaves it largely open. Check acquisition season, growth and the road edges before adding trees. The two crosses are too small and the north tower too cropped to test the tips here. See the [LAS file index](#first-cycle-point-files) for the next height check.
