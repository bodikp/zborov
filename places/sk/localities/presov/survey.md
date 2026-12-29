# Hlavná · survey controls

[Locality](README.md) · [2026 visit](../../../../worlds/sk/presov/2026/world.json) · [Map sources](../../../../research/maps/README.md)

## Horizontal alignment

The visit inherits the [study origin](../../../../scenes/locations/presov/hlavna/2026/scene.json) and the [frontage conversion](measure-fronts.py). Recover longitude and latitude with 21.239916 + x / 73173 and 48.998020 − z / 111210. Project those coordinates to EPSG:8353 in that order. The origin projects near (−262670.21, −1208684.37) m. Grid north differs from true north. Reproject each point rather than translating the whole image.

I overlaid the two church outlines, school, palace frontage, eleven street chords and fountain centre on MP-181, eastern RGB archive 1, PRESOV_5-4.tif with its .tfw, identified by sheet index MP-166. The 2025 image has 0.15 m pixels. The first pixel centre is at (−265000.125, −1208000.025) m. The park layout, two opposing rows and gap beside the school are recognisable. The plotted fountain centre falls within about a metre of the visible centre. Roof displacement is conspicuous on the school, tower and east row. Treat the ground chords and roof edges separately. The museum model covers only the front of its plot.

The earlier zebra centre at approximately (46.1,18.2) m lands on unpainted asphalt. The white bars are opposite the Metodova opening near (53.8,36.0) m, roughly 19 m farther along the road. The visitor uses (53.69,36.00) m for the crossing and moves the dropped kerbs with it. The guided Lab study retains the earlier setting. The paint width, signal hardware and 2026 condition need a street check.

## Height controls

