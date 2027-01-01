# L1 streets from survey data and local observations

## Coverage in the three 2026 worlds

The [numeric generator](../../../tools/generate-town.py) fits the street network and each mapped building. The [exporter](../../../tools/town-access.py) writes a complete `properties.json` per world. The [shared property generator](../../../assets/architecture/property-generator.js) combines that plan with local survey rings and fitted components before construction. Keep the survey, the optional frontage observations and the authored fits as the inputs. Regenerate the JSON instead of hand-editing it.

| World | Primary L1 | Service L1 | L1 assembled / in scope | L2 | L3 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Zborov | 799 | 760 | 1,559 / 1,559 | 155 | 4 |
| Dlhá Lúka | 624 | 406 | 1,030 / 1,030 | 0 | 1 |
| Bardejov | 190 | 50 | 240 / 240 | 17 | 0 |
| Total | 1,613 | 1,216 | 2,829 / 2,829 | 172 | 5 |

Count one survey footprint per ID, including mapped wings, garages and sheds. A parent is an inferred relationship. Several footprints can describe a single household. The denominator excludes standalone garden boundaries, bridges and monuments without a building record. L2 and L3 here count only records within the 3,006 footprints.

- **Zborov** keeps the registered polygon frames, survey roof profiles, party walls, joined roofs, fitted streets and door network. The plans supply building use, frontage direction where unconstrained, yard extents and service associations. The five named custom streets and four landmark replacements retain their separate treatment. The 1955 assembly and frozen reference views are unchanged.
- **Dlhá Lúka** resolves template orientation and eaves, fits substantial mapped returns, keeps the pavilion and protects authored gardens and the church. The additional yard pass connected 186 of 322 candidate approaches and added 49 parking strips.
- **Bardejov** retains measured frontage lines and uses 157 template lots, 80 street rows and three whole-building overrides within the L1 inventory. Count provisional survey rows as L1 by default, including context. The additional yard pass connected one of six candidates. Most of this scope is a tight urban core or already fitted.

Those candidate counts are separate from existing entrance networks. A footprint can have no exterior door, a shared entrance or a blocked approach. The [yard pass](../../../assets/scenes/property-yards.js) tests the built threshold against walls, trees, protected routes and prior work. It leaves unresolved connections open rather than cutting through a neighbour.

### Independent aerial check

![Aerial and assembled plans of Zborov, Dlhá Lúka and Bardejov](assembled.jpg)

Cropped and aligned 2025 [MP-167](../../../research/maps/README.md) aerials © GKÚ Bratislava, NLC. Terrain and surface heights © ÚGKK SR, GKÚ Bratislava. Both under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Overlaid with the assembled 2026 wall and access plans derived from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

The reviewer compared the assembled footprints and access strips with ten MP-167 crops at 96 × 76.8 m. Centres in local metres were (−266,−119), (−431,−14), (−390,−106) in Zborov, (−169,−570), (34,−849), (137,−673), (0,−52) in Dlhá Lúka and (−120,390), (42,334), (−65,30) in Bardejov. These are development views, including previously inspected streets.

After correcting the fitted frontage on 70825135 the walk fell from 63.4 m to 8.1 m. Clipping aprons against oblique walls and checking the width of the paving reduced the four flagged Dlhá Lúka driveway intersections to at most 0.041 m². Across all exported routes the reviewer found no overlap with another building above 0.01 m². Small own-threshold overlaps remain, up to 0.46 m². The test uses 2D strips and wall envelopes. It cannot establish 3D clearance, actual vehicle use or exact parcel boundaries.

The missing Bardejov west wing at 118630900, Dlhá Lúka rear extension at 70825759 and covered bay near Zborov 50952009 need further evidence. Some drives still cross apparent grass. Keep these gaps visible when reviewing the next revision.

## Local profiles and access

**Can someone reach the house, and does the street have a credible mix of entrances, gardens, paving and side access?** Retain every known building. Treat a visible contradiction as a reason to reconsider the proposal. Where the evidence is inconclusive, judge use of space and street character. This experiment does not score photorealism.

A profile in `places/sk/localities/<place>/worlds/2026/frontage.json` gives the shared solver local preferences. These are estimates based on [MP-167](../../../research/maps/README.md), the 2025 aerial orthophotography © GKÚ Bratislava, NLC, CC BY 4.0. A small visual sample cannot establish population frequencies. The numbers are conditional preferences, never quotas. The generator has no image input.

