# Bardejov district · houses and materials

[Slovakia](../../places/sk/README.md) · [Example of reusing the district survey in Kobyly](../../places/sk/localities/kobyly/README.md)

[Open the district photos](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov) · [Coverage by municipality](coverage.csv) · [House workflow](../../.agents/skills/create-building-template/SKILL.md) · [Original Zborov survey](../../evidence/images/README.md)

## District survey · 26 December 2026

[See the five houses](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/row) · [Try the settings](https://zborov-lab.bodikp.chatgpt.site/houses.html#g24-end) · [Workflow](../../.agents/skills/create-building-template/SKILL.md) · [Independent review](../../docs/templates/gable-house/review.md)

**379 selected photographs in 68 of 84 comparison villages** include 176 Form views across 52 villages, 163 Detail views and 40 Setting views. The sources are 199 Wikimedia Commons, 128 Freemap and 52 Panoramax. Of these, 189 have a camera location or geotag. No claim of a photographed house at that point follows. The date belongs to the photograph.

The development set contains the [51 pilot records](images/streets.json) and [317 further records](images/district.json). That gives 368 photographs from 62 villages, including 168 Form views across 48 villages. Keep all the views from one village together. There are 121 distinct combinations of village, credited name and recorded date. This helps identify potential duplication. Independent visit counts remain unknown. Dates may have month precision, a name can have aliases and a drive can span villages. Jozef Kotulič accounts for 162 development photos, `*Martin*` for 66 and czecko for 52. Do not fit housing frequencies from this selection.

The [11 transfer records](images/validation.json) are separate. Livov, Sveržov and Chmeľová were withheld from design. Thumbnails may have appeared during the pilot. The transfer check tests the reach of a fixed design in other villages. Its [outcomes](transfer.json) include a civic exclusion. A follow-up checked Andrejová, Becherov and Beloveža after the third review build. All six villages are now exposed.

### How the district extension was screened

The [original coverage table](coverage.csv) preserves the search snapshot described below. Each admission needs visual review beyond the preview and a link labelled **Review size**. The inventory contains the selected photographs as references, with no downloaded media.

| Source | Extension beyond the pilot | Added to development |
| --- | --- | --- |
| Commons | Set aside the three test villages and pilot IDs. Screened 541 distinct previews in 61 villages and revisited 181 at larger size. | 166 in 37 villages |
| Freemap | Excluding the pilot IDs and test villages left 1,791 candidates. Sampled across village and upload ID groups. Checked metadata for 700 records in 66 villages, screened 689 dated previews and revisited 125 at larger size. Checked the camera against the municipal boundary. | 105 in 47 villages |
| Panoramax | Reviewed 260 spaced frames including earlier selections. Sampled near village labels at roughly 65 m, then 45 m with a 790 m search radius, excluding immediate neighbours of earlier selections. Revisited 79 further frames at larger size. One forward drive on 24 August 2024. | 46 more, 52 total in eight villages |

For the reserved test we inspected 23 Commons previews and 25 Freemap previews, then 21 larger views. Two additional in-boundary Freemap leads near Chmeľová showed a sign and a road. Selection favours legible parts and includes counterexamples. It cannot estimate the probability that a random house will fit.

After freezing the third model, we searched all 19 remaining villages with a 1.25 km Freemap radius. Excluding earlier metadata IDs, we shuffled each result list with seed 187 plus the village index and checked up to 12 new candidates per search. We inspected 127 metadata records, 94 dated in-boundary previews and five larger images. The three selected records include a partly visible gable, a hipped block and a possible outbuilding. Earlier searches may include other views of the same streets. The three photographers also contributed to development.

### Which parts recur

Run `npm run check:templates` to reproduce the counts and exercise the visible fits. The table uses **Form** records in the development set. A photo may contribute to multiple rows. A roof can belong to a secondary structure. Use the tags to find photographs for a brief.

| Search tag | Photos | Villages | Decision |
| --- | ---: | ---: | --- |
| gable | 115 | 40 | Start with the [street gable](../../docs/templates/gable-house/versions/2026.md). The 48 clipped-gable views in 27 villages warrant a roof control. |
| upper floor | 52 | 28 | Retain a storey count where the same shell continues. Check recessed galleries and corner balconies separately from a small rail. |
| hip | 38 | 22 | Compare the existing garden hip with wider fronts, multi-window bays and partially exposed lower floors. |
| eaves | 24 | 17 | Separate an eaves-facing home from the long side of an end-facing one. Verify party walls and the entrance before choosing a row. |
| cross wing | 17 | 14 | Check the junction of the two roofs from a return view. A projection alone cannot establish the plan. |

Across **all development uses**, 98 views show drainage, 95 fences, 72 metal, 71 plinths, 57 render, 56 cladding and 32 repairs. These are search leads. Only four are tagged dormer. Use [other angles](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov&set=Other+angles) to look for the same frontage in several frames before classifying it. The first [ten precedents](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov&set=Street+gable+%C2%B7+2026) are the only district images used to design this family. Keep the other four studies provisional.

## Original pilot

The pilot asks how much of an ordinary street we can describe with shared parts. It adds **39 villages outside Zborov**. The 25 house-form photographs come from 21 villages. Another 19 show details and seven show the setting. These are primary uses of photographs. Some frames show a row, others show a fragment, and several may overlap. There is no verified number of distinct houses.

Each [selected image](images/streets.json) received a second review at a larger size after the initial preview. The original links, dates, authors, licences and viewing limits travel with each record. Six [view sets](sets.json) put related photographs together. Only 25 records have a camera location or geotag. A village name can come from a caption. Neither locates a particular house. The dates run from 2011 to 2026. There are no assignments to a parcel, model year or template in this pass.

### What the pilot pictures show

| Compare | What to test with existing parts | What remains open |
| --- | --- | --- |
| [Kružlov and Lukov](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov&set=Gables+and+repeated+rows) | Run the gable family down a row. Vary the clipped tip, loft window, covering, gate and setback independently. | Similar fronts may represent a single development. Keep the row together. |
| [Brezov, Nižná Voľa and Porúbka](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov&set=Hips%2C+wings+and+balconies) | Try the low hip, projecting room and upper floor. Measure the shadow and return at a balcony. | The patterned, faceted corner in BJ-WM-172593841 is an exception until it recurs. The fall behind a low roof edge in BJ-WM-173517306 is unknown. |
| [Vyšný Tvarožec and Ortuťová](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov&set=Roof+joints+and+wear) | Run seams to the hip, gutter and downpipe. Put variation on individual panels, repairs and sheltered strips. | Light, white balance and weather affect colour. No calibrated albedo, physical dimensions or roughness. |
| [Hervartov and Livovská Huta](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov&set=Cladding+and+wall+bases) | Compare board direction, paint loss, the height of the base and how a wall meets a slope. | A photographed outbuilding or later roof cannot date an older dwelling. |
| [Stuľany, Nemcovce and Oľšavce](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov&set=Gates%2C+paths+and+ditches) | Trace road edge → ditch → slab or culvert → gate → approach. Check the vertical join and walkable path as well as the materials. | Ditch depth and hidden yard paths require other evidence. |
| [Street context](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov&set=Street+context) | Check fence heights, layers of planting, road repairs, gaps and outbuildings from several distances. | Perspective and occlusion limit size estimates. |

### Pilot search coverage

On 26 December 2026 the search covered the district's 84 villages beyond Zborov. The town of Bardejov and Zborov keep their census rows but have blank search counts. The three searches returned at least one lead in **79 of 84** villages. These totals include signs, churches, paths, fields and repeats. They describe the search pool, with no inference of house coverage. Opening an index or requesting a preview alone never puts a record in the modelling set.

| Source and method | Raw result | Pilot selection |
| --- | --- | --- |
| [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Villages_and_municipalities_in_Bardejov_District) · follow the village category IDs in the CSV and count direct File members ending in .jpg or .jpeg, case insensitive. No subcategory recursion. | 612 memberships in 67 categories, 611 distinct file IDs. One postcard is filed twice. | 29. Good for oblique façades. Jozef Kotulič contributed 21 of these. |
| [Freemap](https://www.freemap.sk/) · query 0.5 km around each OSM village label. The CSV links to each result list. Inspect the metadata at https://backend.freemap.sk/gallery/pictures/191734 with the relevant ID. | 1,832 distinct picture IDs in 69 searches. A radius can cross a boundary. Check camera location individually. | 16. Strongest close details and side views. |
| [Panoramax](https://api.panoramax.xyz/api/collections?bbox=20.86,49.1,21.62,49.48&limit=500) · czecko, 24 August 2024, sequences 1–6. Clip the camera points to OSM municipal boundaries and subtract the existing 275 frame IDs. | 1,582 additional camera positions across ten other villages. A single forward drive. | Six. Useful for street rhythm and connections. |

The six sequences contain 2,996 frames. The clip excluded 452 outside the district. The existing Zborov search box includes 243 cameras inside Zborov and 32 in Smilno. Of the remaining 2,269 frames, 678 are in Bardejov town and nine more in Zborov. The six sequences begin with collection IDs a0ee70d3, 7022477e, 5f98bd43, d0e0b5c9, 9a3e076a and 4f6c6607. Request the items of each collection separately. A single capped search over the whole district misses frames.

Andrejová, Hrabské, Hutka, Lipová and Stebník had no hits in those three passes. A 1.5 km Freemap check returned 44, 1, 7, 0 and 0 respectively. The few wider samples inspected included trail signs, forest and neighbouring Nižná Polianka. Prioritise side elevations in Stebník and Andrejová, where 55 of 126 and 44 of 109 census structures respectively predate 1946. These gaps in the search do not establish absence of photographs.

## How to avoid fitting one street to a country

Use the 2021 census [AR-BJ01](../../research/archives/README.md#bardejov-district) as a check on sampling. The 85 villages including Zborov contain 12,068 census structures, of which 10,969 were classified as family houses. Across **all** 12,068, 6,398 date from 1946–1980 and 5,582 had a last renovation in 2010 or later. These are separate distributions. The tables do not cross-tabulate house type, era, structural material and renovation for an individual property. They count surviving stock in 2021. They cannot reconstruct a 1955 village.

1. **Stratify within the district.** Compare timber-rich Cigeľka (69/129) and Livov (28/59) with Kľušov (266/293 brick or block masonry) and Chmeľová (99/165 combined stone and brick). Zborov itself has 87/709 wooden structures. Rendered façades can conceal any of these. Seek contrasting side streets, slopes and renovation states within each group.
2. **Test transfer before adding families.** Start with the five [G24 shapes](../../tools/discovery/requirements.mjs). Give the same house and its neighbouring views a single evaluation group. Keep entire villages out of template tuning. Obtain fresh photographs from a different photographer for the final check. These examples have already informed this survey. For each visible feature record whether it fits a default, a parameter, a new component or a genuinely missing shape. Treat obscured parts as unknown. Report failures by village and photographer.
3. **Keep appearance separate from placement.** Use local roof geometry, plans, dated photographs and measured ground where available. Use the census to bound aggregate choices in each municipality. For Slovakia, repeat with contrasting districts before setting regional defaults. Keep unsupported finishes inferred. Never copy an address, surface pixels or a present-day refurbishment into an earlier state.

### Reusing the evidence

The coverage CSV joins municipality codes to 2021 SODB housing tables 02, 03, 06 and 11 for SK0411. Age columns partition the census total including unknowns. The three structural columns are selected categories. The renovation count combines 2010–15 and 2016 onward. Search totals are a dated snapshot. Village labels and boundary relations come from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL, retrieved with [Overpass](https://overpass-api.de/) using administrative level 8, the village label nodes and the territory codes. Source URLs are leads. Check authorship and licence at the publisher for any reuse.

Use the existing Photos filters for village, use, view set, source, date and tag. The [district inventory validator](../inventory.mjs) checks the links and groups offline. Before using a photo in a model, record the specific claim in the [selected evidence](../../.agents/skills/research-evidence/references/collections.md), resolve the district ID in the model's evidence checks and follow the [shared procedure](../../.agents/skills/create-building-template/SKILL.md). Keep third-party pixels out of Git. No Google Street View links or derivatives enter this sample.
