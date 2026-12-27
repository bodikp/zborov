# A place in the Lab

## Compose a town study in the Lab

For a [settlement](../../reconstruct-settlement/SKILL.md) with a [separate scene page](../../world-building/references/site-layout.md#landmark-and-scene-pages), use [Cathedral square](../../../../scenes/locations/kosice/cathedral-square/2026/README.md) as a worked example of a first block. Put the bounded plan, stable local IDs, address overrides, dates, source IDs and exceptions in the town folder. Use the [shared frontage templates](../../../../assets/architecture/townhouse.js) and [metric finishes](../../../../assets/materials/civic.js) for repeatable features. Put a unique landmark alongside its peers. Give the [scene](../../../../assets/scenes/kosice.js) one local frame, a ground datum and explicit limits. Show the whole composition before isolating a layer. Label estimated surroundings and distinguish a neighbouring reference from a direct match.

For a requested Lab scene, publish it through [Places](../../../../apps/asset-lab/places.html) and the [existing Lab catalogue](../../../../apps/asset-lab/catalogue.js). Use the same resolved assets, camera coordinates, aspect and vertical field of view for the live model and the offline renders. Choose useful scene views, such as a roof view, opposing approaches or an ordinary street. The landmark owns its interior views. Link the comparison photographs, record which are held out and keep uncalibrated study cameras out of the photographic register. Test sightlines against adjacent walls and trees as well as the target.

Reproduce [survey measurements](../../../../places/sk/localities/kosice/cathedral-survey.md) from local files with a local extraction script. Preserve the coordinate system, masks, sample counts, height datum and disagreements. Register photo controls and unused checks separately in native pixels. [Photo Lab](../../calibrate-camera/references/photo-lab.md#košice) uses the same camera controls, renderer conventions and export format across towns. Reuse the town frame and existing adapter where available. Check each optical axis against the composed scene before accepting the fit.

For the Košice study use Node 24, Blender 4.3 and Cycles. Check `node --test tests/kosice-square.test.js`. For builds without native denoising supply `OIDN_LIBRARY` as in [the household study](../../create-asset/references/household.md). Use `npm run render:square -- south nave` for previews. Inspect the south gable, tower silhouette, street rhythms and both nave axes.

For release, run `npm run render:square` for the eight Košice views when their inputs change. [The packer](../../../../tools/square-plates.mjs) checks the scene dependency signature and hashes for all eight views, first under `exports/square`, then in the previous Lab beside `ZBOROV_G7_CACHE`. A development build without plates can open Explore 3D. Preserve the full set for publication.

## Adding a town to the Lab

[Establish the locality](../../world-building/SKILL.md#add-a-town) first. A note alone has no public Lab entry. To expose reviewed metadata or an existing study, add `places/sk/localities/<key>/lab.json` beside the note. The key is a unique lowercase slug with optional hyphens. Keep both names, even if identical. This fictional example selects one photo.

```json
{
  "name": {"sk": "Príklad", "en": "Example"},
  "photos": ["EX-01"]
}
```

The ID resolves to an existing public photo or to an [indexed source](../../research-evidence/SKILL.md#source-collection), for example in `evidence/collections/example/sources.json` for key `example`.

```json
{
  "sources": [
    {"id":"EX-01","type":"image","title":"Severná brána / North gate","source":"https://example.org/photo/1","date":"1955","places":["sk.example"],"subjects":["gate"],"credit":"Example archive","license":"Unknown"}
  ]
}
```

Use a stable prefix and keep the original source title or bilingual caption. A new image needs a public HTTPS source and the locality key or `sk.<key>` in `places`. The public projection includes the ID, title, source link, host, date, credit, licence and optional authorized `thumbnailUrl`. Leave that URL out unless embedding is permitted. Authoring notes, other sources, camera claims and precise coordinates stay out of this projection. Reusing an existing public record preserves its publisher links. A town listing makes no new survey, era or pose claim.

Optional `links` can supply `scene`, `map` or `compare` with working relative Lab URLs, for example `"links": {"scene":"square.html#square"}` for the existing Košice scene. For a dated scene include a top-level `era` string, for example `"era":"1955"`. It appears under the place and era in Scenes as well as in Places. A scene-only listing can omit `photos`. Omit unsupported actions. A new map or fitted view needs real registration, a town frame and the corresponding viewer integration before linking it.

For several subjects or periods use `studies` in the same listing. Give each entry its own bilingual title, era and working destination. Omit the single `links.scene` and top-level `era` in this case. For example, a town with two versions of its square could publish the following once both views exist.

```json
{
  "name": {"sk": "Príklad", "en": "Example"},
  "studies": [
    {"title":{"sk":"Námestie","en":"Square"}, "era":"1955", "href":"example.html#square-1955"},
    {"title":{"sk":"Námestie","en":"Square"}, "era":"2026", "href":"example.html#square-2026"}
  ]
}
```

The [builder](../../../../tools/build-places.mjs) shares one list across Scenes, [Places](../../../../apps/asset-lab/places.html), the [Photos selector](../../../../apps/asset-lab/photos.html) and the individual inventories. Zborov, Bardejov district and Košice retain their specialist adapters and existing URLs. New places use `places.html#<key>` and, with photos, `photos.html?town=<key>#<id>`. A full Lab build publishes only the selection. No editing a town list in the viewer or tests is necessary.

Inspect the built listing and an individual record, return to the study and retry an old deep link. Check the [site layout](../../world-building/references/site-layout.md), `node research/find.mjs --check`, `node --test tests/places.test.js` and [applicable release checks](../../publish-world/references/checks.md#technical-checks).


For an authored scene the locality listing can contain the two names alone. Set `place` to its listing key and supply `lab.title.en`, `lab.title.sk` and `lab.href` in [scene.json](../../../../scenes/locations/zborov/river-walk/2026/scene.json). An optional detail and order describe the public card. Its year follows the version. The same listing appears in Places and Scenes. Keep this URL in one record. Lab examples use the examples scope, and Bardejov regional studies use the bardejov district key.
