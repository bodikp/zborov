# Photorealism with generated materials

Use image generation when a [shared finish](assets.md#materials) lacks convincing surface detail. Fix the profile, silhouette and contact first. Keep measured geometry and useful procedural controls. Generated detail is an artistic inference and cannot establish what a particular building looked like.

## One surface, four maps

Use a photo you have rights to process or generate a sample. Aim for a seamless, perpendicular view at a known scale. For example, a 1.20 m square with five tile widths and four exposed courses gives a 240 × 300 mm pitch. Check the **base colour** for cast shadows, highlights and directional shading before using it as the reference.

Use that same image as the sole reference for **three separate requests**. Ask each to preserve the full frame, dimensions, orientation and exact positions of joints, chips and grain. Save each map as a lossless image.

| Map | What it should describe |
| --- | --- |
| Height | Local relief. White projects out, black recedes. State the physical range and whether it was measured or estimated. |
| Normal | Tangent-space directions with OpenGL +Y. Flat areas are near RGB (128, 128, 255). |
| Roughness | Surface response. White is rough, black smooth. Dark pigment alone says little about gloss or depth. |

Camera depth and camera-space normals need conversion to the surface frame. If slopes disagree, try deriving normals from the approved height. Avoid counting displaced slopes twice. Use the shared [colour and channel conventions](rendering.md#materials-and-colour).

## Judge the render

Compare the existing and proposed finishes in the Materials Lab and on the receiving asset at the same pose and exposure.

- Inspect colour alone for baked shadows and height alone for false relief. Check a few chips as well as the main joints across maps. Large features can align while fine detail drifts.
- Reverse a low light and look along the surface. Do the ridges catch light on the correct side? Does a 2 × 2 repeat reveal seams or identical lichen patches?
- Judge the whole asset in motion at the intended distance. Record the improvement, remaining defects, source, prompts and scale assumptions in the existing asset records.
