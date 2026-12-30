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
