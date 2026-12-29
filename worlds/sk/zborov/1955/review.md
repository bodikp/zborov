---
revision: "0bd78347"
achieved:
  accuracy: 1
  realism: 1
  coverage: 2
---

# Zborov · 1955 · Review

## Street review · 0bd78347

[Target](target.md) · [Evidence](evidence.json) · [Dated placements](placements.json) · [Camera set](views.json) · [Open asset needs](asset-needs.md)

Independent reviewer `review1955` used [Visit judge v2](../../../../.agents/skills/world-building/review.md) without previous reviews or scores. The 24 unmarked 640 × 400 [visitor stills](../../../../tools/render-street-live.mjs) used headless Chromium on Linux with SwiftShader, full surfaces, live shadows, detail and reflections, with no daylight atlas. The target remains A2/R3/C3.

**A1 overall.** The river sequence and broad arrangement of the estate have stronger support locally. In `a80`, `estate-side` and `manor`, A80 and pre-fire S01/S02 support the roof, tower openings and arches. The tower foot needs more screening and the right canopy is thin. The A80 camera was fitted to the print. The placement register also draws on the [historical mosaic](../../../../places/sk/localities/zborov/discovery-1955.md). Neither comparison independently verifies dimensions.

In `residence`, `sophia`, `crossing` and `return`, R13 and R14 show tighter boundaries, fences and poles. The 1944 span and 1960 building works leave the rail design and state of clearance in 1955 uncertain. The five wall fragments remain one plausible interpretation. In `plan`, MP-079 shows longer plot divisions, a stronger rectangular edge near the bend and layered banks. The camera clips the footbridge and misses the main crossing and manor. Flight year, registration and the first-edition sheet contents remain open.

**R1 at street level.** At the crossing the regular plank bands, smooth banks and repeated shrubs give way to an expanse of turf. The two landmarks look isolated. The `main` bridge is wider but repeats the rails and decking. `return` looks south along the bank. In `first-chapel`, St Anne appears beside a gable and the parish spire is clipped. In `parish`, shallow dark openings and bare ground stand out.

The reviewer could read the door bracing, steps and approaches in `gate-north`, `east-bend` and `field-fork`. In `side-yard` the window pair, projecting corners and unusually tall block base fill the frame. Across `duklianska`, `west-bend`, `east-plot`, `south-bank-pair`, `bend-yard` and `south`, the roof and wall families vary but short rail runs, empty yards and weak field divisions recur. The stills show little sign of occupation.

At Makovica, `skyline` shows a recognisable ruin. The faceted right cliff, stretched surface and abrupt foliage contact in `old-gate` weaken the approach. The irregular wall crowns and depth in `upper-ward` are stronger, though the lawn and woodland silhouettes repeat. A82 supports local vegetation in the masonry. It cannot verify the entire path or skyline.

**C2.** The reviewer traced the [settlement](../../../../packages/world/valley.js) through the [regional builder](../../../../packages/world/regional.js) to shared templates, including H2 and H166 Richvald, H111 Frička, H248 and H245 Podhradie, H232 cart barn, H246 Frička and H247 Dlhá Lúka. Of 251 candidates, 234 resolve through eight templates, six are accounted for elsewhere and eleven remain pending. These are H38, H54, H55, H58, H108, H109, H124, H130, H131, H192 and H194. The six landmark treatments include a shared timber span with local anchors for the footbridge. No L2 property is identified. The supplied walks covered the river and Duklianska in both directions. The reviewer did not inspect every plot, gate or threshold, navigate in real time or assess transitions. The approach contact check excludes the first 45 cm beside the step.

## Follow-up checks after 0bd78347

These comparisons and automated checks are outside the score above.

### Pedestrian thresholds

At 7d4337b0 a first screen of 213 pedestrian openings found 19 with a partly buried bottom edge and 32 with a drop over 200 mm somewhere across the width. These provisional counts used unit world offsets. The [walk check](../../../../packages/world/checks/village-walk.mjs) now preserves survey scale across each stone. The [template](../../../../assets/architecture/front.js) uses the terrain at candidate stair runs and fits a sill where a flight cannot clear the site.

The fitted check recorded 212 flights, 665 treads and one flush sill. Bottom drops ranged from 12 to 195 mm. All 305 approaches cleared 677 full-width sections and 27,430 body samples. Independent reviewer `review1955` also caught a landing overlap. The top stone on multi-step flights now leaves 295 mm exposed on the next tread. A unit check covers all runs from one to fourteen steps.

These are sampled construction checks. They do not establish historic stair design, porch post seating, a navigable interior or the appearance of the finished mesh. A close visual review of the revised landings remains open.

### Footpaths and cart access

Compared with 0db9b777, the [road surface](../../../../packages/world/roads.js) now distinguishes the 92 wagon approaches by their recorded use, including the two-metre opening. Footpaths carry a narrower worn strip. The [ground sampler](../../../../assets/ground/settlement.js) and the surface use the same inferred wear around thresholds and cart turns. No photo establishes these individual tracks. This pass preserved route geometry. The walk check found no obstructions in 27,378 body samples or 679 full-width sections across 305 approaches.

Independent reviewer `review1955` compared two trials with seven matched 640 × 400 visitor controls under the street review settings. In the preferred trial paired tracks lead into `gate-north`, grass borders the single `estate-track` path and the grassy divider reaches farther forward in `approach`. The broad right branch still leads the eye away from the footbridge. Recheck the faint break in wear beyond the steps under tree shade at `farm` in motion. `field-fork`, `duklianska` and `east-fields` changed little.

### River crossings and working boundaries

