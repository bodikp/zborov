# E06 · Duklianska in Cycles

Can a more deliberate camera and physical lighting make the existing street convincing? I kept the same meshes and source materials as the [full-foliage browser trial D](results.md#e04--what-real-time-rendering-costs-us) and the same Cycles conversion as F. All four images are renders. They provide no new evidence for the actual property.

[Previous comparisons](comparisons/README.md) · [Shot settings](cinema.py) · [Run instructions](#reproduction)

## Fixed camera

[![The whole property at the original 231 m camera in daylight](comparisons/E06-daylight.jpg)](comparisons/E06-daylight.jpg)

**01 · Daylight.** 22.08 mm, f/8, 1,920 × 1,200. Same camera position, projection, sunlight, environment and exposure as F. The frame includes the road markings, both entrances, wall, foreground wires and surrounding vegetation. It is the one to use for a direct comparison.

[![Three.js and Cycles at the original projection](comparisons/E06-match.jpg)](comparisons/E06-match.jpg)

The browser frame on the left is D. The right frame is the new daylight render reduced to the original 768 × 480. Both are shown at the same size. The right frame has more samples per displayed pixel, different tone mapping, optical focus and longer light paths. The earlier [renderer comparison](comparisons/E04-sun.jpg) holds pixel dimensions fixed.

## Directed shots

The other cameras are for visual judgment. Compare the light under the eaves, the transition from garden to gate, the legibility of the front door and the response of the painted wall. Low sun directions are artistic choices. They do not reconstruct the weather or time of any reference photograph.

[![A low oblique view through the front boundary in warm light](comparisons/E06-evening.jpg)](comparisons/E06-evening.jpg)

**02 · Across the road.** 32 mm, f/4. A lower eye, late side light and almost the whole property in focus. This keeps the junction of the ground and the house visible.

[![The side of the bay and the front fence](comparisons/E06-street.jpg)](comparisons/E06-street.jpg)

**03 · Along the street.** 34 mm, f/4. The opposite angle brings the return wall, projecting bay, gate and vegetation into the same shot. Light crosses the façade from the right.

[![Door, gate and near pier with focus on the entrance](comparisons/E06-iron.jpg)](comparisons/E06-iron.jpg)

**04 · At the gate.** 38 mm, f/1.8. The lens focuses through the railings toward the front door. The blur of the near masonry comes from the physical camera.

## What the comparison tells us

**The most useful new finding was inside the gate.** The close view reveals a dark slit under the final path to the steps. The earlier A1/B trial stops at the gate. In the original [garden path](../../../packages/world/streetAccess.js), the [landing sample](measure.mjs) found ten paving quads with vertices 35.99–36.01 mm above the modeled ground and no vertical returns in those faces. This explains how a route that passes an intersection check can still look suspended. The figures measure the assembly, not the real path. Inspect both the top and side of a raised surface before changing its finish.

**The directional light helps the bay and eaves.** The shadows separate the roof planes, frame recesses and doorway. In the matched view, the higher-resolution pass clarifies the wires, bars and window edges relative to F. The change preserves the overscaled road grain, teeth in the paint and the visible seam under the narrow approach. E06 uses the original transfer, without the [L paint test](results.md#road-paint).

**The surfaces still give the model away.** A viewer sees a regular wall finish, dark glazing, identical blade-like clumps and a flat lawn. The [returning reviewer](log.md#e06--photographic-stills) preferred the street angle for its roof silhouette, recessed windows and tree shadow. Even this view fell short of photographic at full size. The browser retains a finer road surface in this transfer. Do not extend the verdict to every Cycles or Three.js setup.

## Reproduction

Start with the D packet from the [existing capture](tooling.md#visitor-and-cycles). Run on its own scratch copy if keeping the earlier `checks.json` and denoising passes. From the repository root, with `D`, `OUT`, `PACKET` and `S` as in that recipe, run

```sh
SHOT_WIDTH=1920 SHOT_SAMPLES=96 PREVIEW=street,iron \
  SHOTS=daylight,evening,street,iron \
  blender -b --factory-startup -t 4 --python-exit-code 1 \
  -P "$D/cinema.py" -- "$PACKET/D-sun/w231" "$S/cinema"
mkdir -p "$S/plates"
magick montage -background '#132824' -fill '#f6f4eb' -font DejaVu-Sans-Bold -pointsize 19 -label 'D   /   Full foliage in WebGL' "$OUT/D-sun/w231.jpg" -label 'E06   /   Matched daylight in Cycles' "$S/cinema/daylight.png" -tile 2x1 -geometry '768x480+2+5' -sampling-factor 4:4:4 -quality 94 "$S/plates/E06-match.jpg"
```

The [shot script](cinema.py) runs the repository's [transfer adapter](../../../tools/render-transfer.py) once on the frozen D packet. It renders a small projection proof before the selected shots and writes a JSON record for each plate. A proof tests framing only. Use the same external OIDN setup as E04 on Blender builds without integrated denoising.

- Blender 4.3.2 Cycles CPU, adaptive sampling up to 96 samples per pixel, threshold 0.021, minimum 12 samples, eight total and four diffuse bounces, indirect clamp 8, guided Open Image Denoise 1.4.3, AgX Medium High Contrast. Masters are 16-bit RGB PNG. The repository plates are JPEG copies.
- Same 14,840,680 transferred triangles, 64 converted materials, UVs, texture images, vegetation and sky throughout. The packet contains 59 distinct colour map IDs, 32 normal maps and 28 roughness maps across all groups. The façade, sheet roof, gate and paving all carry colour, normal and roughness maps. The terrain is baked into a colour texture. The glazing uses opacity and roughness without the visitor window probe. No new assets, texture synthesis, image-to-image pass or painted-in details. The directed shots change sun direction, angular size, strength, colour, sky intensity, exposure and optics. The same [transfer limits](log.md#e04--transfer-controls) apply, particularly for procedural materials, terrain, foliage, glass and out-of-view objects.
- I tried eleven small compositions before the final framing checks. I discarded close-ups with cut-off doors and too much bare wall. Two angles exposed an incomplete distant background at the edge of the original camera export. I tightened or changed those views. The working files contain no full-town Blender model. A shot around the corner requires exporting a fresh region.
- The framing and lighting comparison draws on [Edinburgh Through the Lens](https://github.com/w1379/Edinburgh-Through-the-Lens/blob/main/docs/process.md), especially studies 65–66 on lighting and 76 on per-camera treatment. Its meshes, textures and final processing are independent of this study. [Source credits](comparisons/README.md#e05--road-paint).
