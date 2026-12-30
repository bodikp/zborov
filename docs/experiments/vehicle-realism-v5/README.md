# Vehicle geometry V5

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