- `residentialWalks` and optional `walksByWay` constrain additional inferred sidewalks. For one side, prefer more frontages. Retain mapped footways. An observation along a long way may be too broad for its entire length.
- `trackShare` limits the use of wheel tracks on rough strips. `courtShare` allows a wider opening where a vehicle fits. Quieter roads have lower odds and narrower limits. The layout can continue toward a nearby mapped outbuilding. Compact closed road loops do not receive speculative parking.
- `sharedEntry` favours joining a viable drive over breaking the boundary twice. Test grade, other approaches, width, obstructions and the distance saved. A paved drive supports a walking route. A track needs one widened walking strip. The three draws use separate bits from the stable building seed.
- `accessObservations` is optional and belongs to the final placement pass only. A property key with a pair of points supplies a visible crossing in local metres, road end first. A null rejects that proposal, leaving the existing assembly in charge. The physical checks can still reject a visible alignment. Neither a drive nor a gate establishes parcel rights.

### Review frames

All centres are x,z in each local survey frame. Read 96 × 76.8 m north up at 800 × 640. The [sampler](../../../tools/sample-detached.mjs) and [aerial checks](../../../tools/check-town-aerial.py) give the MP-167 projections. Use the same centre in both output plans. The coordinate conversion to screen pixels is `[400+(u-x)/.12,320+(v-z)/.12]`. The data contain no aerial pixels.

| Survey | Profile observations | Initial blind review, then iteration | Fresh comparison after revision |
| --- | --- | --- | --- |
| Bardejov | −111.63,478.42 | −131.43,394.24 · 40.72,320.97 | No further independent residential block in this narrow cut |
| Zborov | −296.39,875.13 · −262.89,25.28 · 133.48,−104.29 · −450.1,922.6 | −682.15,973.75 · −390.37,−105.86 | −265.94,−119.11 · 29.59,−390.74 |
| Dlhá Lúka | 137.74,−673.18 · 42.65,333.47 · 81.8,−253.45 · 37.01,−550.25 | 34.99,−848.61 · 38.77,137 | −168.93,−569.83 · 0.28,−52.01 |

A separate reviewer read the six aerials before seeing the plans, then compared unlabelled alternatives in varying order. Look for a credible hierarchy of roads and verges, room for a car, repeated openings, clear connections to doors and usable garden space. Report ties and the largest contradiction in each view.

On the first pass the reviewer preferred the new layout on three views, the original on one, and tied both Bardejov views. The review exposed a driveway onto a roundabout, urban wheel tracks, and too many thin strips. After fixing the loop and varying surface, width and depth, the same reviewer preferred the second pass in five of those six. These are **development results**. Wide pads then looked repetitive on quiet streets, so we limited them further.

**The four fresh comparisons split evenly.** The revised plans better preserved interrupted grass margins on one Zborov street and consolidated paving at a bend in Dlhá Lúka. The baseline retained an apparent field-side footpath and paired tracks in the other two views. Both layouts missed some deep yard access. Some sections share a road with earlier samples. This is a small test of transfer to different sections within the same towns.

### Initial frontage study across the full surveys

These measurements precede the street assembly pass below.

| Survey | Twin tracks, before → after | Wider pads now | Walks newly joined to drives | Extensions toward service buildings | Inferred sidewalk length, before → after |
| --- | ---: | ---: | ---: | ---: | ---: |
| Bardejov | 20 → 1 | 3 | 2 | 0 | 0 → 0 m |
| Zborov | 345 → 189 | 19 | 64 | 19 | 7,537 → 4,860 m |
| Dlhá Lúka | 226 → 75 | 35 | 69 | 11 | 3,957 → 745 m |

All 3,006 footprint rings survived. Building, water and fence checks passed. Other cross-property contacts fell from six to four. Unresolved fronts stayed at 159. Against the previous numeric revision, development hits fell from 27 to 26 of 36. On the five marked verges hits stayed at 14 of 20 and grass crossings fell from five to four of 19. Estimated paving over visible green fell from 17,355 to 16,361 m², but increased in Bardejov from 267 to 302 m². Losing a real footpath would also reduce this metric.

### Streets in the three visitor worlds

The [shared street generator](../../../assets/ground/streets.js) reads each world’s original metric lines. A fitted override wins over the source attributes, which win over road class defaults. The same resolved segments describe lane edges to the property solver. Multiple pieces of a way can have the same map ID, so a fitted run also has a surveyed origin.

- The two mesh towns draw joined terrain strips, shoulders, mapped walks, setts, paving, asphalt and gravel through the existing material library. Bardejov keeps its fitted square, roundabout, park and parking edges. Its three measured zebra crossings use the shared paint and refuge treatment. Dlhá Lúka retains the measured footbridge, stream, crossing, bus stop and specifically surfaced path.
- Zborov’s terrain shader consumes the resolved widths and surface classes. The public pavement builder keeps fitted alignments, drops kerbs at drives, blends in stair landings and clips surveyed crossings to the named road. Bridge fits and the bespoke Duklianska alignment remain local.
- `tools/town-access.py --write` exports optional inferred corridors to each dated world’s `sidewalks.json` alongside its property and access plans. An empty object means no **extra** walks. The visitor matches proposals to the final road, skips protected streets and cuts at obstacles, intersections and abrupt grades. The minimum continuous inferred run is 20 m. The fitted minimum remains 6 m. Review the resulting geometry, since the exported lengths are only candidates.

