# Zborov photo inventory

[Photos in Lab](https://zborov-lab.bodikp.chatgpt.site/photos.html) · [Full JSON](https://zborov-lab.bodikp.chatgpt.site/images.json) · [Research register](../../../research/README.md)

The JSON arrays under [images](images), listed in [sources.json](sources.json), are the editable inventory. The Lab build combines them into one array at `images.json`, adds a collection from each filename and links matched landmark IDs to the existing 3D comparison. Records describe sources. A crop, a gallery or a requested Street View direction can have its own ID. Counts do not measure unique photographs, buildings or permission to reuse.

The [survey procedure](../../../.agents/skills/create-asset/references/buildings.md#evidence-for-a-family) explains how to record screening, observations and view groups. The build adds a `review` field to each record. Filter Photos by **survey use** and **model period** separately from source date. Newly registered records await review. The [2026 build list](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build) links the selected examples back to the same inventory.

## Finding useful photographs

- [FM-399821](https://zborov-lab.bodikp.chatgpt.site/photos.html#FM-399821) shows fence posts, road width and verge. Search for bridge, gate, roofs, Duklianska or Šarišská. Coordinates identify a source geotag, measured camera or requested viewpoint. A house in the frame can be some distance away.
- [ZS-08](https://zborov-lab.bodikp.chatgpt.site/photos.html#ZS-08) and ZS-07 show the centre in July 2008. [RK-01](https://zborov-lab.bodikp.chatgpt.site/photos.html#RK-01) connects the 1912 manor photograph with its scan and scholarly identification.
- [R54](https://zborov-lab.bodikp.chatgpt.site/photos.html#R54) opens the St Sophia record. Follow the comparison link for the model camera. LM-142 is a detail of the same source.
- Regional museum, tree and surface studies document possible forms and materials. They do not establish their use at a particular address.

## Collection scope

| File | Coverage and limits |
| --- | --- |
| [village.json](images/village.json) | Local photographs, postcards, flooding, streets, military sites and the [five listing groups](../../../scenes/locations/zborov/street-atlas/2026/sources.md). Listing dates do not establish capture dates. |
| [castle.json](images/castle.json) | Castle approaches, masonry, aerial views, historical views, plans, Commons and two Flickr links. |
| [landmarks.json](images/landmarks.json) | Manor, churches, chapel, synagogue and other monuments. Photos with a matching camera link to Photo Lab. |
| [interiors.json](images/interiors.json) | Regional museum interiors, buildings, furniture, archive forms and gallery leads. |
| [materials.json](images/materials.json) and [trees.json](images/trees.json) | Surface and species examples. Search by alias when the same photograph also occurs in the museum register. |
| [freemap.json](images/freemap.json) | [Radius query](https://backend.freemap.sk/gallery/pictures?by=radius&lat=49.366253&lon=21.309299&distance=2.5) centred at 49.366253, 21.309299. Reviewed 227 thumbnails, including the 29 central results. FM-726939 and FM-726940 are marked as panoramas by the source. Descriptions identify visible subjects, with no building assignment. |
| [panoramax.json](images/panoramax.json) | [Bounding box](https://api.panoramax.xyz/api/search?bbox=21.28,49.35,21.34,49.388&limit=500) returned 275 frames in two sequences. The 24 previously inspected frames keep their research IDs and observations. Other titles use sequence timestamps in UTC. |
| [municipal.json](images/municipal.json) | 568 additional frame links from 36 selected municipal albums, including road events, floods, conservation work and memorials. Captions describe the album. Check individual frames before drawing conclusions. The municipality is credited as publisher where a photographer is unknown. |
| [streetview.json](images/streetview.json) | 78 links to 71 panorama IDs with requested directions. Open the viewer to verify its current date and position. No Google imagery is stored or embedded. |

The Commons pass covered the [district-specific village category](https://commons.wikimedia.org/wiki/Category:Zborov,_Bardejov_District), its castle, church and synagogue categories, a 2.5 km geosearch and files already used by the project. A name match alone is unreliable. Exclude Zborov nad Bystricou and the former Galician Zborów. The inventory remains open to additions. Unindexed collections and restricted sources may contain further material.

[Catalogue fields and collection formats](../../../.agents/skills/research-evidence/references/collections.md#zborov-photo-inventory)
