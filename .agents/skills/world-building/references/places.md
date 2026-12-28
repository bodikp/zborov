# Working across places and eras

## Add a town

Choose the parts that serve the request. A place can have research, individual models or a visit independently.

1. **Establish identity.** Search the [Slovakia index](../../../../places/sk/README.md), nearby surveys and aliases. Link `places/sk/localities/<key>/README.md` from the index. Use a stable, unique lowercase key. Record Slovak and English names, district, extent, source of identity, verified municipality code with issuing authority and date when available, and the first question. Date aliases, boundary changes, mergers and address renumbering. Distinguish a town from a district of the same name. [Kobyly](../../../../places/sk/localities/kobyly/README.md) is a complete research-only start.
2. **[Discover what can be placed and when](../../discovery/SKILL.md#discover-a-place-and-era).** Cite existing IDs. Index new [photos, maps, LiDAR, text and film](../../discovery/SKILL.md) once. Identify local periods, changes, contradictions and gaps. A district photograph may support a fence type while the plot remains unknown. For a public collection, [select the records](towns.md#adding-a-town-to-the-lab) deliberately.
3. **Choose the scale.** Use [landmark reconstruction](../../reconstruct-landmark/SKILL.md) for an identified building or complex. Keep its dated records under `places/sk/localities/<key>/landmarks/` when it belongs to that locality. Use [assembly](../../assembly/SKILL.md) for a village, street, square or district. A place can need both. Share the survey frame, date, material library and assets.
4. **For a Lab study**, check the [automatic asset page](site-layout.md#automatic-asset-pages) for the landmark and each registered era. Where the surroundings warrant a separate study, [compose a scene](scenes.md) using the same assets. [Košice](../../../../scenes/locations/kosice/cathedral-square/2026/README.md) illustrates a bounded block.
5. **For a visit**, propose a [target](../SKILL.md#world-target) in `worlds/sk/<key>/<era>/target.md`. A first world could target A2/R2/C1 at street distance from a square to a bridge. During [assembly](../../assembly/SKILL.md), maintain [asset-needs.md](../../assembly/SKILL.md#asset-needs), place the dated assets, set terrain, navigation and entry points and wire the visitor loader. Compare selected views and walk both ways. Link the working visit and limits from [current visits](../../../../worlds/README.md). [Zborov](../../../../packages/world) shows an existing integration. Visitor publication requires a request.

## Adopt a study or expand coverage

For an existing study, inspect what works in the Lab and what a visitor would still need. For example, [Košice](../../../../scenes/locations/kosice/cathedral-square/2026/README.md) has a cathedral block and [Prešov](../../../../places/sk/localities/presov/README.md) has a Hlavná walk. Check whether their existing approaches, neighbours and entrances support a continuous visit. Preserve the studies and reuse compatible records. Assess the resulting world separately.

For an expansion in the same era, investigate the added area and its connections to the existing route. Propose changes to the same target, including how to test the joins and retain previous coverage. Reassess asset needs when the target changes.

## Add an era

Choose a local date or justified interval. Cite what stood, changed, disappeared or remains unknown in the place note. A request for 1950 and evidence from 1955 need an explicit continuity argument. Zborov's dates give no default chronology for another town.

- **One subject.** Keep the site identity. Reuse the same asset ID if the evidence and review apply across eras. When a different structure or layout needs its own judgment, give it a sibling directory and a distinct asset ID, as with the [Makovica states](../../../../places/sk/localities/zborov/landmarks/makovica/README.md). A configurable finish or size is a placement parameter. Assign evidence for that state. A modern photo can support a surviving wall while its new roof falls outside comparison. Select only useful views for fitting and reserve independent checks.
- **One block.** Select the compatible states and dated placements. Recheck terrain, roads, boundaries, activity and sightlines. Keep a documented absence distinct from a missing model. Reuse an unchanged scene where supported.
- **Another visit.** Use [discovery](../../discovery/SKILL.md) to compare the proposed era with the nearest documented state. Give the new era its own target and keep its evidence, needs, placements and review separate. For example, a 1955 visit may reuse the bridge from a 1910 scene and omit a demolished building. Preserve the earlier route and test both visits, including switching where offered. Record gaps separately.

A better interpretation of the same physical state is a Git revision. Keep the earlier review attached to the revision it judged.

## Expand a place

Connect an adjacent block on common survey controls. Test the join in both directions, including the return and a view across it. For a shared bridge keep one site identity and one record of the span, for example under `places/sk/areas/<key>/landmarks/<id>/`. Link it from both banks and date each approach. Let areas overlap. Keep one library and one Lab. Load detailed geometry and inventories by area as coverage grows.

## Improve a part

Use the narrowest supported scope, from a national recipe through district and town to an individual placement. Keep observations and overrides in local data. Reusable generators must behave consistently across streets, coordinates and cameras. Try an existing parameter before creating another recipe. Check a contrasting district before widening a regional default. Revisit only affected consumers and decisions.

Keep integral geometry under the registered model ID. Break work down informally. Preserve existing links where parts already have names, as in `landmark.sk.kosice.ke-elisabeth.interior.gallery.west.organ`. Keep the camera, date, language, renderer and current material out of that path. Use a shared ID such as `material.metal.bronze.cast` for the finish. Preserve older links through aliases. Reuse existing part IDs across the mesh, photos and surveys. Working on a detail needs no new record. After building the Lab, run `npm run inspect:asset -- landmark.sk.kosice.ke-elisabeth.interior.gallery` or search the catalogue for that branch to inspect the recorded finishes and fitted or estimated views. Integral parts share the landmark’s overall review.

## Where work appears

Name every study for its subject, scope and applicable era. A street atlas belongs under Zborov in 2026. A close comparison of Duklianska 26–30 has a narrower extent. A regional house sample belongs under its district. A fictional street has its own design scope even when its references come from a real village. Keep project numbers out of titles, navigation, routes and instructions. Preserve stable source IDs in citations.

Follow the [Lab and main site layout](site-layout.md) when exposing work. Keep the Lab workspace in the order **Assets, Scenes, Places, Map, Photos, Benchmarks**. Give a town one listing in Places, a landmark its own [page](site-layout.md#landmark-and-scene-pages) and a model its state or preset selector. On the main site keep the visit central, with place and era in navigation, stops along a route and optional context in the existing panel. Preserve deep links. Add content inside this structure without adding a global tab or a separate site per place.
