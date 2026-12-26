# Zborov research

**English** · [Slovenčina](sk/README.md) · [Using sources in a model](../docs/world-building.md#2-inspect-and-register-evidence)

Public sources for Zborov, Bardejov district, Košice and wider comparisons. See the [Slovakia index](../places/sk/README.md) for local inventories and [which records to add here](../places/sk/README.md#source-records). Search Košice photographs in the [local collection](../kosice/README.md). Each record keeps the original links, their context and a stable ID. Photographs, scans, videos and other source files stay with their publishers.

[Browse Photos in Lab](https://zborov-lab.bodikp.chatgpt.site/photos.html) · [Photo inventory and editing guide](../evidence/images/README.md)

## Browse by subject

| Subject | Where to start |
| --- | --- |
| [Home interiors](interiors/README.md) | [1900–1960 by year and village](interiors/1900-1960.md), [measured plans](interiors/README.md#measured-plans), [Bardejovské Kúpele room photos](interiors/skanzen.md) and [Svidník tours](interiors/tours.md) |
| [Archives](archives/README.md) | [1950 house forms](archives/README.md#housing-records), census collections, photographic archives and local publications |
| [Village history](village/README.md) | [Photographs and postcards](village/images.md), wartime damage, streets, local trades and monuments |
| [Churches and manors](landmarks/README.md) | [Rákóczi manor in photographs and the 1955 question](landmarks/rakoczi-manor.md), estate plans, chapel details and exhibitions |
| [Makovica Castle](castle/README.md) | [Plans and photographs](castle/images.md), [videos](castle/README.md#videos), inventories, letters, archaeology and comparative objects |
| [Maps and terrain](maps/README.md) | Military surveys, the 1955 map, historical aerials, orthophotos and LiDAR |
| [Streets](streets/README.md) | Dated street panoramas and OpenStreetMap features |
| [Lab materials](materials/README.md) | [59 finishes and farmstead references](materials/README.md), [period choices and review](materials/study.md) |
| [Reconstruction methods](methods/README.md) | [Proposed dates and Asset Lab comparison](methods/periods.md), photogrammetry, scene geometry, lighting and navigation |

## Investigating a house around 1955

1. Locate the parcel on the [1955 map](maps/README.md#historical-maps). Check the flight year of the [aerial photograph](maps/README.md#historical-aerials) at that location. The [two Zborov photographs dated 1955](village/images.md#1944-to-1960) show the manor and castle exteriors.
2. Check the historical house number and see what the [1950 census](archives/README.md#housing-records) might establish about the building. A room count can help rule out a plan.
3. Compare the [Dlhá Lúka and Stebník plans](interiors/README.md#measured-plans) for the position of the kitchen, stove and entrance. Use [regional photographs](interiors/README.md#furniture-and-heating) for furniture placement. Label the features that remain uncertain.
4. Check [local lighting dates](interiors/1900-1960.md#lighting-and-construction) and [period photographs](interiors/1900-1960.md#dated-photographs). For room details compare the [Frička stove and cradle](interiors/skanzen.md#frička) with the [Malcov table and beds](interiors/skanzen.md#malcov).

## Search and export

Browse the tables directly on GitHub, or run these commands from the repository root with Node.js 22 or newer. The script works offline and has no package dependencies.

```sh
node research/find.mjs 1955
node research/find.mjs --lang sk fricka "spinning wheel"
node research/find.mjs --lang en fricka kolovrat
node research/find.mjs --theme interiors "Nizny Tvarozec"
node research/find.mjs --type plan stebnik
node research/find.mjs rakoczi 1955
node research/find.mjs --theme interiors fricka stove
node research/find.mjs --theme interiors 1957
node research/find.mjs SAV-365
node research/find.mjs --type video
node research/find.mjs MK-A020
node research/find.mjs --check
node research/find.mjs --json
```

Search covers both languages together and returns each ID once. Use `--lang sk` for Slovak results or `--lang en` for English (the default). Both the theme and type filters accept English codes or [Slovak names](sk/README.md#vyhľadávanie-a-export).

Search ignores case and accents. All terms must match. Use quotes for a phrase. The theme is the directory name and the type is the primary use of the source. For instance a floor plan in a PDF is a `plan`. Search for the full URL to find a known link. Try historical spellings such as Zboró, Makovicza and Bártfa.

`--json` can accompany any search. With no filters it writes the complete index to standard output. Each object contains `id`, `theme`, `section`, `type`, `date`, `links` (label and URL), `notes` and `file`. Theme and type codes are stable in both languages. Labels, section names, notes, date descriptions and file paths follow the selected language. Preserve the ID when joining against a model or an external index. Multiple photographs on the same PDF page or gallery can legitimately share a URL.

`--check` validates row structure, unique IDs and link syntax. It also checks that every topic page has a counterpart and that both languages list the same IDs, source types and URLs per record in the same link order. It does not contact publishers. Some older links may expire, require a browser or redirect. Where a link fails, use the source page, archive reference or printed page to locate the item.

## Add a source

Update the corresponding files in `research/<theme>/` and `research/sk/<theme>/` together. For a new theme, create both `README.md` files, link them to each other and add the theme to both indexes. All Markdown files in each theme directory are searched. Under a second-level heading, use the five columns below. The example uses a reserved example domain.

```md
## House plans

| ID | Type | Date | Source | Credit and notes |
| --- | --- | --- | --- | --- |
| EX-01 | plan | 1922 building | [House plan](https://example.org/plan) · [Figure 2](https://example.org/survey.pdf#page=4) | Museum, survey year and figure number. Describe any later alterations. |
```

- Match the ID, source type and ordered URLs in both languages. Translate the descriptive labels, date wording and notes. Keep original publication titles and credits. See the [Slovak example](sk/README.md#ako-pridať-prameň).
- The English types are `image`, `map`, `article`, `panorama`, `pdf`, `doc`, `catalogue`, `dataset`, `plan`, `gallery`, `material`, `video` and `licence`.
- Keep one item per row. Choose a unique ID and leave existing IDs unchanged. Add alternate links to that row, separated by ` · `. Avoid vertical bars in cells.
- Link to the publisher and, when useful, a direct image, precise PDF page, map position or video timestamp. Preserve the original URL and add a working alternative when available.
- Distinguish construction, capture, publication and recollection dates. Use `Undated` when the date is unknown. Record credit, location, relevant detail and any uncertainty. Mark museum displays and comparisons from other villages.
- Use public links and short original notes only. Keep personal records and family connections private. Check reuse terms with the publisher before using any material.
- Run `node research/find.mjs --check` and search for the new ID in both languages.