MP-094 places the block in first-cycle lot 35, named Košice. The [acquisition report](https://www.gku.sk/files/gku/produkty-sluzby/zbgis/parametre-lokality-zberu-udajov-lls-1-cyklus.pdf) gives 10–26 April 2021 for this lot. I read local tiles from MP-182 and MP-183 using byte ranges of the national archives. These checks cover the local windows only. The full archive checksums were not verified.

To reproduce with local files and Python, NumPy, Rasterio and pyproj, run the following from this directory.

```sh
python3 measure-heights.py /path/to/dmr5_jtsk03.tif /path/to/dmp1_jtsk03.tif
```

Both products use 1 m cells and Bpv heights. Align by cell centre before subtracting. Within 2 m of (20,−22) on open paving the median difference is 0.04 m. These are circular samples, so parapets, tree crowns and roof ridges may occupy the same sample.

| Feature | Centre x, z and radius in m | DMP − DMR 95th percentile / maximum | Model height |
| --- | --- | --- | --- |
| St Nicholas west tower | −25, 0 · 8 | 52.50 / 60.49 m | 71.22 m |
| Holy Trinity | 0, −50 · 14 | 22.40 / 34.98 m | 32.52 m |
| Museum | 49, −11 · 8 | 14.06 / 14.92 m | 15.58 m |
| Neptune group | 49, 86 · 6 | 1.50 / 3.89 m | Check the highest point separately |

Keep the published 71 m control for St Nicholas. The raster misses the thin tip or understates the top by more than 10 m. The Trinity maximum exceeds the model by about 2.5 m. Check its lantern against a measured elevation before resizing it. The museum roof sample supports its general scale, with a remaining 0.66 m discrepancy at the crest.

## Visit surface

[Ground samples](../../../../worlds/sk/presov/2026/ground.json) store centimetres relative to 254 m Bpv. Rows run from −80 to 120 m along Hlavná, columns from −56 to 64 m across, at 5 m spacing. [Terrain code](../../../../packages/world/presov-terrain.js) smooths neighbouring samples, interpolates between them and levels the fountain apron. It keeps individual landmark roofs level and fits the bases to the ground. [Pedestrian support](../../../../packages/world/presov.js) adds the locally modelled kerb and pavement heights. It uses the same grade as the visible surface. Paving details and terrain inferred beneath buildings are approximate. The measured north approach is higher than the park. A level plaza remains appropriate only for reproducing the earlier study.

Derived terrain and surface measurements © ÚGKK SR, DMR 5.0 and DMP 1.0. Aerial measurements © GKÚ Bratislava, NLC, Ortofotomozaika SR 2025. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Reprojected, sampled and offset for the visit. Map features © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

## Street walls and roof profiles

Run `python3 measure-heights.py DMR5.tif DMP1.tif --fronts` here with the same aligned survey products and the repository's Node dependencies. The [walking profiles](../../../../assets/scenes/presov-fronts.js) use the 2021 surface to estimate scale and the 2025 aerial to check the street wall. The earlier camera study retains its own geometry.

At each whole metre from 1 to 14 m behind a chord, take 21 equally spaced positions across its middle 66%. Count each 1 m raster cell once per section and take the median surface height. Subtract the visit's ground elevation at the chord midpoint. The highest of those medians is a rough roof control. Compare it with the template eave plus rise, excluding chimneys, decorative attics and other additions. The figures below are metres above the local base, rounded for comparison.

| Placement | Surface at 1 m | Surface at 7 m | Highest median | Study roof | Walk roof |
| --- | ---: | ---: | ---: | ---: | ---: |
| 81 | 14.09 | 13.17 | 14.09 | 11.94 | 14.10 |
| 83 | 10.68 | 13.19 | 13.91 | 14.23 | 13.90 |
| 85 | 10.67 | 13.81 | 13.86 | 11.94 | 13.85 |
| 87 | 9.60 | 11.94 | 13.51 | 15.21 | 13.40 |
| Infill between 87 and 91 | 9.74 | 11.05 | 11.90 | — | 11.90 |
| School | 14.96 | 17.15 | 17.27 | 16.85 | 17.10 |
| 90 | 12.63 | 11.73 | 12.63 | 12.57 | 12.30 |
| 80A | 10.83 | 14.61 | 16.27 | 13.95 | 16.20 |
| Southern infill key 73 | 17.10 | 18.37 | 18.78 | 11.43 | 18.65 |

Across the 27 unchanged chords the mean absolute difference to this control falls from 2.20 m to 0.40 m. This describes the fit to the data used for modelling. It cannot validate roof shape or establish present-day heights. The crest comparison excludes the extra west infill and both parts of the divided 75 chord. At 3 m behind that chord the surface drops from about 270.5 m Bpv to 265 m near the eighth metre from its southern end. The split follows that change without assigning a new postal address.

Storey counts, the rises behind shallow parapets, rear depths, side windows and retail layouts are interpretations. The highest median can include neighbouring roofs, a parapet or vegetation. It can also miss an offset ridge. At Nos. 82, 84 and 88 the roof control omits the separately modelled attic details. Retain the photograph-based openings there. At 80A the steep roof approximates the measured height over the existing short shell. Check the rear slope separately. Beyond the north limit the distant street walls provide a silhouette only.

## Street openings and limits of identification

Match PO-WM-11878102 to the wide rectory parcel 82411446, the narrow adjoining parcel 82411321 and Slávia 82411581. Counting from the south, the rectory has four axes with the gate on the third and a devotional panel between the inner windows. Its tall upper screen explains why fitting three inhabited storeys to the crest gave the wrong façade. The next house has a left gate and closer right pair. PO-WM-54553149 continues the sequence past the roof lights to the triangular gable with an inset arch at 85 and three rounded hoods at 87. The views are from 2005 and 2011. Use these as proportional constraints only. Trees hide several thresholds. Shop uses, joinery, devotional relief and paint are interpretations. At 90 the light parapet beside 88 is only partly visible in PO-WM-62079194. Its axis spacing, vents and gate are provisional.

Use PO-WM-186115450 for the school return and PO-WM-186273092 for the relative order of sculpture, sapling and bench. The visit moves the first mapped tree to align the gap in PO-L. Depth and summer crown size are estimates. The walking grid uses the same adjusted site as the rendered tree and grate. The stair fan at 80A follows PO-WM-110097374 with estimated tread dimensions.
