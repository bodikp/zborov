# Residential plots · 2026 review

[Fixed brief](../brief.md) · [Evidence and dimensions](../../../evidence.md) · [Judge and reproduction](../../../../../../.agents/skills/world-building/review.md#template-judge-v1) · [Open gallery](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/property) · [Change a design](https://zborov-lab.bodikp.chatgpt.site/production.html#property)

**Decision · Lab study. Hold automatic use in Zborov.** The library can build and inspect a house, connected access, roadside and garden as one property. It provides no fitted property boundary, assignment or distribution for the village. Keep prototype house studies out of automatic family selection. The existing service selector is unchanged. All views are in daylight. The only period assessed is 2026.

## First independent assessment

The reviewer began with no prior exposure to the model, photos or drafts and used Template Judge v1. They reviewed all 12 Cycles and 12 WebGL images at 840 × 630 before the eleven designated source images and earlier WebGL drafts. No earlier Cycles set and no unexposed validation observations were provided. The builder had seen development photos and the regional transfer decisions. Base `70082d6` plus the residential work.

Cells give **realism / construction**. The last verdict is regional resemblance for the visible feature, shared by the two outputs unless stated. P means Pass, M Partial, F Fail and U Unverified. No overall average.

| Camera | Cycles | WebGL | Region | What the reviewer saw |
| --- | --- | --- | --- | --- |
| property | M/P | M/P | M | Gate latch and deep reveals read well. Glass, pier texture and grass are weak. |
| track | F/P | F/P | M | Connected wheel strips. Straight edges and sparse grass stand out. |
| landing | M/M | F/M | U | The posts appear to pierce stair noses. The SNP porch cannot establish this stair. |
| plot | F/P | F/P | M | Tracks reach the garage. Diagonal lawn repetition and small uniform plants. |
| longHouse | M/M | F/P | M | Good eaves. A dark slit below the crossing in Cycles, live roof shimmer and regular plaster cracks. |
| barn | M/P | F/P | M | Hinge straps and threshold read well. A grid crosses the live doors. The Cigeľka building has a broader, lower roof and horizontal courses. |
| hipRoof | M/P | M/P | P | The silhouette and projecting rail have separate support. Glazing repeats and the roof shimmers. |
| crossRoof | M/M | M/M | M | Displaced downpipe. The Koprivnica example has a deeper return and clipped roof. |
| culvert | F/M | F/M | M | Thin deck, too even a trench, pipe looks like a disk. |
| sideGarage | M/M | M/M | M | Recess and court read well. The joint is hidden and SNP has a much wider covered court. |
| garagePair | F/M | F/M | U | Dashed seams and cloned doors. A short apron makes the second approach doubtful. |
| upperEnd | M/P | M/P | M | Paired lights and walk read well. Upper arrangement unknown. |

**Variation · Partial** in both. Differences in roof, access and service buildings remain visible. Doors, window rhythms, grass and road patches repeat. No continuous street of these six plots has been tested. **Generalization · Unverified**. Do not count photos used for component decisions as transfer evidence.

## Changes after review

1. Centre a shared vehicle gate on the two bays. Broaden the last 6.4 m in front of the doors and allow 3.6 m for the taper. Replace the grid at the turning area with a continuous concrete surface. Give the two leaves of the second opening inset lights. Recess backing behind the boards, including the barn doors.
2. Land the railing uprights on each tread and run the upper rail back across the landing. Place the wing downpipes against the two side walls with outlets at the front of the return gutters.
3. Use a non-repeating colour field and continuous UV variation on grass. Keep direction and pitch on modular paving. Form a continuous drain below the crossing with a projecting lip, hollow inlet, trapped gravel and planting on the slopes. Carry the approach edges down to the verge. The second pass exposed a sharp notch in the distant hills. The final pass blends their slope into the road and narrows the grass blades.

## Inspection scope

The comparison uses the same six plot IDs, 12 local cameras and scene construction in both outputs. The seed is `property/` plus the recipe key, with named streams for each part. The village renderer mounts the same property without the synthetic neighbours. Its light, shadows, field of view after free movement and background can differ. The [SNP links](../../../evidence.md#follow-the-connections) test three visible relationships, with no fitted comparison to an individual property.

Blender 4.3.2, Cycles with nine samples and Open Image Denoise. Three.js r188 with software WebGL, orbit controls and a reset camera. Initial base `70082d6`, integration base `37d4cb1`. Intermediate input signature `d1474f0dbc21717b6bfdc28f8a5cc92bbf80c1b5c19e217f9e0bbad99260c043`. Final input signature `55b0cb7bd4c699d9ac58e09e71d9fc3421e07e1c7a5f3560132cf4ef264f551b`. The signatures cover the source, lockfile, render pipeline and sky. See the [released index](https://zborov-lab.bodikp.chatgpt.site/properties/index.json) for individual image hashes.

The frontage tests trace each pedestrian opening to the landing, each full or paired drive to the road grade and every planted bed clear of the approaches. The double garage test sweeps a 4.4 × 1.8 m rectangle over 101 positions per bay on a prescribed path. This checks the paved envelope only. No vehicle steering model, gate motion, street parking, interior, collision or drainage simulation is included. Walk tests on the established world protect the visitor model only.

## Engineering checks

The five extra diagnostic cameras in Cycles showed the steps from behind, the wing gutter from above, the downstream end of the pipe, the view out of the right-hand bay and a high view over the court. They were checked separately at six samples. Only the 12 registered images ship. The riser faces are clear of the uprights, the pipe reaches the channel and the paved taper is visible from the doors. The gravel pieces still look angular. A roof meeting another roof at a plausible angle does not establish that a real joint is flashed correctly.

The offline WebGL fixture verified all 12 camera resets and produced non-empty frames. A separate controller check with stand-ins for the page and visitor camera exercised the 13 choices, retaining edits across angles, reset, returning to the village and restoring the furnished yard. This leaves on-device frame times, full-page interaction and visual integration with live terrain unverified.

Triangle and draw counts below belong to the orbit view, including the contextual trees and background. Texture bytes count unique source arrays. They exclude mipmaps, GPU overhead and the rest of the village. The live editor keeps one plot mounted and shares material maps across changes. No street memory budget or frame rate can be inferred from these figures.

## Follow-up independent assessment

The same reviewer had seen the preceding candidates and evidence. They reviewed the final 24 frames, the five diagnostic angles, the eleven comparisons and then the 24 preceding frames, without the builder's conclusions. Each link opens the saved camera. Use **Explore in 3D** for the corresponding WebGL view.

| View | Cycles | WebGL | Region | Triangles | Calls | MiB | Visible reason |
| --- | --- | --- | --- | ---: | ---: | ---: | --- |
| [property](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/property) | M/P | M/P | M | 1,125,770 | 88 | 23.25 | Hinges, joined path and visible returns. Smoother piers than Jedlinka. Glazing looks flat live. |
| [track](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/track) | F/P | F/P | M | 1,206,842 | 89 | 23.25 | Both strips meet the gate. Individual V-shaped clumps repeat at the edges. |
| [landing](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/landing) | M/P | F/P | U | 1,037,258 | 83 | 23.25 | Feet are on the steps and rails return. Flat grass and glass remain. Different porch at SNP. |
| [plot](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/plot) | M/P | M/P | M | 1,214,284 | 92 | 23.25 | Clear paths with much less diagonal repetition. The small beds lack the mass of a grown garden. |
| [longHouse](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/longHouse) | M/P | F/P | M | 1,069,032 | 88 | 20.25 | Continuous route across a deeper edge. Live tile aliasing and repeated cracks remain. |
| [barn](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/barn) | M/P | M/P | M | 873,711 | 78 | 20.25 | The vertical doors read clearly. The roof is steeper and the timber newer than in Cigeľka. |
| [hipRoof](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/hipRoof) | M/P | M/P | P | 1,111,312 | 88 | 25.50 | Hip and balcony rail read well. Repeated glazing and roof texture remain. |
| [crossRoof](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/crossRoof) | M/P | M/P | M | 1,048,650 | 92 | 24.00 | The elbow meets the gutter. The photographed entry has more shelter and a clipped tip. |
| [culvert](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/culvert) | M/P | F/P | M | 882,099 | 75 | 24.00 | A clear rim and bearing. The live bore still reads flat. Ground vegetation repeats. |
| [sideGarage](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/sideGarage) | M/M | M/M | M | 869,899 | 83 | 26.25 | Paving meets recessed doors. Hidden drainage and a smaller court than SNP. |
| [garagePair](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/garagePair) | M/P | F/P | U | 926,414 | 77 | 22.50 | Both bays connect. The right door shows dashed seams over the new glazing in WebGL. |
| [upperEnd](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/upperEnd) | M/P | M/P | M | 1,179,100 | 90 | 22.50 | Gate and walk align. Repetitive openings. The precedent only supports orientation. |

The five additional Cycles views were scored separately in realism / construction / regional order. **stepBack** M/P/U confirms tread contacts. **otherEave** M/M/M reveals a raised outlet lip. **headwall** F/P/M shows a hollow pipe, cuboid stones and repeated grass. **bayExit** and **upperCourt** M/P/U show the broadened route. WebGL for these extra angles remains unverified.

**Variation remains Partial** in both outputs. The differences in massing, boundaries and approaches help. Windows, planting and wear still repeat. No photographed parcel has been established. **Generalization remains Unverified.** A fresh transfer set is needed. The previous six validation villages cannot serve as a blind test.

The second review found better stair contacts, wing drainage, barn grain, lawn variation, crossing supports and vehicle access. The new glazing makes the live door seams more visible. The ground colour changes abruptly beside the plot and a neighbouring wall appears to float in the garage-court view. The background belongs to the camera set.

Before considering deployment in the visitor world, inspect the door and roof sampling in motion, soften the repeated verge and ditch treatment, and inspect the outlet and roof junction at the attached garage. Repeat the same cameras after changes and measure a street of mixed properties before selecting a detail strategy.

## Duklianska

**Release for inspection in the Lab. Hold automatic adoption.** The working base is `1f61db8`. The [street experiment](../../../../../../places/sk/localities/zborov/worlds/2026/parts/duklianska/README.md#residential-details-on-the-whole-street) transfers shared parts to surveyed geometry, with no automatic assignment of a house plan. The 2026 visitor site, historical states, previous gallery and Cycles plates are outside this comparison. No new photograph, Google image or training sample was taken. The existing registered camera poses serve only to revisit geometry. Opening variation is deterministic from the building ID and aperture centre. Garden variation uses form, station and lateral position.

### Independent WebGL review

The separate reviewer had seen the residential studies, earlier drafts and their references. In the first round they examined eight new village cameras at 960 × 600 using Chromium SwiftShader with reduced effects. In the second they saw those eight again and three additional angles, with shadows, finish detail and reflections enabled. In both rounds they inspected the Houses edition first, read the [regional brief](../../../evidence.md) and [street scope](../../../../../../places/sk/localities/zborov/worlds/2026/parts/duklianska/README.md), then compared the Street edition. No independent address photography or held-out street was available. The change of lighting between rounds limits attribution.

The first two score columns give realism / construction. P means Pass, M Partial, F Fail and U Unverified. Regional refers only to visible feature types in the second review. The first eight views were all Partial for regional resemblance.

| Camera | First | Second | Regional | Strongest observation from the second round |
| --- | --- | --- | --- | --- |
| No. 28 overhead | F/F | M/P | M | The balcony returns meet the slab and the wire run ends on a post. Bands cross the walk. |
| SV-027 | F/M | F/M | M | Fine wire fades at the bend. The eave breaks into dashes. |
| 171 left | — | F/P | M | Timber runs upright. Diagonal shadow bands remain on the wall. |
| 180 left | F/M | M/M | M | The grain improved. The porch support still appears outside the fence. |
| 236 left | F/F | F/P | M | Balcony stands on the slab. Shadow bands cross the plaster. |
| 440 left | — | F/M | M | Dark crowns partly mask the house. The tan drive meets undifferentiated wire. |
| 449 left | F/M | F/M | M | A post now supports the end. The crossing still reads as fixed. |
| 517 right | F/M | M/P | M | Fan spokes reach the rail. Green tile highlights repeat. |
| 617 right | F/M | F/M | M | The fence has a terminal post. A white sash shows broken fine lines. |
| 626 right | — | F/M | U | Dark foliage obscures the view. The gate and next fence appear separated. |
| 654 right | F/M | M/M | M | The horizontal slats have end supports. The entrance reads as a flat arch. |

**Variation was Partial** in both rounds. Glazing, garden screens and mailboxes repeat despite clear differences in roofs and boundaries. Generalization, individual address accuracy and the Houses edition’s Cycles result remain unverified. The priority fixes were seated rails and ends, full-depth openings where possible and directionally correct timber with less tile glare. After review, the final pass framed the wire bay crossing the tan drive as a closed leaf, added porch arch returns and lifted the foliage albedo. It also kept raised roof folds clear of the adaptive surface and scaled the wide shadow bias in texels for lower resolutions. These are follow-up changes, without a new independent approval.

### Whole-scene cost

The [offline fixture](../../../../../../tools/render-street-live.mjs) used the same real village WebGL engine and 2026 assets as the Lab. In the timed run the browser used SwiftShader with its default reduced effects at 640 × 400, adaptive panels at 1 px, and planting and finishes enabled. After warming both at SV-027, the fixture took one synchronized draw per edition at every 61 m from 7 through 678 m in each viewing direction. The first edition alternates by view. The 24 samples per edition include paging on camera jumps. These are CPU rasterization timings with readback. They do not predict interactive frame rates on a tablet.

| Edition | Median draw | p95 | Median draws per frame | Median triangles | Peak tracked MiB |
| --- | ---: | ---: | ---: | ---: | ---: |
| Street | 1,186.6 ms | 1,585.0 ms | 133.5 | 987,255 | 61.5 |
| Houses | 1,259.5 ms | 1,901.5 ms | 144.5 | 1,034,383 | 84.0 |

The median draw took 6.1% longer. The heaviest common view was station 251 left, with 2.51 M and 2.59 M triangles. The Houses p95 came from station 7 right, where both drew exactly 944,518 triangles in 184 calls. A single spike there cannot be attributed to extra geometry. Repeat on hardware with **Compare editions** and use **Benchmark walk** for sustained motion before making a promotion decision.

The tracked estimate sums the active panel buffers, reserved pages, fitted geometry and finish maps. It excludes the base village, crown buffers, temporary and driver allocations, shadow targets and inactive editions. The fitted batches store 438,618 triangles in 26,703,086 bytes before frustum culling. Separating the two road sides and reducing garden cell length from 64 m to 24 m cut the median scene triangle increase from 9.2% to 4.8% across the same poses. The walk audit also exercised 13,420 steps, 34 registered cameras, both extents, the era switch and restoration of the Street meshlet source.
