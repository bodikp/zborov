# Modelling and rendering details

## Build the model

- Start with the footprint, ground contacts, storeys, roof slopes and attached volumes. Check the silhouette in several directions and the plan from above. Keep detached structures in their own frames. Preserve entrances, sight lines, thresholds, collisions and the walking route.
- Work inward through opening depths, reveals, buttresses, cornices and flashing. Build geometry wherever a part changes a silhouette, occludes another part, casts a distinct shadow or produces parallax. Use close views to determine section, thickness and spacing. Use a wider view to check the rhythm.
- Inside, reconcile section heights, windows and door positions with the outside. Compare the aisle, vault and chancel from opposite ends. Check the underside of fittings, how objects rest on shelves, and the contact of furniture with the floor. Record unresolved artwork and carvings as provisional.
- Share assemblies and [architectural components](../../../../assets/architecture) across sites. Keep measured exceptions with the building. See the [world generator](../../../../packages/world/heritage.js), [parish details](../../../../packages/world/parishFinish.js) and [interior](../../../../packages/world/parishInterior.js). Isolate period changes and test other years when they share a generator.

## Use and create shared materials

Use the [shared material procedure](../../create-material/SKILL.md) to inspect existing finishes, adjust a recipe or create a surface in physical units. For a landmark, begin with the [current binding](../../../../assets/materials/architecture.js). Keep the local tint, grade and documented condition in the period record. Compare the same wall on a return and from the approach. Rebuild any affected bakes and check the village and isolated render separately.

**For plaster and wear** set one coat origin per building, period and grade. Keep it continuous across panels. Expose only weather-facing surfaces. Attach runoff to a real sill and splash to the local ground. Give each persistent mark a source, location, extent and confidence. Avoid painting shadows, general grime or one period's damage into the base tile. See [the painter example and tests](../../create-material/references/recipes.md#use-on-another-building).

## Render and compare

Keep a baseline and a new set in separate folders outside the published build. Use the same camera, aspect, crop, output width, door state, context, normal exposure and daylight settings. Record any deliberate differences. Inspect the live view with its actual lighting and a full path trace when available.

1. Run `npm run build:photo-lab` and open `exports/photo-lab.html` at the view ID. Confirm the label shows the WebGL model. The four original Zborov buildings offer **Cycles lighting**. Rebuild stale maps with `npm run bake:landmarks` using Blender 4.3.2. Verify lighting after edits to geometry, materials, lights or chart order. The bake uses open portals even when the visible doors close.
2. Capture the model alone at native resolution. Keep the source separate. In **Side by side**, compare the full frame first. Use **Wipe** or **Overlay** for placement, then inspect matching crops at full resolution. Inspect every Compare view and the applicable parts of every Partial view manually. Check a separate angle and the walking view. Mark unseen evidence unreviewed.
3. For St Margaret and St Anne, `npm run render:landmark -- LM-153 M02` creates matched Cycles views. Omit IDs for all nine. [Render settings](../../calibrate-camera/references/photo-lab.md#render-matched-views) include a diffuse-light test and separate lighting passes. For the cathedral use `npm run render:square -- --registered` for [photo comparisons](../../calibrate-camera/references/photo-lab.md#košice) and `npm run render:square` for the eight [block views](../../../../scenes/locations/kosice/cathedral-square/2026/README.md). Košice WebGL uses live lighting. Record unsupported outputs on other sites. Use the same settings across iterations. Never bake in photographic flash.
4. Log the largest discrepancy, an explanation to test and a second view that could disprove it. Change one cause at a time where possible. Repeat the comparison at the saved poses. Keep regressions visible and record failed attempts. Stop a speculative change when sources disagree and name the missing measurement or photograph.

For per-view judgments see [the independent review](../SKILL.md#independent-review).
