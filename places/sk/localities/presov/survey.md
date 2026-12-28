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
