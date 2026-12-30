# Vehicle geometry V5

**Research in progress.** Keep the production fleet unchanged. Test whether constrained fitting transfers from a Fabia II to a Golf VI, an Octavia II liftback and a Kodiaq Scout. [Build and inspection instructions](../../../tools/vehicle-v5/).

## Acceptance

For each car, compare major body dimensions within 0.5%, fitted mean below 3 px, withheld mean and major component errors below 5 px at 920 px width. Inspect the geometry from at least twelve additional angles in clay and reflection stripes. Verify usable openings, scene motion and clearances. An obvious defect fails visual review even if the sparse points pass. No car has been accepted.

## Evidence

Photo numbers follow the file order for each car. Use the original frame resized to width 920 unless otherwise stated. All training pairs have the nearer end at image left after reflection. Reflections assume bilateral symmetry.

* Fabia uses the [V4 register](../vehicle-realism-v4/) and its observations. Silver front and yellow rear train the model. Yellow front and silver rear check it. Trim differences include wheel designs and front optics.
* Golf uses LS-GOLF-5K-01 and 02 from the [catalogue](../../../evidence/collections/living-streets/sources.json), matching five-door white YCC 207, first frame reflected. The [silver 2011 MY11](https://commons.wikimedia.org/wiki/File:2011_Volkswagen_Golf_%285K_MY11%29_77TSI_5-door_hatchback_%282011-10-25%29.jpg) checks the rear. There is no additional independent front score.
* Octavia uses the grey pre-facelift 1Z [front](https://commons.wikimedia.org/wiki/File:Skoda_Octavia_II_front_20100923.jpg) and [rear](https://commons.wikimedia.org/wiki/File:Skoda_Octavia_II_rear_20100923.jpg), rear reflected. The red Australian [front](https://commons.wikimedia.org/wiki/File:2007-2008_Škoda_Octavia_(1Z)_Elegance_sedan_01.jpg) and [rear](https://commons.wikimedia.org/wiki/File:2007-2008_Škoda_Octavia_(1Z)_Elegance_sedan_02.jpg) are the check pair. Same body family, different trim. Working dimensions come from the [second generation table](https://en.wikipedia.org/wiki/Škoda_Octavia), with estimated tracks and overhang.
* Kodiaq uses LS-PH-KODIAQ-2 and 3, rear reflected. The 330 px source images limit usable precision. The independent blue Scout [front](https://cdn.skoda-storyboard.com/2017/01/Kodiaq_Scout_FRONT.jpg) and [rear](https://cdn.skoda-storyboard.com/2017/01/Kodiaq_Scout_REAR.jpg) use a 920 × 850 centre crop after resizing to width 1600. [Scout dimensions and their uncertainty](../vehicle-realism-v2/comparisons/E16/sources.md).

## Intervention log

1. Built connected cross sections for the three transfer cars. The first floor return folded over itself. Corrected the order of the front and rear shoulder stations, joined the halves under the floor and checked the evaluated meshes with Blender BVH. All three gave zero non-adjacent self-intersections.
2. A wheels-and-glass fit put the Kodiaq front handle about 360 mm apart in the two views. Solved for one position per handle and a centreline plate mount while retaining wheel and glass constraints. Hub residuals increased. Checked actual projected corners after lifting the near light traces onto the model. Training lamp errors are circular by construction. These numbers do not measure unseen shape.
3. Added recessed glass, separate moving panels, wheel arches, grille slats, mirror housings, pulls and light components. The 1Z has its own deck, pillars and rubbing strips. Reworked the Scout roof rails, valances and auxiliary lights and shortened the Golf rear quarter. Removed the arched lower window cut inadvertently applied to both hatchbacks. Wheel spokes, seat shapes and lamp interiors remain approximate.
4. Fabia retains the V4 panel source. Jointly fitted bounded grille and plate adjustments with the two training poses. Moving the rear plate up about 15 mm reduced training error but worsened the silver rear check from 11.14 to 11.74 px. Reverted that displacement. The check pair has now influenced model selection and a fresh validation set is needed.
5. Camera sensitivity matters. With free focal length the red Octavia measured 12.4 and 46.7 px. With a 28 mm equivalent EXIF prior the same geometry measured 28.2 and 37.1 px. Kept the metadata prior for both frames. The Kodiaq studio views use perspective estimated from wheel contact, roof and glass. An orthographic approximation gave a smaller error but implied equal scale at the grille and rear axle.
6. The first scene test passed motion even with door and jamb intersections. Added a separate BVH audit, moved hinges, reshaped spoiler returns and adjusted the Fabia jamb, pillar, storage bins and door edges. Keep numerical checks separate from inspection of the complete car.
