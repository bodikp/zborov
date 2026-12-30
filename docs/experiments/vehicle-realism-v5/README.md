# Vehicle geometry V5

[Read the four-car retrospective](../../retrospectives/vehicle-geometry-v5.md)

**Research in progress.** Keep the production fleet unchanged. Test whether constrained fitting transfers from a Fabia II to a Golf VI, an Octavia II liftback and a Kodiaq Scout. [Build and inspection instructions](../../../tools/vehicle-v5/).

## Acceptance

For each car, compare major body dimensions within 0.5%, fitted mean below 3 px, withheld mean and major component errors below 5 px at 920 px width. Inspect the geometry from at least twelve additional angles in clay and reflection stripes. Verify usable openings, scene motion and clearances. An obvious defect fails visual review even if the sparse points pass. No car has been accepted.

## Evidence

Photo numbers follow the file order for each car. Use the original frame resized to width 920 unless otherwise stated. All training pairs have the nearer end at image left after reflection. Reflections assume bilateral symmetry.

* Fabia uses the [V4 register](../vehicle-realism-v4/) and its observations. Silver front and yellow rear train the model. Yellow front and silver rear check it. Trim differences include wheel designs and front optics. Two additional checks use the grey [front](https://commons.wikimedia.org/wiki/File:Skoda_Fabia_II_20090426_front.JPG) and [rear](https://commons.wikimedia.org/wiki/File:Skoda_Fabia_II_20090426_rear.JPG), front reflected. Their wheel and window camera registration is frozen in V3.
* Golf uses LS-GOLF-5K-01 and 02 from the [catalogue](../../../evidence/collections/living-streets/sources.json), matching five-door white YCC 207, first frame reflected. The [silver 2011 MY11](https://commons.wikimedia.org/wiki/File:2011_Volkswagen_Golf_%285K_MY11%29_77TSI_5-door_hatchback_%282011-10-25%29.jpg) checks the rear. There is no additional independent front score.
* Octavia uses the grey pre-facelift 1Z [front](https://commons.wikimedia.org/wiki/File:Skoda_Octavia_II_front_20100923.jpg) and [rear](https://commons.wikimedia.org/wiki/File:Skoda_Octavia_II_rear_20100923.jpg), rear reflected. The red Australian [front](https://commons.wikimedia.org/wiki/File:2007-2008_Škoda_Octavia_(1Z)_Elegance_sedan_01.jpg) and [rear](https://commons.wikimedia.org/wiki/File:2007-2008_Škoda_Octavia_(1Z)_Elegance_sedan_02.jpg) are the check pair. Same body family, different trim. Working dimensions come from the [second generation table](https://en.wikipedia.org/wiki/Škoda_Octavia), with estimated tracks and overhang.
* Kodiaq uses LS-PH-KODIAQ-2 and 3, rear reflected. The 330 px thumbnails have been replaced by 4970 × 2790 and 4889 × 2763 originals. The Canon EOS 200D reported 41 mm and 36 mm respectively. The independent blue Scout [front](https://cdn.skoda-storyboard.com/2017/01/Kodiaq_Scout_FRONT.jpg) and [rear](https://cdn.skoda-storyboard.com/2017/01/Kodiaq_Scout_REAR.jpg) use a 920 × 850 centre crop after resizing to width 1600. For check 5, reflect [Škoda’s lower three-quarter photo](https://cdn.skoda-storyboard.com/2017/09/170905-SKODA-KODIAQ-SCOUT.jpg), resize to width 1150, then take a centred 920 × 640 crop shifted down 65 pixels, clipped at the bottom edge. [Scout dimensions and their uncertainty](../vehicle-realism-v2/comparisons/E16/sources.md).

## Intervention log

1. Built connected cross sections for the three transfer cars. The first floor return folded over itself. Corrected the order of the front and rear shoulder stations, joined the halves under the floor and checked the evaluated meshes with Blender BVH. All three gave zero non-adjacent self-intersections.
2. A wheels-and-glass fit put the Kodiaq front handle about 360 mm apart in the two views. Solved for one position per handle and a centreline plate mount while retaining wheel and glass constraints. Hub residuals increased. Checked actual projected corners after lifting the near light traces onto the model. Training lamp errors are circular by construction. These numbers do not measure unseen shape.
3. Added recessed glass, separate moving panels, wheel arches, grille slats, mirror housings, pulls and light components. The 1Z has its own deck, pillars and rubbing strips. Reworked the Scout roof rails, valances and auxiliary lights and shortened the Golf rear quarter. Removed the arched lower window cut inadvertently applied to both hatchbacks. Wheel spokes, seat shapes and lamp interiors remain approximate.
4. Fabia retains the V4 panel source. Jointly fitted bounded grille and plate adjustments with the two training poses. Moving the rear plate up about 15 mm reduced training error but worsened the silver rear check from 11.14 to 11.74 px. Reverted that displacement. The check pair has now influenced model selection and a fresh validation set is needed.
5. Camera sensitivity matters. With free focal length the red Octavia measured 12.4 and 46.7 px. With a 28 mm equivalent EXIF prior the same geometry measured 28.2 and 37.1 px. Kept the metadata prior for both frames. The Kodiaq studio views use perspective estimated from wheel contact, roof and glass. An orthographic approximation gave a smaller error but implied equal scale at the grille and rear axle.
6. The first scene test passed motion even with door and jamb intersections. Added a separate BVH audit, moved hinges, reshaped spoiler returns and adjusted the Fabia jamb, pillar, storage bins and door edges. Keep numerical checks separate from inspection of the complete car.
7. The higher resolution Scout pair allowed new manual observations and EXIF focal length priors with a crop estimate. Constrained the mounting plate corners, sills and arch tops as well as glass and hubs. The low-angle check improved from 17.2 to 13.3 px. Added the two side breaks and formed spokes. A residual offset still runs through the whole nose in the studio view.
8. A first clearance fix moved the Fabia jamb forward by 95 mm and lost 1 mm of steering clearance at 17°. Reducing the shift to 68 mm restored clearance. The open-pose review exposed excessive pivot offsets. Moved hatch pins back to their cut lines and added knuckles and links. Moved bonnet brackets out of the glass returns. Added engine and luggage envelopes for the three transfers. Door inners and pillar returns still need work.
9. [Two-view triangulation](review/parallax.json) tested fitting four corners with six soft distance constraints, including both diagonals. This separate ablation uses the second listed frame for training. The third frame tests the result. The Fabia front improved from 18.8 to 15.0 px on the third image. Its rear worsened from 18.8 to 19.9 px. The Scout front improved from 11.3 to 7.3 px at the ideal points. The proposed shifts exceed 100 mm along two axes. The [assembly deformation](review/field.jpg) compares zero, half and full correction from left to right. The [full correction](review/field.json) compresses some directions by 72% and visibly pinches the grille. Rejected.

## First four-car checkpoint

Mean Euclidean distances to manually observed points at width 920. Check columns are individual photo means, in source order. The near lens contour is traced in the training frames. Fitted results on the three transfer cars include four such corners out of seven landmarks per frame. The Fabia uses 19 front and 15 rear points. Numerical comparisons across cars have limited meaning.

| Model | Fit front / rear | Checks | Min wheel clearance | Geometry review |
|---|---:|---:|---:|---|
| Fabia II | 5.34 / 4.51 | 8.60, 11.10, 12.41, 15.77 | 22.37 mm | [Clay](review/fabia-clay.jpg) · [Bands](review/fabia-stripe.jpg) |
| Golf VI | 1.85 / 1.69 | 12.91 | 21.76 mm | [Clay](review/golf-clay.jpg) · [Bands](review/golf-stripe.jpg) |
| Octavia II | 1.67 / 2.12 | 28.16, 37.09 | 28.61 mm | [Clay](review/octavia-clay.jpg) · [Bands](review/octavia-stripe.jpg) |
| Kodiaq Scout | 1.36 / 2.06 | 51.46, 51.68, 13.29 | 43.88 mm | [Clay](review/kodiaq-clay.jpg) · [Bands](review/kodiaq-stripe.jpg) |

[Measurements](review/scorecard.json) · [Combined openings](review/access.jpg)

All nominal exterior dimensions are within 0.5%. The four cars completed the driving course and had zero detected contacts for each separate door group, bonnet and hatch at 5%, 25%, 50%, 75% and 100% travel. Wiper clearance, simultaneous opening paths and arbitrary static intersections remain unverified. The open image shows the transfer cars still lack inner trim. The Golf shoulder returns too abruptly at the rear, the Octavia lenses reach onto the deck, and the Scout lamps wrap too far around the fenders. The Fabia has a soft front and inconsistent grille projection. The current profiles and camera registrations are provisional. None of these four is a verified Level 3 model.

## Second checkpoint · Scout

[Same-camera comparison](scout/kodiaq-progress.jpg) · [Cycles clay](scout/kodiaq-cycle.png) · [Twelve angles](scout/kodiaq-clay.jpg) · [Reflection bands](scout/kodiaq-stripe.jpg) · [All four scores](scout/scorecard.json)

| 920 px frame | First mean | Revised mean |
|---|---:|---:|
| White front | 1.36 | 1.08 |
| White rear | 2.06 | 1.71 |
| Studio front | 51.46 | 26.47 |
| Studio rear, original annotation | 51.68 | 28.64 |
| Low three-quarter | 13.29 | 10.82 |

The camera matrices and original observations are unchanged. The two studio frames informed section design and model selection. Treat them as development evidence now. The low view was excluded from fitting but has been inspected repeatedly. Acquire fresh independent views before acceptance. The remaining three vehicles kept their first-checkpoint geometry. Reran their scene and photo checks and extended the closed-position diagnostic across the fleet.

### Interventions and rejected trials

1. Replaced local lens displacement with new longitudinal stations, a swept hood nose, projecting lower bumper, a recessed rear plate mount, and a shared taper through the shoulders. A first rear cage folded in 232 triangle pairs. Even a later version had two crosses. Reduced the rear inset and longitudinal shift until the evaluated master gave zero non-adjacent intersections. Re-running the [elastic deformation](scout/field.json) still compresses local directions by up to 34% and worsens the front training image. Left it out of the export.
2. Built the grille surround, raised vanes, lower intake, slots, auxiliary lamps, guides, mirror housings, rear channel and lower valance from separate surfaces. Split each tail lamp by intersecting its trace with the moving hatch seam. The moving and fixed segments have separate returns. Changed spoke, barrel, tread and brake profiles. Moved the second row of seats between the wheel wells.
3. Added [part measurements](scout/regions.json) for [front](scout/kodiaq-regions-1.png), [rear](scout/kodiaq-regions-2.png), [studio front](scout/kodiaq-regions-3.png) and [studio rear](scout/kodiaq-regions-4.png). Orange shows observed extents and cyan shows projected extents. The rear skid plate initially missed by up to 57.3 and 52.7 px. Lowering the floor return and changing the wrap reduced these to 15.0 and 6.2. Restoring nominal length and widening the support changed them to 9.0 and 15.4. This is a tradeoff. Auxiliary lamp error fell from 23.9 to 5.7 on white but rose from 33.0 to 35.1 in the studio.
4. The [camera sensitivity check](scout/studio-diagnostic.json) fits a pitched camera to wheel, roof, glazing and plate anchors. Plate error collapses but lamp residuals remain. Kept the original cameras. The white rear observation at (324,242) is at the hatch seam. The original studio mark (716,322) sits partway down the diagonal. Measuring the corresponding seam at (777,349) changes that one residual from 59.84 to 14.79 px and the rear mean to 19.63 px. Both versions fail.
5. [Clearance](scout/kodiaq-gap.json) is 41.35 mm at minimum. [Motion samples](scout/kodiaq-finish.motion.json) give zero contacts at five steps per independently moving group. [Open pose](scout/access.jpg). [Closed pairs](scout/kodiaq-finish.interfaces.json) include mounting interfaces and unresolved candidates at the mirror arm and glazing, wheel housing and door, battery and engine envelope. Treat static, simultaneous and continuous clearance as unresolved.

The roof and side glazing still look too flat, the rear window is too arched, the spoiler ends abruptly, the lower bumper is too square at the sides, and the lights lack proper recesses. Check the corner sections and glazing against new evidence before adding further small details. This checkpoint fails visual and numeric acceptance.

## Third checkpoint · Octavia II liftback

[Profile comparison](liftback/octavia-profile.png) · [Cycles](liftback/octavia-cycle.png) · [Clay](liftback/octavia-clay.jpg) · [Reflections](liftback/octavia-stripe.jpg) · [Measurements](liftback/scorecard.json)

The [long-lens side frame](https://commons.wikimedia.org/wiki/File:Skoda_Octavia_1.9_TDi_Ambiente_2007_%2825812649166%29.jpg) provides height constraints. The [Chilean front](https://commons.wikimedia.org/wiki/File:Skoda_Octavia_1.9_TDi_Ambiente_2007_%2813768619004%29.jpg) adds a check. Both show a pre-facelift 2007 Ambiente, with different registration plates and trim from the grey training car. No assumption of a common individual car across the sets. Rescale both to 920 wide and mirror only the front. Canon PowerShot A630 metadata gives 29.2 mm and 17.342 mm respectively. Assume a 7.2 mm sensor width. The side is a development frame. The new front camera uses glass and wheel anchors only. The old red pair has been inspected during development.

| Mean landmark distance at 920 wide | Previous build | Revised mesh, previous cameras | Revised mesh, current cameras |
|---|---:|---:|---:|
| Grey front | 1.67 | 1.95 | 1.31 |
| Grey rear | 2.12 | 2.62 | 1.77 |
| Red front | 28.16 | 22.99 | 22.99 |
| Red rear | 37.09 | 29.63 | 20.78 |
| Chilean front | — | — | 11.82 |

[Camera and section analysis](liftback/profile.json). Means use unrounded errors. The scorecard averages rounded point distances, so the red front appears as 23.00 there. On the red rear, (798,184) falls in the window area above the front handle. Remeasuring at (797,232) gives 14.34 px in the current camera. Keep that diagnostic separate. The improvement in the red rear includes a change in camera pose from moving the glass anchors.

### Interventions

1. The inner upper rear light landed on the deck at (−1.866, 0.352, 1.012) m. The side registration suggested roughly 1.07 m at the foot of the rear glass. Raising the backlight and deck brought the point to approximately (−2.120, 0.612, 1.046) m. Recessed the plate and separated shoulder and deck heights after the first rebuild put a ledge across the side windows.
2. Used the 57 mm equivalent Casio metadata as a soft prior with uncertain crop and native resolution. Added plate corners and side-view position estimates to the training pair. Replaced the generic rear door arc, cut the quarter glass, shaped the grille, lamp inserts, fog lights and bumper mouldings, and reused the Scout mirror and wheel tools. The six-spoke wheel assumes a 16-inch rim with 205 mm tyres. Its resemblance to a specific wheel option is approximate.
3. The new rear door crossing the old trim split produced 565 triangle contacts during opening. Shared the revised pillar position between the cut, trim and pivot. The first corner mouldings were projected from inside the wheel housing. Casting from outside removed the reported wheel housing crosses. The low-angle check revealed unsupported exhaust outlets, so the final assembly adds the silencer and hangers.
4. [Component checks](liftback/octavia-regions.json) include [grey front](liftback/octavia-regions-1.png), [grey rear](liftback/octavia-regions-2.png), [red front](liftback/octavia-regions-3.png), [red rear](liftback/octavia-regions-4.png) and [Chilean front](liftback/octavia-regions-5.png). The fitted lamp edges are constrained by tracing. The worst measured red front fog-light edge misses by 41.1 px. The Chilean grille misses by 30.3 px. A different plate format limits comparison in that view.
5. The [steering sweep](liftback/octavia-gap.json) gives 43.68 mm minimum. The [sampled door, hatch and bonnet poses](liftback/octavia-finish.motion.json) give zero contacts. [Combined access render](liftback/access.jpg). The [closed report](liftback/octavia-finish.interfaces.json) still flags the silencer and floor, the mirror mount and glass, and seat and engine envelopes. It does not establish a collision-free car.

The twelve extra angles show the rear glass, quarter panel and roof now meeting more plausibly. The front still lacks depth at the optics and lower intake. The side windows remain angular and the lower rear corner and tailpipes need refinement. This model fails visual review and withheld-photo targets. Other vehicles retain checkpoint 2 geometry.

## Fourth checkpoint · Golf VI five-door

[Cycles](golf/golf-cycle.png) · [Clay](golf/golf-clay.jpg) · [Reflections](golf/golf-stripe.jpg) · [Measurements](golf/scorecard.json)

Retained the YCC 207 training pair and the silver MY11 rear check. Excluded the [German front](https://commons.wikimedia.org/wiki/File:VW_Golf_(VI)_front_20110115.jpg) and [rear](https://commons.wikimedia.org/wiki/File:VW_Golf_(VI)_rear_20110115.jpg) after inspecting the door count. Those are three-door cars. There is still no independent five-door front result.

| Mean distance at 920 wide | Previous | Revised |
|---|---:|---:|
| White front | 1.85 | 1.62 |
| White rear | 1.69 | 1.39 |
| Silver rear | 12.91 | 14.16 |

The white views use traced lamp corners and constrained handles and plates. They do not establish accuracy of the body between those points. The [silver camera diagnostic](golf/golf-camera.json) assumes a 4000 × 3000 native TZ10 frame cropped to 3681 × 1936, using the EXIF 158 mm equivalent, visible tyre extents, hubs, spoiler, backlight and body. This changes the error to 13.90 px. The upper lamp points still miss horizontally by approximately 20 px. Retain the primary result and the regression. The silver shot has been inspected during development.

### Interventions

1. Estimated the YCC 207 plate dimensions from its appearance as 372 × 100 mm after trying 372 × 134 mm. Used the 49 and 50 mm equivalent LX100 fields as soft priors, assuming full frames. Reworked bumper sections, shoulder, side glazing and quarter post. Split the tail lights at the moving hatch seam. The lower inner landmark on the Golf follows the inboard extremity. The Scout retains its original seam convention. The first bumper pocket buried the plate and caused 51 mesh crosses at the floor. Tapering the offset above the floor and changing the mount restored visibility and cleared the master test.
2. Reused the shared wheel section with estimated 15-inch rims, 195 mm tyres and fifteen spokes. Moved the side mirrors back, changed grille sweep and lamp bowls and cut a 36 mm recessed duct into the actual front bumper. Shortened fins after finding crossings with the dividers. [Component report](golf/golf-regions.json) and projections for [front](golf/golf-regions-1.png), [rear](golf/golf-regions-2.png) and [silver](golf/golf-regions-3.png). The fitted front grille went from a 16.9 px worst edge in an early rebuild to 3.0 px. Intake bounds include the hidden recess walls. Their worst edge still misses by 9.7 px. The fitted rear corner lamp misses by 8.6 px.
3. Replaced the rounded bar over the backlight with a swept, capped spoiler loft and brake strip. The first roof transition exposed the two knuckles. Raising the roof over them caused collisions when opening. Tested candidate pivots, then cut two clearance slots in the roof and its return at the arm locations. The revised pivot is at x −1.596 m and z 1.423 m. [Independent poses](golf/golf-finish.motion.json) and [steering clearance](golf/golf-gap.json). The minimum steering gap fell from 21.76 to 16.46 mm after the wheel change.
4. Reviewing the extra angles shows a cleaner spoiler transition and a less boxy back door. The side shoulder still has a hard ridge. The headlamps have shallow raised bowls, the hatch lacks a convincing lower return and the bumper has too little curvature around the corners. [Closed mesh candidates](golf/golf-finish.interfaces.json) include lens edges, bonnet and body, seat and wheel housing contacts. Visual and independent photo acceptance remain open.

### Opening tests across the four vehicles

The five independent samples begin at 5% travel. Added a second sweep at 1%, 2.5%, then 5% increments through full travel. All rigid opening groups move together, with wheels straight and wipers parked. Each moving joint is checked against the fixed group and all other moving joints. The first sweep found the rear door pressing crossing the fixed wheel lip at 1% on the Golf (273 triangle pairs), 1Z (262) and Scout (177). Split each lip using the door field and attached the forward portion to the rear door joint. The 22 repeated poses gave zero detected pairs on all three.

The Fabia showed 449 contacts at 1%, 47 at 2.5% and 82 at 10%. Localized the first two to the front corners of the bonnet liner near the lamp buckets and to the lift arms. Retracted the reinforcement over the optics using the master surface to preserve depth. Reduced the lift arm radius and moved its mount closer to the sheet. Trimmed the trailing end of the front door lining where it crossed the centre post at 10%. The repeated synchronized sweep found zero pairs at all 22 positions. These changes concern openings only. The Fabia photo errors remain above target.

[Original contact reports](golf/before/) · [Golf](golf/golf-finish.combined.json) · [Fabia](golf/fabia-finish.combined.json) · [Octavia](golf/octavia-finish.combined.json) · [Kodiaq](golf/kodiaq-finish.combined.json) · [Access render](golf/access.jpg). No continuous sweep, arbitrary independent timing or wiper clearance certification. Closed meshes still have unclassified intersections.

## Checkpoint 5 · Fabia II optics, openings and body fittings

[Same cameras before and after](fabia/fabia-progress.jpg) · [Closed and exposed lamps](fabia/fabia-optics.png) · [Cycles](fabia/fabia-cycle.png) · [Clay](fabia/fabia-clay.jpg) · [Reflection stripes](fabia/fabia-stripe.jpg) · [Scores](fabia/scorecard.json)

| Photo at width 920 | Checkpoint 4 | Checkpoint 5 |
| --- | ---: | ---: |
| Silver front, fit | 5.34 | 4.16 |
| Yellow rear, fit | 4.51 | 4.22 |
| Yellow front | 8.60 | 7.27 |
| Silver rear | 11.10 | 10.76 |
| Grey front | 12.41 | 11.91 |
| Grey rear | 15.77 | 15.65 |

These means measure sparse landmark distances in pixels. All six cameras and observations stayed fixed. All six still exceed the requested limits. The four check views were inspected during development, including when rejecting a candidate. They are outside the objective function but no longer blind.

1. Ran a bounded two-photo least-squares trial on the previous export. Freeing both training poses and moving plates predicted 4.27 and 3.07 px but regressed the grey pair to 12.57 and 16.90. Even the locked-pose variant predicted 16.86 for the grey rear. Kept the old mounts and cameras. Applied a subset of offsets to the handles, rub strips, repeaters and grille. The table uses rebuilt geometry.
2. Traced the silver lamp perimeter again. Its four landmark errors fell from 3.4, 5.5, 2.2 and 4.8 to 0.6, 1.4, 0.5 and 1.8 px. Split the reflector bowls, removed crossing ribs and added separate bulb shields, upper flutes and a divider. The closed clay cover obscures these. The removed-cover view checks construction only. The grey car has different optics and the yellow and grey cars have auxiliary lamps and different wheels.
3. The revised bonnet intersected the grille during the first 1% of opening. The fixed edge also crossed the upper reflector. Cut the edge against the same aperture before extruding the return and raised the centre of the bonnet. Changed the hatch seam around the rear lights and curved the lower corners. Replaced the intersecting rear signal lattice with two embossed bands.
4. Replaced the generic spokes with pressed covers and built the mirror shell and bezel from one shared edge. Repositioned the parked blades after finding bonnet hardware contacts and a floating rear wiper in profile. Sampled the master at each blade and added couplings.
5. The first surface-conforming rear blade overshot its training endpoint by 31.2 px. Shortened its lateral span from 431 to 376 mm, lowered the end and shortened the arm. Worst measured edge now 5.4 px in yellow and 15.5 px in grey. Swept the spoiler ends forward over the curved backlight. The [rear projection](fabia/fabia-regions-2.png) still shows a narrower plate recess, rounded bumper shoulder, thick emblem, missing filler door and a gap in the hatch line. The twelve views and stripes show smooth but overly soft sides and a blunt lower tail. The bonnet hinge ends are visible by the cowl. The grille corner gap is too large. Visual acceptance remains open.

[Front projection](fabia/fabia-regions-1.png) · [All measured parts](fabia/fabia-regions.json) · [Scout fifth projection](fabia/kodiaq-regions-5.png) · [Scout measurements](fabia/regions.json). Added the missing Scout view and integrated named component extents into the scorecard. The worst measured edge across the six Fabia views is 27.8 px on the grey lower intake. No car passes the box checks.

[Independent motion](fabia/fabia-finish.motion.json) · [Simultaneous motion](fabia/fabia-finish.combined.json) · [Open poses](fabia/access.jpg) · [Steering](fabia/fabia-gap.json) · [Closed interfaces](fabia/fabia-finish.interfaces.json). No moving contact detected at the sampled opening positions. The Fabia steering envelope retains 22.37 mm clearance. Wheel cover and rim, lamp bucket and sheet, and hatch and spoiler remain among the closed pairs requiring inspection. Wiper articulation has no certified sweep.

## Checkpoint 6 · Scout camera sensitivity and bumper construction

[Previous and revised projections](scout-revision/kodiaq-progress.jpg) · [Worst edge per component](scout-revision/kodiaq-edges.png) · [Position and size errors](scout-revision/kodiaq-edges.json) · [Raw observations and projections](scout-revision/regions.json) · [Camera trial](scout-revision/axle.json)

| Scout frame | Previous edge MAE | Revised edge MAE | Original landmark mean | Alternative camera mean |
| --- | ---: | ---: | ---: | ---: |
| Silver front, fit | 4.84 | 3.54 | 1.08 | 13.05 |
| Silver rear, fit | 3.95 | 2.64 | 1.71 | 8.39 |
| Blue studio front | 19.85 | 18.07 | 26.47 | 25.81 |
| Blue studio rear | 7.38 | 9.54 | 28.64 | 30.68 |
| Blue low angle | 9.50 | 8.99 | 10.82 | 15.39 |

All values are pixels at 920 wide. Edge MAE averages the absolute errors of four sides per measured box. The same objects, observations and camera matrices are used on both exports. The upper grille and intake now include their recessed walls. The landmark means are unchanged. The separate camera experiment computes unrounded distances before averaging, giving a 0.01 px rounding difference on the studio rear. The check frames have been inspected during development.

### Interventions

1. The original silver front pose puts both lower rim edges about 12 px high. Tested an alternative registration using the wheel centres, lips, tyre contacts and a lens prior. On the two head-on photos allowed pitch and used roof, glass, wheel and ground anchors. Retained the original cameras and all five original scores. The straight-on front plate is still about 38 px too high even with the alternative pose. The rear mark on the tapered lamp remains ambiguous as described in checkpoint 2.
2. Adapted the Golf's bumper cut to two apertures with separate depths, 47 mm for the upper grille and 52 mm below. Added folded vanes, a sensor cover and staggered open cells behind the fascia. The first upper recess hit the radiator carrier. Moved the carrier 87 mm inboard. Split the optical relief into three modules and a curved guide. They are approximations on the lens surface. They do not reproduce the internal lamp assembly.
3. Reshaped the lower bumper turns, wheel spokes, shield and reflector ends. Mounted the medallions on their respective moving surfaces. The fitted front shield's worst edge improved from 12.0 to 3.7 px and the fitted rear reflector from 11.1 to 3.9 px. The straight-on rear badge worsened from 7.3 to 18.3 px. The low-angle mirror worsened from 11.1 to 19.1 px. The front grille's fitted left edge remains over 13 px out.
4. Revised the window rake and sill, tapered the rear quarter, seated the rack on the roof and adapted the Golf spoiler loft to the hatch. Replaced a straight rear wiper tube with an arm and blade on the backlight. The first C-pillar trial had five moving triangle pairs at 1% rear door opening. Reduced the sweep and moved the window return away from the fixed sheet.

[Cycles](scout-revision/kodiaq-cycle.png) · [Twelve views](scout-revision/kodiaq-clay.jpg) · [Stripes](scout-revision/kodiaq-stripe.jpg) · [Openings](scout-revision/access.jpg) · [Scorecard](scout-revision/scorecard.json)

The second build from cached V4 input reproduced all 19 sets of landmark scores. The three other vehicles reproduced every measured box. All four completed the course and the discrete independent and simultaneous motion checks. The [Scout sweep](scout-revision/kodiaq-finish.combined.json) has no moving pairs at 22 samples. [Closed candidates](scout-revision/kodiaq-finish.interfaces.json) still include eight vane and grille triangle pairs, bonnet and fixed panels, and spoiler underside and liftgate. Review remains open. The 12 views show a boxy lower rear, raised hinge ends, a weak break between the bonnet and lamp and an uneven shoulder by the rear wheel. The side and rear pane transitions still need work. The front plate error and the inconsistent rear lamp correspondence are unresolved.

## Checkpoint 7 · Kodiaq Scout in one winter shoot

**Experimental branch of the generator. No approval.** The benchmark on the original five cameras remains in force. This experiment asks how much a shared photo session helps. Use [winter.sh](../../../tools/vehicle-v5/winter.sh) after the baseline build. Raw photographs stay outside the repository.

Škoda Storyboard, February 2018. The four angled photos show plate 4SJ 3774. Both profiles match the shoot, trim and wheels but the plate cannot be verified there. Rejected the more heavily steered and snow-obscured views. No reliable lens metadata. Manual points are in [snow.py](../../../tools/vehicle-v5/snow.py) and [component observations](../../../tools/vehicle-v5/winter_parts.py). Frame 11 uses a 920 × 613 crop at (900,460) after resizing to 2000 × 1333. Others use the complete 920 × 613 frame. Reflect 11, 16 and 17 for the common near side.

| Source | Use | Earlier mean px | Revised mean px | Worst point px | Worst component edge px | Exports |
|---|---|---:|---:|---:|---|---|
| [11](https://cdn.skoda-storyboard.com/2018/02/KODIAQ_0011.jpg) | Fit | 8.861 | 2.050 | 3.125 | Mirror 11.34 | [Pair](winter/winter-11.jpg) |
| [16](https://cdn.skoda-storyboard.com/2018/02/KODIAQ_0016.jpg) | Fit | 7.597 | 1.289 | 2.944 | Mirror 8.16 | [Pair](winter/winter-16.jpg) |
| [17](https://cdn.skoda-storyboard.com/2018/02/KODIAQ_0017.jpg) | Fit | 7.640 | 1.154 | 2.025 | Mirror 11.71 | [Pair](winter/winter-17.jpg) |
| [20](https://cdn.skoda-storyboard.com/2018/02/KODIAQ_0020.jpg) | Fit | 6.959 | 0.914 | 2.001 | Glazing 19.21 | [Pair](winter/winter-20.jpg) |
| [18](https://cdn.skoda-storyboard.com/2018/02/KODIAQ_0018.jpg) | Check | 10.599 | 3.561 | 6.971 | Mirror 19.11 | [Pair](winter/winter-18.jpg) |
| [19](https://cdn.skoda-storyboard.com/2018/02/KODIAQ_0019.jpg) | Check | 9.011 | 3.624 | 5.346 | Headlight 5.29 | [Pair](winter/winter-19.jpg) |

1. Estimated pose from hub centres, approximate 250 mm rim radii and camera priors. Jointly adjusted the four training cameras and symmetric body points with bounded least squares, far lamps and 520 mm plates. Corrected reversed rear plate endpoints that had forced an implausible short camera distance. Both meshes use the same final cameras. Views 18 and 19 use wheel observations alone with camera priors. Their body scores were inspected during iteration, so a fresh blind test is still needed.
2. Moved the plate assemblies rigidly and blended lamp displacements through the neighbouring surfaces with a radial basis field. Protected the wheel envelopes and transformed normals with the local inverse transpose. The first trial held handle depth within 6 mm and scored 4.60 and 3.81 px on the checks. Allowing 23 mm and insetting the shoulder by 22 mm brought those down to 3.56 and 3.62. [Estimated and exported points](winter/winter-fit.json) · [Residuals](winter/winter-errors.json)
3. Recut the glass, posts and window trim. The raised pillar cover struck the fixed return at 1% opening in 66 triangle pairs. Made it flush. Changed the spoiler, wheel spokes and mirror housing. Kept the mirror further out than the fit suggested to avoid putting the shell into the window. Its error on 18 remains 19.11 px. The intake misses by 16.58 px there.
4. Clean rebuild reproduced both sets of landmark errors, clearance and motion reports. The envelope is 4696.8 × 1873.7 × 1675.8 mm. Minimum sampled steering clearance is 41.35 mm. The course completed with no moving pairs at five [individual](winter/kodiaq-finish.motion.json) or 22 [combined](winter/kodiaq-finish.combined.json) samples. [Closed contacts](winter/kodiaq-finish.interfaces.json) include the mirror arm and glazing, bonnet and fixed skin, and spoiler underside and liftgate. Their intent still needs review.

[Clay](winter/kodiaq-clay.jpg) · [Reflection stripes](winter/kodiaq-stripe.jpg) · [Cycles](winter/kodiaq-cycle.png) · [Openings](winter/access.jpg)

The 12 angles and source pairs show insufficient relief below the handles, an early quarter-window termination, a blocky rear bumper, uneven reflection around the rear arch and a shallow hatch recess. The winter mean errors conceal these problems. In the [original cameras](winter/scorecard.json), the fit means regressed from 1.08 and 1.71 to 9.20 and 7.89 px. The three checks now read 21.85, 31.89 and 9.88 px. [Component regression chart](winter/kodiaq-edges.png). Reconcile camera and trim differences before merging either shape into the other.

## Checkpoint 8 · Scout mirrors, doors and pane boundaries

The winter generator now includes this revision. The standard four-car export is unchanged. The comparison here uses bd94f434 as the earlier winter export. The earlier column in [winter-errors.json](panes/winter-errors.json) still measures the checkpoint 6 baseline. No camera or observation in that file changed.

[Matched detail crops](panes/details.png) · [Visible glass and housing contours in blue, manual boxes in orange](panes/visible.png) · [Signed residuals](panes/visible.json)

| Frame | Worst mirror edge before → after, px | Full glass worst edge, px | Visible glass worst edge, px |
|---|---:|---:|---:|
| 11 | 11.34 → 1.98 | 10.30 | 7.33 |
| 16 | 8.16 → 3.10 | 3.89 | 3.00 |
| 17 | 11.71 → 1.35 | 1.94 | 2.00 |
| 20 | 8.52 → 1.96 | 20.03 | 4.33 |
| 18, check | 19.11 → 8.46 | 6.21 | 7.00 |
| 19, check | 3.80 → 4.21 | 2.10 | 2.00 |

1. Fit mirror rake, taper, sweep, position and dimensions to the four training boxes with a door clearance prior. Rounded the lateral placement out by about 1 mm. The first cylindrical stalk contacted the pillar cover and window bead. A second stalk was too thin in the three-quarter views. Replaced it with a tapered curved foot mounted below the sill. The [closed report](panes/kodiaq-finish.interfaces.json) lists mirror contacts only at the foot with the door and housing. Static interfaces elsewhere still need review.
2. The mirror concealed part of the glazing near the A-post. Rasterized named parts with the full vehicle in the depth buffer at 3× resolution and measured the surviving pixels. The full projection still tests all vertices, including those behind the mirror. Both scores remain available. Neither test describes the complete shape of each pane.
3. Linear interpolation across multiple competing cut constraints left a jagged C-post. Bisected sign-changing edges, shared the result across neighbouring faces and separated the small rear door light with a real post. Added rising relief in the lower doors. Widened the rear pillar after the first divider trial. Profile scans at y=260 and 270 still put the last transition 24 and 35 px behind the apparent end of the transparent area. The outer window surround continues beyond that. Interior shadows and the far-side aperture complicate identification. Measure the inner black border separately before changing the roof pillars. Divider error reaches 12.33 px in 19.
4. Inspected [12 clay views](panes/kodiaq-clay.jpg), [stripes](panes/kodiaq-stripe.jpg), [side](panes/winter-19.jpg) and [rear](panes/winter-20.jpg). The lower stamping reads more clearly. The mirror foot extends too far down the door and the rear bumper, arch reflections and hatch recess still look wrong. The course ran, [steering clearance](panes/kodiaq-gap.json) stayed at 41.35 mm minimum and [individual](panes/kodiaq-finish.motion.json) and [combined](panes/kodiaq-finish.combined.json) samples recorded zero moving pairs. Body dimensions are unchanged. Legacy [landmark](panes/kodiaq-errors.json) and [component](panes/kodiaq-edges.png) checks still fail. No vehicle approved.

## Checkpoint 9 · Fabia showroom fittings and rear quarter

[Six export comparisons](dealer/fabia-progress.jpg) · [Component errors](dealer/fabia-edges.png) · [Plate checks](dealer/plate-check.json) · [Clay](dealer/fabia-clay.jpg) · [Stripes](dealer/fabia-stripe.jpg)

Kept all six registrations and their measured points. The two fitting photos come from different cars. No single-car claim. This isolated experiment improves both fitted means and one check. Three checks regress. Do not promote it to the fleet.

| Frame | Previous mean px | Revised mean px | Revised excluding plate | Revised with GLB plate face |
|---|---:|---:|---:|---:|
| Silver front, fit | 4.162 | 2.970 | 2.965 | 2.975 |
| Yellow rear, fit | 4.217 | 2.897 | 2.437 | 2.745 |
| Yellow front | 7.271 | 6.610 | 6.575 | 6.716 |
| Silver rear | 10.757 | 11.107 | 8.183 | 10.801 |
| Grey front | 11.906 | 12.005 | 11.616 | 12.148 |
| Grey rear | 15.647 | 16.805 | 14.735 | 16.756 |

1. Solved 33 bounded offsets for handles, strip, repeater, mirror, paired grille corners and display assemblies on the silver front and yellow rear. Headlamp and tail-light corners stayed fixed. The first isolated display fit without handle depth predicted a front mean of 3.07. A shared-size prior on the two signs predicted approximately 2.99 and 2.90 with tilted corners. The retained separate dealer signs are about 480 and 541 mm wide. This is a modelling assumption specific to the two displays. The front width and rear tilt reached bounds. Do not infer road-plate dimensions or treat it as calibrated evidence of bumper depth.
2. Applied the fit to complete mount assemblies, widened the hatch well, adjusted the apron and carried handle displacements across adjoining panels. The 20 mm rear handle inset gave a visible dent. Restricted the inset to 14 mm and widened the transition. Propagated the field to the fixed seam and folded edge and transformed the surface normals. Reduced the first bumper roll from 21 to 12 mm. Check views were inspected during development and are no longer blind.
3. Corrected an earlier diagnosis. The original model had a fuel ring on the right, hidden by rendering all comparisons on the same flank. Rendering 2 and 6 from the right revealed a duplicate in the first trial. Replaced both outlines with one cut panel and a surrounding seam using the Scout contour tool. It has no opening joint. The earlier and revised columns differ in visible flank for those two frames.
4. Independently recovered the four outward-facing corners from unique GLB vertices after beveling. Duplicate split vertices initially biased the plane estimate and selected the same corner twice. Deduplicated and asserted four distinct points. Both training means remain below 3 px under both corner conventions. Individual grille corners still miss by up to 8.04 px. The grey lower intake reaches 27.8 px.
5. Inspected twelve clay and stripe angles. The rear bumper still rounds off too much, the badge stands proud, the rear handle pressing is uneven, and the hatch line breaks near the lamp. The yellow car has different wheels. The [envelope](dealer/fabia-finish.dimensions.json) measures 4006.2 × 1648.1 × 1496.1 mm against 4000 × 1642 × 1498. The course completed with 22.37 mm minimum sampled [clearance](dealer/fabia-gap.json). Five [independent](dealer/fabia-finish.motion.json) and 22 [combined](dealer/fabia-finish.combined.json) samples show no moving pairs. The [closed report](dealer/fabia-finish.interfaces.json) still includes mirror brackets through glazing, the hatch release and plate well, and grille returns. No continuous clearance or visual approval.

## Checkpoint 10 · Golf VI and Octavia II mirror transfer and panel work

Both cars now measure under 5 px on all 22 sampled **fitted** component boxes at 920 wide. All four fitted landmark means are under 3 px. The independent checks still fail. These are sparse points and extremal coordinates, which leave curvature and detailed construction unresolved. No camera moves, changes to labels or new reference photos.

| Car | Fitted mean px | Worst fitted box edges before → after, px | Check means px | Worst check edges before → after, px |
|---|---|---|---|---|
| Golf | 1.62, 1.39 | 9.7, 8.6 → 4.0, 4.7 | 14.16 | 17.9 → 16.1 |
| Octavia | 1.31, 1.55 | 16.1, 19.5 → 4.7, 3.9 | 23.00, 20.40, 11.82 | 41.1, 21.2, 30.3 → 35.4, 17.4, 16.2 |

[Mirror transfer](transfer/mirror-transfer.json) · [Opening views](transfer/access.jpg) · [Scorecard](transfer/scorecard.json). The other two scorecard entries use the unchanged checkpoint 6 baseline, excluding the separate winter and dealer trials.

**Shared work.** Generalised the Scout housing, bezel, glass, curved arm and repeater. Fitted nine parameters to the two training boxes per car. The first arms reached too far down the door. Raised and flattened the feet and checked each exported door joint independently. On both sides of both cars, the arm meets the pressing and the housing. The grouped report now lists only these two mirror interfaces. The old Golf housing and glass crossed the door and the Octavia arm crossed the glazing. Mirror errors on Octavia view 5 worsened from 12.7 to 16.2 px.

**Golf.** The fitted mirror worst edges fell from 7.1 and 8.4 to 1.9 and 2.0 px. Narrowing the duct alone left the projected far edge 8.8 px out. Changed the bumper control points around both upper corners, shortened the opening and reprofiled the shared radius used by the duct and fins. Worst intake edge fell from 9.7 to 4.0 px. Curved the hatch split inward through the lamp band while keeping its ends. The outer light went from 8.6 to 1.4 px. The silver rear still has a displaced tail, especially the inner lamp. The fitted front still shows an angular shoulder above the wheel, an overly narrow mirror foot and simplified reflector bowls.

[Golf comparisons](transfer/golf-progress.jpg) · [Edges](transfer/golf-edges.png) · [Clay](transfer/golf-clay.jpg) · [Stripes](transfer/golf-stripe.jpg) · [Mounts](transfer/golf-finish.mounts.json) · [Closed](transfer/golf-finish.interfaces.json) · [Combined](transfer/golf-finish.combined.json)

**Octavia.** Mirror edges fell from 16.1 and 19.5 to 1.2 and 1.7 px. Rebuilt the grille outline and relocated both auxiliary lamp assemblies. A taller stationary shield gave 895 intersecting triangle pairs with the bonnet at 1% opening. The revised bonnet carries the upper grille, surround, vanes and badge with a new lower cut. This mechanical arrangement is a modelling assumption. The fitted grille improved from 15.9 to 2.8 px. Lifting the rear badge alone made it worse. Reshaped the deck above the plate recess and moved the rear plinth forward 7 mm. The fitted badge error fell from 11.2 to 2.0 px. Fixed a centreline weld failure after moving the cage vertices by reusing their indices. The 12-angle inspection still shows a heavy bumper, weak lower door relief and exposed exhaust tubes. The red front headlight remains 35.4 px out. The red rear handle misses by 55.85 px.

[Octavia comparisons](transfer/octavia-progress.jpg) · [Edges](transfer/octavia-edges.png) · [Clay](transfer/octavia-clay.jpg) · [Stripes](transfer/octavia-stripe.jpg) · [Mounts](transfer/octavia-finish.mounts.json) · [Closed](transfer/octavia-finish.interfaces.json) · [Combined](transfer/octavia-finish.combined.json)

All three shared cage tests reported zero nonadjacent crossings. Both revised cars ran the course, stayed within 0.5% on all measured dimensions and showed no moving contacts at five independent and 22 simultaneous samples. Minimum sampled steering gaps were 16.46 and 43.68 mm respectively. Closed interfaces remain under review, including the Golf door and wheel wells, and the Octavia grille vanes and shield lip. No continuous clearance or visual acceptance claim.

## Checkpoint 11 · Are these landmarks compatible across cameras?

**Six of eleven standard photo pairs cannot satisfy both mean targets with the current camera matrices and clicked correspondences.** This result assumes the same physical point in both images, including symmetry where reflected. A view-dependent contour, different variant, inaccurate click, camera or lens model can break that assumption. It does not identify which explanation applies. No change to camera parameters, labels, point scores or thresholds. The dealer and winter experiments use different registers and are excluded here.

| Car and fitted → check views | Check mean lower bound if fitted mean ≤ 3 px | Largest lower bound on the worse of two clicks |
|---|---:|---|
| Fabia 1 → 3 | 0.13 | grille 3 · 4.61 |
| Fabia 2 → 4 | 2.44 | rear handle · 6.25 |
| Fabia 1 → 5 | 1.12 | plate 4 · 5.00 |
| Fabia 2 → 6 | **9.39** | lamp 4 · 12.93 |
| Golf 2 → 3 | **7.55** | outer upper lamp · 10.87 |
| Octavia 1 → 3 | **8.46** | inner lower lamp · 7.78 |
| Octavia 2 → 4 | **5.54** | front handle · 23.98 |
| Octavia 1 → 5 | 4.82 | plate centre · 6.36 |
| Kodiaq 1 → 3 | **15.30** | plate centre · 16.64 |
| Kodiaq 2 → 4 | **7.89** | inner upper lamp · 7.56 |
| Kodiaq 1 → 5 | 1.72 | plate centre · 4.74 |

[All points](registration/pair-bounds.json) · [Derivation and code](../../../tools/vehicle-v5/pair_bounds.py). For clicks x and y, epipolar geometry requires a shared point to satisfy yᵀFx = 0 after correction. With displacement lengths a and b, the original absolute residual r is at most Aa + Bb + Qab, with A and B the norms of the first two components of Fᵀy and Fx and Q the spectral norm of the leading 2×2 block. Setting both errors to their maximum gives the individual bound. For the mean, lower-bound b by the positive part of the tangent at zero of (r − Aa)/(B + Qa). Minimise the sum by spending the entire fitted budget on the steepest segments first. Even the two five-point Scout checks receive the full seven-point fitted budget. These bounds relax physical constraints. A small bound cannot establish feasibility. Regression tests use known 3D points, noisy clicks in 200 synthetic perspective pairs and an exact rectified example.

**Next evidence work.** Revisit the Fabia grey rear lamp corner and the red Octavia handle identities before editing the shapes. Check the Golf rear camera with additional independent registration features. Preserve the historical scores. Prefer the same-shoot Scout trial for further geometry work and reserve fresh angles for validation. Never use the bound as the model's score.

### Golf rear and plate mounting

Cut the right quarter into a separate flush fuel lid and seal. Shaped the bumper into a continuous recessed plate bed. Replaced the parked wiper rod with a surface-following arm, link and blade using the Scout generator. The two rear renders now show the observed right side. The previous images showed the mirrored flank. Symmetric scoring coordinates remain unchanged. The lid is stationary. Front and rear mounting beds meet their plinths. The old grouped report obscured which end was intersecting. The [separated baseline](registration/previous-plates.json) puts all 56 display-to-body pairs at the front and no rear mount-to-body contact. [Revised counts](registration/golf-finish.plates.json) show zero display-to-body pairs and contact at both mounts. Contact counts alone cannot distinguish flush seams from penetration.

[Before and after](registration/golf-progress.jpg) · [Edges](registration/golf-edges.png) · [Clay](registration/golf-clay.jpg) · [Reflections](registration/golf-stripe.jpg) · [Interfaces](registration/golf-finish.interfaces.json) · [Combined motion](registration/golf-finish.combined.json)

The Golf still scores 1.62 and 1.39 px fitted and **14.16 px withheld**. The course ran and sampled motion was clear with a minimum steering gap of 16.46 mm. Dimensions remain within 0.5%. Twelve views show an abrupt rear shoulder below the lamp, a stiff spoiler tip and a thin lower valance with exposed underside. Lamp internals and door handles are simplified. No overall acceptance.

## Checkpoint 12 · Rear registrations and 1Z panel construction

[Independent camera trial and offsets](rear/rear-registration.json) · [Original pose](rear/grey-original.png) · [Re-estimated pose with previous focal prior](rear/grey-legacy_prior.png) · [EXIF hypothesis](rear/grey-exif_prior.png)

The grey Fabia rear and red Octavia rear each have a landmark identity problem. The frozen scores remain in the main register. The diagnostic columns below isolate click changes from camera changes. Orange marks the rechecked photo points, cyan marks the mesh. All means and bounds are in pixels at 920 wide.

| Rear frame | Original clicks | Rechecked clicks | Lower bound after recheck if fitted mean ≤ 3 |
|---|---:|---:|---:|
| Fabia grey, old pose | 15.647 | 15.166 | 8.725 |
| Fabia grey, wheel and body solve with previous focal prior | 8.971 | 8.105 | 1.996 |
| Fabia grey, same solve with 46 mm equivalent prior | 9.960 | 8.633 | 0.753 |
| Octavia red, unchanged pose | 20.397 | 13.960 | 0.000 |

**Fabia.** On the original 3376 × 2428 Casio photograph, the diagonal rear quarter joint meets the outer lower lamp corner at approximately (1959,1314), or (534,358) at review size. The previous (518,370) lies on the curved rim. Measured hub centres are approximately (846,357) and (608,517). The old pose misses the rear centre by 19.7 px. The new fits constrain hubs, tyre extents, body bounds, glass surround and spoiler. They exclude all 15 scored clicks. The 46 mm equivalent metadata trial assumes an uncropped 3648 × 2736 sensor image. It brings the hub residual below 1.2 px at the rear. The legacy focal prior gives the smaller mean across scored landmarks. Neither proves a unique camera or qualifies as a fresh validation frame.

Mirrored the parked blade geometry to the right and now render the correct flank on both right rear frames. This restores the filler lid and keeps the arm pointing in the observed direction. The [blade boxes](rear/fabia-regions.json) still miss by 5.4 and 15.5 px in the frozen views. The twelve [clay](rear/fabia-clay.jpg) and [reflection](rear/fabia-stripe.jpg) views show weak lower bumper definition and simplified lights. The round wheel covers also differ from the grey car’s alloys. [Interfaces](rear/fabia-finish.interfaces.json) · [Combined](rear/fabia-finish.combined.json).

**Octavia.** The red rear front handle was marked at (798,184) on the window. Reused the existing profile diagnostic at (797,232). This one correction removes the previous mathematical obstruction for that pair. A zero bound cannot establish that a good solution exists. Other offsets remain substantial.

The rear cut now follows the lamp wall. The first bumper seam kinked at the corner. Raised the deck split by 32 mm and added support rows through the transition. The tailpipe exits are shorter and narrower, with inner bores and lip returns. Relocated and resized the silencer and shortened the hangers. The 82 silencer-to-body pairs are gone. Hanger contacts remain, and the can is still too visible from low angles. The new right-hand fuel lid replaces an applied outline. Its location derives from the development side frame near (372,467). Rendered the red rear on the correct flank. The change reveals the lid and hides the far-side tubes. The liftgate plate surround still looks shallow and the rear lenses need a more continuous return.

[Before and after](rear/octavia-progress.jpg) · [Edges](rear/octavia-edges.png) · [Clay](rear/octavia-clay.jpg) · [Reflections](rear/octavia-stripe.jpg) · [Interfaces](rear/octavia-finish.interfaces.json) · [Combined](rear/octavia-finish.combined.json)

**Golf.** Reused the same quarter-panel cutter for elliptical and rounded rectangular lids. Rebuilt the Golf and compared all three registered renders byte for byte with checkpoint 11. All three matched. The Kodiaq was unchanged.

Both revised vehicles ran the course and stayed within 0.5% of nominal dimensions. Minimum sampled wheel gaps were [22.37 mm](rear/fabia-gap.json) and [43.68 mm](rear/octavia-gap.json). The [Fabia](rear/fabia-finish.motion.json) and [Octavia](rear/octavia-finish.motion.json) opening sweeps and 22 combined samples reported no contacts. Closed interfaces and visual defects remain unresolved. No acceptance change.

## Checkpoint 13 · Scout intake sections and plate mounts

Winter experiment only. Compared with checkpoint 8. The six camera matrices and landmark definitions are unchanged. The six arrays of scored point offsets match the previous report exactly at its recorded precision. The [winter report](fascia/winter-errors.json) uses the original checkpoint 6 baseline for its Earlier column.

[Earlier and revised geometry, frames 11, 17, 18 and 20](fascia/fascia.png) · [Visible intake sections](fascia/intake.png) · [Signed vertical residuals](fascia/intake.json)

| Frame | Visible boundary MAE before → after | Worst sampled boundary before → after | Full intake worst box edge before → after |
|---|---:|---:|---:|
| 11 fit | 5.47 → 1.49 | 14.00 → 3.33 | 5.69 → 4.68 |
| 17 fit | 4.21 → 1.81 | 9.00 → 5.67 | 10.05 → 6.86 |
| 18 check | 4.24 → 2.29 | 8.67 → 5.33 | 16.58 → 13.32 |

1. The upper edge sagged beside the display even on frame 11 where the extremal box nearly passed. Measured 47 ordinate samples in 920-wide camera space with the plate and body occluding the intake. Orange marks manually identified photo edges, cyan marks the rasterized model. Sample locations and clicks are approximate. Frame 18 has been inspected during development. It is excluded from fitting and is no longer blind.
2. Lifted the middle of the opening, rolled it around the corners and carried the same profile through the cells and separator. The first pass still missed the lower corner by 8.67 px. Lowered the sill at the ends and narrowed the duct, trimming its depth to 38 mm. The full vertex measurement includes the hidden return. Both measurements remain in force. The grille pattern still differs from the photo and the cell backing and attachment need inspection.
3. Added the outer sensor faces, reshaped the airfoil ends and replaced the three repeated optic shapes with three small swept facets plus an outer projector. Eliminated the reported indicator-to-guide and folded-vane-to-grille pairs. Four bezel-to-projector pairs remain. These are surface details and the optical cavity is incomplete.
4. Resampled the rear pressing and blended a flat mounting seat into the hatch. Reduced the plate carrier thickness and moved the reveal upwards. The [original](fascia/previous-plates.json) 50 plate-to-hatch triangle pairs fell to [zero](fascia/kodiaq-finish.plates.json). The thinner front mount lost contact with the skin. Added two bosses above the opening using ray casts on the displaced bumper. Both contact the body and carrier. Rear mount-to-body pairs include the seating surface and still need depth review. Reran the expanded check on the Golf and reproduced its counts.
5. Inspected twelve [clay](fascia/kodiaq-clay.jpg) and [reflection](fascia/kodiaq-stripe.jpg) views. The lower rear remains bulky and the wheel shoulders show uneven curvature. The [envelope](fascia/kodiaq-finish.dimensions.json) remains within 0.5% of nominal. The course ran, [wheel clearance](fascia/kodiaq-gap.json) reached 41.35 mm minimum and [individual](fascia/kodiaq-finish.motion.json) and [combined](fascia/kodiaq-finish.combined.json) motion samples reported zero moving contacts. [Closed contacts](fascia/kodiaq-finish.interfaces.json) remain. Neither the winter component criteria nor the original camera benchmark pass.

## Checkpoint 14 · Scout arch, load floor and bumper

The winter experiment uses the same six cameras as checkpoint 13. Frame 19 is excluded from solving but was seen in earlier reviews. The comparison uses ten manually observed arch heights per profile and four visible box edges for each rear feature at 920 pixels wide. Orange indicates the photo, cyan the export. Click uncertainty matters at the dark tyre and far corner.

[Fixed-camera differences](valance/rear-sections.png) · [Signed samples](valance/rear-sections.json) · [Low views](valance/low.png)

1. Replaced the circular rear arch profile with a smooth displacement towards a superellipse. The same transformation carries the panel, trim, liner and door cut. The wheels stay round. The first trial missed the outer arch by up to 18.33 px on frame 16 and overlapped the sill step. Widened the trim, raised the crown, shortened the step and extended the ends before splitting the door. Sampled 168,000 local Jacobian determinants across the quarter, minimum 0.344. This only checks the sampled field.
2. Tightened the lower overhang, changed the parked blade direction and replaced raised outlet shapes with three recessed pockets. The first recessed version still missed the centre opening by 15.67 px on the right. Pulled the centre section forward 46 mm and reduced the pocket width. Seventeen outlet-to-skid triangle pairs share both endpoints of an edge.
3. Identified the bright wedge above the tyre by rasterizing part IDs. The previous deck and lining cut through the wheel tubs. Raising them eliminated those contacts but introduced 136 lining-to-hatch pairs at rest. Shortened and moved the lining forward. The [rear audit](valance/kodiaq-finish.rear.json) separates shared borders from contacts without common vertices.

4. Ten door-trim triangle contacts remained after moving the floor. Increased the rear lip stand-off by 3 mm and reran the audit. No door pressing contacts remained. The inner trim line still shows a narrow discontinuity in profile. Its attachment needs further work.

| Feature and frame | Mean absolute error before → after, px | Worst before → after, px |
|---|---:|---:|
| reflector 16 | 5.83 → 2.67 | 9.33 → 7.67 |
| arch 16 | 16.87 → 1.57 | 27.00 → 6.00 |
| reflector 20 | 4.92 → 1.58 | 9.67 → 3.33 |
| skid 20 | 10.00 → 3.83 | 14.00 → 12.00 |
| near 20 | 14.58 → 1.92 | 30.00 → 2.67 |
| centre 20 | 15.66 → 2.50 | 19.33 → 3.67 |
| far 20 | 9.00 → 3.00 | 19.67 → 5.33 |
| reflector 19 | 7.33 → 4.00 | 9.00 → 7.67 |
| arch 19 | 20.64 → 3.63 | 31.67 → 9.67 |

Inspected twelve [clay](valance/kodiaq-clay.jpg) and [stripe](valance/kodiaq-stripe.jpg) angles plus two low views. The corner wrap, wheel spokes, lamp divisions and lower cladding still look wrong. The [winter landmark means](valance/winter-errors.json) remain inside their thresholds. Major components and the [original register](valance/kodiaq-errors.json) fail. The inspected check frames cannot establish blind generalization.

The [body envelope](valance/kodiaq-finish.dimensions.json) is within 0.5% of nominal. The course completed with [41.35 mm minimum wheel gap](valance/kodiaq-gap.json). Sampled [individual](valance/kodiaq-finish.motion.json) and [combined](valance/kodiaq-finish.combined.json) motion had zero reported moving contacts. [Closed contacts](valance/kodiaq-finish.interfaces.json) still need review.

## Checkpoint 15 · Spokes, bolt seats and wheel transfer

[Same-camera clay comparisons](wheels/wheels.jpg) · [Scout spoke samples](wheels/wheel-profile.json)

- **Kodiaq Scout winter.** Inspected the 4500-wide original of frame 16. The old wheel had ten identical grooved spokes. The photo has five narrow ribs in line with the five bolts, each flanked by two wider facets. Replaced the separate overlapping boss, spoke walls and barrel with one continuous casting per wheel. Set separate front and rear rotation from this profile. The first trial left 200 bolt-to-casting triangle pairs. Added a station at each countersink sector boundary and widened the seat floor. Removed the deep grooves and thinned the flange. The [closed audit](wheels/kodiaq-finish.interfaces.json) no longer finds the bolt pairs. The [winter landmarks](wheels/winter-errors.json) and [standard benchmark](wheels/kodiaq-errors.json) are unchanged.
- **Golf VI.** Transferred the casting with 15 equal ribs and a thinner wheel section. The first trial showed naked bolts and too little space between spokes in the registered front view. Added the centre cover and reduced spoke depth. The wheel face still needs more relief. [Camera means](wheels/golf-errors.json) are 1.62, 1.39 and 14.16 px. The last view fails.
- **Octavia II.** The blue liftback shows six broad spokes and a covered hub. Changed the radial spacing, rotated the front wheel and added the cover. The spoke roots still look too round. The [three other cameras](wheels/octavia-errors.json) remain above 5 px. This wheel does not represent the red showroom car.
- **Fabia II.** Retained the separate pressed cover. Its apertures have a different construction. The summer Kodiaq also retains its forked pattern.

For the winter rear wheel, sampled 1,200 positions on a single ellipse through the spokes at a 152 px horizontal radius in the full-resolution crop. The manually marked intervals include the visible side walls. Counted transitions on the actual occluded export and measured nearest-edge distances both ways at 920 wide. The earlier ten spokes yielded a deceptively small worst edge distance of 4.64 px, yet the casting occupied the wrong side of the boundary at 42.4% of samples. With fifteen spokes the disagreement fell to 8.7%, mean distance from 2.94 to 0.56 px and maximum from 4.64 to 1.59 px. This is a fitted local measurement with uncertain edges. It cannot establish wheel accuracy at other radii or angles.

| Export | Casting audit | Minimum course gap | Inspection |
|---|---|---:|---|
| Scout | [four wheels](wheels/kodiaq-finish.wheels.json) | [41.35 mm](wheels/kodiaq-gap.json) | [clay](wheels/kodiaq-clay.jpg) · [stripes](wheels/kodiaq-stripe.jpg) |
| Golf | [four wheels](wheels/golf-finish.wheels.json) | [45.03 mm](wheels/golf-gap.json) | [clay](wheels/golf-clay.jpg) · [stripes](wheels/golf-stripe.jpg) |
| Octavia | [four wheels](wheels/octavia-finish.wheels.json) | [43.68 mm](wheels/octavia-gap.json) | [clay](wheels/octavia-clay.jpg) · [stripes](wheels/octavia-stripe.jpg) |

Reviewed 12 clay and stripe views per changed car. Each envelope is within 0.5% of nominal. The three course runs completed, with no reported contacts in the sampled individual or combined opening sweeps. All twelve exported castings have paired edges, positive volume and zero detected nonadjacent triangle contacts. The hubs still lack detail and the small assembly gaps do not establish physical mounting. Closed contacts elsewhere, body surface issues and camera failures remain open.

## Checkpoint 16 · Camera corrections across the four fixed exports

**Keep the existing cameras.** With the original 19 images, using badge and wheel centres to refine poses improved 10 of 11 check means, but none fell below 5 px. All eight fitted views got worse. Only seven checks improved their worst measured component edge. Automatic edge alignment drifted on both check views in the separate winter series. No geometry, validation labels or production records changed.

[Before and after crops](camera-trials/registration.png) · [Fabia](camera-trials/fabia.json) · [Golf](camera-trials/golf.json) · [Octavia](camera-trials/octavia.json) · [Standard Scout](camera-trials/kodiaq.json) · [Winter series](camera-trials/winter.json)

Each row below uses the original clicks and a fixed standard export at checkpoint 15. This is the standard Scout generator, distinct from the winter mesh tested on the same photos in the retrospective. Means are Euclidean distances at 920 wide. The figure shows selected crops with orange clicks and cyan projections. Its headings score the entire frame.

| Check | Frozen | Wide edge search | Tight edge search | Badge and available hubs | Combined | Worst box edge frozen → badge and hubs |
|---|---:|---:|---:|---:|---:|---:|
| Fabia 3 | 7.27 | 26.02 | 16.98 | 6.45 | 6.45 | 13.45 → 14.89 |
| Fabia 4 | 10.76 | 13.86 | 8.82 | 10.73 | 10.62 | 21.52 → 22.68 |
| Fabia 5 | 11.90 | 17.03 | 16.68 | 9.19 | 9.16 | 27.77 → 16.48 |
| Fabia 6 | 15.65 | 14.74 | 16.09 | 11.54 | 11.62 | 22.49 → 23.21 |
| Golf 3 | 14.16 | 7.87 | 11.37 | 9.70 | 9.69 | 16.08 → 9.75 |
| Octavia 3 | 22.99 | 15.60 | 23.44 | 11.16 | 11.15 | 35.37 → 18.13 |
| Octavia 4 | 20.40 | 29.20 | 26.48 | 21.88 | 21.86 | 17.39 → 19.25 |
| Octavia 5 | 11.82 | 9.67 | 11.51 | 7.86 | 7.82 | 16.23 → 11.83 |
| Kodiaq 3 | 26.47 | 25.72 | 25.38 | 17.04 | 17.24 | 47.24 → 25.27 |
| Kodiaq 4 | 28.65 | 25.29 | 24.61 | 21.52 | 21.55 | 21.71 → 19.72 |
| Kodiaq 5 | 10.82 | 16.21 | 10.58 | 6.83 | 6.77 | 19.09 → 13.06 |

The automatic methods back-project visible glass and tyre boundary samples using the export depth buffer. They search the photo along local normals at three scales. The wide search starts at ±28 px. The tighter search starts at ±17 px and penalizes camera drift more strongly. Both keep the initial visibility and normals, so an erroneous contour, reflection or neighbouring edge can bias the solve. The combined trial also uses the badge and hub controls. A point at each end of the car helps constrain perspective, but three image points still underdetermine the seven camera adjustments. The head-on Scout views use only the badge and the pose prior. No claim of a unique camera.

* **Fabia.** On frame 6 the projected lamp corners move closer while the plate still misses on the left. The largest plate box error increases from 22.49 px to 23.21 px. Preserve the original lamp click for comparability, including the known problem in checkpoint 12.
* **Golf.** The plate centre in frame 3 now nearly coincides. The outer upper lamp still sits too far right and the handle offsets persist. The wide edge fit helped on this frame but made the front fit more than nine times worse.
* **Octavia.** The red front has a coherent lateral shift. Recentring the badge reduces the lamp displacement, but the auxiliary surround still misses by 18.13 px. The rear check regresses, including the disputed handle.
* **Scout.** The studio rear still shows the lower lamp point far from its click. The [earlier correspondence trial](../../../tools/vehicle-v5/calibration.py) tests a different point. On winter frames 18 and 19 the tight search increases means from 3.54 and 3.60 to 4.75 and 3.80 px. Wide search gives 8.48 and 3.77 px. Leave the winter solution in place.

Badge centres come from the previous component boxes or fresh Fabia clicks. Hub controls reuse the wheel surveys, including the revised grey rear observations. The boxes omit the badge everywhere. The other boxes may include obscured geometry. The initial cameras have already been fitted and the check photos inspected. The separate JSON field `answers` deliberately fits the scoring points to test camera sensitivity. It is neither a lower bound nor a validation score. Even this trial leaves the grey Fabia rear at 7.32 px and the studio Scout rear at 17.08 px. Recheck feature identity and physical variant before moving those parts.

## Checkpoint 17 · Two Fabia wheel variants

The silver car has a pressed cover with six openings. The yellow car has a five-spoke casting with exposed bolt seats. The earlier Fabia put seven openings on both. The [fixed-camera comparison](fabia-wheels/fabia-wheels.jpg) shows silver front and rear, then yellow rear and front (frames 1, 4, 2, 3). Both columns use complete GLBs. Each crop spans 150 × 180 original pixels, enlarged twice. We inspected all four photos to estimate wheel rotations. These are development views. The grey car’s wheel design remains unverified.

* **Silver.** Built a closed cover from six joined sectors with recessed returns over a separate wheel. The initial returns crossed the rim in 2,436 triangle pairs. Lowering the steel lip resolved those. Widening the groove and narrowing the pins cleared 1,556 fastener contacts. The vents still look too rounded, the raised creases too soft and the face too small in the rear view.
* **Yellow.** Adapted the shared casting to five swept spokes, narrowed the blades and shifted the bolt seats. The shoulders still look too flat and the front centre appears too far right. The 14 and 15 inch nominal sizes and tyre widths are working assumptions.

| Export | Through openings per face excluding axle | Minimum sampled course gap | Review |
| --- | ---: | ---: | --- |
| [Pressed](fabia-wheels/pressed/fabia-finish.wheels.json) | 6 | 22.21 mm | [Clay](fabia-wheels/pressed/fabia-clay.jpg) · [Bands](fabia-wheels/pressed/fabia-stripe.jpg) |
| [Alloy](fabia-wheels/alloy/fabia-finish.wheels.json) | 5 | 20.80 mm | [Clay](fabia-wheels/alloy/fabia-clay.jpg) · [Bands](fabia-wheels/alloy/fabia-stripe.jpg) |

All eight cover or casting meshes had paired directed edges, one connected shell, positive signed volume and no detected nonadjacent triangle contacts. Rerunning the count on Golf, Octavia and winter Scout gave 15, 6 and 15 respectively. Both Fabias completed the driving course and showed no reported contacts in the individual opening samples or 22 simultaneous poses. Closed body contacts still require classification. The twelve views show the changed wheels but do not resolve the front and rear surface problems.

Both exports measure 4.0031 × 1.6481 × 1.4961 m under the existing body measurement convention. The [landmark errors](fabia-wheels/pressed/fabia-errors.json) are byte-identical to checkpoint 12. They do not score spoke or vent shape. The grey rear still averages 15.65 px. No whole-car acceptance.

## Checkpoint 18 · Fabia rear bumper sections and a new red pair

**Keep the [revised section](apron/apron.jpg) optional.** The shelf reads more clearly, but the lower face still blends into the quarter before reaching the wheel. The upper and lower bends improve together on yellow. The grey and red views contradict moving the lower bend up. The original six landmark score arrays are unchanged by this edit because none of those points describes the bumper face.

### Evidence

The [front](https://commons.wikimedia.org/wiki/File:Škoda_Fabia_II_20090314_front.jpg) and [rear](https://commons.wikimedia.org/wiki/File:Škoda_Fabia_II_20090314_rear.jpg) photographs show matching red pre-facelift hatchbacks, steel wheels, mouldings, location and surrounding vehicles. Both EX-Z1080 exposures were at 11.8 mm, 27 seconds apart. Treat these as one probable specimen. Plate numbers are obscured. The export uses the silver car's wheel covers. Exclude the three Turnov views because they show the facelift. Reserve the March 21 pair pending future inspection. No claim of variant identity for that pair.

At 920 wide with only the rear reflected, fit the red cameras to hub centres, steel rim boxes and standard plate corners. Share hub depth, rim radius and a soft focal-length prior in original sensor pixels. This assumes crops without resampling. The compromise focal estimate of 4807 px is far from the 6000 px prior derived from a nominal 3648-wide frame and 57 mm equivalent. Camera uncertainty remains substantial. The 15 front and 11 rear non-calibration clicks missed by **10.18 and 7.75 px** on average before any edits. The front lamp outer corners project about 20 px too far left. The [camera and click record](apron/report.json) uses the original model. No subsequent landmark improvement. The rear became a development view when we inspected the shelf.

### Test and iterations

The comparison shows baseline left and trial right, ordered yellow, silver, grey and red. Estimate the upper ledge and lower break from downward crossings of the world vertical normal component at 0.40 and −0.19. The baseline shelf did not reach 0.50 at silver x=380, so we lowered the threshold for both versions. These crossings approximate visible creases. Lighting, edge rounding, and hand tracing introduce uncertainty. Measure the painted bottom independently. [All samples](apron/bands.json) use y relative to row 315. The final column subtracts the upper ledge position from the lower break before scoring to expose spacing errors.

| Frame | Upper ledge MAE px | Lower break MAE px | Bottom MAE px | Bend spacing MAE px |
| --- | ---: | ---: | ---: | ---: |
| Yellow | 7.0 → 5.8 | 11.0 → 7.0 | 9.0 → 5.2 | 7.6 → 1.6 |
| Silver | 8.0 → 8.4 | 13.2 → 9.4 | 8.8 → 5.8 | 10.0 → 1.8 |
| Grey | 20.17 → 20.0 | 20.83 → 23.67 | 29.83 → 34.0 | 2.67 → 3.67 |
| Red | 2.8 → 3.2 | 3.6 → 6.4 | 5.8 → 7.0 | 1.6 → 3.2 |

1. Lowering the underside by up to 63 mm overshot both showroom views and produced one nonadjacent body contact. Reducing that to 19 mm cleared the contact but left yellow and silver bottom errors at 15.4 and 13.8 px.
2. Restoring lower height and tightening the shelf reduced yellow and silver lower break errors to 4.0 and 6.8 px. Grey and red worsened to 27.0 and 9.8 px. Rolling the lower face inward earlier gave the compromise above.
3. The roll introduced 18 body contacts with the towing post. Moved the loop forward and down, centred the post on the loop, and ray-cast its top against the underside. The loop and post are deliberately joined. The [body-only test](apron/fabia-finish.apron.json) checks non-neighbour intersections after welding coincident vertices. It does not evaluate other parts. The smallest sampled deformation determinant was 0.084, positive with strong local compression.

The final [closed audit](apron/fabia-finish.interfaces.json) no longer reports the body touching the loop or post. Other contacts remain. The course completed at 22.21 mm minimum sampled wheel clearance. All five sampled positions per opening group and 22 simultaneous poses reported no moving contacts. The [dimensions](apron/fabia-finish.dimensions.json) remain within 0.5% of the working envelope. In the twelve [clay](apron/fabia-clay.jpg) and [reflection](apron/fabia-stripe.jpg) views the rear still has a heavy spoiler and an uneven transition around the hatch corners. No visual approval.

## Checkpoint 19 · How much of the Fabia lamp error is camera placement?

[Four exports](nose/noses.jpg) · [Point offsets and far lens widths](nose/nose.json) · [Build instructions](../../../tools/vehicle-v5/README.md)

**Keep the standard geometry.** Changing the shape of the front wings improved the near lamp on the red and yellow cars. It also made the grille fit worse and exposed too much of the opposite light. The silver training view alone barely distinguishes these shapes.

The four rows are silver, yellow, grey and March 14 red. Each cell below shows the mean distance of four near lens corners followed by the mean of four radiator corners at width 920. All use the same fixed cameras as checkpoints 17 and 18. We inspected all four views during development. The March 21 pair remains reserved.

| View | Standard | Ray | Forward | Wrap |
| --- | ---: | ---: | ---: | ---: |
| Silver | 1.07 / 5.16 | 1.60 / 6.46 | 1.28 / 8.86 | 1.20 / 5.45 |
| Yellow | 8.21 / 9.94 | 4.07 / 11.96 | 5.06 / 14.03 | 5.33 / 10.55 |
| Grey | 17.00 / 16.31 | 15.80 / 19.54 | 15.94 / 20.88 | 16.55 / 17.39 |
| Red | 15.69 / 12.38 | 7.32 / 12.99 | 9.13 / 13.72 | 9.56 / 12.52 |

* [Ray](nose/ray/) displaced the subdivision controls approximately along the silver sight lines. The outer upper corner moved 61 mm forward and 65 mm outboard. The lens looks swollen in the far wing. At y=379 in the red view, visible lens pixels across the leftmost 135 columns increase from 21 to 39. The photograph shows roughly 30 including trim. This is a diagnostic, not a calibrated mask.
* [Forward](nose/forward/) kept the lateral coordinates and pushed the upper wing forward. The same line measures 27 px. The corner still bulges over a recessed lower bumper. Grille errors increase in every view.
* [Wrap](nose/wrap/) extended the change down the bumper and tapered it closer to the grille. The far lens reaches 38 px and the upper wing still rolls too sharply. The twelve clay and stripe views per trial show why a separate front section is worth testing.

Using the badge centre to adjust the camera with wheel projection priors lowers red lamp error to 12.51 px on the unchanged model and 4.17 px on Ray. The latter grille error remains 11.84 px. Silver lamp error on the original jumps to 5.52 px. Camera and geometry both influence these scores. The comparison cannot isolate their true contributions.

All three trials completed the course with 22.21 mm sampled minimum wheel clearance and no reported moving contacts across the individual and simultaneous pose samples. Each introduces additional closed contact pairs around the grille. Forward also introduces a body-to-plate-surround contact. No visual or clearance approval.

Next test a separately constructed bonnet leading edge, lamp pockets, grille and bumper joined by shared section curves. The present lamp aperture is still projected from the initial silver view onto every new cage. Stop reshaping the whole wing to move the corners of this projection. Score the far lens and bumper in addition to both sets of corners before opening the reserved pair.
