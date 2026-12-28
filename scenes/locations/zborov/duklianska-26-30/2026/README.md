# Zborov · Duklianska 26–30 · 2026

[Open the street](https://zborov-lab.bodikp.chatgpt.site/duklianska.html) · [Compare no. 28 with Cycles](https://zborov-lab.bodikp.chatgpt.site/duklianska.html#view=28&mode=split) · [Panorama register](../../../../../research/streets/README.md)

## Try it

1. Start at SV-028. Zoom in on the white window trim or the gate. Switch between **Clusters** and **Full detail** without moving the camera.
2. Turn on **Color by detail level**, drag the tolerance from 0.25 to 4 pixels and follow the fence with **Walk**. Blue shows coarse geometry, orange intermediate and green fine. Lower tolerances spend more triangles. The slider covers 120 m of the opposite sidewalk. Drag to look around, use a wheel or pinch to zoom, and press W or S to step.
3. Select a camera, then **Compare**. Drag the divider over the same features in WebGL and Blender Cycles. This resets the view because the right side is a fixed render. **Street View** opens the original reference separately. No panorama pixels are bundled.
4. Run **Benchmark walk** with the tab visible. After loading the detail pages and warming up both modes, the Lab repeats a 12 m approach and return three times per mode at 1280 × 720. **Save results** downloads the intervals, submitted triangle counts and visible leaf block counts for every frame. The 33.3 ms target applies to each run's 95th percentile on the target iPad. Browser frame intervals include scheduling and display refresh. The export records first live submission and, if reached before starting the test, the first settled view separately. Both start when 3D initialization begins after loading the street manifest.

WebGL 2 gives the full lighting and surface treatment. If unavailable, the **CPU** label marks a [software preview](../../../../../apps/asset-lab/g8-software.js) with the same geometry, per-leaf morphs, detail pages and cameras. It uses simpler shading, prefiltered color maps and a fixed shadow map. The exported renderer field identifies the path. CPU preview timings cannot establish the WebGL target.

## Geometry and detail

The five-house study is a Nanite-inspired WebGL 2 experiment for architectural surfaces and foliage. It uses the [existing Duklianska models](../../../../../packages/world/duklianska.js), [street details](../../../../../packages/world/streetCraft.js) and terrain in the 2026 survey. Only the Lab build includes the experiment.

- [Street compiler](../../../../../tools/g8-street.mjs) extracts the five frontages, windows, roofs, gates, fences and roadside fixtures. The compiler generates nested relief for each eligible face and divides tiled roofs into individual patches. The original four corner vertices remain fixed. No one has to author separate houses at different distances.
- [Architecture](../../../../../assets/scenes/g8-clusters.js) sorts 27,278 panels into 128 pages with bounding boxes and smaller groups of up to eight panels. The live renderer rejects groups outside the frustum, then uses the projected displacement and detail tolerance to refine each visible group. The base stays in memory. Two rings of child vertices, colors and UVs collapse into their parents, giving 2, 10 or 18 triangles per panel. Page arrivals blend in over 220 ms. At most six requests run concurrently. In addition to the active set, the cache keeps up to 16 unused pages. The memory figure counts resident detail data only.
- [Foliage](https://github.com/bodikp/zborov/blob/74e151dc2a5952c25253ab8ff8c67ee4ebb03f78/.agents/skills/create-asset/references/vegetation-lod.md) uses the same 64-leaf blocks and per-leaf morphs as Canopy, here on 21 trees with 66,571 leaves. The CPU handles frustum tests. WebGPU can assist classification where available. Full detail uses the same plants and visible blocks. Wind stays off for comparison.
- Terrain, road, context buildings and background planting use fixed geometry. There is no general mesh decimator, occlusion hierarchy or Unreal Engine dependency. The base still includes every window and fence picket. Traversal, mesh assembly and GPU transfers all cost time.

## Materials, lighting and evidence

[Materials](../../../../../tools/g8-materials.mjs) reuse seven procedural street surfaces and add eight profiles for render, stone, glazing, ceramic tiles, sheet roofing, metal and two wood finishes. The build creates color, normal and packed surface maps. Texture scale, dirt near ground level, rust, wood grain and wear follow the recipes. The live pass combines directional shadows, sky reflections and a baked estimate of ground sky visibility. The [Cycles pass](../../../../../tools/g8-cycles.py) uses full geometry, the same camera poses and path-traced lighting. Illumination, leaf shading and transparency can differ. The sky is [Kloofendal 48d Partly Cloudy](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) from Poly Haven, CC0.

SV-023 and SV-025 through SV-030 use the May 2026 register's positions, headings, pitch and horizontal field of view. SV-029 and SV-030 share an origin. SV-024 is an older observation. The viewer converts to local EPSG:8353 coordinates and a 16:10 camera. Camera height (2.55 m), façade finishes, plantings and surrounding massing are estimates. The walk uses a 1.65 m eye height. Alignment with the live panorama and the physical finishes still need visual review.

[Reproduce the Duklianska gallery](../../../../../.agents/skills/world-building/publishing.md#full-lab-media)

## Slovenčina

Vyberte záber SV-028. Pri prepínaní medzi **Klastre** a **Plný detail** zostáva kamera na mieste. Zapnite **Farby úrovní detailu**, zmeňte toleranciu a spustite **Prechádzku** po 120 m chodníka. Modrá označuje základ, oranžová strednú úroveň a zelená jemný detail. Pri načítavaní zostávajú viditeľné aj okná a ploty.

Tlačidlo **Porovnať** obnoví polohu vybranej kamery. Posúvajte deliacu čiaru medzi živým modelom a záberom z Blender Cycles. Polohy a uhly siedmich záberov vychádzajú z registra z mája 2026. Výška kamery, výsadba a materiály fasád sú odhady. **Test prechádzky** zopakuje rovnakú trasu trikrát pre každý režim. Úspora trojuholníkov sa týka iba premenlivej geometrie. Rýchlosť treba zmerať priamo na zariadení. Označenie **CPU** znamená, že prehliadač nepodporuje WebGL 2 a používa pomalší náhľad so zjednodušeným osvetlením.
