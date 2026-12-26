# Zborov photo inventory

[Photos in Lab](https://zborov-lab.bodikp.chatgpt.site/photos.html) · [Full JSON](https://zborov-lab.bodikp.chatgpt.site/images.json) · [Research register](../../research/README.md)

The JSON arrays in this directory are the editable inventory. The Lab build combines them into one array at `images.json`, adds a collection from each filename and links matched landmark IDs to the existing 3D comparison. Records describe sources. A crop, a gallery or a requested Street View direction can have its own ID. Counts do not measure unique photographs, buildings or permission to reuse.

The [survey procedure](../../docs/world-building.md#survey-ordinary-streets-before-designing-a-family) explains how to record screening, observations and view groups. The build adds a `review` field to each record. Filter Photos by **survey use** and **model period** separately from source date. Newly registered records await review. The [2026 build list](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build) links the selected examples back to the same inventory.

## Finding useful photographs

- [FM-399821](https://zborov-lab.bodikp.chatgpt.site/photos.html#FM-399821) shows fence posts, road width and verge. Search for bridge, gate, roofs, Duklianska or Šarišská. Coordinates identify a source geotag, measured camera or requested viewpoint. A house in the frame can be some distance away.
- [ZS-08](https://zborov-lab.bodikp.chatgpt.site/photos.html#ZS-08) and ZS-07 show the centre in July 2008. [RK-01](https://zborov-lab.bodikp.chatgpt.site/photos.html#RK-01) connects the 1912 manor photograph with its scan and scholarly identification.
- [R54](https://zborov-lab.bodikp.chatgpt.site/photos.html#R54) opens the St Sophia record. Follow the comparison link for the model camera. LM-142 is a detail of the same source.
- Regional museum, tree and surface studies document possible forms and materials. They do not establish their use at a particular address.

## Collection scope

| File | Coverage and limits |
| --- | --- |
| [village.json](village.json) | Local photographs, postcards, flooding, streets, military sites and the [five listing groups](../../docs/g7-photos.md). Listing dates do not establish capture dates. |
| [castle.json](castle.json) | Castle approaches, masonry, aerial views, historical views, plans, Commons and two Flickr links. |
| [landmarks.json](landmarks.json) | Manor, churches, chapel, synagogue and other monuments. Photos with a matching camera link to Photo Lab. |
| [interiors.json](interiors.json) | Regional museum interiors, buildings, furniture, archive forms and gallery leads. |
| [materials.json](materials.json) and [trees.json](trees.json) | Surface and species examples. Search by alias when the same photograph also occurs in the museum register. |
| [freemap.json](freemap.json) | [Radius query](https://backend.freemap.sk/gallery/pictures?by=radius&lat=49.366253&lon=21.309299&distance=2.5) centred at 49.366253, 21.309299. Reviewed 227 thumbnails, including the 29 central results. FM-726939 and FM-726940 are marked as panoramas by the source. Descriptions identify visible subjects, with no building assignment. |
| [panoramax.json](panoramax.json) | [Bounding box](https://api.panoramax.xyz/api/search?bbox=21.28,49.35,21.34,49.388&limit=500) returned 275 frames in two sequences. The 24 previously inspected frames keep their research IDs and observations. Other titles use sequence timestamps in UTC. |
| [municipal.json](municipal.json) | 568 additional frame links from 36 selected municipal albums, including road events, floods, conservation work and memorials. Captions describe the album. Check individual frames before drawing conclusions. The municipality is credited as publisher where a photographer is unknown. |
| [streetview.json](streetview.json) | 78 links to 71 panorama IDs with requested directions. Open the viewer to verify its current date and position. No Google imagery is stored or embedded. |

The Commons pass covered the [district-specific village category](https://commons.wikimedia.org/wiki/Category:Zborov,_Bardejov_District), its castle, church and synagogue categories, a 2.5 km geosearch and files already used by the project. A name match alone is unreliable. Exclude Zborov nad Bystricou and the former Galician Zborów. The inventory remains open to additions. Unindexed collections and restricted sources may contain further material.

## Updating records

1. Add an English object to one collection, retaining proper names, author credits and original URLs. Keep the public publisher page and direct image link separate where available. Never commit third-party image files, tokens or private household material.
2. Only `id`, `title`, `source` and `sourceUrl` are required. Retain existing IDs. Prefer a stable publisher ID for new records. A reference can have several citations in `references` as objects with `label` and `url`. Reuse a record via `aliases` for duplicate IDs and use `cropOf` for a related detail.
3. Add `date`, `imageUrl`, `thumbnailUrl`, `credit`, `license`, `tags` and `notes` when supported. Omit unknown values. Prefer ISO capture dates when known. Keep uncertain dates and original context explicit. Missing licences are unverified. The Lab only requests previews for items with a supported rights label and a thumbnail URL. Consult the publisher for attribution, restrictions and the original rights statement.
4. Optional `location` has numeric WGS84 `lat`, `lon`, a `kind` of `geotag`, `camera` or `requested viewpoint`, and optional `heading` in degrees clockwise from north. Leave unlocated scans unplaced.
5. When using an observation in the model, document the claim and uncertainty in the [bilingual research register](../../research/README.md#add-a-source) under the same ID. Follow the [landmark evidence procedure](../../docs/world-building.md#landmark-evidence) for landmark decisions.
6. Run `npm run build:images`, `node --test tests/images.test.js` and `node research/find.mjs --check`. Offline checks validate shape, links, identifiers, crop parents and research coverage. Check remote availability separately. A working URL can change or expire.