The ordinary `walksByWay` values are `none`, `one` or `both`. Where aerial evidence identifies one side behind grass, `{"side": -1, "verge": 1.55}` reserves a 1.55 m verge. Positive offset follows the left normal `(-dz, dx)` of the source line in plan coordinates. An override on a long way is an approximation. Treat the actual finish and continuity as uncertain between observations.

#### Street assembly results

| 2026 world | Input lines including local replacements | Extra candidate metres | Extra metres built | Existing connected entrances |
| --- | ---: | ---: | ---: | ---: |
| Zborov | 244 | 4,411 | 326 | 765 / 765 |
| Bardejov | 200 | 0 | 0 | 48 / 48 |
| Dlhá Lúka | 148 including 10 watercourses | 0 | 0 | 130 / 153 |

Source IDs and line counts include custom work. They are not a count of ordinary generated roads. Compared with the previous assembly, the same 966 entrance records keep their drive or walk type and connection status. The numeric approach sample still hits 26 of 36 marked locations. Check the dated world reviews for the aerial observations and remaining gaps.

### Walking-height street finishes

The [shared asphalt finish](../../../assets/ground/street-wear.js) uses road width and distance from the centreline for worn wheel paths, intermittent repairs and dusty edges. Zborov applies it under the paint in the terrain shader. Bardejov and Dlhá Lúka identify carriageway triangles in existing asphalt batches so the same material can still serve private drives. Mapped walks shade adjacent ground. The mesh towns also close exposed pavement edges, bed channel drains in gravel and join compatible two-arm bends across survey splits. Complex junctions, bridge ends and fitted replacements keep their own geometry.

Compared the 2026 worlds before (49decfb4) and after from identical 1.72 m WebGL inspection poses. The last street in each town was reserved for validation. These are free views. The 2025 [MP-167 orthophotos](../../../research/maps/README.md) (© GKÚ Bratislava, NLC, CC BY 4.0) constrain layout, parking, markings and verge continuity. They cannot verify the kerb height, aggregate or location of individual repairs.

| World | Street or way | Use | Eye, target and vertical field of view |
| --- | --- | --- | --- |
| zborov | Štúrova | development | `[447.12908,-144.00075,-1551.45066,451.44102,-145.73628,-1530.58355,59]` |
| zborov | Na Stebníčku | validation | `[321.15022,-140.53068,-1686.75354,328.20134,-142.26301,-1664.45704,59]` |
| bardejov | Puškinova | development | `[-115.9,9.83906,393,-120.2,10.52744,414,59]` |
| bardejov | Jiráskova | development | `[-85.2,2.65051,247.1,-66,1.405,256,59]` |
| bardejov | Kpt. Nálepku | validation | `[9.4,5.635,394,11.6,3.525,371,59]` |
| dlha-luka | Hlavná | development | `[-15.6,3.48612,-40,-7.7,2.29475,-17,59]` |
| dlha-luka | 57744261 | development | `[132.6,-4.26763,82,129.5,-4.98375,55,59]` |
| dlha-luka | 57744268 | validation | `[58.4,-0.0545,24.1,85,-2.50563,22,59]` |

After `npm run build` on each revision, use a separate output directory per revision and pose. For example,

```sh
node tools/compare-assembly.mjs exports/street-review bardejov independent --webgl --width=720 --height=432 --pose='[9.4,5.635,394,11.6,3.525,371,59]'
```

On the validation streets, Na Stebníčku gained a more granular shoulder, Kpt. Nálepku a clearer pavement edge beside the marked lane, and 57744268 a less uniform asphalt surface beside the gate openings. The effect in Zborov is modest. Jiráskova exposed striping at a taper during development, so the final version uses the original gravel base and a vertical pavement face. Long straight kerbs, missing local paint and the exact shapes of driveway mouths still need evidence.

The assembly audit below returned the same IDs, access types and connection flags for 966 entrances. 943 connect and 23 in Dlhá Lúka remain unresolved. In `packages/world`, `node checks/roads26.mjs` passed 566 road and bridge routes and `node checks/centre.mjs` passed 133,349 walking steps in Zborov. Three existing road joins still exceed 5 cm. The checks cover traversability and preserve the baseline. They do not certify accessibility.

### Property entrances and landscaping

