# How the Košice inventory was assembled

[Coverage](README.md) · [Interiors](interiors.md) · [JSON collections](../../../../evidence/collections/kosice/images)

**Snapshot on 26 December 2026.** Searches overlap. A hit, a published file, a unique exposure and a usable camera are different units. The survey used the cathedral–theatre area as its centre and expanded by named streets, related monuments, historic names and gallery membership. A publisher link can change after review.

| Publisher | Records | Visually checked | Selection and limits |
| --- | ---: | ---: | --- |
| Wikimedia Commons | 1,678 | 614 | Category and location metadata merged by file page ID. Includes architectural studies. |
| imhd.sk | 482 | 58 | Individual media pages. Location and date labels retained even for ranges. |
| Fortepan | 274 | 108 | Old Town candidates from the Kassa city index. Other records have metadata only. |
| Freemap | 250 | 250 | All accessible previews in the 200 m search. |
| Hungaricana | 75 | 75 | Postcard fronts, including montages and a reproduction of an older depiction. |
| Cathedral parish | 22 | 22 | All DSA files found in the gallery markup. |
| Vtedy.sk / TASR | 19 | 19 | Individual captions from three albums and one standalone photo. |
| Foto Košice.eu | 14 | 0 | Album indexes only. Image delivery was unreliable. |
| 360Cities | 7 | 7 | Publisher metadata and preview, viewer links only. |

**Visual review** means a thumbnail, preview or larger file was inspected. Spot checks included full files for the cathedral, historical views and street comparisons. Records without the tag remain pending, even when their descriptions are precise. 1,153 records have a visual check. A panorama preview cannot establish what is visible in every direction. No complete remote link audit or survey-grade alignment has been performed.

## Search log

### Public photographs and named places