The [mosaic comparison](../../../../places/sk/localities/zborov/discovery-1955.md#main-crossing-and-estate-boundaries) places the broader crossing about 17 survey metres farther north at midstream than in 876c0bfb. The date remains open. The two readers agreed on the pale transverse band and were less certain of the east tie-in. The old and revised `main` cameras move with the approach. Compare the old `main` with the revised `main-control` for a fixed eye. The gables hold position as the bridge moves left. From the new `main` the route now leads into the street between the houses. The narrow bridge retains both anchors.

The first trial passed the centreline walk, but at the eastern end a 0.177 m plank could sit more than 0.35 m above the visible bank. Reviewer `visit_frozen` independently measured the gap. The west approach to the middle crossing also passed within 0.20 m of the post. The middle deck now sits two metres farther along its alignment, with the side roads meeting four metres beyond its end. At the footbridge the final connection continues in the direction of the deck to meet the road.

The [walk check](../../../../packages/world/checks/village-walk.mjs) now tests each deck plane against the terrain triangles and the lane strips against the end posts. Across 520 landing samples on all four spans, the largest exposed depth was 164 mm. All 16 support posts met the riverbed. The [planted boundaries](../../../../assets/architecture/yards.js) fitted 198 groups of loose shrubs along 12 lines. All 305 approaches passed, with 679 full-width sections and 27,378 contact samples. All 13,933 road samples were clear. The walker also followed 36 lane ends for up to eight metres each near the bridges. The two-era walk finished 34 traversals and 12,402 steps with no failures. The main routes remain walkable in these tests. The checks cannot establish how easily a visitor finds a turn or drives a wagon through it.

Independent reviewer `review1955` compared 640 × 400 visitor stills against 876c0bfb with the same settings as the street review. The first trial gave the enclosure beside St Sophia and the transverse plots on the east bank clearer outlines in `crossings-plan`. In `return` the broad bridge and the turn off the lane were easier to read. In `approach` a shrub still blended into the rail and the broader right track drew attention away from the crossing. At `bank-row` the foreground threshold remained visible. The new `middle-span` and `middle-fork` showed a clear apron and connected turn, with no matching old frames in this test.


The first planting pass displaced trees near the manor and the bend. It also left the new path short of the manor walk. The final pass reserves the root clearances, joins the track and lets the sides of adjacent shrubs overlap within the traced line. The same reviewer confirmed the restored trees and clearer breaks at the two paths in `crossing`. In `crossings-plan` the new track joins the manor walk, with a possible short spur at the western junction. In `estate-track` the birch stands beside the path. The track surface is still uniform and the boundaries appear too even in places. Across seven controls, ten trial views and six final views, the reviewer recommended retaining the revised span and connected boundaries. The final set comprised `crossings-plan`, `crossing`, `east-turn`, `estate-track`, `main` and `middle-fork`. The last change to the east footbridge approach had no close visual check from the side. Normal-speed navigation remains unreviewed.

### Clearance and source dimensions

After 0bd78347 the [site fitter](../../../../assets/architecture/sites.js) tests each reduced box again after all accepted sites are in place. It can recover a whole source dimension within the original rectangle, subject to the same clearance against roads, river, landmarks and neighbours. The initial reduction retained 59.28% of each rectangle. Recovering one axis on 11 sites raises their shares to 76% or 78%, adding approximately 255 square survey metres across the register. This compares two model footprints. The actual roof edges, overhangs and living areas are uncertain.

| Remaining constraint on original rectangle | Full width restored | Full depth restored | Both dimensions still reduced |
| --- | --- | --- | --- |
| Road | — | H50, H66, H69, H155, H199, H204, H218 | H70, H119, H161, H227 |
| Neighbour | H212 | H136, H150, H196 | H79, H81, H169, H171 |
| Channel | — | — | H44, H107 |
| Road and neighbour | — | — | H221 |

H70 and H227 both began as 21 × 7 m marks. Their fitted centres each moved 2.52 m along the long axis in the original fit. Both retain 15.96 × 5.46 m. The first trial widened H227, but its eaves would have entered the full road width. Both remain L1. Neither the shift nor the dimensions establish a historical setback.

Independent reviewer `visit_frozen` found that the trial's wall clearances missed roof projections and the margins of painted roads. The second pass tests the two 0.37 m eaves together and uses the full road width for expansion. This cancels six proposed expansions and changes the free axis on H66 and H218. The check only governs expansion. Existing tight pairs H78/H79 and H80/H81 still need a check in three dimensions. A changed span can also change the inferred entrance, an adjoining yard or a template, even if the centre stays fixed.

The [walk check](../../../../packages/world/checks/village-walk.mjs) found all 234 template placements, 305 approaches, 681 full-width sections, 27,404 unblocked approach samples and 13,966 road samples without conflicts. All 156 strips retained cultivated ground and the 29,638 lane probes stayed clear of cultivation. The two-era run completed 12,656 steps with zero failures. These checks cover navigation and ground masks. Roof contacts and the appearance of the thresholds still require visual checks.

### Close light in the dated visitor

The street already requested a close shadow map. The [lighting adapter](../../../../packages/world/radiance.js) previously ignored that request outside 2026. The [settlement](../../../../packages/world/valley.js) now registers opaque landmark and crossing materials as well as window panes and regional buildings after loading. The modern daylight receiver order stays separate.

Independent reviewer `visit55` compared the change alone against 0bd78347 at 640 × 400. The two sills at `side-yard` gained the clearest contact shadows. Branches at `estate-side` and rails at `crossing` cast finer shadows. The `gate-north` façade barely changed. The gallery remained legible in `a80`. Stones at `residence-wall` had darker contacts, though the control JPEG used stronger compression. No visible seams or detached shadows in the six stills. Motion stability remains untested.

### Timber decks and landings

In `main` and `crossing` the original repeating third board produced regular stripes across the entire deck. The [shared timber deck](../../../../assets/architecture/components.js) now varies joint positions and board tones. The surface darkens in one broad band on the footbridge and two narrower bands 1.63 m apart on the three wide crossings, using the wagon model's track. Wear, timber colour and the 5 mm joints are inferred. The [component checks](../../../../tests/working-yards.test.js) cover grade, grain, both ends and the distribution of wear. They do not demonstrate a wagon can navigate the approaches.

Matched `crossing` views with the lighting update show less regular banding. The wider span in `main` reads as two tracks on timber, though the aprons remain smooth. Reviewer `review1955` checked the supplementary `west-landing` frame. The rails terminate cleanly and the apron is continuous. It is difficult to see where to turn in front of the repeated gables opposite. The wider `yard-approach` frame also confirms that H111 has a tall, very regular masonry base across the sloping site. These trials used the first footprint expansion pass.

### Southern working ground

The [southern fork comparison](../../../../places/sk/localities/zborov/discovery-1955.md#southern-fork-and-field-margins) led to 12 blocks with 156 strips across the settlement, up from eight blocks with 128 strips. The new view `southern-fields-plan` shows the fan west of the street, the diagonal tree line and the change in direction beyond the fork. Independent reviewer `review1955` compared the four MP-079 tiles and the visitor output. The photographed boundaries are denser, with more irregular margins closer to the yards. In the matched `bend-yard` view a row of trees now appears left of H232. At `field-fork` the change is peripheral. In `south` it is difficult to see any difference. In the new `southern-end` view the road stays clear, but roofs hide most of the cultivated land. The new `crossings-plan` shows St Sophia, the manor and both central bridges together. Sparse west-bank divisions remain conspicuous. Neither new angle has a matched control. The review supports a better overhead layout with limited gains at walking height.

## Street review · f6ae07e0

[Target](target.md) · [Evidence](evidence.json) · [Dated placements](placements.json) · [Camera set](views.json) · [Open asset needs](asset-needs.md)

The target remains A2/R3/C3. Treat this as a working reconstruction. The historical mosaic supports the arrangement of the main groups, open ground and crossings. Its exposure year and registration remain unresolved. Neither a roof mark nor a plausible door establishes who lived there or what the façade looked like.

### Rákóczi residence beside St Sophia

At 5d22415e the church stood on open ground. The [aerial traces and clearance accounts](../../../../places/sk/localities/zborov/discovery-1955.md#traces-beside-st-sophia) support testing an intermediate state between bare ground and the two-storey ruin visible in R13. The world places five [broken wall bases](../../../../assets/architecture/wall-base.js) east of the tower pair. These are inferred site features, separate from the church model and from ordinary houses. The 1955 height and the survival of any one run remain unknown. The [placements](placements.json) also allow a cleared site by setting the rise to zero.

The [village walk](../../../../packages/world/checks/village-walk.mjs) checks the masonry against buildings, planting, rails, routes and full-width approaches. Each run has one collision box. Loose stones beside the runs are small surface detail. The [component checks](../../../../tests/wall-base.test.js) cover cleared ground, rotation, uneven terrain and support between courses.

Independent reviewer `visit55` compared `residence`, `residence-wall` and `residence-plan` at 640 × 400 in the visitor. The first pass resembled newly stacked masonry. The second broke up the upper courses and added chipped edges and fallen stones. The entrance, diagonal path and open court remain clear. The debris still follows the runs too regularly. On a flat datum the reviewer found support beneath all 221 raised stones. The nearest emitted vertex was 2.34 survey units from a registered track edge. All 304 approaches passed. These checks do not date the remains or resolve the 11 open roof marks.

### Cultivated strips at walking height

At dab11f77 the ground colour followed broad passes in the [strip plan](../../../../assets/ground/strips.js). The foreground in `east-fields` still looked like patches of meadow. The [plant sampler](../../../../assets/ground/settlement.js) now uses the same long edge to vary blade height and the presence of compact seed heads across each pass. Spacing of 0.58–0.92 survey metres and variation along a pass are visual inferences. The aerial cannot resolve planting intervals, crop species or harvest stage.

The [ground tests](../../../../tests/ground.test.js) compare grass roots with and without the effect, rotate a strip and check the turning ground. The [village walk](../../../../packages/world/checks/village-walk.mjs) finds a valid plant sample over the matching terrain mask along each of the 128 strip centrelines. All 29,683 lane probes remain outside the mask. These checks establish internal consistency only.

Independent reviewer `visit55` compared the three 640 × 400 `east-fields` visitor frames. Varying plants alone left a sharp transition to flat turf. The preferred second pass carries broad groups of seven rows into the terrain tone, avoiding individual lines below the one-metre texture resolution. Subtle bands continue beyond the birch. The foreground still reads as scattered meadow clumps and the end of detailed grass remains visible. At that view, the renderer reported 3,599,729 triangles before and 3,981,401 after at 259 calls. No browser speed conclusion follows from this count. In `fields` and `south-bank-turn` the lower 96 pixels of both frames were identical before and after. The distant terrain changed slightly.

### Gallery glazing

A80 (1955) shows two dark arches beside the pale blind arch. The clearer [S01 and S02 photographs](../../../../places/sk/localities/zborov/landmarks/manor/evidence.md#pre-fire-fire-and-surviving-fabric) likely predate the 1969 fire. Their exact dates and the construction behind the grilles remain uncertain. Both show a brighter right opening. The 1955 manor uses the same glass in both bays, with a closed back 40 mm behind each sheet. Reflections can vary with the approach. The adjacent tower keeps its pale arch.

At the same 640 × 400 visitor viewpoint in `estate-side` before and after the change from 7947ff51, the upper bars now read against reflected sky. Independent reviewer `visit55` found no edge leaks or visible fan seams. The two openings still look more alike than in the photographs. Rays checked the backing behind all 24 rectangular sheets and 32 curved head sectors. The reviewer also saw clean edges from `estate-entry` and estimated a 2–3 pixel difference at the arches in the fitted A80 crop at print scan scale. This focused check adds no independent camera match. Movement remains unchecked.

### Branching along the river

At 7a319549 the [loose shrubs](../../../../assets/vegetation/shrub/loose/brief.md) looked like rounded mounds in `bank-detail`. The shared plant now forks where space allows, with a taller leader and two shorter stems spreading from the original root. This is an inference about growth. No local evidence fixes the species, historic spacing or size of individual shrubs.

I compared the generated roots with the previous version across all 926 bank beds. All 1,801 positions matched. Base meshes in every bed and extra leaf detail in every 21st bed (44 samples) stayed inside the local planting envelopes. All 304 approaches remained clear. Across eras the walk passed all 34 routes and 12,656 steps.

The independent reviewer checked 640 × 400 Three.js visitor stills. At `bank-detail` the foreground shrubs have a broken outline. The far bank still reads as a row in places. At `crossing` the landing stays open and the foreground crowns split into uneven lobes. That control predates water filtering. At `estate-side` the path remains open and the two blue-green domes still repeat. This last view had no matched control.

The 926 bank beds increased from 442,098 to 769,080 base triangles. At `crossing` the renderer reported 2,595,216 scene triangles versus 2,199,846 previously, both at 200 draw calls. This includes other visible geometry. Check frame times separately in the browser benchmark.

### Water depth across the Kamenec

At 3cc536fa the water in `west-lane-plan` looks like pale blue paint. Distance across a strip controlled its colour. At walking height the reflected view substituted a different bed. Both views now share the [same submerged material](../../../../assets/materials/stream.js) with the Lab bend. The [local reflection](../../../../assets/materials/stream-reflection.js) still uses one representative plane. The visitor samples the triangulated terrain across ten intervals at every channel station. The bend scene uses its own ground section.

The median depth in the model is about 1.39 m at the centre, 0.68 m at 4.5 m from the centre and 0.01 m at 6 m. These are model measurements. The varying gravel deposits and attenuation are appearance inferences. Neither the channel nor its depth has been verified for 1955. [R13](../../../../research/village/images.md#1944-to-1960) helps check the bank silhouette and crossing.

The [walk](../../../../packages/world/checks/village-walk.mjs) checked all 24,280 water vertices against the survey surface. It found 3,398 with positive depth under 25 cm and 11,464 deeper than a metre. Adjacent faces share positions, so the counts include repeats. All 304 approaches, 13,966 road samples and four bridge crossings cleared. Across eras all 34 routes and 12,656 steps passed.

An independent reviewer compared matched 640 × 400 Three.js visitor stills with shadows and reflections at `west-lane-plan`, `middle-span`, `bank-detail` and `crossing`. The aerial gained darker central water and warm margins. The change is smaller under the sky reflection at the crossings. After filtering subpixel detail, we repeated the aerial and `bank-detail`. The speckle subsided and the bridge posts still meet their reflections in shadow. The surface looks calmer. Straight banks and regular shrub spacing remain conspicuous. Motion shimmer and the change of reflection plane along the walk remain unverified.

### Windows around the living room

At 8c555f9a H110 has evenly spaced lights across the long wall facing the viewer in `west-lane`. The [regional plans and photographs](../../../../research/interiors/1900-1960.md) support distinct room uses (YR-10, YR-12) and close pairs on timber and pale walls (PH-05). They leave the location of individual rooms and window spacings in Zborov uncertain. Treat these as L1 inferences.

The [plan](../../../../assets/architecture/resolve.js) keeps the living room away from the wagon passage or pantry. The [elevation](../../../../assets/architecture/front.js) groups existing openings about their midpoint. The reverse wall reads the end in its own direction. A side entrance leaves the street end available to the living room. Where the end already has a pair, the opposite long wall keeps its spacing.

The first pass grouped lights on 185 houses. After the end-window check, 156 of 205 house models carry at least one grouping, including the previous extended frontages. Of these, 116 have front pairs and 117 have a pair on the opposite long wall. The latter comprise 31 Richvald, 40 Frička, 32 Podhradie and 14 Dlhá Lúka houses. These counts describe the model. All 304 approach paths match 8c555f9a point for point.

The independent reviewer checked four 640 × 400 Three.js visitor stills from the first pass. They found clearer pairs at the far end in `west-lane`, beyond the entrance in `new-lane` and on the background porch house in `court-rear`. In `court-lane` the pale sashes still merge with the plaster. The wagon opening and door remain clear.

The older `new-lane` reference had different fences and planting. I rendered a matched control with the 8c555f9a plan and elevation. The reviewer found the wider solid corner plausible on H180's 23 m frontage, with windows on the gable end. No photograph establishes that exact wall. The revised walk found no obstruction across 27,510 approach probes and 13,966 road probes. All 34 full routes and 12,656 steps passed across eras.

### Kitchen rows at the lane

At af64c5cb two dark rectangular slabs flank the wagon approach in `court-lane`. The [shared garden geometry](../../../../assets/vegetation/garden.js) now puts the vegetables on paired earth ridges with a lower furrow and margins below grade. The 1955 and 2026 assemblies both use this component. Comparing 100 seeds at four widths against af64c5cb gave identical positions and shading for all 35,200 leaf quads.

In all 496 kitchen beds of the 1955 assembly, I compared the terrain-projected root height with linear interpolation along its supporting ridge. The largest absolute difference across 31,744 leaf attachments was 2.36 mm rounded up. Sampling each of 18,848 perimeter segments at eleven evenly spaced points found at least 20 mm of burial against the survey surface.

In the 640 × 400 Three.js visitor comparison the independent reviewer confirmed that the raised vertical rims disappear. The plants still form two regular rows and the soil lacks fine clods. The reviewer could see just two complete plants in the first close view. The reframed `kitchen-row` contains both rows and the full soil edge. The repeating leaf shapes and abrupt change to the surrounding grass remain visible. This comparison covers 1955 stills only.

### Southern yard behind the bank lane

At b25da932 the reviewer flagged two roofs nearly touching in `south-court`. The [wider view of MP-079](../../../../places/sk/localities/zborov/discovery-1955.md#southern-yard-and-transverse-roofs) supports a turn in the row. H185 and H186 now leave 3.63 m between fitted ground rectangles, up from 1.19 m. This measures the model, excluding overhangs. H183–188, H250 and H251 fit without shrinking. H194 remains in the register without a building or path.

There are 234 L1 placements (205 house and 29 service templates), six marks counted elsewhere and eleven still open across 251 marks. The two new small roof forms use Mokroluh. Neither the use of those buildings nor the precise separation of H250 from H184 is established.

Of 304 approaches, 293 match the previous paths. H249 shares the path from H186. All 27,510 approach probes and 13,966 road probes cleared. All 34 routes and 12,656 steps passed across eras.

The reviewer compared the new 640 × 400 Three.js visitor stills with the earlier `south-court` and the mosaic. The eaves no longer nearly meet. At `court-plan` the diagonal path into the field has gone. At `court-lane` the wagon approach and house steps are clear, but two beds read as square trays. At `court-rear` the path passes the steps of H186 and continues to H185. The pale surrounds repeat and the steps have very sharp edges.

### West lane and outlying roofs

Compared with 95bd1969, the [wider aerial check](../../../../places/sk/localities/zborov/discovery-1955.md#beyond-the-unresolved-marks) adds H248 and H249 and reopens H130. At b25da932, 233 of 249 marks had L1 buildings (204 modelled as houses and 29 as service buildings), six were accounted for elsewhere and ten remained unresolved. These are template assignments. The aerial cannot identify the occupants or establish whether the transverse roof behind H186 was a house.

At `west-lane-plan`, H110 now runs 21 m along the bright and dark roof pair. The lane follows the pale track east of the row. H111 fits at 22 × 7 m, up from 16.72 × 5.46 m. At `west-lane`, the long pale return has five regularly spaced windows. The house looks taller and more uniform than the low group in R13. The photograph gives no secure one-to-one match. The water still reads as a straight blue strip from above.

The independent reviewer checked all five new 640 × 400 Three.js visitor stills. In `east-plot` H248 has a clear approach but the high dark base and angular leaves stand out. In `south-court` H249 runs across the range. H185 and H186 nearly touch and the path to H194 needs a second look. At `manor-plan` the short path west of the junction stops abruptly. The pale line east of the estate remains unexplained.

The walk checked 27,722 points across 302 approaches without a blockage. Of the paths, 295 were unchanged. The revised or new paths serve H110–113, H194, H248 and H249. All 13,966 road probes cleared. Across eras, all 34 full routes and 12,656 steps passed.

### East bank south of the crossing

After the [omission review](#omitted-building-candidates) at 94799b18, a wider [MP-079 comparison](../../../../places/sk/localities/zborov/discovery-1955.md#south-along-the-east-bank) added two provisional roofs and put H192 on hold. At e0fd8cbe the register had 247 marks. The assembly placed 232 L1 buildings, including 203 inferred houses and 29 service buildings. Six marks are represented elsewhere. Nine remain open. All six L3 states remain in scope. No new house has enough evidence for L2.

At `south-bank-plan` compare the two sections of the long range, the offset roofs farther south and the field pair beyond the bend. H189–191, H225–226 and H246–247 all fit at full size. The eastward spur is gone. The lane passes through H224 and continues south. The separate reviewer preferred this arrangement to the earlier overlay. The open fields and yard boundaries remain hypotheses.

The reviewer also checked the four 640 × 400 Three.js visitor stills. The range and field pair in `south-bank-range` and `south-bank-turn` showed no obvious overlap. In `south-bank-pair` the fence partly hides the shared approach. The crop edge beside H225–226 looks sharply rectangular from above. These were stills and automated access checks. The reviewer did not walk the route.

Of the 301 approaches, 293 match the previous paths point for point. All eight new or changed approaches serve the seven revised buildings. H191 shares the H189 pedestrian approach and H247 joins the H246 path. These are inferred connections. The walk recorded 212 pedestrian and 89 wagon openings, 27,642 unblocked approach samples, 13,968 road probes without conflicts and four decks. The full check passed 12,656 steps and 34 routes. This local review leaves the scored village visit below unchanged.

### Cultivated ground

The [historical aerial](../../../../places/sk/localities/zborov/discovery-1955.md#south-along-the-east-bank) helps locate open ground beyond H225 and H226. The eight blocks, individual strips, crop appearance and width of the uncultivated ends are interpretations. The [field sampler](../../../../assets/ground/strips.js) now supplies both the visitor terrain and close vegetation. It leaves turning ground, clears paths, yards and retained trunks, and allows wild trees along the sides of the strips. Surface colour, tuft density and cut height vary together in the direction of work.

The [village walk](../../../../packages/world/checks/village-walk.mjs) tests up to 81 evenly spaced points along the centre of each strip. All 128 retained their own tone above half cover somewhere along that line. No crop reached a retained trunk, any of the 232 ordinary building centres or any of 29,743 centreline samples along roads, footways and resolved approaches (maximum spacing 0.5 m). These checks test the assembly, not historical parcel boundaries.

Compare five matching 640 × 400 visitor views against e0fd8cbe. The independent reviewer found dotted seams in the first trial. Meeting neighbouring strips directly removed them in the second trial. In `south-bank-plan` both approaches remain clear, and in `north-crops` the ends no longer align across the whole block. Similar pale strips can merge at this distance. At `east-fields` excluding all wild trees from all strips left a bare hillside. Leaving a fixed 1.75 m band on each side recovered little of the middle distance. The final trial retains trees at least 11 m tall and smaller ones where the estimated crown reaches a long edge. Their trunks stand in uncultivated patches. These heights and clearances describe the model only. The reviewer preferred this final version for the depth at `east-fields` and clear approaches at `south-bank-turn`. In `west-crops` some trees still look clustered inside a pale strip because the grass clearings are hard to see. Crops remain difficult to distinguish from meadow on foot. This focused still comparison leaves the village rating unchanged.

### Independent village visit

The returning independent reviewer `visit55` used [Visit judge v2](../../../../.agents/skills/world-building/review.md#visit-judge-v2). They previously assessed d6980645. They inspected 26 unmarked 640 × 400 stills from the Three.js visitor fixture described under Reproduction. They then checked A80, R13, R14, the historical mosaic and the placement records before comparing d6980645. The village build was frozen at f6ae07e0. The subsequent fence changes at ee8ad4cc have a separate focused check below.

- Estate and crossings · `manor`, `a80`, `archive`, `sophia`, `approach`, `crossing`, `return`, `main`.
- Parish and street fronts · `first-chapel`, `chapel`, `parish`, `duklianska`, `side-yard`, `north-track`, `east-bend`, `south`.
- Yard comparisons · `fork-front`, `field-fork`, `fork`, `west-bend`, `new-turn`, `bend-yard`.
- Wider setting · `fields`, `valley`, `skyline`, `plan`.

**Accuracy 1.** The historical mosaic supports the contrast between open western grounds and denser groups east of the Kamenec. In the [manor comparison](../../../../places/sk/localities/zborov/landmarks/manor/1955/brief.md) the gallery pair, mass and door align with A80. The left return looks too short, the upper lights merge under a dark arch and the right bay stays too exposed. R13 supports projecting porches as a group motif. R14 supports St Sophia’s clipped towers. Individual houses and their yard boundaries remain inferred.

**Realism 1.** Keep the rising plinth, log ends and depth of the paired window surrounds at `side-yard`. Smooth tower walls, opaque openings, short rail fragments and rectangular beds still break the illusion. The `fields` camera looks across open western ground. The eastern strips are more apparent from `valley`. The continuous lawn and repeated bright crowns in the west need a ground-level comparison of vegetation and land use.

**Coverage 2.** The low house partly hides St Anne in `first-chapel`. The next two stops reveal the chapel and the parish church together. The wider road at `approach` draws attention away from the left turn toward the footbridge. It meets the bank road near (120,68). The guided route takes the narrower path via (112,56). The reverse view restores the manor and second crossing. Route sampling checks clearance separately from the stills. Continuous motion and control feel were not assessed.

The reviewer traced 231 ordinary L1 placements across eight recipes. All six landmark states are represented. No L2 property is promised. For the 14 unresolved marks, prioritise the channel at H58 and H131 against the historical banks and first-edition sheets. The walk log covers 302 approaches including 92 wagon openings at least 2 m wide, four decks, 14,070 road samples and the 266 m river and 219 m Duklianska routes in both directions. Vehicle handling remains untested.

### Castle supplement · ee8ad4cc

The same reviewer inspected three additional visitor views after the yard changes. The [capture tool](../../../../tools/render-street-live.mjs) selects named stops through the visitor engine’s own tour control. The castle was unchanged. Keep `castle-hill` and `upper-ward` for enclosure shape, broken walls and overgrowth. A82 supports rough masonry and local vegetation. The [prior asset review](../../../../places/sk/localities/zborov/landmarks/makovica/1955/review.md) raised sparse growth. These views show substantial crowns inside the walls, with the historical extent uncertain.

The most disruptive failure was `old-gate`. At (−40.12, −18.92, −15.61) the [shared stop](../../../../packages/world/views.js) faces a tree and mound. The initial reading of the [ruin](../../../../packages/world/ruin.js) missed the 3.05 m opening cut through the transverse wall by the [castle registry](../../../../packages/world/fabric.js). The [castle path](../../../../packages/world/passage.js) passes between surviving piers.

### Old Gate clearance

At 1d7def7a the automatic walk could cross the opening even though a tree filled the view from the approach. The [1955 overgrowth](../../../../packages/world/render.js) now excludes tree roots inside each registered gate width for two opening widths on either side of its wall. This models pedestrian clearance. [A82](../../../../research/village/images.md#1944-to-1960) documents an overgrown ruin, without establishing access or individual tree positions. The builder assigns colours before filtering so other planting keeps its random sequence. In the visitor test, 29 of the 31 trees within 17 m of (−39, −26) retained their positions and heights. Two candidates at (−38.80, −22.47) and (−37.56, −28.77) conflicted with the passage.

The [castle walk](../../../../packages/world/checks/walk.mjs) now exercises the crossing both ways at 30 and 60 updates per second, from (−43, −16) to (−40, −34). All 56 castle replays passed. The collision check cannot establish visibility through a tree. The supplementary stills tested eyes 1.67 m above terrain from (−38.23, −22), (−39, −24) and (−40, −34).

The returning reviewer `visit55` inspected four new unmarked frames before the matching originals. They recommended keeping the same `old-gate` stop. Its horizontal aim crosses the gate line within 4 cm of the centre. The new view shows the worn path through both piers. The closer southern views reveal the jamb but frame the route off centre. The northern view shows the opening against the slope and tower with the near pier partly screened. Camera and masonry are unchanged. A normal-speed visual walkthrough remains unverified.

### Woodland in the castle wards

Compared with ff740915, the 1955 wards now use the [village tree renderer](../../../../assets/vegetation/tree-layer.js) when near woodland is enabled. [Placement](../../../../packages/world/streetTrees.js) assigns birch or lime and the closest catalogue height. Species and relative abundance are illustrative. [A82](../../../../research/village/images.md#1944-to-1960) supports an overgrown ruin. The same specimen supplies detailed branches, clustered foliage and a distant projection. The original, evidence and woodland-off settings retain the previous camera-facing forms.

In the 640 × 400 visitor run, the 29 checked trees within 17 m of the Old Gate retained their horizontal coordinates and heights. On the first pass the returning reviewer questioned the birch on the right slope. Its root was 28 cm below the rendered hillside. The height samples are finer than the mesh. Vertical ray tests against the actual terrain at all 345 generated positions in this run found ten centres above ground, by up to 12.5 cm. The revised [terrain sampler](../../../../packages/world/land.js) follows the same triangle diagonal at 1 m spacing on the hill and 4 m in the village survey. All 345 revised centres landed 4.5 cm below the surface. This checks the base of the trunk, not every branch.

The returning independent reviewer `visit55` inspected both sets of six unmarked views and preferred the corrected roots. The shared tree layer leaves both jambs legible in `old-gate`, with clear gaps between branches in the two closer southern views. The northern reverse view shows the birch meeting the slope. The [low bush](asset-needs.md#castle-overgrowth-at-walking-distance) beside the pier still stands out. The enclosure reads more deeply in `castle-hill`, with some repeated round crowns. The open court and sunlit broken walls remain visible in `upper-ward`. The last two comparisons use the earlier ee8ad4cc captures before gate clearance. The village control `manor` was nearly unchanged from f6ae07e0 (normalised image RMSE 0.00046).

At the northern reverse view the triangle count rose from 2.07 to 8.19 million. At the first walking approach it rose from 5.96 to 10.05 million. These stills do not measure smoothness in motion. Check both approaches with the manual browser benchmark. This focused review does not rescore the village.

## Current placement pass

The [bend and bank review](../../../../places/sk/localities/zborov/discovery-1955.md#reading-conflicts-along-the-kamenec) led to a new fit of the inferred lanes. The earlier route near H50 and H51 cut into both marks. Other lines crossed the Kamenec without a deck. The new fit follows the outside of the northeast bend and keeps the parish approach on the inside. It ends the two tracks separately where the evidence does not establish a crossing. On the southeast side the lane stays east of the channel. These lines test one possible layout on the existing terrain. A track ending on a bank may have continued differently in 1955.

At fd0e56b4, 218 of 245 ordinary marks had L1 placements. H50, H51, H67 and H107 join the earlier 214. The fit yields 189 inferred houses (65 Richvald, 64 Frička, 31 Podhradie, 19 Dlhá Lúka, 9 Stebník and one Mokroluh) and 29 service buildings (19 cart barns and 10 byres). Changes to orientation and available yard sides can change the template. These are model counts.

The channel check finds four road spans on four registered decks. The revised layout has 199 foot approaches, 83 wagon approaches at 2.4 m and one at 2 m. The checks found no blocked points in 25,817 approach samples and 14,168 road samples. All 10,332 gate samples lie within the stone thickness, with 9–55 mm exposed. The previously scored visit and the follow-up stills below predate these lane adjustments.

### Northern plots and the eastern fork

At 75c4169c, 222 of 245 ordinary marks had L1 placements. The [aerial comparison](../../../../places/sk/localities/zborov/discovery-1955.md#the-northern-plots-and-eastern-fork) supports taking the inferred lanes away from roof groups. H2, H5, H156 and H180 fit at their registered dimensions. H179 regains its full rectangle. The western edge of the northern group and the exact fork position remain uncertain. This does not resolve a single property to L2.

The fit gives 193 inferred houses (68 Richvald, 67 Frička, 30 Podhradie, 18 Dlhá Lúka, 9 Stebník and one Mokroluh) and 29 service buildings (20 cart barns and 9 byres). Among the two timber families 31 have pale walls and gable aprons, 45 retain exposed timber with aprons, 16 have hips and 43 use the base treatment. These numbers reflect selection against the available plots and access.

The first walk cut across H156 in both directions because it skipped intermediate bends. The visitor now follows every road vertex between the projected stops. The revised 219 m street walk and 266 m river walk passed in both directions. No obstructions were found in 14,026 road samples and 26,433 samples on 290 approaches (202 pedestrian, 87 wagon at 2.4 m and one wagon at 2 m). The 10,824 gate probes found 9–55 mm of exposed stone.

### Five more provisional roofs

At b68ac84d, 227 of 245 ordinary marks had L1 placements. The [roof comparison](../../../../places/sk/localities/zborov/discovery-1955.md#reading-individual-roofs-at-the-bends) supports H162, H166, H174, H213 and H231. H162 and H174 use shorter estimates than before. H245 changes orientation. No previously placed ID drops out. The 25 automatic reductions below are separate from these revisions. The register now names each unresolved mark so the walking check can detect substitutions.

That layout had 198 inferred houses (70 Richvald, 68 Frička, 32 Podhradie, 18 Dlhá Lúka, 9 Stebník and one Mokroluh), 20 cart barns and 9 byres. Both walks passed in each direction. There were no conflicts in 14,042 road samples or 26,911 approach samples across 207 pedestrian and 90 wagon entrances. The 11,070 gate probes found 9–55 mm of exposed stone. These tests check movement and contact. They cannot verify the year or appearance of a house.

A separate reviewer inspected nine local visitor stills. At `new-turn` H174 closes the empty right frontage, though the fence partly hides the entrances. Check obliquely. The two lanes remain distinct at `fork`. No obvious floating walls, buried steps or roof gaps appeared. At `bend-row`, `lane-end` and `field-fork` the same pale Podhradie walls, red roofs and canopies repeat. This is a placement comparison. The last full visit score still applies.

### Porch houses across the settlement

At b68ac84d the three comparison houses looked nearly identical. The [Podhradie porch house](../../../../assets/building/traditional/house/podhradie-porch/brief.md) now accepts a pantry at either end. The [1917 account, YR-10](../../../../research/interiors/1900-1960.md#zborov-and-podhradie) lists a pantry, best room and flowered porch. Its description does not locate them. The first revision put a high window on three adjacent faces and a close pair at the opposite end. [BG-10](../../../../research/interiors/skanzen.md) records shingles at a Richvald farm. R13 suggests little projecting gables. Neither identifies a specific 1955 roof here.

The dated assembly chooses room orientation, porch form and roof covering independently after fitting entrances. Of 32 houses on this plan, 18 have the pantry on the left and 13 on the right when facing the entrance. H113 keeps its explicit group assignment. There are 17 gabled porch selections and 14 shingle roofs. These are illustrative choices. A porch still needs physical clearance to appear. Comparing both assemblies found identical accepted sites, approach geometry, rails and beds across the village.

At 26d53a56 the independent review of seven local visitor stills found less repetition at `bend-row` and `lane-end`. All three compared houses still repeated the same high window. H174 has a clear pedestrian opening at `gate-oblique`. At `gate-passage` a tree screens part of the wagon gate but the trunk stands outside the drive. No visible gaps or buried steps. The `east-bend` control was pixel-identical. The `new-turn` street remained legible.

### Pantry light and clay roofs

The revised pantry gets an end window and one smaller opening on the front (20) or rear (11). Dimensions and orientation are inferred. The shared [gable roof](../../../../assets/architecture/components.js) supplies verge boards and ridge caps on 18 Podhradie and nine Stebník houses. Their eave and peak positions follow the existing template. The roof covering remains a hypothesis.

Testing projecting tile edges gave clearer rows at `lane-end`, but the independent reviewer and build owner both saw curved moiré bands at `field-fork`. In the revised version the [filtered material](../../../../assets/materials/roof-weather.js) supplies fine courses. Broader colour changes meet at shared vertices. The ridge and verge remain physical.

The reviewer compared all three local visitor stills again. The curved bands disappeared at `field-fork` and the ridge stayed distinct. Individual courses are softer at `lane-end`. The darker shingle covering at `bend-row` remained convincing. No visible new contact or lighting defects. The follow-up sequence below tests a short change of angle. The full walk check found no blocked approaches or road contacts.

At `field-fork` the reviewer inspected 12 consecutive visitor captures. Use the same target and lens, moving the eye from (−12.60, 591.55) by (−0.08, 0.09) m each frame. Frame 5, counting from zero, is the original view. Across 1.32 m the broad bands did not return. There was a faint dotted line near the right verge in the last three images. The sequence samples camera positions offline. It does not test live frame pacing, small glints during a continuous walk or other viewing distances.

### Timber corners on sloping ground

The [Cigeľka photograph, PH-05](../../../../research/interiors/1900-1960.md#dated-photographs) shows projecting timber ends on a house with a boarded gable and a low apron. It does not resolve the cut of the joint. The model uses alternating squared ends projecting about 14–18 cm on 21 cm courses. The shared plinth level follows the high corner up to the headroom limit. Doorsteps still follow the local ground. Each projection stays under the eave.

In this assembly 47 houses have exposed horizontal courses. They now show corner joints and supports under the eaves. The 79 houses with boarded gables and aprons, including these 47, use the common roof edges and ridge. The timbers, heights and materials are inferences. The test builds both orientations on sloping ground and checks the joint sequence at all four corners. All accepted rectangles, yard rails, beds and approaches match the preceding assembly.

The reviewer found the joints clearer at `new-turn`, `south-range` and `new-lane`, though the square cuts are too uniform beside Cigeľka. The eaves look lighter than the photograph. H174 keeps its clear wagon approach. At `new-lane` bright specks appeared left of the chimney where the shared roof had used a metal cap on the shingles. The reviewer compared the timber trim in the same view and found the glints reduced but still visible. The revised `south-range` and `new-turn` showed no new contact defects. These street captures use the offline visitor on the 33ad956a base before the shared terrain changes in bae9a4d4. They assess the construction only.

### Exposed banks and road junctions

Compared with 1a611342, the channel now has short bars of [river gravel](../../../../assets/ground/alluvium.js). Each section follows the transition from water to exposed ground on the survey mesh. The sampler reserves the same road, footway, crossing and yard clearances as the plants. Tests cover sloping and level water, extra vertices on the same reach, dry ground, submerged ground and an obstructed section. The 8,198 stones in this assembly are inferred. [R13](../../../../research/village/images.md#1944-to-1960) supports an irregular margin. It cannot verify individual stones or a precise 1955 water level.

At `main`, the first pass made a stepped mark below the left bridge post. The independent reviewer saw the same defect. The two road segments gave different lateral coordinates at the join. The corrected field fades the grooves wherever that distance changes abruptly. The packed bed continues across the join. The reviewer confirmed that the stepped mark disappeared. The ruts and exposed soil shade the surface without altering the heights used by the walker.

The independent reviewer compared `main`, `crossing`, `out-217`, `east-turn` and `new-turn` against 1a611342, then inspected the additional `bank-detail` angle. Deck landings remained seated. The wheel marks read more clearly, with some flecks on the right rut. Repeated upright reed tufts and the smoothly graded opposite bank are obvious at the closer angle. All 297 approaches were clear in 26,911 samples and 14,042 road probes found no conflicts. These checks leave the full visit score unchanged.

### Omitted building candidates

The [plan check](../../../../places/sk/localities/zborov/discovery-1955.md#six-marks-counted-elsewhere) at 4b3d02b7 and a separate reading by `visit55` agree on six marks already represented by another feature and eight still open. The [register](placements.json) records the corresponding feature or `null` for an open mark. The site fitter now withholds both groups before attempting a smaller footprint. Moving a nearby road no longer creates an extra building by accident.

This decision alone left all 231 L1 placements, 2,225 rail records, 2,908 tree and bed IDs and 302 approach paths unchanged. The walk check found no blocked approach samples and completed 34 routes. The 245 original rectangles are a working inventory rather than a complete survey of the aerial.

### Wheel paths and loose gravel

Seven of the 23 [road lines](placements.json) are at least four survey units wide. They cover 3.91 km of the 6.81 km total after [registration](../../../../packages/world/atlas.js), counting each line once including overlaps. The 16 narrower routes get a plain surface outside junctions. Sampling each segment at the midpoints of equal intervals no longer than half a metre gave 13,678 points inside the road field. All broad-road samples carried the cart surface. The wear channel dropped to zero at 169 broad-road samples with the road lines alone and 250 with all 13 footways and 302 yard approaches in the same field. This is expected where the centreline changes abruptly. The assembled walk found no blocked sections across 27,170 approach probes and no conflicts across 14,070 road probes.

The previous 0.79 survey-unit offset implied about 1.54 m between tracks. The [road material](../../../../packages/world/roads.js) now derives its nominal pair from the [model wagon](../../../../assets/object/vehicle/wagon/brief.md). The [contact test](../../../../tests/working-yards.test.js) measures the iron rims at ground level and checks the 1.63 m spacing after transforming to world metres. This is an internal scale check. The wagon dimensions, inferred traffic and ground condition are illustrative. [R13](../../../../research/village/images.md#1944-to-1960) gives context at the crossing without establishing the road surface in 1955.

The same compaction controls colour and surface normals. The [ground shader](../../../../packages/world/render.js) uses the existing crushed fines texture for exposed grit. This changes the appearance of the soil only. Heights for collision and walking, routes, crossings and plant placements remain unchanged.

The independent reviewer compared the 726a47e0 controls and the first trial at `duklianska`, `south`, `new-turn`, `approach`, `main` and `north-track`. All six used the same 640 × 400 Three.js visitor cameras, in the same order. Fine gravel and broken wheel paths read more clearly on Duklianska. On the southern road a strip of grass interrupts the packed bed, with very faint wheel grooves in the foreground. At `approach` the wide road to the right dominates the turn toward the footbridge. The bridge itself remains visible at `main`. These views establish neither the historical route of carts nor a new village score.

The second trial lets grass extend into the spare width outside the tracks. The reviewer preferred the broken southern margin and the irregular patches along Duklianska. A thin diagonal line in the lower right of Duklianska is visible in all three versions. The reviewer found no significant regression across the six final stills. The turn toward the bridge remains hard to read. Leave the narrower path untracked pending evidence of vehicle use. The separate walk check passed 12,656 steps and 34 full routes.

### Planting along the Kamenec

The [shared bank sampler](../../../../assets/ground/alluvium.js) now starts both gravel and shrubs at the transition from water to exposed ground. It follows distance along the channel. Adding intermediate points on a straight reach leaves the groups unchanged. The inferred shrub beds spread inland at different angles. The [ground cover](../../../../assets/ground/settlement.js) varies the height and density of canary grass with moisture and elevation, with breaks for shorter grass. R13 supports an irregular edge in 1944. The plants and their positions in 1955 remain conjectural.

Of 36,684 channel samples, 6,785 were exposed and 5,261 eligible for reeds, down from 6,668. These are eligible sites, not individual plants. The walk check samples the planting line at 25 points per shrub bed and checks the whole bed against roads, approaches, bridges and plots. It found 935 clear beds and 8,198 gravel stones.

In the first comparison with 809eff09, the reviewer saw breaks between the reeds at `bank-detail` and a bare triangular face on the near right shrub at `crossing`. The compact [shrub mesh](../../../../assets/vegetation/garden.js) now retains the shoulder of broad loose crowns and distributes leaf sprays over the smaller faces. The inferred river shrubs also have a lower maximum height.

The reviewer confirmed the exposed faces disappeared at `crossing`. The two shrubs framing the approach look conspicuously symmetrical. At `bank-detail` the lower crowns leave more of the water visible. Compare `east-turn`, `out-217` and `main` from both landings. In `main` the near bank has lost most of its tall reeds. The control on a different road, `new-turn`, changed in 301 of 256,000 pixels. The same 297 approaches and 14,042 road samples remained clear. This focused comparison leaves the full visit score unchanged.

### Local water reflections

The visitor now shares the [Lab river reflection](../../../../assets/materials/stream-reflection.js) when street reflections are enabled. The [survey sampler](../../../../assets/ground/settlement.js) interpolates the nearest channel elevation in the same datum as the water mesh. A reflected camera samples the opposite bank and the underside of the bridge. The reflection fades with distance and where the water level differs from the local plane. The channel and all four bridge positions are unchanged. One plane cannot follow every bend or reach in the distance.

In the first comparison with 818b647e, the independent reviewer and build owner saw bright flecks under the bridge and pale vertical strips at the screen edges. The revised pass renders a wider field, filters the reflected image and uses the channel width in metres for the ripple pattern. The reviewer found the post reflections attached to the waterline in `bank-detail`. The pale edge disappeared. At `crossing`, groups of shrubs reflect below the far bank.

The reviewer found the edge fade gone at `main` and the reflected trees and shrubs aligned at `east-turn`. The far edge is still hard to read at `out-217`, especially right of the bridge. The inland `new-turn` control was pixel-identical to 818b647e. The six 640 × 400 captures compare street stills in the offline visitor. They do not assess water movement, live performance or modern crossings.

### Timber bridge foundations

The extra `north-span`, `middle-span` and `south-span` views sample the other crossings. The nearest channel levels at those cameras are 326.80, 323.10 and 319.31 m in the model, compared with 319.79 m at `bank-detail`. They test whether the camera follows the local level. They cannot establish historical depths.

The reviewer noticed the near post at `south-span` ended abruptly. Checking all 16 centre points against the terrain revealed two posts 27–32 cm above the water at that crossing. Four more on the two central bridges stopped in the water above the bed. A fixed 2.83 m length did not accommodate the grade. The [bridge builder](../../../../packages/world/valley.js) now holds the timber heads in the deck and extends each post 25 cm below the lowest of nine terrain samples across its base. This embedment is a modelling allowance. The terrain beneath the water is an approximation.

The [walk check](../../../../packages/world/checks/village-walk.mjs) independently samples each base on a five-by-five grid. All 400 points were more than 20 cm below the terrain. The reviewer confirmed that the bright cut at the foot of the post in `south-span` disappeared. The bridge shadow still hides much of its reflection. This is a local correction and does not change the dated full visit score.

### Three roof groups at road bends

**231 of 245 working marks have L1 placements.** The [aerial review](../../../../places/sk/localities/zborov/discovery-1955.md#three-groups-at-road-bends) supports four more roofs at group scale. H106 and H170 now represent transverse and roadside ranges, respectively. H222 and H232 represent two roofs rather than two overlapping marks on the southern verge. These are new interpretations of the groups. No individual match, property boundary or building use is verified. None qualifies for L2.

No earlier placement was lost. The entrance at H98 now uses the Frička end-entry plan in place of Richvald. The full fit yields 201 inferred homes (71 Richvald, 69 Frička, 33 Podhradie, 18 Dlhá Lúka, nine Stebník and one Mokroluh), 21 cart barns and nine byres. The 25 reduced footprints are unchanged. The walk check found no conflicts in 14,070 road samples or 27,170 samples across 210 pedestrian and 92 wagon approaches. The 11,316 gate probes found 9–55 mm of exposed stone.

Compared with the previous 227 placements, the approach polylines changed at H93, H94, H98 and H107 along the revised western lane. The independent reviewer inspected eight local visitor views. At `bend-front` the wall sits close to the road. At `bend-yard` the path reaches the barn. At `fork` and `new-turn` the southern frontage now continues along the lane. No obvious blocked opening or floating foundation appeared. At `fork-front` the porch stood between unusually long blank stretches of wall. The roof had a conspicuous white highlight.

### Long residential fronts

The [house resolver](../../../../assets/architecture/resolve.js) had stretched the five bays of the 13 m Podhradie precedent over 30 m at H170. For historic single ranges with a central entrance, it now adds pairs of bays if spacing would exceed 1.5 times the template spacing. The multiplier is a modelling choice. The photographs do not establish the window count. Garage openings, side entries, infilled passages and service buildings keep their original arrangements. In this build eleven Podhradie and two Dlhá Lúka houses gained bays. Twelve have seven bays and H170 has nine. The [tile finish](../../../../assets/materials/architecture.js) uses the same roughness floor and relief as the streamed residential roofs. This affects assembled houses in other scenes and worlds as well.

In `fork-front` the reviewer found the door, path and gap still aligned after the change. The roof retains colour in the highlight. The repeated window spacing remains conspicuous. The dark strip at lower right in `west-bend` is the edge of a vegetable bed. Projecting H107/1/0 into the 640 × 400 view places its near end at (560, 291) and the opposite side beyond the right edge. Its sharp silhouette can be mistaken for a sunken fence rail.

### Window groups on long fronts

Compared with 96872587, the same thirteen extended houses now group existing front windows by inferred room. Eight have two pairs and five have one. The [front elevation](../../../../assets/architecture/front.js) keeps each pair centred between the original openings and uses the end-room sash width. Pantry lights, entrances and rear walls keep their positions. All 302 approach paths matched the previous build. The village walk found no blocked samples across 27,170 approach probes.

The returning independent reviewer preferred the breaks between rooms at `field-fork` and `west-bend`. At `fork-front` there is plaster between the surrounds and the porch still lines up with the path. The reviewer saw no new contact issue in `fork`, `new-turn` or `bend-yard`. Identical joinery and uniformly clean walls still give the houses away. This was a focused comparison. [R13](../../../../research/village/images.md#1944-to-1960) shows pairs around porches in 1944. The 1957 Bogliarka [PH-05](../../../../research/interiors/1900-1960.md#dated-photographs) shows a close pair at the gable with wider spacing along the side. Neither determines the layout of an individual 1955 property.

### Six-light window finishes

The 1957 photographs in [PH-05](../../../../research/interiors/1900-1960.md#dated-photographs) show dark openings in light walls at Bogliarka and light frames against logs at Cigeľka. They support a range of contrasts. The pigments, material choices and their frequency in Zborov are A1 inferences. [R13](../../../../research/village/images.md#1944-to-1960) helps with grouping at porches but does not resolve individual frame finishes.

The [settlement palette](placements.json) uses one finish per house for inherited six-light windows. Of 201 houses, 142 received painted timber and 50 oak. Nine kept their existing oak profiles. All 30 service buildings kept their original specifications. Compared with the previous window grouping pass, all 231 template and bay assignments and 302 approaches matched. The village walk passed 12,656 steps and 34 full routes. The [elevation test](../../../../tests/architecture.test.js) compares each quad before and after and checks that a dated frame takes precedence.

The independent reviewer compared seven 640 × 400 Three.js visitor views with earlier stills. The window surrounds at `side-yard` now separate clearly from the oak bars. The near pair at `field-fork` holds its grid, while the far pair reads as dark openings. Near panes remained legible at `east-bend`, `fork-front` and `north-track`. The tall lights on `duklianska` kept their original shape. Controls for the fork and `new-turn` came from ee8ad4cc. The other controls also predate the fence changes. All predate the castle planting changes.

At `new-turn` the reviewer saw the grey bars disappear into the glass on the shaded timber gable. The lighter grey applies to all 29 houses with that finish. On a second visit the reviewer could count the six panes in both gable windows and found no loss of contrast at `north-track`. Those two frames were the extent of the follow-up. The even plaster remains visible across broad walls. These stills do not establish a new village score.

### Single glazing on ordinary houses

The [shared opening](../../../../assets/architecture/components.js) now sends two air–glass interfaces per single sheet to the [existing reflection model](../../../../assets/architecture/batch.js). One geometric plane covers the recessed lining. The return from both faces contributes to the reflection, with less tint than the four-interface double unit. This applies to the same component in other periods too. The historic frame layout, glazing divisions, curtain geometry and probe placement stay fixed. The clear glass and its tint are inferred. The separate manor openings remain an [open need](asset-needs.md#estate-shrubs-and-manor-windows).

In the matching 640 × 400 visitor views against 04f800b6, the independent reviewer saw darker panes in `side-yard` with visible folds behind the bars. Two additional views along the passage clip the near timber window. The oblique panes caught more light. At `new-turn` and `field-fork` the six lights remained legible. At `fork-front` several panes look nearly black and the lining is harder to see. The reviewer preferred the change overall. The six still pairs do not test the reflection during movement.

### Limewash at walking distance

The register at 0cc1bf54 assigns limewash to 84 houses. Podhradie accounts for 33, Richvald 21, Dlhá Lúka 18, Frička 11 and Mokroluh one. [PH-05](../../../../research/interiors/1900-1960.md#dated-photographs) and [R13](../../../../research/village/images.md#1944-to-1960) support light walls. Weathering, its extent and each building's repair history remain inferred.

The [shared façade](../../../../assets/architecture/components.js) selects hand-applied lime for coated walls. [The material](../../../../assets/materials/mineral.js) measures brush marks along the elevation, starting each wall at a different point in the pattern. Moisture can expose warmer material near the plinth and under projecting sills. The [rotated wall checks](../../../../tests/residential-materials.test.js) verify the distance along the wall, height above the plinth, consistent grain across openings and dry trim. Modern skim keeps its smooth surface.

The independent reviewer compared four unmarked 640 × 400 Three.js stills with the window finish pass. The first trial helped the base of the small house at `side-yard` and broke up the broad wall in shade at `fork-front`. At `east-bend`, bands ran across the wall and matching trails below the sill ends almost formed a rectangle. The next two trials separated the effects of wall alignment and runoff.

The second trial removed the bands. In the third, each sill corner has its own flow strength and reach. At `east-bend` the reviewer saw a small trace on the left and almost none on the right. The wall still looks cloudy in shade. The final trial started at `east-bend` instead of `field-fork`, so local detail loading may differ. Compare the plaster itself. This was a focused visitor check with no motion or Cycles comparison.

### Partial yard fences

At f6ae07e0 the reviewer spotted a freestanding four-bay fence in `bend-yard` beside H232. It stopped halfway along the side of the plot, with nothing across the opening. The [yard builder](../../../../assets/architecture/yards.js) now keeps a lone run if it spans more than half that side. Shorter runs can still frame openings together. This threshold is a visual inference. The aerial mosaic cannot establish which individual yards were fenced.

Across 231 properties this removed 54 short runs (199 bays) on 46 properties. Reusing the same end points for adjacent bays also corrected 93 duplicate post positions caused by floating-point differences. The remaining 2,225 bays share 2,513 distinct post locations. All 302 approach paths and the list of 2,908 planting identifiers matched the previous build. The walk passed 12,656 steps with no blocked approach sample.

The returning independent reviewer preferred the open approach in `bend-yard`, though the yard edge is less distinct. The gaps at `fork-front` and `field-fork` still read clearly. They saw no regression in `west-bend` or `new-turn`. In `range` the rail runs in front of H116’s double doors. The access line goes west behind the rail via (−122.7, 57.6) toward (−146, 60). The opening is outside the frame. The approach check establishes clearance along that path, leaving the wagon turn untested.

## What was built at 9482f12c

The model uses L1 for **214 ordinary buildings** out of 245 candidate marks. All 214 resolve through the shared regional house builder. The six dedicated L3 states remain in the [target](target.md). No ordinary property meets the threshold for L2. See the [search area near St Sophia](../../../../places/sk/localities/zborov/discovery-1955.md#ordinary-properties-near-st-sophia).

| Inferred use | Template counts |
| --- | --- |
| Residential · 185 | Richvald 65, Frička 64, Podhradie 29, Dlhá Lúka 19, Stebník 7, Mokroluh 1 |
| Service · 29 | Cart barn 21, byre 8 |

Examples away from the river walk include the northern H3 byre and H49 Richvald, H80 Dlhá Lúka to the west, H178 cart barn and H185 Podhradie to the east, H230 Frička on the southern approach and H240 Richvald near the outer edge. These are placement checks. The counts reflect the fit and available recipes. Richvald and Frička alone account for 129 of 185 inferred homes. No contemporary household sample confirms that frequency. H116 uses a passage for a 34 × 7 m range that may have had multiple uses.

R13 guided the group of pale walls, hips and projecting entrances. The gabled porches and shutters on H112 and H114 are dated template options. The precise buildings, colours, use and persistence to 1955 are A1 inferences. So are the fences, beds and species. MP-079 supports long cultivation bands. The eight blocks in the placement file generate strips of varying width between headlands. Their limits, individual plots and crop colours are illustrative.

## Register and unresolved fits

Building rows give ID, centre u and v, width, depth, rotation in radians and a nominal 4.75 m peak. Roads give width and points. Crossings give endpoints and width. Dimensions are metres in the [world frame](world.json). The old HOFM display conversion used u = 1.004327x − 496.45 and v = 1.004327y − 681.75. Row rotations include synthetic offsets of up to two degrees. Decimal precision preserves the previous layout. The revised bend passes northwest of H166. The pale mark at H167 is ambiguous. Lane adjustments around monuments and river crossings are hypotheses. See the [source limits](../../../../places/sk/localities/zborov/discovery-1955.md#reading-the-plan).

**25 reduced marks.** H50, H66, H69, H79, H81, H111, H119, H150, H155, H169, H171, H184, H190, H196, H199, H204, H212 and H218 keep their centres. H44, H70, H107, H136, H161, H221 and H227 use a smaller rectangle shifted inside the original mark. These are provisional fits. Check the original plan before reading an inset as a measured setback.

**14 unresolved marks.** See the [channel measurements](../../../../places/sk/localities/zborov/discovery-1955.md#channel-conflicts-at-the-original-scale) for the six bank conflicts. The following conflicts use original rectangles against the model's roads, channel reservation, landmark precincts and fitted neighbours. No candidate was deleted from the source register.

| Conflict | IDs | Next check |
| --- | --- | --- |
| Road only · 3 | H109, H122, H123 | Check the verge and the continuous pale strip at the estate against the first-edition sheet. |
| Channel and road · 2 | H131, H224 | Check whether banks and approaches moved between the flight and the terrain survey. |
| Channel only · 4 | H54, H55, H58, H108 | These marks intersect the modelled river. Check for a displaced mark or misread crossing. |
| Landmark precinct · 4 | H38, H39, H124, H129 | Distinguish the church, chapel and manor outlines from separate outbuildings. |
| Earlier fit · 1 | H105 | Check for a shared range or duplicate near H97. |

## Comparison history

The first template pass at 91234075 placed 210 marks. A separate reviewer found a roof across the stream, fence gaps at ground level and rails obstructing entrances. The next pass at d6980645 added seven fits and withheld H108, H131 and H224. The returning reviewer used Visit judge v2 on all 18 unmarked stills before comparing earlier outputs and A80, R13, R14 and MP-079. They found the pale row and H111 contact improved. They also found a gap in the guided footway, an initial crossing view inside H125’s yard, a tree screening the wrong side of the manor and regular spacing on the banks. Eleven wagon approaches still narrowed to pedestrian width.

At d6cf1546 the guided path supplied the missing footway, the main approach moved to the road, the return aimed toward the first bend and the wagon routing tried a full-width detour. The shared ground sampler also changed. The manor and three entrance checks added in that pass initially had their eye and target coordinates transposed. Discard those four images. The [current set](views.json) corrects the order. The archive view is an approximate attempt at the A80 angle. The guided manor stop remains a different view.

## Independent assessment · 9482f12c

The independent reviewer `visit_frozen` used [Visit judge v2](../../../../.agents/skills/world-building/review.md#visit-judge-v2) with no prior exposure. They inspected the 23 unmarked visitor images individually before receiving the comparison references, source, logs and earlier images. The [frozen views](https://github.com/bodikp/zborov/blob/9482f12c/worlds/sk/zborov/1955/views.json) identify each pose. This pass used the rendering conditions below. A80, R13 and MP-079 informed construction. None is a held-out validation source.

**Accuracy 1.** Keep the compact opposite bank and open estate in `plan` and `valley`. The bridge frames the manor on the left and St Sophia on the right. The mosaic supports these broad relationships. Neither the local flight date nor the independent registration has been established. In `archive` the main roof barely clears the cap in projection and the tree is too slender to mask the right façade as in A80. S01 and S02 also suggest a larger apparent roof step. Check camera projection before changing the roof. The R13 row now has a projecting porch, pale hip and dark plinth, interrupted by a timber neighbour. R14 supports uncapped towers at St Sophia. It does not justify importing the 1960 works. A82 cannot verify the whole Makovica skyline.

**Realism 1.** The reviewer recognised the rendering immediately at viewing size. Evenly shaped shrubs, blank lower glazing, smooth banks and repetitive dirt tracks are visible in the public walk. The main crossing had an angular break in the wheel marks. Short transverse stripes interrupted the long rails at H116. The pale hip and timber gates improve on the first template pass. The earlier dense roadside grass had receded and the fields looked smooth at eye level. Retain the improved approaches and hold photographic acceptance.

**Coverage 2.** The first navigation problem occurs in `approach`. The path leads the eye toward the far house while the crossing lies to the left. The rutted lane dominates `return` too. Both landings need a continuous turn-and-return test. The parish pair reads clearly but the original two stops miss first sight from the lane. The H11 camera was inside a neighbouring frontage. The side yard shows the opening between buildings without revealing the whole working plot. The 31 unresolved marks, outer plots, separate castle visit, moving tree identity and real-time controls remain open. This is representative street coverage.

The reviewer checked the placement records and shared construction paths, including H11, H12, H44, H76, H116, H179 and H228. All accepted ordinary properties resolve through [regional construction](../../../../packages/world/regional.js). Four monuments use [heritage](../../../../packages/world/heritage.js). The named footbridge has a distinct placement but shares its inferred timber construction with the other spans. The [castle](../../../../places/sk/localities/zborov/landmarks/makovica/1955/brief.md) requires its own visit. No continuous recording or hand-operated walk was supplied. No claim about control feel or frame rate follows from the stills.

The automated walk at this revision tested the 279 m river route and 218 m Duklianska route both ways and all four crossings in both directions. The checker found zero conflicts in 14,896 road samples and zero blocked positions in 26,750 approach samples along 279 links. Of these, 193 are 1.15 m footways, 85 are 2.4 m wagon approaches and one is 2 m. These are centreline tests on modelled geometry.

## Follow-up checks

The returning reviewer inspected eleven new stills at `28da2173` and eight at `6f1c7016` before seeing the references again. These checks cover individual changes. The scores above remain tied to the complete first visit.

The two turns now show the entrance to the span and St Sophia above the deck. The first sight of the chapel is visible beside a house. Both treads are visible at H11. Grain follows the sloping handrails and H116 fence. The deck still has a regular alternating tone and a pale strip appears to stop on the bank in `main`, even after the lane adjustment. The verge has more depth in `row`. The fields still lack differentiation at eye level. Hinges and straps read at H44, where the uphill corner appears to touch ground.

### A80 projection

To compare the H. Fialová print, use the centre 553 × 400 of `a80` for the 380 × 275 reference aspect. Fourteen estimated points on the model and print constrained the lens and pose. They include the gallery, lower openings and wing windows, two tower corners, both roof tips and the chimney. A robust least-squares pinhole fit with no roll or shift gave a vertical field of 16.453° at 1.605 m above the terrain. The eye height was constrained near standing height. All points contributed to the fit. There is no independent residual test or known original lens.

This projection separates the cap from the main roof and restores the sequence of chimney, dormers and paired arches. Keep the roof pending independent evidence. At `6f1c7016` the right crown extends out of frame, but screens too little of the outer wall. The foreground planting reads as pointed cones in both `a80` and `manor`. A80 shows a low broad mass and a small tree in front of the left wall.

### Manor windows and estate planting

The [A80 projection](#a80-projection) puts two narrow tower lights below a pale blind arch. The [oblique S01 photograph](../../../../places/sk/localities/zborov/landmarks/manor/evidence.md#pre-fire-fire-and-surviving-fabric) helps separate the arch from the dark gallery openings beside it. In A80 the opening below the tower has a dark head and a lighter lower area. The second trial keeps this tonal division without identifying a particular covering. Neither source determines the pane thickness, the precise glazing bars or a room layout.

Against b21c0eb7 the [1955 manor](../../../../places/sk/localities/zborov/landmarks/manor/1955/brief.md) now uses the shared single-sheet material and window probe for 22 rectangular glazed sections. An off-centre ray at each section meets the pane before the opaque lining about 2–4 cm behind it. The two gallery arches retain their previous grilles. The 2026 manor uses its own interior.

The first trial moved the small tree over the side entrance in `manor`. A second location selected a weeping crown that still obscured part of the arch. The original small tree remains in place. The large lime on the other side now reaches towards the gallery. Compare `a80`, `archive`, `manor`, `estate-entry` and `estate-side`. The seven planting envelopes use existing shrub forms. Their footprints clear the full width of the mapped footways. The species, heights and individual positions are estimates. The fitted view guides the arrangement and supplies no independent score.

In five matching 640 × 400 visitor stills the independent reviewer preferred the revised planting. The side arch, hood and steps are visible at the public stop. In `estate-entry` the large crown now shows leaves across its surface. Both close approaches look clear. The [shared garden geometry](../../../../assets/vegetation/garden.js) retains the shoulder rings on large rounded and spreading shrubs, with more sides on broader specimens. The right crown is thinner than in A80, much of the lower tower opening remains screened and the dark gallery grilles still lack depth. The separate automated walk passed 34 routes and 12,656 steps. The stills do not verify reflections in motion.

### Terrain contact

At `9150fba0`, the closed timber gates have scribed lower edges and a level head. The original 86 openings included 80 with at least one buried sill sample, reaching 544 mm at H243. The revised stone thresholds expose 9–55 mm across 10,578 samples. The returning reviewer inspected six development stills before the last adjustment to keep the upper hardware level. Both leaves meet the stone in `cart-low` and `cart-close`. The uphill leaf has little visible clearance in `south-gate`. The large exposed plinth still reads as uniform masonry. Opening a gate uphill has not been simulated.

The same check found H11 seated and the revised low mound closer to the A80 silhouette. In the public view, the shrubs show thin stems and little contact shadow. From the print position their crowns merge into a dark shape.

### Channel and ground cover

The 15 m channel strip is wider than the exposed water at both bridges. The ground sampler now uses the interpolated water height and distance from the strip edge to distinguish exposed ground from submerged terrain. Yard structures still respect the full reservation. The road surface uses variation in soil tone and wear. Shrubs and rails contribute to the [shared ground visibility field](../../../../assets/materials/ground-visibility.js).

The walk check samples normal sections at the channel vertices every 25 cm across the strip. Of 36,684 samples over survey terrain inside the strip, 6,785 cleared the water by more than 45 mm and 6,668 qualified for the reed mixture. No submerged or obstructed sample received cover. These are placement opportunities before density sampling. They do not count individual plants or establish historical vegetation.

The returning reviewer compared the main crossing, the outward path at 217 m and the eastern landing. The brown waterline helped separate grass from water but was too continuous. The first height cutoff left little foreground cover in the main view. A subsequent pass varies the exposed silt and the transition to dry verge grass. In the final comparison the reviewer found scattered reeds restored at the main crossing, less continuous sediment in the other two views and no loss of legibility. The cross section still looks smooth and the shrub groups repeat. The unsurfaced junction has more variation in colour than in relief. Both the bank and road finish remain inferred.

## Timber house comparison

[PH-01](../../../../research/interiors/1900-1960.md) shows two 1954 views of ordinary timber houses in Zlaté. The pale lower walls, dark boarded lofts and projecting roof below the gable informed dated finish options. [BK-006](../../../../assets/building/traditional/house/fricka-gable/review.md) supports a broad hip on the preserved Frička house. The museum photograph records a later state. Neither source identifies a Zborov property. Pitch, colour, covering, vent dimensions and frequency remain inferred. A named placement or a dated intervention takes precedence.

At 218 placements the 64 Frička and 65 Richvald houses yielded 31 pale walls under boarded gables with aprons, 43 exposed timber walls with aprons, 15 hips and 40 base treatments. The doors and 283 approaches retained their fit. These are model counts for this comparison only.

An independent reviewer inspected seven visitor views and compared the bridge, farm and Duklianska against 445cad11. The pale walls break up the dark row at the bridge. The projecting eaves and joints read as closed. The projection is weaker than in Zlaté. The northern view shows a hip. Duklianska changed little. Repeated paired windows, equally spaced side windows and identical barn gates still stand out. The raised glazed entrance differs from the sheltered Frička opening. This focused check does not replace the scored visit.

## End rooms and access

At 67cba46a the separate reviewer found the fork hard to read and the opposite side of the street too open. The aerial check places H170 and H174 close to the fork, with no clear separation of roofs and road. That comparison left both sites unresolved. Later passes tested the roof group south of the road. At the north approach the track remains an inferred route along the field. The roof group is more secure than the track. No clear floating walls, buried steps or roof gaps were reported in the eight views.

The next comparison uses [PH-01 and PH-05](../../../../places/sk/localities/zborov/discovery-1955.md#regional-comparisons-for-ordinary-homes). At H156 and H180, the exposed variant carries horizontal courses past a smaller, closer window pair. The first pass gave every coated example the single opening seen in Zlaté. The reviewer found the same pattern repeated at H34, H155 and in the west row. The revised placement uses both the Zlaté single and the Bogliarka pair. It leaves more room for pairs on wider walls. This produces 20 pairs and 11 singles among the pale variants. The 210 mm course and window dimensions are illustrative. The wall surface uses aligned grain and shading, with no projecting log ends. The [asset needs](asset-needs.md) remain open.

From `north-track` a shrub appeared to obstruct the H2 gate. From `new-lane` a fence crossed the sightline to the H180 entrance. Across 290 approaches the full widths of all 652 straight sections, including the outer toes, were clear of the 2,321 rail and 2,935 planting bed footprints. This tests the reserved rectangles. It does not test every leaf or the swept path of a wagon. The `gate-north` view shows the shrub well to the side of the 2.4 m approach. In `east-way` the fence ends outside the path. The reviewer confirmed both sightlines and could distinguish the two lanes in `fork`. The open wedge between them still looks sparse.

In `pale-north` a tree to the left of H34 appeared black after a camera jump. The visitor fixture previously tested only the modern material tracker. Waiting for pending Three.js texture loads and redrawing the same view restored the crown and trunk. Discard the earlier black-tree frame. This corrects the capture, with no change to the planting or live renderer.

The returning reviewer confirmed the restored tree and less repetition across the five final comparisons. `pale` retained a single window while `pale-north` and the western row in `hip` showed close pairs. `new-turn` combined the pair with horizontal courses and `new-lane` retained the wider spacing on the long face. No new contact defect was apparent. White frames and sills still looked uniform. This comparison does not establish R3.

## Reproduction

Run `node checks/village-walk.mjs` in packages/world for both guided approaches, crossing traversal and contact sampling. The walking checks begin 45 cm from the outer tread and follow the centre of each approach. The independent footprint check includes the first 45 cm. They do not test vehicle turning circles, opening doors or the appearance of every threshold.

With the Lab build and corresponding visitor media available, run `node tools/render-street-live.mjs --visit=worlds/sk/zborov/1955/views.json` from the repository root. The offline fixture uses the visitor engine, Three.js still profile, detailed shadows and reflections in Chromium with SwiftShader at 640 × 400. The images are rendered locally. They are not a capture of a deployed release or a Cycles comparison.
