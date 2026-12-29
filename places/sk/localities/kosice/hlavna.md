# Hlavná · surveying the 2026 street

[Locality](README.md) · [Visit](../../../../worlds/sk/kosice/2026/target.md) · [Placements](../../../../worlds/sk/kosice/2026/placements.json) · [Earlier block](../../../../scenes/locations/kosice/cathedral-square/2026/README.md)

At the south end two street walls open around the long garden. The cathedral and theatre split the street into two walks. North of the Immaculata the walls converge and a double line of trees leads towards the wider road. The 2025 aerial mosaic shows the bends and roof colours particularly well. Tree crowns mask paths in the middle and individual roof returns remain ambiguous.

## Plan and levels

[OSM-KOSICE-HLAVNA](https://api.openstreetmap.org/api/0.6/map?bbox=21.253,48.716,21.262,48.7285), retrieved 28 December 2026. The XML SHA-256 is `66f5b7129b781c2e56f9cfdd87bc2803e50a4dddf1c215c387f521c4a3ec4614`. © OpenStreetMap contributors, [ODbL 1.0](https://www.openstreetmap.org/copyright). The derived placement database retains this licence. Preserve the source and attribution. Keep raw responses outside Git.

Use the square origin, east 73,583 m per degree and south 111,204 m per degree. Cast transverse lines at half-metre steps from the mapped Hlavná ways towards each street wall. Inspect the nearest outlines, including outer members of building relations. [The reducer](measure-hlavna.py) freezes the selected wall endpoints by way and vertex. Recheck them before changing the snapshot. It supplies 45 western and 49 eastern additional fronts, four buildings framing the ends, 104 trees, 92 lamps, 28 planting beds and two basins. These are street elevations. Side wings, rear plot coverage, kiosks and the full geometry of civic and religious buildings remain open. The central 28 frontage records retain their existing parameters, including estimated infill at the Župný dom site, way 48941759.

[MP-181, MP-182 and MP-183](cathedral-survey.md) cover the extension. Use the 2025 KOSICE_5-9 RGB tile and the first-cycle DMR and DMP metre grids, lot 35, April 2021. Ortofotomozaika SR © GKÚ Bratislava and NLC Zvolen. Terrain and surface © ÚGKK SR, GKÚ Bratislava. This pass used samples from compressed raster tiles retrieved by byte range. No individual laser points or new ground survey.

For each street chord sample a strip 2–12.5 m behind it in EPSG:8353. The 12th and 88th percentiles of surface minus terrain between 4 and 60 m guide eave and ridge estimates. A red minus blue median above 19 suggests clay colour. Shadows, courtyards, machinery and canopies can mislead both estimates. The ground profile uses nine terrain samples every ten metres between the two mapped street paths. Smooth with a five-station median, use 207.75 m Bpv as the assumed datum and blend into the level square over 35 m. At z −680 and +220 the raw centre samples give 209.93 and 207.16 m. Verify crossfall and thresholds separately.

Reproduce from the repository root with Python, NumPy, Shapely, rasterio and pyproj. Use matching data in the original grids. Compare the output before adopting any update.

```sh
python3 places/sk/localities/kosice/measure-hlavna.py block.osm dmr5_jtsk03.tif dmp1_jtsk03.tif KOSICE_5-9.tif > /tmp/placements.json
diff worlds/sk/kosice/2026/placements.json /tmp/placements.json
```

## Street evidence

The [Commons inventory](../../../../evidence/collections/kosice/images/commons.json) provides 47 title matches for 37 added fronts. These are leads. I inspected the twelve previews below. Check rainwater details, the tenancy and glazing dates before treating them as current.

| Subject | Local observations and limits |
| --- | --- |
| 7, 85 and 87 | KE-WM-131222388 shows a white two-storey building with a central balcony and carriage entrance. KE-WM-131332617 shows five decorated upper openings on a peach front. KE-WM-131332896 shows two broad upper openings on the narrow yellow neighbour. The storey estimates from roofs alone were high at all three. |
| 101, 105, 106, 108 and 115 | KE-WM-43665168, KE-WM-43665618, KE-WM-43763532, KE-WM-43764084 and KE-WM-43767683 show a shallow balcony, round shop openings, a small corner shop, a three-storey corner with a turret and a long white frontage respectively. Use the photos for rhythm and finish. Treat the retail signs as dated, not permanent. |
| Theatre and column | KE-WM-198024775 shows the pale arcades and dark cupola. KE-WM-198254298 shows the distinct rear, KE-WM-198255029 the approach through trees. KE-WM-198024957 shows the Immaculata on a fenced lawn. The [theatre](landmarks/ke-theatre/2026/brief.md) has separate south and north elevations. The column needs a dedicated model. |

## Northern shops and the theatre gardens

The five northern photographs above guide the following choices. These are visual estimates from the street, without a fitted lens. Keep the mapped chords and roof samples separate from estimates of opening count.

| House | Observed form | Interpretation to check |
| --- | --- | --- |
| 101 | Two pairs of windows around a recessed balcony door, shallow iron rail, planted box and roof lights | A round head stands in for the wider balcony recess. The terrace is absent. |
| 105 | Paired upper windows left of a single sash, rectangular shop beside a round double gate, dentil frieze | The timber panels and fanlight divisions are inferred. |
| 106 | Small shop on a pale corner, paired upper glazing and grey hipped roof | The return and hidden pair are inferred. |
| 108 | Warm corner building with a canted turret, metal crown and contrasting bands | An octagonal projection approximates the corner. The attic silhouette and division into equal shop bays need oblique checks. |
| 115 | Four rectangular openings each side of three arches, central rail and tiled roof | Roof lights and broad shop bays approximate the rhythm. |

OSM way 22895888 sets the historic theatre axis. In the local frame the north corners near (−42.3, −189.6) and (−13.0, −199.5) give a 30.9 m span. The south loggia projects about 2.3 m beyond the main wall. The landings, ceiling heights and copper profiles are inferred. Compare [theatre evidence](landmarks/ke-theatre/2026/evidence.json).

KE-WM-198028129, 198028131, 198028132, 198028134, 198028135, 198028138 and 198028141 show successive fountain displays on 22 August 2026. Dark transverse grilles and small bright nozzles sit inside the stone lip. Outer arcs frame a varying central plume, with the south pediment visible behind it. The model freezes one interpretation of the spray. Heights, nozzle spacing and the water level are estimates. KE-WM-198255029 supports white slatted seats and clipped borders. Bench intervals, hedge lengths and bloom colours are provisional.
