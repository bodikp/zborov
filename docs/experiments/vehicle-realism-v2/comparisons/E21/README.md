# E21 · Fabia II rear review

[Original yellow five-door reference](https://commons.wikimedia.org/wiki/File:Skoda_Fabia_rear_20080524.jpg). Compare the same camera in neutral clay and yellow paint. Left is E19, right is E21. Both use the same Blender environment and seven samples with denoising. The asset's standard paint remains silver.

![Clay and paint, old and new](review.jpg)

An independent reviewer found a split at the bumper corner, a projecting plate carrier, overhanging lamp edges and a gap below the spoiler. Moving the plate and hatch line alone left the same defects. The new assembly uses final metre coordinates after the broad shell deformation.

- The bumper now wraps into the wheel arch. A diagonal joint runs from the lamp towards the arch. An early lower return intersected both rear tyres, so the underside now ends before the wheel envelope.
- The hatch has a stamped pocket, a shallow lip, a rounded lower shut line and a separately framed plate. The glass, spoiler, wiper and lettering move with it. The bumper and lenses stay put.
- The lamps follow the bumper shoulder. Two clear sections replace the single white slash. Raised red inserts made three distracting streaks in a trial render. The next pass uses shallow faceted reflector sections.
- Five-spoke wheels match the yellow example. The old covers remain selectable.

![Rear, side, three-quarter and open inspection](inspection.jpg)

The [five shut-line samples](cuts.txt) measure vertical displacement at marked columns in the 480 × 319 reference. They only test the bottom edge of the hatch. The side window corners, rear door seam, pillar transition, mirror and reflector finish still differ visibly. The open hatch exposes a simplified interior. This is an opt-in study.

## E20 · Van doors

![T5 and Sprinter, E19 left and revised right](vans.jpg)

Moved the leading pulls and split the side mouldings at the door cuts. The [guide gaps](cuts.txt) are measured longitudinally at rail height with the doors closed. [Local colour differences](van-regions.txt) improved in both T5 guide regions and were mixed on the Sprinter. The Kodiaq served as an unchanged control.

## Reproduction

Use `tools/vehicle-v2/fleet/raster.mjs RUN final --finish --check --export` with the existing fleet inputs, adding `--e19` in a separate run for the baseline. Render the exported Fabia with `tools/render-vehicle-match.py`, [these cameras](cameras.json), `--camera fabia2 --samples 7 --cutout`, the urban_street_01 HDR and OIDN. Use `--clay` or `--paint ffd13c`. Inspection cameras use a slightly different yellow. See [access](access.txt) and [wheel clearance](clearance.json) for the mechanical checks.
