# One scene for the Lab, village and castle

[Current build, site and runtime boundaries](../../reconstruct-settlement/references/integration.md)

Use Node 24 and the root lockfile. The WebGL viewer and Blender jobs use the same Three.js scene generators, coordinates and camera parameters. The public world is a geometry study. Its simplified materials and tree crowns make it possible to inspect the model without the separate photographic archive.

## Try it

```sh
npm ci
npm test
npm run check:world
npm run build
npm run serve
```

Follow the Zborov link at the top of the Asset Lab or open `/world/index.html`. The world opens at the village square. Drag to orbit, pan with two fingers, pinch to zoom, and choose a preset to change period. **Plan** opens the projected 2026 map. **Review** colours each feature by the strength of its aerial match. On a device without WebGL 2 the plan opens automatically. The plan stays usable while the 3D scene loads.

For just the world, run `npm run build:world`. Use the full build for the catalogue and back link.

## Render from the same view in Cycles

Blender 4.3 with the included Python environment is sufficient. Run from the repository root.

```sh
npm run prepare:world -- 1
npm run render:world
npm run prepare:world -- 4
npm run render:world
```

Choose 0 for the village, 1 for the square, 2 for Hlavná bridge, 3 for the castle today, 4 for the 1680 castle, or 5 for the 1955 village. The export replaces the intermediate mesh in `exports/world`. Each PNG is named by view. Set WIDTH and SAMPLES for larger renders. For object and room recipes see [household rendering](../../../../assets/objects/household/evidence.md).

## What is shared

| Part | Implementation | Verification |
| --- | --- | --- |
| World and asset recipes | [Model](../../../../packages/world), [Lab assets](../../../../assets), [scene assembly](../../../../apps/asset-lab/world/scene.js) | Regenerate roads, bridge decks, roofs and collision solids from source. The square uses an oak from the Lab. |
| Cameras and display | [shot.js](../../../../packages/renderer/shot.js) | Positions in metres, Y up, vertical field of view and roll in degrees, vertical shift as a fraction of frame height. Orthographic plans use horizontal span and yaw in radians. |
| Mesh exchange | [mesh.mjs](../../../../packages/renderer/mesh.mjs) | Indexed triangles carry normals and UVs. The studio also uses face-aligned quads for its lighting atlas. Both use typed array views and check attribute lengths. |
| Blender adapter | [cycles_common.py](../../../../packages/renderer/cycles_common.py) | Convert (x,y,z) to (x,−z,y) once. Both jobs share camera setup, index validation, Principled BSDF inputs and AgX. |
| Display targets | WebGL with ACES and Cycles with AgX | Compare framing, silhouette and footprint. Lighting, texture filtering and tone curves can differ. The open Cycles study uses vertex colours, roughness, metallic response and a road mask. |

## 2026 geometry

| Feature | Strong | Partial | Review | Total |
| --- | ---: | ---: | ---: | ---: |
| Buildings | 830 | 589 | 299 | 1,718 |
| Road sections | 80 | 81 | 83 | 244 |
| Bridges | 3 | 9 | 1 | 13 |
| Total | 913 | 679 | 383 | 1,975 |

The release covers the mapped study window. Its 1,714 regular buildings and four landmarks produce distinct roof projections. All 224 clipped source road parts across 221 way IDs are accounted for, with 8,497 width intervals. The walking suite checks 488 directed road traversals and 78 bridge traversals. Each bridge has three walking lines checked in both directions.

The evidence comes from the 2025 orthophoto. A hit means a sufficiently strong image edge fell within approximately 60 cm along a sampled normal. A strong grade requires at least 65% hits. Partial starts at 40%. Building joins, clearances, large footprint differences and regressions can override the score. A second set of 188,329 interleaved samples checks sensitivity to sample placement on the same image. It cannot establish a 2026 construction date, verify a hidden edge or locate a wall under a roof.

`npm run check:world` recreates the visible geometry and validates its digest, individual feature scores, sample masks, road coverage, collision and traversability. Offline checks protect the last measured baseline. A change to measured geometry requires a new survey run in the studio. Keep the image sources there. Review the per-feature changes before updating checksums or evidence floors. See [source and database terms](../../../../places/sk/localities/zborov/survey.md).

## Keeping data separate

- The repository holds procedural code, public map geometry, addresses, numeric elevation grids and measured results. Keep personal records, source photographs, aerial tiles, marker positions, external embeds, deployment settings and all studio history in a separate checkout.
- Run `npm run check:privacy` before publishing. The import uses an explicit file list, fingerprints for reviewed JSON, numeric-only terrain files, a text scan and a ban on symlinks. Inspect the staged diff as well. A scanner cannot determine the provenance of an arbitrary name or location.
- `npm run sync:world -- /path/to/studio` compares shared files. Adding `--apply` copies reviewed source into the separate studio checkout. It never imports files in the opposite direction. The studio supplies its own camera catalogue, detailed site furniture and gallery. Its photographic comparisons and fine-grained light maps can be rebuilt there.

## Remaining work and acceptance tests

1. **Resolve the 383 uncertain placements.** Start with the western footbridge, the 41 roof match regressions and the 16 large footprint differences in the review export. Seek a second date or ground-level view before moving a feature. Retain the original outline, evidence score and review status when the new source is inconclusive.
2. **Improve the material match.** Share surface definitions and roughness across the house, castle and village recipes. Compare silhouettes and colour patches under a fixed light at the same camera. Track geometric error separately from exposure and tone mapping.
3. **Scale up detailed vegetation.** Replace more distant crowns with measured, deterministic Lab specimens. Record triangle count, peak memory, frame-time percentiles and visible silhouette changes during a continuous walk on a tablet. Keep a fixed camera path and compare against a full-detail reference.
4. **Extend the historical layers.** Keep 1680 and 1955 as independent interpretations. Build a separately sourced 1910 layer when the evidence supports it. Only share locations across years when there is evidence of continuity.

## Packed Blender scenes

Run `npm ci` and install Blender on the command path. From the repository root, run `npm run render:pilots` to build all four. Use `npm run render:pilots -- sophia` for one. Files go to `exports/pilots/<id>.blend`, `.json` and `.jpg`. Select **Catalogue camera** or **Review camera** in Blender. Use the aspect ratio in the corresponding JSON when changing cameras. The source digest covers the prepared input buffers and adapter code. The JPEG digest identifies the specific render.

The same driver accepts the 13 named world presets, 26 × 3 household catalogue forms, 12 furnished room keys and Duklianska. Use `--camera=path/to/view.json` with a single ID to supply a perspective `zborov/1` view in metres, with Y up. Pass the inner `view` object from a pilot JSON as a starting point. Furnished rooms require an explicit unobstructed second position. `WIDTH` and `SAMPLES` set output quality. The width must give an integral height at the requested aspect. Use `--prepared` only with matching intermediate scene files. Run exports serially because the adapters share scratch paths.

To publish new review frames, inspect the outputs, copy the matching JPEG and JSON into `research/rendering/pilots/`, capture the corresponding browser frames, then rebuild and run `npm run check:pilots`. Keep packed scenes and authoring inputs outside the public site. The site does not run Blender on demand.
