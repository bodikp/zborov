---
revision: "9482f12c"
achieved:
  accuracy: null
  realism: null
  coverage: null
---

# Zborov · 1955 · Review

## Street review · 9482f12c

[Target](target.md) · [Evidence](evidence.json) · [Dated placements](placements.json) · [Camera set](views.json) · [Open asset needs](asset-needs.md)

The target remains A2/R3/C3. Treat this as a working reconstruction. The historical mosaic supports the arrangement of the main groups, open ground and crossings. Its exposure year and registration remain unresolved. Neither a roof mark nor a plausible door establishes who lived there or what the façade looked like.

## What is built

The model uses L1 for **214 ordinary buildings** out of 245 candidate marks. All 214 resolve through the shared regional house builder. The six dedicated L3 states remain in the [target](target.md). No ordinary property meets the threshold for L2. See the [search area near St Sophia](../../../../places/sk/localities/zborov/discovery-1955.md#ordinary-properties-near-st-sophia).

| Inferred use | Template counts |
| --- | --- |
| Residential · 185 | Richvald 65, Frička 64, Podhradie 29, Dlhá Lúka 19, Stebník 7, Mokroluh 1 |
| Service · 29 | Cart barn 21, byre 8 |

Examples away from the river walk include the northern H3 byre and H49 Richvald, H80 Dlhá Lúka to the west, H178 cart barn and H185 Podhradie to the east, H230 Frička on the southern approach and H240 Richvald near the outer edge. These are placement checks. The counts reflect the fit and available recipes. Richvald and Frička alone account for 129 of 185 inferred homes. No contemporary household sample confirms that frequency. H116 uses a passage for a 34 × 7 m range that may have had multiple uses.

R13 guided the group of pale walls, hips and projecting entrances. The gabled porches and shutters on H112 and H114 are dated template options. The precise buildings, colours, use and persistence to 1955 are A1 inferences. So are the fences, beds and species. MP-079 supports long cultivation bands. The eight blocks in the placement file generate strips of varying width between headlands. Their limits, individual plots and crop colours are illustrative.

## Register and unresolved fits

Building rows give ID, centre u and v, width, depth, rotation in radians and a nominal 4.75 m peak. Roads give width and points. Crossings give endpoints and width. Dimensions are metres in the [world frame](world.json). The old HOFM display conversion used u = 1.004327x − 496.45 and v = 1.004327y − 681.75. Row rotations include synthetic offsets of up to two degrees. Decimal precision preserves the previous layout. H163–H167 retain the earlier bend corrections. H165 runs across the street and the pale mark at H167 is ambiguous. Lane adjustments around monuments and river crossings are hypotheses. See the [source limits](../../../../places/sk/localities/zborov/discovery-1955.md#reading-the-plan).

**26 reduced marks.** H52, H69, H79, H81, H111, H119, H150, H155, H169, H171, H177, H184, H190, H196, H199, H204, H212 and H218 keep their centres. H44, H62, H70, H136, H161, H179, H221 and H227 use a smaller rectangle shifted inside the original mark. These are provisional fits. Check the original plan before reading an inset as a measured setback.

**31 unresolved marks.** The following conflicts use original rectangles against the model's roads, channel reservation, landmark precincts and fitted neighbours. No candidate was deleted from the source register.

| Conflict | IDs | Next check |
| --- | --- | --- |
| Road only · 19 | H2, H5, H50, H51, H67, H106, H109, H122, H123, H156, H162, H166, H170, H174, H180, H213, H222, H231, H232 | Compare road edges and ridge centres at the northern bend, estate paths, Duklianska and southern fork. A line width can exclude a real frontage. |
| Channel and road · 6 | H54, H55, H58, H107, H131, H224 | Check whether banks and approaches moved between the flight and the terrain survey. |
| Channel only · 1 | H108 | The previous building intersected the modelled river. Check for a displaced mark or misread crossing. |
| Landmark precinct · 4 | H38, H39, H124, H129 | Distinguish the church, chapel and manor outlines from separate outbuildings. |
| Earlier fit · 1 | H105 | Check for a shared range or duplicate near H97. |

## Comparison history

The first template pass at 91234075 placed 210 marks. A separate reviewer found a roof across the stream, fence gaps at ground level and rails obstructing entrances. The next pass at d6980645 added seven fits and withheld H108, H131 and H224. The returning reviewer used Visit judge v2 on all 18 unmarked stills before comparing earlier outputs and A80, R13, R14 and MP-079. They found the pale row and H111 contact improved. They also found a gap in the guided footway, an initial crossing view inside H125’s yard, a tree screening the wrong side of the manor and regular spacing on the banks. Eleven wagon approaches still narrowed to pedestrian width.

At d6cf1546 the guided path supplied the missing footway, the main approach moved to the road, the return aimed toward the first bend and the wagon routing tried a full-width detour. The shared ground sampler also changed. The manor and three entrance checks added in that pass initially had their eye and target coordinates transposed. Discard those four images. The [current set](views.json) corrects the order. The archive view is an approximate attempt at the A80 angle. The guided manor stop remains a different view.

## Reproduction

Run `node checks/village-walk.mjs` in packages/world for both guided approaches, crossing traversal and contact sampling. The door checks begin 45 cm from the outer tread and follow the centre of each approach. They do not test vehicle turning circles, opening doors or the appearance of every threshold.

With the Lab build and corresponding visitor media available, run `node tools/render-street-live.mjs --visit=worlds/sk/zborov/1955/views.json` from the repository root. The offline fixture uses the visitor engine, Three.js still profile, detailed shadows and reflections in Chromium with SwiftShader at 640 × 400. The images are rendered locally. They are not a capture of a deployed release or a Cycles comparison.
