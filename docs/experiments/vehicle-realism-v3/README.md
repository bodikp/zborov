# Fabia II • Blender studies

[Build and test](../../../tools/vehicle-v3/README.md) · [V2](../vehicle-realism-v2/)

The 4.00 m hatch uses a 2.46 m wheelbase, 1.642 m nominal body width and 1.498 m roof height. The two public photos show different cars. The front photo supplies wheel covers, front lights and trim. The yellow rear photo supplies the hatch and tail light pattern. Interior fittings and the engine bay are estimates. No reference pixels are baked into the car.

## 01 • Subdivision and interpolated sections

![Two rows per method showing obliques, profile and reflected bands](shells.jpg)

A Blender Catmull–Clark cage occupies the first two rows. The second two show cubic interpolation through the same transverse measurements. Both came from a new mesh. The old vehicle is available separately via the V2 raster tool with --e24. It provided camera starting points only.

The interpolant gave abrupt changes at the bonnet tip, creases in the rear return, and seven nonadjacent triangle overlap candidates in a Blender BVH check at the caps. I rejected it. Neither first draft was acceptable around the lamps. The selected cage received new corner sections, a stronger change of curvature above the rear bumper and four individual wheel tubs. Its evaluated closed shell returned zero BVH overlap pairs in the initial check.

## 02 • Cutting the assembly

![Matched views and opening checks from the other side](assembly.jpg)

Door, bonnet and hatch cuts share positions and interpolated normals from the evaluated shell. The lenses were sampled on that shell through the fitted cameras and mirrored. That makes a good match in those two frames partly a consequence of construction. The other cameras reveal errors the matched views hide.

At this checkpoint the rig exercised four wheels, all six motion states, colour changes, four door leaves, bonnet and hatch. These checks do not establish clearances. The open assembly exposes missing fixed pillars and inner returns. The lens backs and vents are still shallow, and the rear lamp bands and wheels are simplified. No production promotion or public deployment.

## 03 • Finished study

![Silver front and yellow rear in the same scene](pair.jpg)

![Updated shell and its reflection check](master.jpg)

I kept the cage. The new bonnet rails, glazing apertures, bumper returns, panel cuts, lamp buckets and four handle recesses all use the same underlying body. The front reflectors sit inside a recessed housing with a separate lens. The rear lamp uses two rows of prisms and a fluted outer section. There are two wheel designs with separate tyres and tread. The cabin now has fixed pillars, liners, controls, headrests and seat hardware. The GLBs use the existing Zborov scene rig.

![Previous assembly at left, rebuilt model at right under identical cameras and lighting](rebuild.jpg)

![Mean absolute RGB error against each photo, previous left and new right](errors.jpg)

The columns compare E23 and V3. Each row uses a single camera, lighting setup and set of pixels for both models. Brighter means a larger discrepancy. Each value is the mean absolute channel difference on a 0–255 scale at 480 px wide. These are appearance diagnostics. See [the mask and reproduction notes](../../../tools/vehicle-v3/README.md#cross-checks) before interpreting them.

| Region | E23 | V3 |
| --- | ---: | ---: |
| Silver front, 84,761 shared pixels | 45.57 | 36.41 |
| Headlight area | 55.02 | 46.50 |
| Upper grille | 50.38 | 37.17 |
| Windscreen | 68.22 | 53.15 |
| Near front wheel | 35.63 | 25.85 |
| Yellow rear, 91,172 shared pixels | 47.55 | 39.14 |
| Tail light area | 53.26 | 43.66 |
| Hatch panel | 45.00 | 36.43 |
| Rear glass | 82.80 | 64.04 |
| Near rear wheel | 47.53 | 38.90 |

## 04 • Additional cameras

![Grey paint check with a third car's camera positions](grey.jpg)

The [grey front](https://commons.wikimedia.org/wiki/File:Skoda_Fabia_II_20090426_front.JPG) and [grey rear](https://commons.wikimedia.org/wiki/File:Skoda_Fabia_II_20090426_rear.JPG) provided additional angles. The first check revealed a projecting header, shallow plate well and an issue with the rear glazing. I revised those areas. These images show the corrected result. The grey car has different optics and corner fog lights. I retained the initial silver car's headlight design. The final car still differs in lamp internals, reflection patterns, wheel details and the depth of the hatch creases. The interior and engine remain approximations. No Level 3 accuracy claim.

![Orbit, door, bonnet and hatch checks](orbit.jpg)

The default loader groups 604 meshes into 83 on the silver car and 596 into 87 on the yellow car. Both retain their individual moving parts, with 356,689 and 355,409 triangles respectively. These are detail models for close inspection. A large traffic scene would need lower detail versions.

Both exports passed forward, reverse, stop, braking and turns in both directions. The clearance test steps front steering from −30° to +30° and checks the rolled tyre envelope. The minimum sampled gaps were 22.37 mm front and 44.50 mm rear. The rig check exercises the lights, paint, trim, wipers and opening transforms. It does not prove glass contact throughout the wiper sweep or clearance at every door angle. This is an opt-in asset and leaves the live Lab unchanged.