Compare the 2026 visitor geometry with `40d62772` using the same [WebGL command and aerial source](#walking-height-street-finishes) as above. Use a distinct inspection label for each shot. Each validation pose was set aside before making changes. Each crop spans about 50 × 42 m in the local survey frame, centred near the property rather than the camera. Compare the extent of paving and the green gaps across the street. Individual plants, wheel wear and kerb profiles are L1 inferences.

| World | Street or way | Use | MP-167 centre (m) | Eye, target and vertical field of view |
| --- | --- | --- | --- | --- |
| zborov | Štúrova | development | (-251, 57) | `[446.161729,-144.009579,-1550.953792,435.57895,-145.322319,-1540.138822,59]` |
| zborov | Na Stebníčku 26 | validation | (-367, -56) | `[331.193097,-141.182778,-1657.680332,319.627139,-142.49245,-1647.827433,59]` |
| bardejov | Puškinova | development | (-110, 402) | `[-116,9.842918,393,-109,9.091988,402,59]` |
| bardejov | Kpt. Nálepku | validation | (-4, 466) | `[1.5,8.956048,477,-6,7.818112,466,59]` |
| dlha-luka | Hlavná | development | (-8, -29) | `[-14,3.244375,-43,-8,1.67125,-29,59]` |
| dlha-luka | 57744268 | validation | (61, 18) | `[54,0.115625,24,61,-1.964375,16,59]` |

- [Terrain approaches](../../../assets/scenes/approach-paving.js) can widen at the road if the full mouth lands on one lane and the extra clearance is free. Five Zborov drives accepted a flare. Surveyed endpoints, fitted openings, shared parking pads and approaches across public pavements retain their geometry.
- [Fitted gates](../../../assets/scenes/property-edge.js) use sloping kerb stones at the grate and graded paving with the same wear model as terrain approaches. The static mesh retains small paving and verge sections at distance. The nearest detail cells supply fittings and fine foliage.
- The [low border rule](../../../assets/scenes/verge-bed.js) fits the shared bank, spreading and round shrubs against solid spans, leaving room at posts, gate paths and walks. It yielded 233 strips in Zborov, 7 in Bardejov and 220 in Dlhá Lúka. These count new strips in the actual assemblies, irrespective of the number of shrubs in a strip. The placement test found a trunk in an early Dlhá Lúka proposal. Tree clearance removed that strip.

The [assembly audit](#reproduce-the-assembly-audit) retained all existing centrelines, nominal widths, boundary segments and 966 entrance records. In the exported sites, `lines` describes routes and `edges` includes the new Zborov planting. Check the final flared surface with `packages/world/checks/centre.mjs`. Fitted gate planting is available on each assembled plot as `low`. The Dlhá Lúka route test compares every such strip against trunks and gate crossings. The 23 unresolved entrances and three high road joins from the previous check remain open.

### Reproduce the assembly audit

Run the commands below from the repository root with the dependencies and inputs under [Run](#run). The two generation commands each take the same three [public survey grids](../../../research/maps/property-lidar.md).

```sh
python3 tools/generate-town.py /tmp/lls-output /tmp/baseline --numeric-only --plan-only
python3 tools/generate-town.py /tmp/lls-output /tmp/profiles
python3 tools/check-town-layout.py /tmp/profiles
node tools/check-town-approaches.mjs /tmp/profiles
python3 tools/check-town-verges.py /tmp/baseline /tmp/profiles
python3 tools/town-access.py /tmp/profiles
node tools/check-world-access.mjs /tmp/assembled
python3 tools/town-access.py /tmp/profiles --assembled /tmp/assembled
```

By default the exporter verifies `properties.json`, `access.json` and `sidewalks.json` against the current plans. Use `--write` to refresh them and review any change to the public Zborov data before updating the fingerprints in `tools/world-files.json`. The [world check](../../../tools/check-world-access.mjs) builds each world, derives the expected IDs independently from its source survey and checks level, generator placement and construction. Missing or duplicate builds fail. Inspect `<place>-sites.json` for footprints, selected builders and approach strips. Inspect `<place>-walks.json` for the final fitted and inferred pavement runs, separate from paths already in the base survey. To limit memory, pass a place as the second argument and run one process per world.

The optional `--assembled` audit measures the exported strips at nominal width with square-cut ends. It flags intersections over 0.5 m² at the owning building and over 0.01 m² elsewhere. Inspect any flagged site against the actual wall and threshold.

### Reviewed entrance overrides

The smaller `access.json` files cover selected openings only. The 57 accepted sites below count these specific adaptations. The audit still exports `<place>.json` for comparing that subset with earlier experiments.

| World | Eligible proposals | In access.json | Properties adapted in world | Connected entrances |
| --- | ---: | ---: | ---: | ---: |
| Bardejov | 9 | 9 | 2 | 48 / 48 |
| Dlhá Lúka | 105 | 103 | 44 | 130 / 153 |
| Zborov | 236 | 11 | 11 | 765 / 765 |

The three worlds retain their fitted street sections, building positions, authored routes and fitted garages. Door counts here cover the original approach networks. They exclude the additional yard pass and open parking.

- In Bardejov, use the existing L1 street plots on Puškinova. Two accept the proposed entrance. This small sample does not establish a pattern across Bardejov.
- In Dlhá Lúka, use inferred boundaries. Two rejected proposals remain in the profile as negative observations. Two fitted plots share a drive and walk opening. The same 22 walks and one garage remain unresolved as before, including 13 obstructions and four missing doors.
- Zborov already has extensive paving. Exclude authored corridors, then test openings against existing paths, lane width across short road segments, obstacles and slope. Of 236 candidates, 66 passed the physical checks. After reading their aerial crops, retain 11 in `reviewedOpenings`. Leave uncertain sites, vegetation conflicts and potential duplicates alone. This is a conservative selection of plausible parking strips. Actual parking use is unknown.

For visual spot checks of **assembled** access use 48 × 38.4 m crops centred on Bardejov (−113,376), Dlhá Lúka (201,68) and (−61,−356), and Zborov (−431,−14) and (−107,725). Draw the exported centre lines at their stated widths over MP-167. A footprint aligned with a roof may still miss a gate. The narrow grass strip, gate side and termination at a garage or outbuilding are particularly worth checking.

A separate reviewer also checked these five overlays after filtering the proposals. None of the displayed vehicle strips clearly contradicted the aerial. At (201,68) the proposed drive sits slightly north of the apparent wheel tracks. At (−431,−14) the eastern drive appears to reach a carport roof. Its 2.65 m strip clears the nearest model footprint by 1.59 m. This check cannot establish actual roof overhang or headroom. Retained pedestrian paths also remain uncertain near shrubs in Bardejov and beside parked cars in Zborov.

## Numeric-only baseline before world integration

Can we reconstruct a plausible street using only public geometry and laser heights? This experiment builds three separate L1 layouts. This baseline was separate from the visitor worlds.

[Current street comparisons](verges.jpg) · [Previous street comparisons](streets-2.jpg) · [First pass at street level](street.jpg) · [First pass from above](above.jpg) · [Elevation sources and checks](../../../research/maps/property-lidar.md)

### Previous numeric result · street access and verges

**27 of 36 development approaches now match. On five additional aerial sections, the generator found 14 of 20 visible access strips and crossed 5 of 19 marked grass intervals.** These additional checks are small, manually selected examples. They include misses and false positives. Never use the marks to place a gate.

| Survey | Original 36, first → previous → current | Fresh access hits, first → previous → current | Fresh grass crossings, first → previous → current | Current unresolved fronts |
| --- | ---: | ---: | ---: | ---: |
| Bardejov | 4 → 5 → 6 of 6 | 2 → 1 → 2 of 2 | 0 → 0 → 0 of 2 | 17 |
| Dlhá Lúka | 12 → 14 → 15 of 21 | 3 → 6 → 6 of 10 | 5 → 2 → 2 of 9 | 70 |
| Zborov | 2 → 6 → 6 of 9 | 3 → 7 → 6 of 8 | 3 → 3 → 3 of 8 | 72 |

The [first pass](https://github.com/bodikp/zborov/tree/16413a54/docs/experiments/numeric-town) and [previous revision](https://github.com/bodikp/zborov/tree/6400f52a/docs/experiments/numeric-town) used the same three modern survey extracts. The new rule searches side clearances in finer steps and favours a short walk from the house to a side lane over occupying the lawn with a forecourt. Several alternatives were compared using the original 36 marks. Two reached 27. The retained version preserved the lane width. The fresh test was scored after choosing it. Its total is unchanged from the previous pass. **The model still chooses the wrong side of some homes.** Door positions and access rights remain unknown.

All 3,006 footprints survive. The 159 unresolved fronts include 65 attached candidates. The other buildings include 152 tentative rear walks. There are still six other cross-property contacts, three in each village. Neither water nor another building intersects an access strip in the checks, and the fence checks pass. The new close vegetation uses shared grass species and the actual terrain triangles. Its ground grain stays in local metres across camera moves. The sparse context near the survey edge still exposes missing buildings and makes some high returns look like trees.

| Survey | High green probes without a nearby tree, first → current | Estimated hard surface on visible green, first → current | Green fraction of sampled hard surface, first → current |
| --- | ---: | ---: | ---: |
| Bardejov | 435 → 203 of 981 | 437 → 267 m² | 16.1% → 14.3% |
| Dlhá Lúka | 8,344 → 3,993 of 13,188 | 9,893 → 5,935 m² | 35.5% → 36.6% |
| Zborov | 9,711 → 4,604 of 16,493 | 17,620 → 11,153 m² | 43.7% → 45.2% |

The first-to-current improvements reflect fewer invented sidewalks, more permeable wheel tracks and better canopy continuity. The remaining hard surface is slightly more likely to overlap green in both villages. Some streets are still too bare. In particular, a model can miss a sidewalk without incurring a grass crossing. The checks do not establish photorealism.

### Recheck a fresh section

The [new intervals](../../../tests/fixtures/town-verges.json) use [MP-167](../../../research/maps/README.md) imagery © GKÚ Bratislava, NLC, CC BY 4.0. Each pair of endpoints is in the same 800 × 640 frame as the camera register below, measured from its upper left. Each pixel is 0.12 m. Project the 15 cm aerial as described in [the existing sampler](../../../tools/sample-detached.mjs) with a north-up 96 m span. Use the centre in the fixture. The road ID labels the view, with no role in generation.

Run `python3 tools/check-town-verges.py exports/numeric-town --maps /tmp/verges` to reproduce the counts and five SVG plans without a photo download. Supply earlier output directories first to compare revisions. Black lines show generated walks and drives. A centreline within 0.75 m of an entrance mark can match once (green). Orange shows a miss. A centreline through a visibly closed interval turns it red. Blue shows a clear interval. Unmarked ground is unknown. This is a test of assigned access locations, not a measurement of total driveway precision.

Additional perspective poses use the same centre and directions below. The main walking controls are independent of these review views.

| Place | Map way | Centre | Street direction |
| --- | --- | --- | --- |
| bardejov | 483642615 | -66, 500 | 0.994, 0.1 |
| bardejov | 814520474 | 5.055, 531.935 | -0.070205, -0.997533 |
| zborov | 57744251 | 270.54, 567.785 | 0.556753, 0.830678 |
| zborov | 785890979 | -58.995, -205.33 | 0.999779, 0.021008 |
| dlha-luka | 57744269 | -92.565, -429.525 | -0.511124, -0.859507 |
| dlha-luka | 57744238 | 213.55, -238.26 | -0.478359, -0.878164 |

## Aerial review at 6400f52a

**The strongest gain is in the layout of public space and canopy. Property access remains uncertain.** All measurements below compare the same three surveys against [the first generator](https://github.com/bodikp/zborov/tree/16413a54/docs/experiments/numeric-town). Neither generator reads photographs or masks. The 2025 imagery was used for review during development, including visual checks of nine registered areas in three towns. No address-specific corrections enter the generator.

| Public survey | Approach marks before → now | Main buildings with no assigned front | High green samples without a tree within 5 m | Inferred hard surface over green, m² |
| --- | ---: | ---: | ---: | ---: |
| Bardejov centre and southern walk | 4 → 5 of 6 | 23 → 17 | 435 → 202 of 981 | 437 → 270 |
| Dlhá Lúka | 12 → 14 of 21 | 149 → 70 | 8,344 → 3,993 of 13,188 | 9,893 → 5,922 |
| Zborov | 2 → 6 of 9 | 176 → 72 | 9,711 → 4,604 of 16,493 | 17,620 → 11,321 |

The stretch goals were 27 of 36 approaches, at most 174 unresolved fronts, fewer omitted crowns and less inferred pavement over green in every survey. **25/36 approaches still falls short.** All 3,006 rings survived, including seven context buildings. Two independent builds produced byte-identical plans. The geometric checks found no approach through water or another footprint and no fence centreline crossing another fence, a building or an access strip. Six pairs of routes from different properties still touch after excluding same-building and explicitly linked routes, up from four. These need inspection, particularly adjacent gates. A route is never evidence of ownership or a public right of way.

### What the images changed

- **Bardejov** had front gardens and grass in a paved square. Closed networks of stone streets sharing a square name now form a plaza. Adjacent fronts lose suburban fences, and measured low and high roof returns inform eaves and window spacing. The two sides of the square read better. The roofs still repeat, the trees and planting beds are incomplete, and the civic architecture and walls by the southern junction are missing.
- **Dlhá Lúka** lost much of its tree canopy because a peak above the stream was rejected as a trunk in water. The generator now searches nearby high returns for an unobstructed root and fills continuous rough canopy. The tree line now frames the road. Gaps remain, especially by yards, and inferred stream width is unreliable. Short return clusters can be bushes, vehicles or unmapped structures.
- **Zborov** showed disconnected rear buildings, invented side parking and too much sidewalk. The solver tests both sides, estimates passability using the 1 m height field and considers a short forecourt or wheel tracks. Blocked fronts can use an offset gate or a shared drive. The southern footbridge approach still lacks the hard-packed yard and several structures visible in the aerial. The primary road still has incorrect gate positions.

The [rear access search](../../../packages/generator/access.py) uses a local 1 m grid, penalises clutter, rejects steep search edges, checks the resulting strip against buffered geometry and joins existing routes where possible. It adds 150 tentative dirt paths. These explain much of the numerical improvement. The 159 buildings without a front still include 65 probable attached wings. The search does not prove the position of a door, the final grade of every simplified bend or whether a fence exists.

### Reproduce the aerial checks

Use the run commands below for both revisions in separate output directories. The [aerial checker](../../../tools/check-town-aerial.py) reads the 2025 [MP-167 orthophoto](../../../research/maps/README.md) © GKÚ Bratislava, NLC, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Supply the BARDEJOV 3-8, 2-5 and 2-6 TIFFs with world files and the registered Zborov WebP tiles (13 × 15, 1,024 px, 0.15 m, top left at −988, −868). These are aerial photos, separate from the 2022 LiDAR.

```sh
python3 tools/check-town-aerial.py /tmp/sheets /tmp/village exports/previous exports/numeric-town --grids /tmp/lls-output
```

- Canopy probes use a fixed 4 m lattice with 4–32 m above-ground returns, at least 3 m from mapped roofs, and a green pixel in 2025. This combines LiDAR and imagery. A 5 m hit measures proximity, not tree count, crown size or species. The reverse test matters too. The share of lit proposed tree sites with nearby green changed from 35.1% to 33.7% in Bardejov, 39.1% to 41.6% in Dlhá Lúka and 58.9% to 56.6% in Zborov. Dense canopy can hide ground, winter returns include structures and the survey edges omit buildings.
- Hard surface samples use a 25 cm grid over the union of approaches and inferred sidewalks, counting only the two compacted strips of a track. Trails, mapped roads and plazas are excluded. Multiplying green hits by 0.0625 gives m². Green uses the same threshold as the previous aerial screen. Unlit samples are excluded. This measures a conflict signal, not actual errors. Less paving reduced total overlap, but the green fraction went from 16.1% to 14.6% in Bardejov, 35.5% to 36.4% in Dlhá Lúka and 43.7% to 45.5% in Zborov. Reducing coverage alone can make the area look better.
- The 36 approach marks are a small development sample. A hit means at least one path crosses an accepted interval. It does not penalise an extra driveway. The next independent benchmark should mark visible entrances **and** clearly uninterrupted verges on new streets, excluding shadows, trees and changes between surveys.

### Camera register

The paired renders used a viewport of 800 × 640. Each row specifies the local centre and street direction in east/south metres. Use the same pose with `span: 96` for the north-up 96 × 76.8 m orthographic comparison. The survey windows are from outside the initial four street cameras. They were selected for dense or unresolved frontage before this pass. They are review examples, not a random population sample.

| Place | Map way | Centre | Street direction |
| --- | --- | --- | --- |
| bardejov | 71907222 | 76.085, 68.765 | 0.093438, -0.995625 |
| bardejov | 368753492 | 25.215, -15.555 | 0.075026, 0.997182 |
| bardejov | 387713931 | 46.595, 282.7 | -0.807917, 0.589296 |
| zborov | 514619990 | -83.64, 937.95 | -0.824395, -0.566015 |
| zborov | 60335230 | 9.535, 553.445 | -0.560334, 0.828267 |
| zborov | 60335230 | 106.165, 371.465 | -0.189692, 0.981844 |
| dlha-luka | 57744259 | 280.835, 204.485 | 0.933029, -0.359802 |
| dlha-luka | 57744252 | 349.8, 524.86 | -0.439942, -0.898026 |
| dlha-luka | 57744261 | 135.765, -56.235 | -0.039334, -0.999226 |

In the offline page console, substitute one row for the example values below. Omit the span for the perspective street view.

```js
const [x,z,dx,dz]=[76.085,68.765,.093438,-.995625];
review.poses[8]={center:[x,z],eye:[x,1.68,z],target:[x+dx*18,z+dz*18],span:96};
review.show(8);
```

## Run

From the repository root, use Node 24 with the locked dependencies, Python 3 with NumPy, SciPy, Shapely 2, pyproj and Pillow with libtiff. Use the paired NPZs from the public [LiDAR extractor](../../../tools/extract-property-lidar.py), or supply their ZIP in place of the grid directory.

```sh
python3 tools/extract-property-lidar.py /tmp/lls-cache /tmp/lls-output
python3 tools/generate-town.py /tmp/lls-output exports/numeric-town --numeric-only
python3 tools/check-town-layout.py exports/numeric-town
node tools/check-town-approaches.mjs exports/numeric-town
```

The first command can be skipped with cached grids. Generation and the layout check accept `--town dlha-luka`, `--town bardejov` or `--town zborov`. The approach comparison expects all three. Use `--plan-only` to skip visualization. Run `node tools/town-preview.mjs exports/numeric-town` to rebuild just the pages. Each HTML file includes its own compressed plan and Three.js review code. Open it in a modern browser with WebGL2 and DecompressionStream. Map shows the whole extent. Tap a location to move to a nearby line in the mapped network. The street camera is free to move and has no collision or public-route checks.

## What the layout contains

The [reader](../../../packages/generator/survey.py) takes original building rings, selected map tags and centre lines from each survey, per-building LiDAR estimates and the paired 1 m grids. It also retains road surface tags and uses street names for closed stone squares. It excludes authored houses, inferred plots, roof colours, image masks, landmarks and visitor placements. No visual input, model calls or manual exceptions enter the solve. Survey boundaries and source selection still matter.

The [planner](../../../packages/generator/plan.py) emits one gzipped JSON layout per survey in local east/south metres. A building retains its way ID and exact source ring, optional shared-wall links and inferred parent, roof estimate type, seed, street and front wall where resolved. Heights are metres above ground. The terrain record stores a smoothed 2 m grid of signed little-endian centimetres relative to its Bpv datum. Sample from the top left at (x,z) in increasing column and row order. Outside the grid evidence, the preview extends the edge. Tree candidates come from above-ground peaks screened against mapped buildings and corridors. These are uncertain crown centres.

The [frontage solver](../../../packages/generator/frontages.py) groups buildings by road and side, splits frontage intervals between neighbours and tries to fit a vehicle strip beside a building. It reserves the footprints, road edges, water and access before cutting fence segments. A side parking strip is a hypothesis. No ownership boundaries are implied. The [preview](../../../packages/generator/preview.js) uses shared surveyed roofs, façade components, materials, fences and vegetation. Window spacing, entry steps, trim and distant vegetation are illustrative. The map simplifies geometry for speed.

## First generator at 16413a54

1. The initial geometry pass produced a continuous lawn, floating tree crowns, 15 vehicle approaches and road surfaces interrupted by terrain on the Zborov slope. The revised renderer projects the street surfaces onto one terrain mesh. Nearby trees use shared specimens.
2. The street pass added side parking, front fences, services, gardens and candidate pavements. Rejecting an entire pavement at the first intersection left almost no usable runs. Splitting the line around conflicts produced 236 inferred runs across the three surveys.
3. Street checks found seven approaches through water, paths cutting back through the originating building, and overlapping fence ends. The planner now tests alternate walls, turns after a perpendicular landing and clips side returns after primary boundaries. A tight corner in Dlhá Lúka exposed a door above asphalt. The solver now tries other sides before using a flush entrance. Close views trim assumed road widths against walls.
4. Bridge inspection showed a draped path under a raised deck. The detail view now interrupts the ground paint beneath the crossing. The bridge camera compares candidate viewing directions against measured canopy peaks.

### First generator results

| Extent | Rings | Walks | Vehicle strips | Fence runs | Main buildings without front | Approach marks hit |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Bardejov centre and southern walk | 250 + 7 context | 183 | 26 | 256 | 23 | 4/6 |
| Dlhá Lúka | 1,031 | 476 | 340 | 1,104 | 149 | 12/21 |
| Zborov | 1,718 | 780 | 482 | 1,674 | 176 | 2/9 |

Two runs produced identical compressed plans. Every ring was retained. The plan check found no fence centreline crossing another fence, a building or a full-width approach. It found no approach through water or another footprint. Thirty-seven approach strips touch another strip. Some may be shared. The check does not verify access rights, real entrances, surface grading, post thickness, wall openings or structural bridge clearances.

The [36 hand-read cross sections](../../../tests/fixtures/detached-crossings.js) are used only after generation. Any walk or drive centreline through an accepted interval within 0.75 m counts once. Eighteen matches compare with 12 for the earlier numeric detached study. The sample is small, previously seen and selected for legibility. More candidate strips can raise that score even if some are spurious. Of 848 vehicle strips, 17 start at mapped garages and 831 are inferred side parking. Do not use 18/36 as a measure of all property accuracy.

### Problems recorded at 16413a54

- The 348 unresolved main frontages need review by type. Generic tags include rear buildings and attached wings. A nearest-parent link within 8 m can cross a true boundary. The next comparison should count false driveways as well as missed ones on new street sections.
- Roof and opening repetition, empty setbacks and abrupt transitions to simplified trees remain visible. This experiment makes no claim to detailed urban architecture or photorealism. The old town needs distinct row, shop and civic models. A missing OSM building stays missing.
- Streams are painted bands with heuristic widths. The 39 potential spans mix tagged bridges and geometric crossings, including possible culverts and fords. Water, grades and public connectivity need independent evidence. Bardejov's retained lines lack the bridge attributes and stream layer needed to infer its gate crossing.
- Only the three modern surveys are supported. Scope clipping, city streaming, collision navigation, historical reconstruction and world migration are outside this experiment.

Data © OpenStreetMap contributors under [ODbL](https://www.openstreetmap.org/copyright), DMR 5.0 and DMP 1.0 © ÚGKK SR under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The linked survey note records the source cuts and transformations.