- Start with [Old Town](https://commons.wikimedia.org/wiki/Category:Old_Town,_Ko%C5%A1ice), [streets by name](https://commons.wikimedia.org/wiki/Category:Streets_in_Ko%C5%A1ice_by_name), [Hlavná](https://commons.wikimedia.org/wiki/Category:Hlavn%C3%A1_(Ko%C5%A1ice)), [historical images](https://commons.wikimedia.org/wiki/Category:Historical_images_of_Ko%C5%A1ice) and [cards before 1918](https://commons.wikimedia.org/wiki/Category:Postcards_of_Ko%C5%A1ice_before_1918). We used 46 selected categories for streets, main buildings and history, plus 13 specialist categories. See the [category list](../../../../evidence/collections/kosice/categories.json) for the exact queries. Counts are direct file memberships before filtering and deduplication.
- The [Commons geosearch](https://commons.wikimedia.org/w/api.php?action=query&format=json&list=geosearch&gscoord=48.7202%7C21.2576&gsradius=650&gsnamespace=6&gslimit=500) hit 500 results by about 532 m. It is incomplete at 650 m. The combined pool contained 2,047 Commons file IDs. Selection favoured named categories over proximity alone. We left out geosearch-only material without subject support, unrelated comparators, audio and some outlying views. Some records show signs, works of art, events, interiors or transport rather than streets. An archival category overrules an apparent modern digitisation year. See [KE-WM-6484405](https://commons.wikimedia.org/wiki/File:Divadlo_Kosice_1900.jpg).
- [Cathedral interiors](https://commons.wikimedia.org/wiki/Category:Interior_of_the_St._Elisabeth_Cathedral_in_Ko%C5%A1ice) returned 130 direct files. We also checked altars, glass, crypt and related categories, and excluded two portrait entries. [Parish gallery](https://domsvalzbety.sk/galeria/) and [history](https://domsvalzbety.sk/historia/) provide complementary details and restoration dates.
- [Freemap at 750 m](https://backend.freemap.sk/gallery/pictures?by=radius&lat=48.7202&lon=21.2576&distance=0.75) returned exactly 1,000 IDs, a possible cap. [200 m](https://backend.freemap.sk/gallery/pictures?by=radius&lat=48.7202&lon=21.2576&distance=0.2) returned 251. One premium entry, 747698, returned HTTP 402 and is omitted. For the others we used the publisher’s takenAt field, leaving three missing dates blank. Many photographs share a visit. For example, 39 entries are dated 6 February 2023.
- [Panoramax](https://api.panoramax.xyz/api/search?bbox=21.249,48.715,21.265,48.729&limit=500) returned three July 2026 playground views at one location. They do not document the core street route and were left out. The [360Cities search](https://www.360cities.net/search?query=Kosice) yielded useful individual spheres. Only dated selected records are linked. No Street View imagery or derivatives were used.

### Local and historical archives

- [imhd.sk Staré Mesto](https://imhd.sk/ke/galeria/1841/Star%C3%A9-Mesto?gn=10000) listed 426 media IDs. [Hlavná reconstruction](https://imhd.sk/ke/galeria/7064/Rekon%C5%A1trukcia-Hlavnej-ulice-1996-1997) added 45 and [Leninova](https://imhd.sk/ke/galeria?ghp=Leninova) returned 17. Six overlap. Filtering by the numerical ID in the displayed image avoids a misleading shared social preview. The term Hlavná alone also finds Hlavná pošta. The district album includes streets beyond the historic core.
- [Fortepan](https://fortepan.hu/en/photos/?q=Kassa) returned 449 entries with the indexed city field Kassa. We selected 278 single-city captions matching central streets or landmarks, removed nine studio or artist leads, then added five named street views on Františkánska, Krmanova and Vodná. We preserved 60 Commons IDs as aliases with links on their corresponding Fortepan records. [KE-FT-94394](https://fortepan.hu/en/photos/?id=94394) has a 1938 versus 1939 disagreement. The year is left open. Donor and photographer can differ. We did not assign Fortepan location pins as camera coordinates.
- Hungaricana reported [3,200 hits for Kassa](https://gallery.hungaricana.hu/en/search/results/?query=Kassa), [556 for Kassa and “Fő utca”](https://gallery.hungaricana.hu/en/search/results/?query=Kassa%20%22F%C5%91%20utca%22) and [625 for Kassa Dóm](https://gallery.hungaricana.hu/en/search/results/?query=Kassa%20D%C3%B3m). Across six pages the street query had 556 distinct catalogue URLs, including 39 Fortepan links. We retained 36 street results and seven cathedral results from the first ranked pages, then expanded with [belső](https://gallery.hungaricana.hu/en/search/results/?query=Kassa%20D%C3%B3m%20bels%C5%91), [oltár](https://gallery.hungaricana.hu/en/search/results/?query=Kassa%20D%C3%B3m%20olt%C3%A1r) and [székesegyház belseje](https://gallery.hungaricana.hu/en/search/results/?query=Kassa%20sz%C3%A9kesegyh%C3%A1z%20belseje). Those searches returned 2, 27 and 5 hits with an overlap. One ambiguous Pozsony/Kassa item was omitted. Retain the catalogue date as context even if day and month are precise. [KE-HU-1417043](https://gallery.hungaricana.hu/en/OSZKKepeslap/1417043/) and [KE-HU-1417433](https://gallery.hungaricana.hu/en/OSZKKepeslap/1417433/) look like the same fountain image with different writing.
- TASR via Vtedy.sk provides [six 1945 frames](https://www.vtedy.sk/kosice-%E2%80%93-prve-tyzdne-po-skonceni-vojny), [three Slovan views](https://www.vtedy.sk/hotel-slovan-kosice-asanacia), [nine Urban Tower entries](https://www.vtedy.sk/poziar-veza-urbanova-kosice-pamiatka) and [Prior in 1973](https://www.vtedy.sk/obchodny-dom-prior-kosice). The tower article is headed 1966. The last two bell captions are actually 1989 and 1996.
- [Foto Košice.eu](https://www.fotokosice.eu/index.php/historia/historicke-fotografie/centrum-mesta) lists 14 albums with 277 thumbnail paths, including 80 for Hlavná. In this environment 13 of the 14 first thumbnail requests and all 14 first display-image requests returned 1 × 1 placeholders. These are leads, with no claim that all 277 are obtainable.
- For future searches pair Košice with Kassa, Kaschau and Cassovia. Try Fő tér, Fő utca and Leninova for Hlavná, Erzsébet utca and Deák Ferenc utca for Alžbetina, and Kossuth Lajos utca for Mlynská. Verify street renamings against the date and visible buildings. For interiors try főhajó, szószék, orgona, főoltár, krypta and Grundriss. Further local museum and conservation-office collections may include measured surveys. None are counted here without item records.

## Use and attribution

The register reports 2,202 source licence labels and 619 unverified records. The label is an index to the publisher’s terms. [Rights and permissions](../../../../.agents/skills/research-evidence/SKILL.md#archives-and-testimony) · [Fortepan](https://fortepan.hu/en/about-us/) identifies CC BY-SA 3.0. Freemap supplies the label per item. Commons licences vary across files.

The Košice inspection tag is independent of Zborov survey classifications.
