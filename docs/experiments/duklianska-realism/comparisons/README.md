# Comparison boards

[E07 · Visitor before and after](../street-progress.md) · [Gardens](E07-gardens.jpg) · [Approaches](E07-approaches.jpg) · [Return through the gate](E07-gate.jpg)

[E06 · Four full-resolution Blender stills and the matched WebGL view](../cinema.md)

## E00 · Archived Duklianska study

| Three.js | Blender Cycles |
| --- | --- |
| [![Pedestrian paving crosses the fence off centre in the browser](../../../../research/rendering/live/duklianska.jpg)](../../../../research/rendering/live/duklianska.jpg) | [![The same approach under Cycles lighting](../../../../research/rendering/pilots/duklianska.jpg)](../../../../research/rendering/pilots/duklianska.jpg) |

Follow the pale strip from the foreground to the dark pedestrian gate. The eaves cast a deeper shadow in Cycles, but the paving still crosses the fence off centre. The [saved camera](../../../../research/rendering/pilots/duklianska.json) is a second inspection angle. These historical renders illustrate the motivation for the study. The [gate measurements](../results.md) explain why the current world needs a fresh baseline.

## A street at walking height

All images below are renders of the Zborov 2026 assembly. Open a board for the native frames. The images use equal scale and the original display colours. The [run log](../log.md) records the inputs, what went wrong and the blind comparison. See [results](../results.md) for decisions and limitations.

### E02 · Where the drive meets the road

The plan is already centred. Compare the outside edges of A and A1 from above, then look back from both ends of the segment. The last row is a second property.

[![Current and flared crossings in four views](E02-entrances.jpg)](E02-entrances.jpg)

### E03 · Surface treatment

Read across the rows. First compare the geometry with the original finish. Then compare alignment, wear, a weaker normal, the [Poly Haven scan](https://polyhaven.com/a/brick_pavement_04) and generated paving. G and H change both surface relief and normal strength. The second board isolates displacement.

[![Eight treatments at the same gate](E03-paving.jpg)](E03-paving.jpg)

[![Height disabled and enabled at the same tessellation and normal strength in two lights](E03-relief.jpg)](E03-relief.jpg)

### E04 · Rendering

Read **across** for the change in construction. Read **down** for the change of renderer or foliage budget. The second board keeps the sky and turns off the direct sun. The [transfer notes](../log.md#e04--transfer-controls) explain the differences in ground, glass and exposure.

[![Visitor, full foliage and Cycles in sun](E04-sun.jpg)](E04-sun.jpg)

[![Same comparisons with the direct sun off](E04-diffuse.jpg)](E04-diffuse.jpg)

### E05 · Approaching and returning

Pause at 4 s and 12 s where the near edge of the path is easiest to judge. The middle row is the reversal at 8 s. These stills come from the moving camera, at 512 × 320. Each walk contains 65 separate draws. [Reproduction](../tooling.md#visitor-and-cycles) includes the video command.

[![Five points on the 12 m walk out and back, current and candidate](E05-walk.jpg)](E05-walk.jpg)

### E05 · Road paint

The same road field, camera and paint formula on both sides. The right column interpolates four texels explicitly. Inspect the double lines and the footway edge in particular.

[![White lines with hardware texture filtering and explicit shader interpolation](E05-road.jpg)](E05-road.jpg)

Renders use the Zborov project's [world and evidence](../../../../places/sk/localities/zborov/worlds/2026/target.md), including © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and [Poly Haven](https://polyhaven.com/) textures. Brick Pavement 04 by Charlotte Baglioni is CC0. G, H and H0 use generated paving. The [Panoramax photographs](../results.md#e01--what-the-cameras-establish) are linked separately.
