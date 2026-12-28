# St Elisabeth · nave and west gallery · rounds 58–69

[Brief](../brief.md) · [Pews and paving](../nave-floor.md) · [West gallery](../west-gallery.md) · [Previous checkpoint](checkpoint-57.md)

Two independent reviewers alternated focused checks using [Landmark Judge v1](https://github.com/bodikp/zborov/blob/74e151dc2a5952c25253ab8ff8c67ee4ebb03f78/.agents/skills/reconstruct-landmark/references/judge-v1.md). Each inspection covers six views in two renderers. The reviewers examined unmarked frames before comparing them with the corresponding originals and earlier versions. They knew the project and had seen many of the originals. Each reported visible limitations. Numeric ratings are limited to fitted comparisons. No withheld photos entered the focused passes.

Use the named revision and the [capture procedure](extended-rounds.md#reproducing-a-comparison). WebGL is 640 px wide. Cycles is 512 px for the fitted photographs and 640 px for the free views, with four samples and denoising. Both use the full source aspect and the closed model doors. Check the open rear doorway only for persistent construction. The two FM photographs represent one visit.

- The supplementary Cycles test in round 59 uses the same fitted station and 24 samples.
- The first free views for round 60 had picked up later material changes. They were replaced before the final judgments. All 71 scene inputs agreed between the corrected free and fitted Cycles runs. The same comparison passed for round 61.
- Round 62 changed only the live renderer. The six Cycles files are identical to round 61 and were reviewed again. The separate south entrance control rendered identically in WebGL with and without the reflection pass.
- In round 64 the three additional WM comparisons use 3dc84f4 as the previous version, at 512 px in both engines.

## 58 · Raised boards and scrolled pew ends · 385b148

**Keep the new pews as a study. Reject close 2026 parity.** Each engine still looks synthetic at viewing size. The opposing views confirm the placement of major fittings and support partial resemblance. My landmark recommendation remains accuracy 2, realism 1 and coverage 1.

The full brief covers the cathedral, setting, people, fittings and works. These twelve daylight frames test the nave and joinery in two directions. I knew the sources and round 57. I inspected the unmarked round 58 outputs and native details first, the four originals next and round 57 last. The free views lack paired photographs. The door stayed fixed. I excluded flash, casts, clipping, watermarks and lens effects from the target.

The two FM views share a 2021 visit. In KE-WM-43591043 visitors obscure part of the 2015 seating. The model lacks visitors and some separate chairs. KE-DSA-09 has uncertain date, station and perspective correction. Both camera tolerances are missed. Seating and lamps remain movable and scale, current works and the 2026 layout remain unverified.

### Timber finish

I recommend **accuracy 2, realism 1, coverage 1** for material.timber.joinery.varnished against a target of 3, 3 and 2. Four views support the dark inset panels, cap sheen, warm edges and carved profile at one interior installation. The shared finish has selective coverage. Other joinery and exterior use remain untested. Species, stain, varnish and repairs are uncertain.

WebGL shows faint grain across the broad right back in KE-FM-335231 and a thin highlight on its corner. The cap reads as a bevel, the wear as a narrow uniform stripe. Cycles gives the left curve in KE-FM-335233 a softer glint but loses much of the relief. The render scale and denoising at four samples limit judgments about pores and local roughness. The photos show reflected points following many small carved leaves.

### Gains and losses from round 57

The new curved ends, raised sill and recessed backs give both directions a more convincing outline. Red pads look thinner. The high view shows a credible narrow line of light along the rails. WebGL reveals the inset border more clearly but the clean grey boards and peg feet suggest weak contact. The images leave physical separation uncertain.

Cycles loses foreground shadow detail in KE-WM-43591043 and the free nave. In the left quarter of the bottom fifth of the nave, pixels below 16 on a 0–255 luma scale increased from 64% to 80%. The same region in the free organ improved from 40% to 32%. This local change includes different geometry. Framing and upper nave exposure hold in all six pairs. I see no new obstruction of the shrine, canopy or loft.

### Priorities

1. Round the cap and vary wear along handled edges. Follow the narrow reflection from KE-FM-335233 to the reverse left bank in KE-WM-43591043.
2. Refine the carved foliage and paired terminal panels. Check the near right end in KE-FM-335231, then the shorter bank in KE-DSA-09.
3. Check contact between the feet and sill, weather the deck and keep panel relief readable in shadow. Check KE-FM-335231 against KE-WM-43591043 and both free views in each engine.

| Camera | Output | Realism | Visible evidence | Resemblance | Mismatch or limit | Accuracy | Realism level |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| KE-DSA-09 | WebGL | Fail | The bare checkerboard at left, repeated triangular vault edges and sharp stripes on the pew decks read as patterns. | Partial | The two banks and chair group survive. The short bank lacks the paired carved rear panels and much of the near left pier falls out of view. Station uncertain. | 2 | 1 |
| KE-DSA-09 | Cycles | Fail | Black bench backs form unbroken planes under parallel bright rails. The distant retable merges with the luminous glass. | Partial | Thin cap highlights agree from above. The carved back near the pulpit is unresolved and the canopy sits too low relative to the altar. Both camera tolerances are missed. | 2 | 1 |
| KE-FM-335231 | WebGL | Fail | A rigid red cone hangs inside the gold oval. At lower right the clean striped platform and thin square feet lack contact shadows. | Partial | The pulpit and organ reverse correctly. The worn wood beneath the seats becomes pale fresh boards and the near loose chairs are missing. | 2 | 1 |
| KE-FM-335231 | Cycles | Fail | The suspended figure ends in a blunt drum. Smooth red pads meet unbroken timber edges in the front row. | Partial | The aisle has the right scrolled silhouette. The lower right cap lacks the rolled lip and patchy amber wear. The fixed door closes the photographed passage. | 2 | 1 |
| KE-FM-335233 | WebGL | Fail | Facets break the near left scroll into flat bands. Identical cap glints repeat above red pads and a spotless tile grid. | Partial | The twin organ towers, curved ends and raised sill agree. Broad curls replace dense foliage and the cap lacks the warm rubbed crest. | 2 | 1 |
| KE-FM-335233 | Cycles | Fail | Warm bounce gives the aisle depth, but the nearest end is a smooth dark cutout with a short blunt foot. | Partial | The narrow cap reflection follows the curve. The continuous sill and pads read well, while the carved end loses depth and the lower organ light almost disappears. | 2 | 1 |
| KE-WM-43591043 | WebGL | Fail | Sharp rectangular insets and identical broad cut lines repeat down the left bank. The diagonal aisle has a flat finish. | Partial | The pulpit and right shrine flank the chancel. The pew shoulders look angular and carry far less glancing relief than the visible left bank. | 2 | 1 |
| KE-WM-43591043 | Cycles | Fail | The aisle has credible reflected light but the nearest backs sink to black below hard horizontal strips. The right shrine has stick figures. | Partial | Inset backs and dark varnish read broadly. Shadow hides the narrow carved edges on the left and the chandelier exposes too much of the suspended oval. | 2 | 1 |
| nave | WebGL | Fail | Pale cap edges draw a repeated line over perfectly square insets. Both side windows show the same pattern. | Partial | The facing pulpit and right shrine agree with the eastward photographs. The lamp covers much of the oval and relief repeats along the pews. Free station. | null | null |
| nave | Cycles | Fail | The near backs fall almost to black and the end scrolls flatten. Warm aisle light helps separate the benches. | Partial | The eastward order of fittings holds. The near bank loses the inset detail visible in the aisle photograph and the right shrine is sparse. Free station. | null | null |
| organ | WebGL | Fail | Faceted scroll edges repeat at lower left. Identical red seat strips and the regular rings under the organ look manufactured. | Partial | The right pulpit and organ sit in the expected order. Cap wear is weak, and the gallery screen loses its crossing cusps. Free station. | null | null |
| organ | Cycles | Fail | The underside shadow gives the canopy depth. Nearest caps have uniform highlights and the basket figures look like blunt pegs. | Partial | The curved end profiles and dark wood agree broadly with the westward photos. The lower glass is mostly hidden and the door is closed. Free station. | null | null |

## 59 · Paving at measured scale · 8170c39

The 2026 target includes the cathedral, setting, tower, crypt, fittings, people and temporary works. These six pairs test the nave only. I recommend keeping landmark accuracy 2, realism 1 and coverage 1 pending broader checks. The axis, organ and sanctuary are recognisable. Stylised sculpture, repeating panels and simplified light remain obvious in both engines. I would withhold photographic and 2026 parity acceptance.

I had seen the references and earlier passes through round 58. I inspected all twelve round 59 outputs and native details before reopening the four originals, then compared round 58. WebGL is 640 px wide. Cycles uses four samples and denoising at 512 px for matches and 640 px for free views. Nave and organ test context in reverse directions without measured fits. No withheld images entered the review.

The two partial FM views share one 2021 visit. I ignored watermarks and colour casts. Visitors, chairs, lamps and temporary arrangements are unresolved for 2026. The model keeps the west door closed, so the open passage in 335231 gives no like-for-like check of light beyond it. The 2015 east camera and undated elevated DSA-09 both miss fit tolerances. I left the uncertain near pier, possible perspective correction, pulpit underside and altar base out of scale judgements.

### Diagonal stone paving

**Accuracy 2, realism 1, coverage 1** against targets 3, 3, 2. One installation tests this shared Slovak finish. The smaller diagonal module agrees better with the two joint runs at the western pew break in KE-FM-335233 and the two facing east in KE-WM-43591043. Their reported 305 and 311 mm medians support a working 308 mm side. The floor plane and camera heights remain inferred. Exact stone, treatment, joint repairs, maintenance and colour are unverified. The adjoining honed finish was outside this test.

* WebGL improves on round 58's oversized squares and heavy outlines. Slim lines meet the timber bases cleanly, with more variation within individual stones. KE-FM-335231 still lacks a long broken highlight. The boards cast little contact shade, and a similar cloudy pattern crosses neighbouring flags.
* Cycles improves axial light direction and the westward streak below the gallery. In KE-WM-43591043 the photograph retains seams through several dim reflections. Round 59 merges them into one pale band. Round 58 kept more edges. KE-DSA-09 also loses individual side stones in diffuse shade. A regular spotted pattern crosses the near flags in KE-FM-335233.
* Framing, pew ends, lamp and gallery silhouettes hold in all pairs. The top halves in WebGL have identical luminance to round 58. The mean absolute change there in Cycles is below one grey level per image. The stronger lower reflections appear local to the floor.

### Priorities

1. Break up the regular surface pattern and preserve the worn seams through highlights. Count adjacent flags at the 335233 break and again beside the pulpit in DSA-09.
2. Check the live and offline reflection response separately. Follow several narrow interrupted glints east in 43591043 and back west in 335231 while keeping the timber edges grounded.
3. Refine the hanging figure and gallery carving. Verify the oval silhouette in 335231 and the pierced parapet against 335233 and organ.

### Additional Cycles check

At the same 512 px width, 24 samples in KE-FM-335233 resolve the pipe faces and split the four-sample smear below the door into short bands of reflection. The spotted rows still cross the same individual stones between the pew break and the bottom edge, especially around rows 610–725. The narrow joints remain faint. Sampling alone does not explain the pattern or change the verdict.

| Camera | Output | Realism | Visible evidence | Resemblance | Mismatch or limit | Accuracy | Realism level |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| KE-DSA-09 | WebGL | Fail | The same bright lace pattern fills the left windows and exposed side paving reads as a flat carpet. | Partial | Short banks flank the pulpit, but its spire is too broad. The near left pier barely enters frame and the station is uncertain. | 2 | 1 |
| KE-DSA-09 | Cycles | Fail | In the left aisle the flag edges dissolve into rusty stippling beside nearly black benches. | Partial | The right shrine and red chairs fall in sequence. The side screen and rich red area on the sanctuary steps are reduced. Date and fit limit placement. | 2 | 1 |
| KE-FM-335231 | WebGL | Fail | The hanging figure at top centre has a folded triangular body and a solid drum for a base. | Partial | The pulpit correctly reverses to the right. The oval figure lacks the draped form and the nearby floor loses the long glints. | 2 | 1 |
| KE-FM-335231 | Cycles | Fail | The upper figure has a featureless head and rigid red planes. The aisle gives way to repeated dark flecks. | Partial | The twin spires line up behind the lamp. The aisle highlight merges across joints and the opening below the loft looks too narrow. | 2 | 1 |
| KE-FM-335233 | WebGL | Fail | Identical flat brown scrolls and square red pads frame a dull mottled aisle at the bottom. | Partial | Twin organ spires and three arches agree. The gallery rail has heavy repeated circles and shows too little coloured glass at centre. | 2 | 1 |
| KE-FM-335233 | Cycles | Fail | A regular mesh of dark spots crosses several stones below the pew break. The pew bases sink into black. | Partial | The pew gap and narrow diagonals are plausible. The polished joints and separate red chairs at the break are lost. | 2 | 1 |
| KE-WM-43591043 | WebGL | Fail | Pale flat diamonds run right to the bright altar without reflections. Evenly outlined pew tops repeat at left. | Partial | The pulpit faces the shrine correctly. The canopy is broad and squat and the shrine figure above its clouds looks like flat strips. | 2 | 1 |
| KE-WM-43591043 | Cycles | Fail | A nearly white strip wipes out the lower right flag joints. The adjacent pew ends read as black cutouts. | Partial | Gold wings sit below the three lights, but the chancel lacks the stepped depth and the shrine panels lose their distinct scenes. | 2 | 1 |
| nave | WebGL | Fail | Identical dark backs in both lower corners have ruler straight highlights and the centre floor looks dry. | Partial | Pulpit and shrine flank the altar correctly. The right figure and altar wings lack sculptural depth. Free camera. | null | null |
| nave | Cycles | Fail | A featureless white reflection fills most of the foreground aisle between hard black pew silhouettes. | Partial | The hanging lamp overlaps the east glass. Side openings repeat a simplified pattern and the altar base looks bare. Free camera. | null | null |
| organ | WebGL | Fail | The large circular stair relief at right and smaller repeated gallery rings have blunt uniform rims. | Partial | The pulpit, gallery and chair group are on the expected sides. The central organ opening shows too little patterned glass. Free camera. | null | null |
| organ | Cycles | Fail | At upper right the carved saint has a smooth block body and the stair foliage resembles thick tubing. | Partial | The three arch grouping holds, but the loft fretwork and narrow door lack the open detail of the western views. Free camera. | null | null |

## 60 · Caps, sill and carving · 18c3205

I would retain the timber changes and withhold photographic and 2026 parity acceptance. This test supports keeping the landmark at accuracy 2, realism 1 and coverage 1. The nave arrangement is recognisable, with obvious simplification in sculpture, glass and light. The full target includes the setting, exterior, towers, crypt, furnishings, people and temporary works. These six views test only the nave.

I had seen these photographs and earlier rounds through round 59. I inspected all twelve unmarked round 60 outputs and their details, reopened the four matched originals, then compared round 59. WebGL is 640 px wide. Denoised four-sample Cycles uses 512 px for matches and 640 px for the two free views. The free views use the same scene inputs and test both directions without measured alignment. No withheld sources entered this review.

I counted the two partial FM views as one 2021 visit and ignored watermark and colour cast. The closed model door limits comparison with the open passage in 335231. Visitors obscure rows in the 2015 east view. The elevated DSA-09 is undated with possible perspective correction. Both eastern fits miss tolerances. I left the near pier, canopy underside and altar base out of scale judgements. Exact 2026 seating, visitors and works remain unresolved.

### Varnished timber

**Accuracy 2, realism 1, coverage 1** against targets 3, 3, 2. Four support records constrain one interior installation. Species, stain, coating, repairs and performance elsewhere remain unknown. I could see longitudinal grain on broad WebGL panels. Pore scale and the stated 1.2 m repeat cannot be confirmed here.

* In KE-FM-335233 the continuous raised sill meets the paving cleanly. The boards at the gap are warmer than round 59 and the caps catch amber light. The ends still have coarse looping relief. KE-FM-335231 shows why the result falls short. Handled edges and worn decking vary sharply in the photograph. The rendered boards under the right seat remain clean and slightly darker than round 59.
* At left in KE-WM-43591043 the best Cycles glints follow part of the curved end. The right caps and the free organ view show stronger, warmer reflected strips. WebGL removes the old diagonal striping and stacked lines at the cap edge, but loses surface variation there. Its new band looks nearly constant along each row.
* KE-DSA-09 and nave retain dark backs with narrow cap highlights. The WebGL inset remains readable. Near-black Cycles shadows still swallow the panel grain and sill contact. No new framing, furniture alignment or upper lighting issue appeared. The spotted paving and loss of joints in reflection persist.

### Priorities

1. Vary wear at handled edges and on occupied sections of decking. Compare both sides of the gap in 335233 and the right footboard in 335231.
2. Narrow the carved ridges and check that reflections follow the rounded ends in 43591043 and organ. Keep the warm cap glints.
3. Recover panel separation in Cycles shadow while retaining the dark timber. Inspect the front backs in nave and the short bank in DSA-09.

| Camera | Output | Realism | Visible evidence | Resemblance | Mismatch or limit | Accuracy | Realism level |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| KE-DSA-09 | WebGL | Fail | A group of identical dark inserts marches down the left bank against uniformly lit side paving. | Partial | Short rows and the red chair group are present. The pulpit canopy spreads too wide and the uncertain station barely catches the left pier. | 2 | 1 |
| KE-DSA-09 | Cycles | Fail | Pale slivers top flat black backrests below the shrine. Side aisle joints dissolve into orange stippling. | Partial | The pulpit and shrine flank the aisle. The panelled end across the short bank lacks the ornate paired fields. Seating date is unknown. | 2 | 1 |
| KE-FM-335231 | WebGL | Fail | Rigid red planes and a dark drum substitute for folds and feet in the large upper oval. | Partial | The stair reverses to the right. The oval lacks the sculpted figure group and the foreground seats lack scuffed wear. | 2 | 1 |
| KE-FM-335231 | Cycles | Fail | The upper oval contains a featureless head. Nearest pads glow solid red above uniformly dark boards. | Partial | The upper and lower organ groups are present. The gallery fretwork is thick and the nearby carved cheeks are too plain. | 2 | 1 |
| KE-FM-335233 | WebGL | Fail | The lower left end carries a thick angular scroll. Its flat red pad and clean board grain repeat on the right. | Partial | The twin organ spires and aisle break read correctly. Paired loose chairs and patchy worn boards are missing at the break. | 2 | 1 |
| KE-FM-335233 | Cycles | Fail | Amber cap glints sit over almost black feet. Regular spots cross several flags between the nearest ends. | Partial | The raised sill and red seats agree. End carving loses its fine bright relief and the central loft opening shows too little glass. | 2 | 1 |
| KE-WM-43591043 | WebGL | Fail | Equal pale lines run over every right hand pew. Bright masonry and dry paving give little sense of reflected light. | Partial | The pale pulpit faces the shrine as expected. Its canopy is too squat and the cloud figure on the right looks flat. | 2 | 1 |
| KE-WM-43591043 | Cycles | Fail | Lower left carving catches two sharp flecks against black panels beside a nearly continuous white floor reflection. | Partial | The left ends curl in the right direction but lack the close carving and thin glints. Visitors hide some source panels. | 2 | 1 |
| nave | WebGL | Fail | The nearest caps form smooth grey strips over almost interchangeable insets. The aisle lacks polish. | Partial | The chandelier hangs before the east glass. The altar panels and right hand shrine are simplified from both east photographs. Free view. | null | null |
| nave | Cycles | Fail | Dark backs merge into black rectangles around a broad white strip of reflected light. | Partial | The pulpit and three lights are plausible. The side windows repeat a simple pattern and the canopy looks heavy. Free view. | null | null |
| organ | WebGL | Fail | Broad stair leaves at right have blunt edges and the pew curves below repeat the same cut profile. | Partial | Three west arches and the right stair agree. The ringed gallery rail is too solid and the organ recess lacks glazing detail. Free view. | null | null |
| organ | Cycles | Fail | At upper right the stone figure has a block body. Smooth amber rails run over nearly blank brown panels. | Partial | The lamp overlaps the pipes in the expected order. The loft rail lacks fine cusps and the door looks narrow. Free view. | null | null |

## 61 · Reflections across individual flags · 0a4bec1

**Realism fails, resemblance is partial** in both outputs. The 2026 brief includes the whole cathedral and setting, the crypt, towers, fittings, people and temporary works. This check covers the nave, visible aisles and furnishings from both ends. The closed doors, empty seating and lighting differ across visits. Furniture, flash, incidental colour and the watermark give no fixed geometric control. Other rooms and the exterior remain outside these frames.

I inspected 12 current unmarked frames, four originals including floor detail, then the 12 round 60 frames. I have seen earlier versions and several of these sources. No withheld images were used. Only KE-FM-335233 clears both camera limits. KE-FM-335231 misses the independent check. These share a 2021 visit. KE-WM-43591043 is from 2015. It and the undated elevated KE-DSA-09 miss both limits. Near pier positions and the apparent aisle spread are sensitive to those stations. The two free views are qualitative.

### Shared diagonal stone paving

**Accuracy 2, realism 1, coverage 2** for material.paving.stone.diagonal, tested at this installation only. The diagonal bond, narrow joints and approximate number of stones between the boards agree well in KE-FM-335233 and KE-WM-43591043. A nominal 308 mm is plausible under the assumed floor and camera heights. The same photographs informed the setting. The elevated side aisle supplies a useful diffuse check. Timber bases meet the paving without an obvious gap or pattern jump. Actual joint width, stone type, repairs and polish in 2026 remain unverified.

round 61 removes much of round 60’s fine mottling and the distracting bands across the Cycles aisle. Individual stones are easier to distinguish through the bright area and beside the pew break. Dark diamonds now form a conspicuous repeated line. WebGL preserves thin joints but loses the previous grazing sheen and looks dry. Cycles gives more convincing timber contact but trades the western streak for a diffuse glow and washes out joints facing east. The photos show narrower highlights interrupted by individual worn edges. This remains a visible simplification at close range. I see no clear framing, seating or vault change. The foreground strip in KE-FM-335231 and dark sliver at the upper right of the Cycles nave also occur in round 60.

### Priorities

1. Keep the bond and soften repeated dark flags. Recover narrow broken highlights across the joints in KE-FM-335231 and KE-WM-43591043 while preserving the quieter side aisle in KE-DSA-09.
2. Verify the rectangular railed opening before the sanctuary in KE-DSA-09 against the uninterrupted route in KE-WM-43591043. Date the state and survey the location before inferring access. Check chair gaps in both western views.
3. Recover the lower organ glazing, depth of the gallery arches and carved pew ends in KE-FM-335233 and KE-FM-335231. Check that the chandelier stays clear of the case from the nearer western station.

| Camera | Output | Realism | Visible evidence | Resemblance | Mismatch or limit | Accuracy | Realism level |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| KE-DSA-09 | WebGL | Fail | Flat orange webbing meets thin grey ribs. Dark paving squares repeat at the left arcade and the altar figures read as flat cutouts. | Partial | Pulpit left and short rows opposite agree. Too much left aisle is exposed and the near arches frame differently. The visible railed opening before the sanctuary is missing. | 2 | 1 |
| KE-DSA-09 | Cycles | Fail | The left aisle is uniformly amber. A smooth bright strip divides it from the centre and the chandelier dissolves against the pews. | Partial | Red chair group and altar order read. The narrow pew banks leave open sides, the distant altar base is bare and paving continues through the photographed opening. Camera height is uncertain. | 2 | 1 |
| KE-FM-335231 | WebGL | Fail | The faceless red figure in the oval and identical pew cheek highlights give the game away. The paving is matte up to the timber edge. | Partial | The pulpit reverses correctly. The oval is low and large, gallery glazing is sparse, the foreground ends on a pale transverse strip and the loose chairs are missing. | 2 | 1 |
| KE-FM-335231 | Cycles | Fail | A solid faceted robe, simplified gold rays and near black benches contrast with softly lit piers. The central floor light dies away before the nearest rows. | Partial | The three arches and two spires read, but the central entrance is narrow and the chandelier overlaps the gallery differently. The floor lacks the long broken glints in this view. | 2 | 1 |
| KE-FM-335233 | WebGL | Fail | Repeated geometric pew ends frame a regular trail of dark brown diamonds. The rigid balcony loops and flat side recesses lack depth. | Partial | Paving scale and the bank break are plausible. The chairs at the break are absent. The western door is narrow and the visible stained glass below the central pipes is too small. | 2 | 1 |
| KE-FM-335233 | Cycles | Fail | The aisle glows evenly under a blurred case. Hairline joints nearly vanish mid floor and the dark pew cheeks lose all carved detail. | Partial | Twin spires and three gallery openings agree. The centre shows a pale blank arch instead of the lower coloured light. The bright broken reflection and isolated chairs are lost. | 2 | 1 |
| KE-WM-43591043 | WebGL | Fail | A triangular figure, flat gold panels and matching dark bands on each pew look graphic. The floor has little change in gloss from edge to centre. | Partial | The pulpit and shrine flank the aisle. The chandelier hides much of the oval, the central wing figures lack modelling and the foreground banks run too far forward. | 2 | 1 |
| KE-WM-43591043 | Cycles | Fail | Near black benches surround a broad pale wash crossing many tiles. The chandelier and gold relief merge against white glazing. | Partial | Central floor light is credible in position but lacks the narrow bright streaks. The low rail and oval are hard to distinguish, and the altar base and steps remain simplified. | 2 | 1 |
| nave | WebGL | Fail | Matched bright tracery at both sides and identical back rails frame a stiff winged altar. Alternating squares below the pews look dry. | Partial | Eastward order agrees with the photos. The oval is obscured and the open crossing, sparse fittings and lack of people understate the depth of the sanctuary. | null | null |
| nave | Cycles | Fail | Soft light pools across the aisle without breaking at the joints. The pulpit relief, lamps and gilded panels blur together. | Partial | Pulpit, three choir heads and shrine remain identifiable. The stair and screen around the chancel are hard to read, and the suspended pieces overlap. Free station. | null | null |
| organ | WebGL | Fail | Uniformly etched piers, flat gold decoration and a geometric figure on the right contrast with a dry patterned aisle. | Partial | West gallery and pulpit reversal agree. The central lamp masks part of the case and a narrow closed door dominates the lower arch. Loose seating and signs are missing. | null | null |
| organ | Cycles | Fail | The upper right canopy and pew ends drop into deep brown. A diffuse orange band replaces the changing shine along the floor. | Partial | The raised organ, open centre and flanking pulpit read. Fine cresting and gallery carving merge, and the vestibule appears shallow. Free station. | null | null |

## 62 · Reflected room geometry in WebGL · 3dc84f4

I would retain the directional cue in WebGL and withhold photographic and 2026 parity acceptance. The arrangement is recognisable, with obvious simplifications in carving, seating and reflected light. I recommend retaining landmark accuracy 2, realism 1 and coverage 1. The 2026 brief covers the entire cathedral and setting, including furnishings, people, temporary works, towers and crypt. Only the nave is tested here.

I had seen the references and earlier versions through round 60. I inspected the six specified pairs at viewing size and in detail, reopened the four matched originals and compared round 61 last. I excluded the technical exterior and withheld sources. WebGL is 640 px wide. Cycles uses four samples and denoising at 512 px for matches and 640 px for the two free views. All six Cycles files match round 61 byte for byte. I reassessed each one. The WebGL upper halves also match round 61 exactly. I saw no change to framing or fittings.

### Polished diagonal paving

**Accuracy 2, realism 1, coverage 1** against targets 3, 3, 2. One interior installation supports the bond and approximate scale. Adjacent joint runs at the break in KE-FM-335233 and facing east in KE-WM-43591043 are consistent with the proposed 308 mm sides. The floor plane, precise dimensions, stone type, treatment and repair history remain provisional. I did not assess the adjoining honed stone.

* Eastward WebGL now shows a warm reflection beneath the sanctuary in 43591043 and nave. The diagonal joints stay legible. The reflection is broad and very yellow. The source shows several interrupted, dimmer streaks. Cycles retains individual tones through a plausible pale sheen, although many seams soften away.
* Westward WebGL gives the flags beside the timber clearer edges, but the aisle towards the door loses sheen. In 335233 and 335231 mean brightness in comparable centre patches falls by about 25 levels out of 255 from round 61. This emphasises the repeated dark diamonds. Organ shows the same change. Cycles has a softer, continuous light band. Neither output captures the long broken glints well.
* Elevated KE-DSA-09 shows varied flags in side shade. WebGL darkens the left aisle, yet the centre and sides remain close in colour and brightness. Cycles separates them more convincingly. The floor meets the sills without visible gaps. WebGL contact shade is weak and Cycles loses carved feet to shadow. The free views show little side paving.

I treated the partial FM photos as one 2021 visit and ignored watermarks and incidental colour casts. The model door stays closed while 335231 shows visitors passing through. The 2015 east view and undated DSA-09 miss fit tolerances. Perspective correction, near pier position, canopy underside and altar base are uncertain. I made no 2026 furniture or visitor count from these views.

### Priorities

1. Narrow the broad sheen while preserving seams in 43591043. Check the westward streak from 335231 and organ under the same lighting.
2. Reduce the repeating dark stone pattern without losing individual worn edges. Check the 335233 break and shaded floor in DSA-09.
3. Review contact shade at the raised timber and carved feet from 335233 and the left bank of 43591043.

| Camera | Output | Realism | Visible evidence | Resemblance | Mismatch or limit | Accuracy | Realism level |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| KE-DSA-09 | WebGL | Fail | A regular dotted arrangement of dark stones continues from the left side aisle towards the central bank in nearly constant light. | Partial | Short pews and the red chair group are recognisable. The side screen is missing from view and the uncertain station barely catches the near left pier. | 2 | 1 |
| KE-DSA-09 | Cycles | Fail | The right pew backs are black rectangles capped by bright strips. The left paving turns uniformly orange in shadow. | Partial | The right shrine and left canopy sit in sequence. The canopy is broad and the paired panels at the short bank lack relief. Seating date is uncertain. | 2 | 1 |
| KE-FM-335231 | WebGL | Fail | A faceted red robe and solid drum dominate the hanging oval. The dark diamonds down the aisle repeat mechanically. | Partial | The stair reverses correctly to the right. The oval lacks a carved figure group and the polished central run reads dry. | 2 | 1 |
| KE-FM-335231 | Cycles | Fail | The upper figure has a blank head and the foreground pads look like rigid red slabs. | Partial | The twin organ spires sit behind the lamp. The westward glint spreads too broadly and the foreground boards lack irregular wear. | 2 | 1 |
| KE-FM-335233 | WebGL | Fail | A row of dark diamonds repeats below the west door. The adjacent pew ends have identical angular scrolls and flat red pads. | Partial | The break between raised sills and three arches agree. The joint edges look too even and the gallery rail too solid. | 2 | 1 |
| KE-FM-335233 | Cycles | Fail | The nearest boards end in uniform dark bands under the red pads. Their amber caps have little carved detail. | Partial | The diagonals pass across the break at plausible scale. The central highlight is diffuse, and the pair of loose chairs is missing. | 2 | 1 |
| KE-WM-43591043 | WebGL | Fail | A broad yellow patch glows beneath the flat gold altar between rows of identical pale cap edges. | Partial | The left pulpit faces the shrine, but its canopy is too wide. The narrow reflections through the aisle joints are absent. | 2 | 1 |
| KE-WM-43591043 | Cycles | Fail | Lower left pew backs go almost black beside a pale, smoothly lit floor. The cloud figure looks like flat strips. | Partial | The figure and wing divisions are present. The eastward reflection fills the aisle without the darker divisions seen across the stones. | 2 | 1 |
| nave | WebGL | Fail | Smooth equal highlights outline both banks. A mustard coloured band under the lamp blurs across the floor. | Partial | The pulpit and shrine frame the sanctuary. Wing paintings and glass lack their varied subjects. Free view. | null | null |
| nave | Cycles | Fail | Dark flat backs flank a pale floor where most joints disappear. The right figure has stiff outstretched arms. | Partial | The three lights and lamp appear in the expected order. Side glass repeats one simple motif. Free view. | null | null |
| organ | WebGL | Fail | The blunt stair leaves on the right and thick gallery rings repeat the same section. The aisle looks matte. | Partial | Three west arches and the stair are in place. Too little glass shows in the middle organ recess. Free view. | null | null |
| organ | Cycles | Fail | An almost featureless stone figure stands below the right canopy. Even amber cap lines top dark panels. | Partial | The lamp overlaps the organ correctly. Gallery fretwork and the arcaded door are simplified. Free view. | null | null |

## 63 · Warm western light and stone variation · af2b3c8

**Photographic realism fails and resemblance is partial** for these six nave views in each renderer. The 2026 brief covers the whole building, rooms, people, temporary works and setting. This focused pass covers only the visible interior, furnishings and paving. Closed leaves, missing people, loose chairs, the elevated photo’s railed opening and the exact state of the chancel require date checks. Incidental colour, flash and watermarks give no calibration.

I saw round 61 and these sources earlier. I inspected all twelve unmarked round 63 frames, the four originals and then all twelve round 62 frames. KE-FM-335233 clears both camera limits. KE-FM-335231 misses the independent check and shares its 2021 visit. KE-WM-43591043 dates to 2015. It and the undated KE-DSA-09 miss both limits, leaving pier alignment and near aisle widths uncertain. Free views have no fitted station. No withheld source was used.

### Shared diagonal stone paving

**Accuracy 2, realism 1, coverage 2** for material.paving.stone.diagonal. Both directions, a near break and diffuse side aisle give representative coverage at this installation. The narrow joints and diagonal count at the timber edge support the provisional 308 mm square. The same images informed the estimate. Actual size, lithology, polish, repairs and other installations remain unverified.

- WebGL gains a warm central glint westward. The dark chain of diamonds in round 62 is quieter, especially in KE-DSA-09. Neighbouring dark flags still repeat in small groups along KE-FM-335233. The ochre, beige and grey mix is plausible. Close joints are thin and continuous at the decking, but the near surface still reads dry. The reflection looks like diffuse patches.
- Cycles gains a longer axial reflection towards the western screen. The highlight is too broad to break convincingly at worn edges. Facing east, the brighter wash loses several rows of previously visible joints, especially along the right bank of KE-WM-43591043 and across the free nave. The left aisle of KE-DSA-09 looks orange and mottled. Four samples and denoising limit the detail assessment. This uneven light response holds the finish below a convincing game surface at close range.

### Western screen and next checks

The new WebGL glow lights the transom and surrounding pointed reveals in KE-FM-335233, KE-FM-335231 and organ. Cycles already showed a warm head in round 62. The closed panels stay dark, with lit paving between the projecting posts. No clear crack of light through the floor or jamb is visible. The bright halo above and around the screen differs from the small central lamp under a shaded arch in the photos. The framing, chair positions, pulpit and ceiling appear unchanged.

1. Narrow the broad Cycles sheen and preserve the diagonal joints through it. Check stone boundaries in KE-WM-43591043 and KE-FM-335233, then the quieter side area in KE-DSA-09.
2. Keep the portal light local to the central fitting. Check the head, reveals and floor reflection together in both western photographs and organ.
3. Check the lower organ glazing and chandelier clearance in both western positions. Preserve the coloured light below the central pipes and distinguish the dark screen from the projecting posts.

| Camera | Output | Realism | Visible evidence | Resemblance | Mismatch or limit | Accuracy | Realism level |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| KE-DSA-09 | WebGL | Fail | Thin ribs branch across flat orange vaults. The floor at left looks uniformly lit and the side glass repeats one bright rosette. | Partial | Pulpit, red chair group and shrine follow the photo. Narrow pew banks expose a broad bare left aisle. The railed opening in the floor before the sanctuary is absent in this state. | 2 | 1 |
| KE-DSA-09 | Cycles | Fail | A broad pale strip erases the joints between very dark pews. The amber side floor looks blotchy beneath smooth piers. | Partial | The choir heads and side shrine read. The altar base lacks its furnishings and rail detail, the chandelier crowds the pulpit and the inner left aisle is exposed. The elevated station is uncertain. | 2 | 1 |
| KE-FM-335231 | WebGL | Fail | The oval frames a faceted red figure. Identical pew cheek highlights lead to a uniformly cream door head and a weak stripe in the paving. | Partial | Reversed pulpit and loft agree. The oval hangs large, the narrow door head glows around the arch and loose chairs and visitors are missing. The pale foreground strip differs. | 2 | 1 |
| KE-FM-335231 | Cycles | Fail | Both the gold rays and pulpit relief blur while red cushions glow above nearly black decks. A smooth light column runs down the aisle. | Partial | The gallery has three arches but the entrance is narrow and pale above the leaves. The floor lacks the narrow broken reflections. The photographed foreground hides parts of the pew breaks. | 2 | 1 |
| KE-FM-335233 | WebGL | Fail | Bright nested arches, matching gold rings on the organ and rigidly matched pew ends look constructed. The patterned floor reads dry near the camera. | Partial | The bank break and diagonal spacing are credible. The closed screen lacks the broad glazed doors and focused light. A plain recess replaces much of the lower stained glass and the loose chairs are absent. | 2 | 1 |
| KE-FM-335233 | Cycles | Fail | A pale oval reflection dissolves mid aisle. Patchy amber marks replace the seams by the timber and the pointed screen has a luminous surround. | Partial | The twin spires and three bays read. The western recess is too bright, the lower window too small and the worn pale joints and individual bright glints disappear. | 2 | 1 |
| KE-WM-43591043 | WebGL | Fail | Repeated bright rails and thin etched shafts flank an altar of flat gold figures. Soft golden pools over the paving have little directional structure. | Partial | Eastward order holds. The oval merges with the chandelier, the low screen and visitors are missing, and the floor lacks the thin reflected bands beside the pews. | 2 | 1 |
| KE-WM-43591043 | Cycles | Fail | The white wash near the right bank covers several rows of flags. Bright altar glass and the blurred lamp rims blend together. | Partial | The winged form and flanking fittings agree. The floor reflection is too continuous and covers too much width. The chancel rail and the separation of the hanging pieces are lost. | 2 | 1 |
| nave | WebGL | Fail | The matching side glass and identical dark benches mirror each other. The gradual aisle glow has little relation to individual joints. | Partial | The shrine and pulpit face each other. The oval disappears behind the chandelier and the altar approach is sparse. The free angle leaves distances uncertain. | null | null |
| nave | Cycles | Fail | A nearly solid pale band runs between black pew ends. The angles of the lamp and the carved altar blur against white glass. | Partial | The choir and pulpit arrangement holds. The floor bond disappears in the broad reflection and the lower barrier and crowded seating are missing. Free comparison. | null | null |
| organ | WebGL | Fail | A bright outlined west arch and yellow patches on the floor contrast with flat benches. The close pulpit figure looks stamped. | Partial | The organ spires, central opening and pulpit reverse read. The chandelier covers the lower case. The bright screen lacks the dark vestibule and small suspended light. No direct fit. | null | null |
| organ | Cycles | Fail | Uniform dark pew blocks flank an amber aisle with streaked edges. The right canopy is nearly black beneath its gilt trim. | Partial | The three gallery arches are clear. The bright arch head obscures depth, the lower light and loft carving merge and the isolated chairs are absent. Free comparison. | null | null |

## 64 · Glazed timber entrance · f562db4

**Keep the screen revision. Close inspection still falls short of parity.** Both engines show a continuous timber base and a wider pointed frame in place of three posts standing clear of the rear doors. The defining shapes are recognisable. Simplified carving, light and glazing remain conspicuous at viewing size. My recommendation stays at accuracy 2, realism 1, coverage 1 against targets of 3 across all axes.

The whole cathedral and setting count, including furnishings, people, temporary works, crypt and towers. This check covers the west gallery and nave only. Other areas remain untested here. I had seen these photos and earlier passes through round 62. I inspected twelve fresh frames first, then five matched originals, then prior renders. The free organ view gives context. WebGL is 640 px wide. Four sample denoised Cycles is 512 px, or 640 for organ. No reserved photos were used.

### Findings

- **Door states.** The two partial FM views represent one 2021 visit. 335233 shows the closed entrance best. People hide the base in 335231. In upright 41185472 the inner glass frame remains visible in front of a bright open rear doorway. Compare its construction separately from the closed model. Exact width remains uncertain given opposing outer arch errors in 41185472 and the 6.87% check error in 335231. Current seating, signs and visitor presence remain provisional. I ignored watermarks and exposure effects.
- **Gaps.** The old strip of visible paving under the screen is gone. A narrow light band below the rail breaks at each stile and predates this revision. In 62898223 a tiny notch at the timber apex near WebGL pixel (318, 848) and bright nested bands above it merit inspection. Neither establishes a through hole. The dark outer slots beside the gallery in Cycles look consistent with deep side shadows. The screen lies below 43599052.
- **Changes.** Against round 63 the FM and organ views gain a better threshold and more legible lower glazing, especially live. Cycles still merges the panels. Both axial floors retain diagonal variation, weak reflections live and a broad soft reflection offline. No convincing paving or framing regression. The three WM comparisons use the round 62 controls, one round earlier than round 63, at 512 px in both engines. The fork now looks too splayed and the live reveal is conspicuously brighter in 62898223 and 41185472. The lighting and sampling differences limit attribution. The upper organ and gallery remain visibly stable in 43599052.

### Priorities

1. Tighten the fork and seat its crown in 62898223. Verify the join and rear lattice in 335233 and the side clearance in 41185472.
2. Keep the base continuous and distinguish the four glazed bays from the lower timber in 335233 and organ. Check the bright strip and soffit with the rear door closed in both engines.
3. Refine the case bridge, pipe highlights and pierced parapet together in 43599052. Check how much lower glass remains visible in 62898223.

| Camera | Output | Realism | Visible evidence | Resemblance | Mismatch or limit | Accuracy | Realism level |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| KE-FM-335231 | WebGL | Fail | At the top the robed figure and child reduce to rigid wedges. Even red seats and matte diamond paving continue down the aisle. | Partial | The oval, pulpit and loft are in sequence. The pulpit canopy is short and the empty regular pew rows omit the photographed chairs and visitors. People hide the threshold. | 2 | 1 |
| KE-FM-335231 | Cycles | Fail | The figure has a hard polygonal hem and no convincing folds. A wide smooth highlight washes across the floor joints. | Partial | The pulpit and canopy are on the correct side but lose carving and height. Compared with the darker entrance, the whole fanlight glows above a nearly solid panel. | 2 | 1 |
| KE-FM-335233 | WebGL | Fail | Flat repeated pew ends and unbroken red pad edges frame an almost matte aisle. The bright bar below the entrance rail looks painted. | Partial | The closed screen has the right four bays. The fanlight is too pale, the fork too wide and the panes lack the visible grid and notices. | 2 | 1 |
| KE-FM-335233 | Cycles | Fail | Both side arches go abruptly dark. Below the glowing fanlight, timber and glass blur into a brown block. A broad sheen obscures tile joints. | Partial | The screen reaches the paving but loses the distinction between dark glazed leaves and solid bases. The light behind the organ is too small. | 2 | 1 |
| KE-WM-41185472 | WebGL | Fail | Evenly lit stone in the side recesses and repeated gold rings on the spires flatten the depth. The timber uprights sparkle along their edges. | Partial | The chandelier overlaps the case. The screen sits low and its fork spreads too far. Light through the open rear doorway belongs to a different state. | 2 | 1 |
| KE-WM-41185472 | Cycles | Fail | The lamp shades merge into lumpy clumps. The lower panes look opaque below a dotted line of light. | Partial | Four lower bays barely separate. The rear door is closed here, so the bright left opening and its floor reflection cannot be tested. The right cross is conspicuous. | 2 | 1 |
| KE-WM-43599052 | WebGL | Fail | The long pipes look like grey strips. Uniform rings on the parapet meet square posts with little carved relief. | Partial | The twin spires frame an opening but the middle pipe bank is too shallow. The gallery lacks crossing cusps and projecting crockets. Entrance below crop. | 2 | 1 |
| KE-WM-43599052 | Cycles | Fail | The dark case opening ends against a smooth pale patch. The rail reads as repeated discs sliced by a shelf. | Partial | The visible sliver of upper glass is plausible. The gilded arch border is sparse and the gallery pinnacles are blunt. The door cannot be assessed. | 2 | 1 |
| KE-WM-62898223 | WebGL | Fail | Faceted lamps cut across the top. The arch above the screen glows in sharp cream bands with a tiny notch at the timber peak. | Partial | Twin spires and open centre agree. The bridge pipes are short, the rail has plain loops and the fanlight branches spread too widely. Only its head is visible. | 2 | 1 |
| KE-WM-62898223 | Cycles | Fail | The identical pipe fronts, repeated gold circles and soft edged rail look cast as units. The central recess turns abruptly black. | Partial | The opening below the pipe bridge exposes too little coloured glass. The fanlight shows thin vertical lines in place of the deeper rear lattice. The lamps intrude above. | 2 | 1 |
| organ | WebGL | Fail | The relief figures on the right pulpit look stamped onto flat slabs. Each foreground pew repeats the same narrow bright edge. | Partial | The free view supports the westward order seen in both axial photographs. The screen fork stays broad and the gallery loops are too simple. Exact framing is untested. | null | null |
| organ | Cycles | Fail | The canopy underside falls to black and the figure on the basket resembles a cutout. The aisle reflection has soft continuous edges. | Partial | The dark entrance reaches the floor, but the panes disappear and the side recesses lose depth. Only relative positions can be checked from this free camera. | null | null |

## 65 · Light above and below the loft · 1605558

Retain the window heads and vestibule revision for further work. **Realism fails and resemblance remains partial** in both outputs at each view. The fitted views support evidence-based placement at accuracy 2 and simplified form at realism 1. The free organ view is unscored. This review covers the visible west loft, nave and fittings only. The 2026 brief still includes the entire cathedral, setting, people and temporary works. Unseen rooms and works remain untested. Seating and lighting states are provisional. Visitors, loose chairs and pew breaks differ. Ignore watermark, flash, lens effects and colour cast.

I had seen earlier work and several sources. I inspected all twelve current frames unmarked at native size, then the five originals including upright KE-WM-41185472, then round 64. The two FM views are one 2021 visit. Four-sample denoising softens Cycles metal and carving. No withheld images were used.

### Changes and losses

- Both renderers now separate the upper lobes and central cross from the patterned panes below. The lower blue centre and red sides are distinct in KE-WM-62898223. At the steeper KE-WM-43599052 the new stone divisions leave even less apparent colour above the short central pipes. The rail now frames a stone arch where the earlier view showed plain wall. The photograph has tiny red and blue glints through the rail and blank wall above it.
- A single cross now stands left of the entrance. The diffuse bright surround has gone and the small central lamp is visible. Cycles loses the floor glint and most leaf detail in the resulting shade. WebGL still lights the side recesses too evenly. KE-WM-41185472 shows open doors and a bright vertical reflection. The closed model should be tested against KE-FM-335233. No substantial framing change or other new loss is apparent.

### Priorities

1. Check the vertical section through both lights, case and rail. Show more lower glass above the coping in KE-FM-335233 and KE-WM-62898223 while retaining only glints through it in KE-WM-43599052. Recover the upper crown in the latter without shortening the already shallow middle pipe rank.
2. Check lamp depth and suspension independently. Its shades clip the top of KE-WM-62898223 and its ring masks much of the lower light in KE-WM-41185472. The latter has opposing outer arch residuals and KE-FM-335231 has a high independent check. Neither fixes the arcade width alone.
3. Restore the short warm reflection and readable closed screen in KE-FM-335233 and KE-FM-335231. Check the shadow at the jamb from the free view. The smooth pipe ranks, ringed spires and heavy parapet also remain visibly simplified.

| Camera | Output | Realism | Visible evidence | Resemblance | Mismatch or limit | Accuracy | Realism level |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| KE-FM-335231 | WebGL | Fail | The hanging oval contains a blocky red wedge with rigid spikes and the same floral disk repeated around it. | Partial | Upper tracery reads above the pipes. The lamp sits over a shallow strip of lower glass. The oval figure, stair and pew breaks differ and visitors are absent. | 2 | 1 |
| KE-FM-335231 | Cycles | Fail | The polygonal figure in the oval and the broad pale floor reflection dominate the nave. | Partial | The three bays and dark entrance agree. The west lamp and its reflection are too weak. The pulpit canopy is short and the seating extends across the side gaps. | 2 | 1 |
| KE-FM-335233 | WebGL | Fail | The pew ends repeat the same flat brown curl and rigid red pads down an evenly lit aisle. | Partial | Three gallery bays and left cross agree. Too little lower glass shows above the rail and the closed entrance lacks the small warm reflection on the floor. | 2 | 1 |
| KE-FM-335233 | Cycles | Fail | Near paving has abrupt mottled squares with little sheen and soft edges against identical dark pews. | Partial | Closed vestibule shadow is plausible but the central lamp goes dim and the lower coloured head barely clears the rail. | 2 | 1 |
| KE-WM-41185472 | WebGL | Fail | The dark gold-ringed organ spires and flat yellow vault read as graphic shapes above the lamp. | Partial | Upper tracery is recognizable. The lamp crosses too much of the lower glass and the outer arcade spans too widely. The photographed entrance is open. | 2 | 1 |
| KE-WM-41185472 | Cycles | Fail | Thick brass spokes and blunt pale beads merge across the centre of the case. | Partial | Lower coloured panes nearly disappear behind the lamp. The source has strong light through open doors and the model is shut. Arcade fit is uncertain. | 2 | 1 |
| KE-WM-43599052 | WebGL | Fail | The gallery edge is a row of thick hoops and the tapered case tips are studded with identical gold rings. | Partial | Only a sliver of high glass clears the pipes. The rail correctly hides the lower head above its coping but its openings show stone instead of coloured glints. | 2 | 1 |
| KE-WM-43599052 | Cycles | Fail | The oversized smooth arch through the case and soft round rail inserts erase the delicate wood and stone carving. | Partial | The high trefoil almost disappears. Stone fills the central rail opening where small lower lights should show and the outer ranks lack the slender finials. | 2 | 1 |
| KE-WM-62898223 | WebGL | Fail | The faceted hanging shades at the top and flat silver pipe strips lack convincing glass and metal response. | Partial | Upper tracery order and blue lower centre agree. The red side lights are cut by the parapet too early and lamp shades intrude at the top. | 2 | 1 |
| KE-WM-62898223 | Cycles | Fail | A bright plain arch surrounds a nearly black central tunnel between rows of dull identical pipes. | Partial | The lower white centre below the blue is lost at the rail. Central pipes are too short and the case lacks its carved base panels. | 2 | 1 |
| organ | WebGL | Fail | The extremely even light flattens the side bays, repeated pew ends and shallow relief on the right pulpit. | Partial | The cross, three pointed openings and organ towers agree across the nave photos. The chandelier obscures much of the lower glass and no matched station checks the overlap. | null | null |
| organ | Cycles | Fail | Heavy gold trim over a flat pulpit figure and identical dark pew ranks look modelled despite the gallery shadows. | Partial | The entrance sits in shade beneath the case. The thick simplified parapet and hidden lower glass limit comparison from this free angle. | null | null |

## 66 · Pierced gallery rail · aa9a32d

**Keep the rail. Close photographic parity remains unmet.** I recommend retaining accuracy 2, realism 1 and coverage 1 against the three level 3 targets. The organ loft is recognisable and evidence supports its main parts. Sculpture, stone profiles and the response of metal and timber to light remain conspicuously simplified.

The brief covers the cathedral and setting, including towers, crypt, furniture, people and temporary works. This pass tests the western interior only. Other areas remain unassessed here. I had seen the photos and earlier passes through round 64. I inspected all twelve current frames and details before the five originals, then round 65 last. WebGL was 640 px wide. Denoised four sample Cycles was 512 px, or 640 for the free organ view, which supplies context. No reserved photos were used.

### Evidence and changes

- In 62898223 and 43599052 the crossing arcs, two flat battlement caps over the supports and three shorter posts over the gables match better than round 65’s rings and pointed caps. The pale wall behind the lower half is visible in the originals too. Cycles shows a credible setback beneath the coping. WebGL loses depth where the lower cusps nearly blend into the wall. The dark upper openings expose the case behind.
- The central post now divides the lower glass as expected. Too little glass rises above the coping in 335233. The end pinnacles lost height, the narrow side openings look squeezed and distant carving breaks up under the chandelier. No clear framing change or regression in the floor, door or case. The dark vertical marks in the Cycles case base predate this pass. Softening limits claims about fine joints.
- The two partial FM views count as one 2021 visit. I ignored watermarks and photographic exposure. Furniture, visitors and 2026 door state remain provisional. Use 335233 for the closed screen. The upright 41185472 photo shows an open rear door behind the screen. Opposing outer arch errors there and a 6.87% check error in 335231 limit width and height estimates.

### Priorities

1. Space the side cusps more evenly and restore the outer pinnacles and projecting carved posts. Check their silhouettes in 62898223 and the underside in 43599052.
2. Lower the two case shoulders and add the three small figures visible on each ledge in both close views. Compare pipe highlights and the decorated timber below in 335233.
3. Check the lower window height and parapet setback together in 335233 and 62898223. Recover the small glimpse through the rail in 43599052.

| Camera | Output | Realism | Visible evidence | Resemblance | Mismatch or limit | Accuracy | Realism level |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| KE-FM-335231 | WebGL | Fail | At the top, rigid red wedges stand in for drapery. Regular pew ends and dull tiles repeat to the distant rail. | Partial | The lamp partly hides the middle rail as expected. The pulpit canopy looks short and the figures and loose chairs of the 2021 visit are absent. The threshold is obscured in the photo. | 2 | 1 |
| KE-FM-335231 | Cycles | Fail | The oval contains a faceted figure with no readable folds. A wide pale reflection softens the joints between foreground tiles. | Partial | The order of oval, lamp and case agrees. The outer rail carvings blur into the piers and the pulpit loses the open carved crown. The camera check limits scale comparisons. | 2 | 1 |
| KE-FM-335233 | WebGL | Fail | Uniform timber ends and uncreased red seats flank a matte aisle. Against the flat case base the narrow rail looks stippled. | Partial | The two tall posts align with the arch supports, but the outer pinnacles vanish and the broad dark case panels lack painted detail. Too little lower glass rises above the rail. | 2 | 1 |
| KE-FM-335233 | Cycles | Fail | The deep side recesses turn abruptly dark. The stone bands under the pipes soften into a row of identical black cutouts. | Partial | The closed entrance and three arches agree in outline. The four figures on the supports lack distinct poses and canopies. The lower window is small behind the middle post. | 2 | 1 |
| KE-WM-41185472 | WebGL | Fail | Bright repeated chandelier cups dominate the centre. Little shading separates the rail from the wall behind its lower half. | Partial | The right tall post projects above the rail but the end carving is weak and the arcade looks wide. The lamp obscures the left post. The rear door is closed here. | 2 | 1 |
| KE-WM-41185472 | Cycles | Fail | The chandelier rings merge into clumps of gold. The right rail has pinched black triangles between broad soft stone edges. | Partial | The lamp overlaps the case correctly but hides too much of the central opening. The light through the photographed open rear door belongs to a separate state. | 2 | 1 |
| KE-WM-43599052 | WebGL | Fail | Straight matte pipe strips meet a blank brown edge. Hairline stone crossings widen abruptly into heavy cusps. | Partial | The open centre and two taller posts read correctly. The short posts are square blocks where the photo shows tapered carved projections. The end pinnacles and shoulder figures are missing. | 2 | 1 |
| KE-WM-43599052 | Cycles | Fail | The pale patch behind the dark case arch appears flat. The repeated recesses under the cap rail look smeared at the cusp tips. | Partial | The rail stands out from its backing but the projecting mouldings are shallow. The small coloured glint through the centre is lost. The door is below the frame. | 2 | 1 |
| KE-WM-62898223 | WebGL | Fail | Angular lamps intrude at the top. Flat grey pipes end over bare brown boards, and the tall posts have a granular surface. | Partial | Crossing cusps and square caps are present. Two narrow side loops are squeezed beside the short posts. Each organ shoulder lacks three standing figures. | 2 | 1 |
| KE-WM-62898223 | Cycles | Fail | Identical gold rings climb the spires. The soft outlines below fuse small carvings into thick knobs despite plausible shadow behind the rail. | Partial | The lower light shows through the central cusps but exposes too little glass above them. The bridge pipes are short and the raised side gables displace the figure groups. | 2 | 1 |
| organ | WebGL | Fail | The relief on the right basket looks pressed into a thin slab. Repeated pew profiles and little contact shading flatten the nave. | Partial | The free view confirms the lamp in front of the rail and the pulpit side. The short organ bridge and plain bases remain conspicuous. There is no matched camera. | null | null |
| organ | Cycles | Fail | The canopy underside goes almost black. The rail partly dissolves beneath the lamp and the pulpit figure has a cutout silhouette. | Partial | Above the closed entrance the three bays are readable. The shallow rail ends and muted lower glazing differ from the matched axial evidence. Exact offsets remain untested. | null | null |

## 67 · Pipe feet, openings and side ranks · 0ce4f04

**Photographic realism fails and resemblance is partial** for each view in both engines. The fitted views support accuracy 2 and realism 1. The free organ views are unscored. Keep the pipe separation and mouth detail. Revisit the side profiles and lighting before adopting the full change.

The 2026 brief includes the cathedral, its setting, movable objects, people and works. This check covers only the west loft and visible nave, including the flanking shrine and pulpit. The current seats, people, lamps and door state are provisional. KE-WM-41185472 shows an open entrance. Use KE-FM-335233 for closed-door light. Its small pool on the floor is weak in both outputs. Ignore watermark, exposure, lens effects and colour cast.

I knew these sources and earlier rounds. I inspected twelve current frames unmarked at native size, the five originals including upright KE-WM-41185472 and detail in both close photographs, then round 66. The two FM stations share one 2021 visit. No withheld images entered the review. Cycles uses four samples and denoising, which limits fine rim judgments.

### Burnished sheet metal

**Recommend accuracy 2, realism 1, coverage 1.** The pipe bodies, flattened mouths and taper are evidence-based. Specular response is visibly simplified. These are several angles on one indoor installation. The alloy, polishing, repairs, fine scratches and transfer to exterior sheet remain unverified.

- KE-WM-62898223 shows a narrow vertical highlight strongest along the right bank. It stops at a broad flat lip, dark opening and bright tapered foot. WebGL shows the slit and foot clearly but most of the tube is chalk white. Cycles offers rounder edges and some warm colour upstairs, with a broad white centre and a weak lip shadow.
- KE-WM-43599052 foreshortens the ranks, compressing the upper stage. Strong narrow streaks run along the inner pipes and the lower right side, with darker upper and left fields. WebGL strengthens the inner glints at this angle. Cycles keeps both lower ranks nearly equally bright. Neither preserves the full contrast across each cylinder or its mouth.
- In KE-FM-335233 the feet separate better over the dark chest than in round 66. The side ranks still merge in Cycles. The increased brightness also hits adjacent WebGL clerestories and stone. The gain cannot be attributed solely to the finish.

### Changes and priorities

1. In both outputs the revised side ranks dip in the middle, exposing dark backing under the pointed screens. Round 66 filled the heads better. Restore the carved tracery and check the stepped pipes under both side arches in KE-WM-62898223 and KE-WM-43599052.
2. Narrow the dominant streak and retain a darker metal flank. Check the right and left ranks separately from both close stations, then the feet from KE-FM-335233. Check the new WebGL window hot spots independently.
3. Deepen the chest panels and articulate the arch rim and flanking figures. Round 66 had thin gold marks at the inner feet, now plain. Keep the open recess. Verify the high crown in the steep view and the lower glass above the rail in KE-FM-335233. The chandelier occludes that test in the free view. I saw no substantial change in camera, pews or entrance.

| Camera | Output | Realism | Visible evidence | Resemblance | Mismatch or limit | Accuracy | Realism level |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| KE-FM-335231 | WebGL | Fail | The angular red figure in the suspended oval and two glowing strips flanking the case look graphic. | Partial | Bright ranks frame the central lamp but the pulpit crown is squat, the left shrine is plain and visitors and aisle chairs are absent. | 2 | 1 |
| KE-FM-335231 | Cycles | Fail | The hanging figure is faceted and the distant side pipes merge into flat white patches above a dark rail. | Partial | The west case is recognizable behind the lamp. The short canopy, shallow case and uniform runs of seating differ. This station has a high independent check. | 2 | 1 |
| KE-FM-335233 | WebGL | Fail | Flat white ranks and sharp light patches near both outer spires compete with the repeating unscuffed pew ends. | Partial | The pipe feet separate over the chest but the chest is too thin and plain. Lower glazing barely clears the rail and the closed vestibule lacks its small reflected glow. | 2 | 1 |
| KE-FM-335233 | Cycles | Fail | The broad white side ranks lose cylinder edges above a flat brown ledge. The paving has abrupt mottling and little sheen. | Partial | The twin towers, open centre and left cross read clearly. Upper pipe screens, tall panelled base and loose chairs are missing. | 2 | 1 |
| KE-WM-41185472 | WebGL | Fail | Pale white bars between gold rings and bright side windows flatten the loft behind the angular lamp. | Partial | The lamp hides more lower glass than in the photograph. The arcade spread is uncertain and the model uses the closed entrance while the photograph shows open doors. | 2 | 1 |
| KE-WM-41185472 | Cycles | Fail | Thick soft spokes hover over ranks of equally luminous pipes and a smooth blank wall behind the arch. | Partial | The two spires flank glazed tracery but the upper middle rank is shallow. The outer arcade peaks disagree in opposite directions and the door state differs. | 2 | 1 |
| KE-WM-43599052 | WebGL | Fail | Rows of white tapered rods and bare dark backing show below the two side gables. The spires are flat ringed wedges. | Partial | The upward view catches the case depth but too little upper glass shows. It lacks the small glints through the coping and the figures between pinnacles. | 2 | 1 |
| KE-WM-43599052 | Cycles | Fail | Blunt white cylinders repeat the same broad reflection across both banks and lose the joints at their feet. | Partial | The arch lacks carved pendants. The lateral ranks dip away from the tracery and the short middle pipes hide almost all the upper crown. | 2 | 1 |
| KE-WM-62898223 | WebGL | Fail | Rigid white shafts end in matching dark dashes and long triangular feet. Bright patches flatten each side window. | Partial | The outer paired ranks dip under the woodwork leaving black gaps. The chest lacks its deep panels and the top edge picks up lamp shades absent in the source. | 2 | 1 |
| KE-WM-62898223 | Cycles | Fail | Broad white bands erase most lip shadows near the two stone posts and the plain gold arch borders a black tunnel. | Partial | Five large pipes on each side of the opening read well. The side ranks fall short of the carved screens and the lower light loses the white lobe at the rail. | 2 | 1 |
| organ | WebGL | Fail | The bright case edges, broad flat side walls and identical pew ends flatten the apparent depth of the nave. | Partial | The left shrine, right pulpit and three pointed bays have the expected order. The lamp partly masks the centre and this angle has no matched source. | null | null |
| organ | Cycles | Fail | The blunt right pulpit relief and triangular cutouts below the side gables read as coarse shapes in soft light. | Partial | The dark entrance and pale pierced rail agree broadly. The bright banks merge behind the lamp and its exact overlap is unverified at this free station. | null | null |

## 68 · Case, figures and pinnacles · 7253d73

**Keep the revised case for further work. Close photographic parity remains unmet.** My cathedral recommendation remains accuracy 2, realism 1, coverage 1 against targets of 3. The brief includes the entire cathedral and setting, towers, crypt, furniture, people and temporary works. These frames test only the western interior. They cannot verify a separate chapel, the exterior or hidden rooms.

I had seen these originals and earlier rounds through round 66. I inspected all twelve current frames and details, then the five originals, then round 67. WebGL was 640 px wide. Four sample denoised Cycles was 512 px, or 640 for the contextual organ view. I excluded watermarks and exposure effects. No reserved images were used.

### Case and setting

- round 68 lowers the gables and restores three figures per ledge, clearest in 62898223 WebGL. The centre figures raise their arms and the green figures occupy the outer ends. Both close photographs show differing poses and a green figure with a raised gold wing or arm nearest the right main tower. The low supports hide the feet. Foreshortening and softening in 43599052 Cycles prevent an independent gesture count.
- The narrower spires and pointed central arch improve the outlines. Framed panels add colour at the base. The flat tower tiers, weak finials and thin cresting lack carved depth. The short central pipes change little. The bridge hides much of the upper glass at the steep station. A separate window check is pending.
- Rosettes and cusps fill round 67’s notches over the broad side ranks. The narrow outer towers lost their small screens. Exposed pipe tips under both dark pockets are conspicuous near Cycles pixels (114, 355) and (396, 352) in 62898223. Dark backing is visible in WebGL. I see no confirmed hole. Both originals finish those ranks beneath the shoulder ledge with paired cusps.
- No clear change in framing, paving, rail or entry. Use 335233 for the closed screen. Upright 41185472 has an open rear door and opposing arch offsets. The partial FM pair represents one 2021 visit. People obscure the threshold in 335231 and the 6.87% check error limits proportions. Seating and occupancy in 2026 remain provisional.

### Burnished sheet

**Accuracy 2, realism 1, coverage 1** against targets 3, 3, 2. The mouths and separate tapered feet are supported. One installation gives limited coverage. Alloy, coating, repair date and fine scratches remain unresolved.

In 62898223 long cool streaks dominate the lower right ranks against warmer left pipes. In the steeper 43599052 the shafts shorten, the mouths compress and the strongest streak shifts to the left of the opening, with glints still low on the right. WebGL catches narrow highlights in the steep view but repeats much the same pale value on both sides. Cycles rounds the shafts, yet broad white centres soften the transition to the flat lip and shadowed slot. Both lose reflected colour on the feet. In 335233 the separate feet persist above the dark chest while side fields merge. Round 67 shows a similar response. Small offline shifts could arise from shading or sampling.

### Priorities

1. Seat the outer pipe heads under the ledge in 62898223. Verify the cusps and recesses from 43599052.
2. Lift and vary the six poses, restore crest detail and test the bridge against both close views and 335233.
3. Strengthen the change in reflected colour across cylinders, lips and feet. Check the dominant streak from both close angles and separation in 335233.

| Camera | Output | Realism | Visible evidence | Resemblance | Mismatch or limit | Accuracy | Realism level |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| KE-FM-335231 | WebGL | Fail | A rigid triangular robe fills the hanging oval. Paired side lights bleach the narrow spires and the distant pipes look uniformly white. | Partial | The order of oval, pulpit and case holds. The canopy looks short, the bridge is shallow and the loose chairs and visitors of the 2021 visit are absent. | 2 | 1 |
| KE-FM-335231 | Cycles | Fail | The suspended figure lacks folds. Repeated dark pew edges flank a broad floor reflection, and the small pipe banks merge into bright patches. | Partial | The shoulders sit below the window as expected. The spires nearly disappear, the pulpit crown is sparse and the distant screen lacks visible glazing. Camera checks limit scale claims. | 2 | 1 |
| KE-FM-335233 | WebGL | Fail | White pipes of almost constant brightness stand above dark plain boards. Even row ends and bright red pads repeat beside a dull aisle. | Partial | The pipe feet stand apart and the low shoulders agree. The outer towers run into pale masonry and the smaller central pipes are too short. The closed screen lacks the rear grid. | 2 | 1 |
| KE-FM-335233 | Cycles | Fail | The side ranks blur into pale curtains, especially near the piers. Deep side bays go almost black behind an evenly lit arcade. | Partial | The case has paired base panels but little of the carved framing. Too little coloured glass appears above the rail. The closed screen loses its separate panes. | 2 | 1 |
| KE-WM-41185472 | WebGL | Fail | Bright bands cut across the outer spires beside both windows. The chandelier cups repeat the same hard white rim. | Partial | The chandelier overlaps the case but obscures the central arch too high up. Crowded side spires and a wide arcade remain uncertain given the camera fit. | 2 | 1 |
| KE-WM-41185472 | Cycles | Fail | The lamp shades merge and the pale figures nearly vanish against the side walls. The short bridge looks like one strip. | Partial | The towers stand on either side of the glass but have scant carving. Doorway light belongs to an open rear door in the photo. The model shows a closed rear door. | 2 | 1 |
| KE-WM-43599052 | WebGL | Fail | Narrow bright shaft streaks stop on flat grey tapered feet. Repeated bare tips sit under black pockets inside the outer spires. | Partial | The central arch is pointed but its bridge has too little height, cresting and pierced wood. The side figures sit low. The gallery post positions agree better. | 2 | 1 |
| KE-WM-43599052 | Cycles | Fail | The arch is almost black inside. The pipes have broad white centres that blur over the flattened lips and the figures read as specks. | Partial | Upper tower silhouettes taper well but the small finials and dense carving are sparse. Dark recesses replace the paired cusps above the outer ranks. The entry is below frame. | 2 | 1 |
| KE-WM-62898223 | WebGL | Fail | Flat black tiers climb both spires. Bare cylinder tops end in dark pockets and the lower silver pipes have nearly identical edge bands. | Partial | Three figures stand on each shoulder. Their gestures nearly mirror each other. The green figure on the right belongs nearest the main tower. Outer pipe tips rise too far. | 2 | 1 |
| KE-WM-62898223 | Cycles | Fail | Black pockets under all four upper rosettes frame bright pipe ends. The side figures dissolve into the warm wall. | Partial | The low shoulders and central opening agree. The figure count is clearer live. Short central pipes, a bare chest and too little glass above the rail weaken the match. | 2 | 1 |
| organ | WebGL | Fail | The basket relief at right looks stamped and the smaller pipe banks are chalk white above the dark rail. | Partial | The free camera confirms the lamp overlaps the centre with the pulpit to the right. The small bridge and thin outer towers differ from both axial views. Exact overlap is unverified. | null | null |
| organ | Cycles | Fail | The canopy underside turns black. Behind the chandelier the shoulder figures and pipes merge into the walls. | Partial | The gallery and three entrance arches remain legible. The closed screen and pale pipe fields have little internal detail. Matched frames are needed for fine case comparisons. | null | null |

## 69 · View through the case at three elevations · e6cdae5

**Hold the full review for a repair to the end wall.** All twelve outputs fail photographic realism and have partial resemblance. Each fitted view shows evidence-based placement at accuracy 2 with simplified surfaces and joints at realism 1. No scores for the free station.

The 2026 brief covers the entire cathedral, setting, furnishings, people and works. This pass covers the west loft, entrance and visible nave only. Chairs, visitors, fittings and lighting states remain provisional. Ignore watermark, flash, lens effects and exposure. I knew these photographs and earlier rounds. I examined both current outputs unmarked at native size, then the five originals including upright KE-WM-41185472 and detail of both figure groups, then round 68. The two FM photographs share a 2021 visit. No withheld images were used.

### Section, figures and light

The new pale wall has squared shoulders where it interrupts the diagonal ribs and yellow web. Both engines show this in KE-WM-62898223, KE-WM-41185472 and organ. The source has nested continuous arches. Round 68 kept the ribs visible. The stepped joint persists across positions. Neither framing nor light explains it.

The upper crown now clears the bridge in the steep KE-WM-43599052. A little blue appears through the rail while the area above it stays blank. KE-FM-335233 gains a clearer lower head above the coping. In KE-WM-62898223 the upper window now exposes too much patterned glass. Tower profiles and the short bridge appear substantially unchanged. The open tapered stages have coarse triangular voids. The bridge lacks dense gilt work and its central ornament.

I count three figures per side in WebGL at KE-WM-62898223. The left trio echoes the lifted arms but lacks distinct turns. In both source details the taller green figure with a gold wing stands nearest the inner tower on the right, above its two neighbours. The model puts green outside and largely mirrors the groups. The steep view compresses them and Cycles softens the gestures beyond confident identification.

WebGL glare at the side lights is reduced but persists. The dark Cycles gallery recesses give more depth. The closed entrance still lacks the small lamp reflection seen in KE-FM-335233. The open doors and bright floor stripe of KE-WM-41185472 are a separate state. No clear camera or pew change.

### Burnished sheet

**Accuracy 2, realism 1, coverage 1.** The cylinder, dark mouth and tapered foot have direct evidence. Only one interior installation is tested. Alloy, fine strokes, age and exposed use remain unresolved.

In KE-WM-62898223 the strongest long edge streaks favour the lower right bank and stop at flat lips. WebGL still lights much of the shaft white. Cycles rounds the edge but broadens the reflection. In the foreshortened KE-WM-43599052 brighter inner glints separate from the compressed upper bank. The reference also has strong right outer streaks and darker left fields. The two rendered sides remain too alike. KE-FM-335233 preserves separate feet over the chest, though Cycles merges side pipes. The change in neighbouring light is more evident than a change in finish from round 68.

### Priorities

1. Join the wall to a continuous arch and follow both ribs to their springing in KE-WM-62898223 and organ.
2. Recheck bridge depth, right trio order and window height in both close angles while keeping the lower head visible from the aisle.
3. Test narrower streaks against darker metal flanks and lip shadows in both close views under the same light.

| Camera | Output | Realism | Visible evidence | Resemblance | Mismatch or limit | Accuracy | Realism level |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| KE-FM-335231 | WebGL | Fail | The faceted red oval figure and stepped wall behind the spires stand out above the repetitious benches. | Partial | The lamp still crosses the lower glass and the pulpit crown is short. Loose chairs, pew breaks and visitors differ. The independent station check is high. | 2 | 1 |
| KE-FM-335231 | Cycles | Fail | The hard shoulders at the vault and a broad hazy floor reflection dominate a soft distant case. | Partial | The narrow high towers frame the window but too much light rises between them. The plain left shrine and simplified right canopy differ. | 2 | 1 |
| KE-FM-335233 | WebGL | Fail | Two square shoulders break the yellow web above the organ. Chalky pipes and identical pew ends read as repeated parts. | Partial | The coloured lower head clears the rail and the central opening agrees. The shallow chest and stepped wall miss the deep panelling and nested arches. | 2 | 1 |
| KE-FM-335233 | Cycles | Fail | The abrupt wall edge behind each pierced tower and soft white metal break the sense of depth despite shaded aisle bays. | Partial | The closed vestibule sits correctly under three openings. Its small lamp reflection is absent and the tall case base is compressed. | 2 | 1 |
| KE-WM-41185472 | WebGL | Fail | The upper wall cuts through the ribs behind the left tower. The lamp has stiff spokes and identical shades. | Partial | The gallery appears too wide behind the lamp. Opposing arch errors limit the fit and the source has open doors while the model is shut. | 2 | 1 |
| KE-WM-41185472 | Cycles | Fail | A hard rectangular edge at each side of the high window and pale pipe banks flatten the end wall. | Partial | The upper glass rises too close to the tower tips and the lamp conceals too much lower glass. The reference entrance is open. | 2 | 1 |
| KE-WM-43599052 | WebGL | Fail | The spires have stacked triangular gaps, the bridge has a plain dark beam and the inner ranks have identical pale highlights. | Partial | The upper trefoil clears the bridge at this steep angle. The bridge lacks its tall centrepiece and the right group lacks a prominent raised inner wing. | 2 | 1 |
| KE-WM-43599052 | Cycles | Fail | The high arch reads as a smooth black tunnel and the short top rank merges into a pale slab. | Partial | The closed band above the railing and high glass are convincing in position. Small rail glints and the separate lateral poses are much less legible. | 2 | 1 |
| KE-WM-62898223 | WebGL | Fail | Abrupt ledges clip the two diagonal ribs. The large pipe mouths are narrow dark dashes against nearly white shafts. | Partial | The upper window exposes too much patterned glass over the bridge. Both trios are present but the right green figure is at the wrong end. | 2 | 1 |
| KE-WM-62898223 | Cycles | Fail | Two square corners cut the yellow vault and broad bright reflection bands blur the cylindrical pipe edges. | Partial | The lower blue centre and red sides emerge above the rail. The central rank is short, the right figure gestures are soft and lamp shades intrude along the top. | 2 | 1 |
| organ | WebGL | Fail | Square shoulders meet the end vault behind the hanging ring. The side walls and pulpit relief are flatly lit. | Partial | The three openings and dark screen are recognizable. The lamp masks the lower glazing and no source fixes the overlap at this station. | null | null |
| organ | Cycles | Fail | The unnatural hard end wall profile persists above the blurred pale organ ranks and the pulpit carving is blunt. | Partial | The flanking shrine and pulpit have the expected order. The exact overlap of chandelier, bridge and glass is unverified. | null | null |
