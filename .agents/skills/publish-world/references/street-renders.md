# Reproduce the street galleries

## Street atlas

Run at the repository root with the existing household render cache.

```sh
npm ci
npm test
npm run check:privacy
npm run check:world
npm run render:g7
npm run build -- "$(git rev-parse HEAD)"
```

The renderer uses Blender Cycles with 20 samples at 1200 × 750 by default. For Blender without built-in denoising set `OIDN_LIBRARY` to the existing Open Image Denoise 1.x shared library. A clean build without the optional pairs still opens the map. Rebuild the pairs after changing geometry, materials, camera or lighting.

## Duklianska 26–30

Use Node 24 and the root lockfile. Blender 4.3.2 was used for the seven 1200 × 750 reference frames.

```sh
npm ci
npm run build
npm run check:g8
SAMPLES=32 npm run render:g8
npm run build -- "$(git rev-parse HEAD)"
npm run check:g8
npm run serve
```

A normal build generates the interactive study. Blender is optional for that path. The render command writes intermediate geometry and images under `exports/g8` and packs the results into `dist/g8`. A build includes matching frames when their export signature agrees with the scene. The Cycles and Compare controls are disabled when a frame is absent. Keep the other Lab exports for a [complete release](../../reconstruct-settlement/references/integration.md).

The geometry audit uses the seven registered cameras, 121 one-metre sidewalk stops and 120 benchmark poses at 1280 × 800 and 1 px, with detail resident. It checks exact panel and leaf block membership between modes. Across these 248 views, the first five-house build submitted 139,808,518 adaptive triangles against 584,987,678 fully refined triangles in those two groups. That is a 33.8% reduction for architecture, 78.0% for leaves and 76.1% combined. Fixed objects count only under **Whole scene**. These figures measure geometry, and do not establish frame rate or image fidelity.

The canvas audit exercises a cold view, then renders all seven cameras, three walk stops, a full-detail reference and a diagnostic color view. Inspect the PNGs in `exports/review/g8`.
