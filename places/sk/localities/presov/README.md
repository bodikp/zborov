# Prešov

Slovakia · Prešov district SK0417 · city SK0417524140 (PO-SODB-2021). Use `presov` for Lab links and `sk.presov` for evidence. Eperjes appears on the historical material. [Source notes](../../../../evidence/collections/presov/README.md) · [Photo selection](lab.json)

## Hlavná · 2026 study

[Street scene](../../../../scenes/locations/presov/hlavna/2026/scene.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/presov.html#overview) · [St Nicholas](landmarks/mikulas/versions/2026/brief.md) · [Rákociho palác](landmarks/palac/versions/2026/brief.md) · [Svätá Trojica](landmarks/trojica/versions/2026/brief.md)

Public exteriors in a 200 × 120 m strip. On the local east/south plane rotate the cross-street and down-street axes 24° anticlockwise. Their bounds are −56 to 64 m across and −80 to 120 m along. Outer context may continue past the study edges. The design stations are A in Južný park, B across from the palace and C on the eastern pavement by the passage. The Lab shows estimated views, with separate evidence decisions at each landmark. The visitor world and interiors are excluded.

Use `python3 measure-fronts.py LOCAL.osm` with the PO-OSM-HLAVNA XML extract to reproduce [nine street chords](lines.js). [Garden path, corners and 30 tree positions](plan.js) share this origin. Reuse Košice's townhouse library at 81, 83, 85, 87 and 82, 84, 88, 90. Number 86 has its own model. Other fronts, the school and the fountain basin are context. Paint, species, heights, party wall returns and lighting are provisional. The plaza is level. Trees use a summer canopy. Temporary scaffolding is omitted.

Run `npm run render:presov` for the complete Cycles gallery or append `-- palac attic` for independent draft images. Run `npm run build` for the Lab. With the gallery absent the same scene opens in WebGL. Run `npm run check:lab` with the full gallery for release.

## Earlier plan screen

PO-OSM-HLAVNA is a live [OpenStreetMap](https://www.openstreetmap.org/copyright) extract © OpenStreetMap contributors, ODbL 1.0. Approximate east and south in metres as 73173 × (longitude − 21.239916) and 111210 × (48.998020 − latitude). Count building ways whose lines meet the closed square bounded by ±100 m on both axes, including partial edges. Ignore relations. Of 58 ways, 49 carry addr:streetnumber, 11 building:levels and none height. There are 33 individual natural=tree nodes in the square. Counts describe mapping coverage only. They do not give the number of street fronts, tree condition or surveyed heights.

Cross-check ways 82143241 (cathedral), 82143364 (Holy Trinity), 82142689 (old school), 82143084 (museum with palace node 7911459266) and the fountain at node 385154560. Reconcile party walls, entrances, bearings and thresholds before extracting a local plan.

## Survey leads

[Map register](../../../../research/maps/README.md) · [Coverage script](../../../../tools/survey-coverage.py)

The index check at this centre with 100 m half-width returned first-cycle lot 35 Košice (MP-094, MP-096), second-cycle boundary 59 Prešov (MP-095) and orthophoto sheet PRESOV_5-4 (MP-166). The lot 35 collection interval is 10–26 April 2021. Confirm second-cycle availability separately. Verify acquisition over this block within the 2025 eastern mosaic. No local raster samples or measured heights yet.

Request matching terrain DMR 5.0 and surface DMP 1.0, 1 m, S-JTSK03 / Bpv (MP-098, MP-099, MP-182, MP-183) with a buffer. Register the orthophoto separately. Check pavement, thresholds, roof zones and tree masks before using surface minus terrain. Hold out controls for independent error checks. Record the local transform and residuals here. Keep source downloads out of the checkout and release.
