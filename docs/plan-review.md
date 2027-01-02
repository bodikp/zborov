# Visitor release plan — source-code audit

Reviewed 2027-01-01 against [plan.md](plan.md), including its full SK/EN requirement and simplified reference-photo panel, using the application source baseline [204e0ea](https://github.com/bodikp/zborov/commit/204e0ea3efa46752bfa59545849a81d80e8c464a). This is a read-only source audit, not a built/deployed acceptance test. Partial = reusable implementation exists but does not meet the requirement across worlds; gap = required shared capability not found; unverified = execution, media, rights or device checks still required.

## Executive findings

- P0: There are two visitor architectures, not one. Zborov has its own UI/app and era controller; the other four use a simpler shared street visitor plus local JS adapters. Consolidate presentation and control in one JSON-driven controller; retain existing geometry and scene providers.
- P0: The build assumes Zborov is home and requires its complete set of era controls. Existing immersive archive is restricted. Establish an explicitly public-safe 2026-only release, retaining historical source and restricted archive separately.
- P0: Photo comparison is already substantially implemented in the Lab: world-camera transfer, external preview URLs, crop handling, side-by-side display, attribution and fit diagnostics. Extract only the camera and image-loading primitives; the visitor needs a small photo panel, not the technical Lab workspace. Never publish private originals.
- P0: Localization is fragmented. Zborov has a Slovak-default runtime/dictionary; the other visitor pages use inline EN/SK translation. Require one shared locale layer, full bilingual content and automated coverage checks.
- P1: Lab and Zborov already have benchmark/reporting pieces. The new visitor needs one generic tour player, collector, live diagnostics and reproducible raw report across all five worlds.
- P1: The three generated settlements and three landmark churches are strong release content. Preserve existing evidence, scopes and open issues; do not present incomplete accuracy/realism reviews as final acceptance.

## Requirement traceability

| Requirement | Status | Existing implementation and gap | Acceptance |
| --- | --- | --- | --- |
| V1 five 2026 world cards | Gap | [places.json](../apps/visitor/places.json) lists places; [build-visits](../tools/build-visits.mjs) generates dropdown and special home, not catalogue. | All five cards use same generic viewer, 2026 only. |
| V1 own-render hero | Gap | Existing rendering/stations, but no per-world release hero provenance contract found. | Generate from actual released scene, named camera, settings, revision and digest. No stock photos or substitutes. |
| V1 automatic world metrics | Partial | Survey/plan counts exist; world extents are not comparable area polygons. | Derive distinct assembled IDs, coverage polygon union, landmarks, interiors and street length; unknowns explicit. |
| V2 generic viewer | Partial / P0 | [street-visit](../apps/visitor/street-visit.js) shared by four towns; [app](../apps/visitor/app.js) separate for Zborov. | One UI and controller; no world-specific UI imports or name switches; JSON-only fixture using existing provider. |
| V2 walk/fly | Partial | [navigation](../packages/renderer/navigation.js), [street-ground](../packages/renderer/street-ground.js), street viewer and Zborov engine. | Same controls, safe landings, reachable interiors, touch/keyboard. |
| V2 map/landmarks/links | Partial | World parts/routes, stops, legacy hashes, world frame machinery. | Unified selector/map, named and exact pose links, generic aliases, back/reload. |
| V2 settings | Partial | Street page daylight controls; richer Zborov UI and shared renderer settings. | Consistent quality, resolution, features and actual settings report. |
| Full SK/EN | Partial / P0 | [language/runtime.js](../apps/visitor/language/runtime.js), [sk.json](../apps/visitor/language/sk.json), inline street translations. | Shared locale JSON, parity/schema tests, SK default on fresh visit, persistent selection, no untranslated UI. |
| V3 calibrated camera comparison | Partial | [world-cameras](../tools/world-cameras.mjs), [world-photos](../apps/asset-lab/world-photos.js), [asset-comparison](../apps/asset-lab/asset-comparison.js), [shot](../packages/renderer/shot.js). | Every eligible fitted view selectable; main render stays dominant, small collapsible reference panel, exact lens/crop/state, free-pose resume; no technical controls. |
| V3 external-only photographs | Partial / P0 | Lab preview URLs; visitor archive embeds media; public media-free build hides comparisons. | No reference photographs in visitor bundle. Only selected approved external URL; link/error fallback. |
| V4 tours | Partial | World JSON routes, legacy Zborov tours and street replay. Generic street viewer uses first route only. | One timed path player, two validated tours per world, pause/seek/resume. |
| V5 live stats | Partial | [diagnostics](../packages/renderer/diagnostics.js), [view](../packages/renderer/view.js), [Lab stats](../apps/asset-lab/stats.js), Zborov stats. | Off/compact/detailed on every world; precise metric semantics. |
| V5 benchmarks | Partial | [Lab benchmark](../apps/asset-lab/benchmark.js), [streetTour](../packages/world/streetTour.js), Zborov device test. | Current view/tour/quality comparison, production loop, raw JSON/copy and reproduction link. |
| V6 publication | Partial / unverified | [publishing](../.agents/skills/world-building/publishing.md), [build-zborov](../tools/build-zborov.py), [check-immersive](../tools/check-immersive.mjs), privacy/tests. | Complete public-safe builds, final media audit, browser/device smoke, live revisions and rollback. |

## V1: catalogue and metrics

The catalogue requires exactly one home world, creates separate HTML/bundles for non-home worlds and patches Zborov's existing page. In build-visits.mjs the home-engine era guard requires the complete era set. Simply editing places.json to remove historical eras will fail until the home flow is migrated. Keep legacy historical data intact.

The 2026 world records already expose IDs, frame, extent, parts, routes and defaults. Current extent descriptions: Zborov village and castle survey frames; Dlhá Lúka geographic range; Bardejov square-to-Sv. Jakuba route; Košice Hlavná and cathedral block; Prešov Hlavná 120 × 200 m. These are not directly comparable measured coverage polygons. Define explicit covered areas, exclude background landscape, account for frame transforms and union overlaps. Do not use bounding rectangles as measured area.

The [numeric town experiment](experiments/numeric-town/README.md) documents:
| World | L1 | L2 | L3 | Total scoped footprints |
| --- | ---: | ---: | ---: | ---: |
| Zborov | 1559 | 155 | 4 | 1718 |
| Dlhá Lúka | 1030 | 0 | 1 | 1031 |
| Bardejov | 240 | 17 | 0 | 257 |
| Total | 2829 | 172 | 5 | 3006 |

Use these as regression controls, not hard-coded marketing counts. A footprint is not a household or a landmark; castle structures outside survey scope must be described separately. Derive Košice/Prešov counts from actual assembly. The [generate-town](../tools/generate-town.py), [town-access](../tools/town-access.py), [property-generator](../assets/architecture/property-generator.js), [property-yards](../assets/scenes/property-yards.js) pipeline already checks inventory completeness, overrides and access placement. Expose metrics from final assembly/provider, then generate catalogue data with units, scope, methodology and revision. Own-render heroes must be captured in actual world context, fixed camera/lighting/quality, checked visually and tied to release. No external photos for cards.

## V2: generic visitor, not generic geometry rewrite

- [app.js](../apps/visitor/app.js) (615 lines) uses Zborov-specific geography, fortress, village stops, historical years, archived media and legacy hashes. [ui.html](../apps/visitor/ui.html) is a separate large UI.
- [street-visit.js](../apps/visitor/street-visit.js) (153 lines) implements reset, map, daylight, walk/fly, touch and stop hash navigation. It takes compose/walker/routeMap callbacks and selects routes[0].stops. [street.html](../apps/visitor/street.html) is a second shell lacking generic tours/photo/stats panels.
- [kosice.js](../apps/visitor/kosice.js) constructs destinations from JS street poses. [presov.js](../apps/visitor/presov.js), [bardejov.js](../apps/visitor/bardejov.js) and [dlha-luka.js](../apps/visitor/dlha-luka.js) consume world routes but supply separate scene/ground/map callbacks; [presov-path.js](../apps/visitor/presov-path.js) is a separate map helper. [visitor-plan](../tools/visitor-plan.mjs) special-cases river-walk and home-era defaults.
- Build-visits resolves defaults.visitor as a code path and bundles one entry per non-home world. [build-zborov.py](../tools/build-zborov.py) stages Zborov separately and then adds street pages. The no-Lab-dependency check is useful but does not enforce the new UI boundary.
- [world schema](../.agents/skills/world-building/schemas/world.schema.json) and placement records provide the basis; do not duplicate existing asset, camera and evidence authorities.

Define a common provider contract (load/dispose, scene/ground/collision, map/frame transforms, assembly inventory, capability metadata, render lifecycle). Move local geometry adapters behind it; approved provider IDs resolved at build time, not arbitrary public JSON executable paths. Existing geometry and survey code can remain place-specific **outside the visitor UI**. Generic controller reads validated manifest: ID, bilingual text, 2026 era, provider, coverage/metrics, hero, default/landmark stations, public comparison records, tours, capabilities, aliases, quality policy, revision. One shell and controller, lazy load world, dispose prior renderer; generic deep-link and legacy alias handling. Prove new world data works without new visitor code using a fixture with an existing provider.

## Full SK/EN: explicit release gate

[language/runtime.js](../apps/visitor/language/runtime.js) already initializes Slovak unless zborov.locale is en, translates DOM text/attributes with [sk.json](../apps/visitor/language/sk.json), handles storage and language events. [build_locale.py](../apps/visitor/language/build_locale.py) injects localized menu/runtime. Existing translation is English-string lookup; fallback behavior and completeness must not substitute for tests.

Street visitor initializes from navigator.language then tries the shared localStorage key if visitPlace exists. With storage denied or missing picker, the initial locale can follow browser preference instead of guaranteed SK. It uses inline t(en,local) and bilingual stop fields. Košice adapter even uses name for both en/sk, which is acceptable for proper names but not necessarily descriptions. Two locale implementations mean drift, not full translation coverage.

Replace with shared locale service: SK default independent of navigator/storage failure; persist explicit SK/EN choice across home/world/deep link/reload; update document lang and accessibility labels. Stable keys with explicit sk/en strings and bilingual manifest fields; no world-specific UI translations or silent fallback. Include home, map, places, tours, comparison credit/status, controls/help/errors, performance/report UI and empty states. Technical identifiers and original source titles may stay unchanged. Test key parity, missing/empty required localized content, new fixture world, explicit toggle, storage-disabled fresh visit, deep links, long text at desktop and phone widths. Actual bilingual UI must be inspected, not just dictionary presence.

## V3: simple reference-photo panel

[world-cameras.mjs](../tools/world-cameras.mjs) already transforms calibrated local cameras into world placement, preserves crop/original dimensions, scale, yaw, lens shift and control/check residuals. Direct world views require fitted assignments; landmark transfers use placement/evidence, record exclusion reasons. World-photos JSON contains shot, credit, license, source/preview URL and metrics. Zborov Street View estimates are heading-only, not fitted cameras. The builder currently imports per-world visitor adapters and special-cases Zborov; extract pure camera inventory/transforms from Lab build/mount.

[world-photos.js](../apps/asset-lab/world-photos.js) lists worlds and camera records. [asset-comparison.js](../apps/asset-lab/asset-comparison.js) already uses an HTML img, no-referrer, on-demand previewUrl assignment, aspect validation, CSS crop, errors and cleanup. [shot.js](../packages/renderer/shot.js) applies FOV, roll and both shifts. [photo-match](../tools/photo-match.mjs) validates lens/crop. [world-cameras tests](../tests/world-cameras.test.js) verify transferred projections and distinguish estimates.

**The visitor should not reproduce the Lab workspace.** Reuse the camera math, metadata and minimal image/crop/load primitives only. A localized photo/view selector moves the existing live render to the matched camera and shows a small reference image alongside it, with short attribution/source link. The main render remains dominant; reference panel may be collapsed or enlarged. On small screens do not obscure the subject or movement controls. No residuals, marks, masks, local upload, calibration editing, wipe sliders, difference images or renderer-selection UI. Keep these technical capabilities in the Lab. Preserve exact aspect/crop/lens/state and provide obvious resume to free exploration.

Current public media-free visitor build hides comparison UI; the restricted archive comparison is not the solution. Public camera inventory includes only approved metadata and eligible references; missing preview/blocked hotlink gives render plus localized unavailable message and source link, not a copied photo. A source page is not necessarily a direct image URL. Private parish photos and restricted Street View data remain excluded unless explicitly approved. Validate HTTPS/approved origin, no signed/private URLs, credit/license and crop/aspect. No prefetch, no benchmark photo requests and no canvas pixel access requirement. Inspect final bundle and runtime network requests. Estimated views may remain ordinary stations but not advertised as matched photos. Test all providers, narrow-screen layout, resize, failed image, close/resume and no photo bundling.

## V4: tours

World records already contain route/actions/stops but formats differ (IDs vs inline positions; no universal timed shot track). Košice has 2 routes / 34 and 35 stops; Prešov 1 / 11; Bardejov 1 / 11; Dlhá Lúka 1 / 6; Zborov 7 route records. Existing street UI only consumes first route, Košice adapter constructs its own stops. [streetTour.js](../packages/world/streetTour.js) is a street-specific replay/benchmark using lightframe; [streetRoute.js](../packages/world/streetRoute.js) contains local transforms. Reuse sampler/accounting; do not use place-specific viewer branches.

Add JSON path with stable ID/version/hash, duration, full camera convention, timestamped poses, easing, named sections, state/lighting and declared cuts. Evaluate with elapsed monotonic time, not frame increment; shared with offline Cycles. Validate endpoints, continuity/clearance, roof and entrance states; inspect continuous playback and mark intentional cuts. Ten proposed tours are not ten existing verified paths. Implement play/pause/seek/skip/resume, and benchmark mode with fixed settings/seed/path and invalidation on interruptions. Existing routes and stations are source inputs, not proof of traversability.

## V5: renderer instrumentation and benchmark exports

- [diagnostics.js](../packages/renderer/diagnostics.js) estimates unique buffer/map memory (excludes driver allocations, render targets and caches), keeps up to 600 motion intervals, exposes median/p95, buffer size, software flag and memory counts. Excludes idle/background/refinement frames. It is not a complete raw collector.
- [view.js](../packages/renderer/view.js) sets renderer.info.autoReset=false, resets counters per draw and invokes before pass + rendering pipeline. Counters are submissions since reset, not necessarily all work in street-view before draw. Instrument main and all passes explicitly. Motion timestamps are CPU-side frame intervals, not GPU execution.
- [street-view.js](../packages/renderer/street-view.js) schedules on-demand, optionally waits for GL fence, updates details/landscape/reflections and calls view.draw. Expose a shared frame event and force continuous benchmark draws; no idle times in rolling overlay. Track fence wait separately, optional actual GPU query (null if unsupported/disjoint), avoid stalls and measure collector overhead.
- [Lab benchmark.js](../apps/asset-lab/benchmark.js) already has per-frame samples, warmup, device/browser, resolution, scene counts, streaming state, hidden/resize/DPR checks, copy and fallback. [stats.js](../apps/asset-lab/stats.js) has 10-second current-view test. Zborov app has separate E.benchmark/lightframe and displayed p95/stalls. Four street pages lack equivalent UI.
- No common production JSON report schema, tour content hash, raw per-frame export and worst-frame reproduction URL found in inspected path. Extract shared collector/summarizer and report UI. Report source/deployment/world revision, path time/pose, settings, actual drawing buffer and backend, warm/cold/validity, p50/p95/p99/max, FPS from elapsed samples, long frames and pass counters where instrumented. Explicitly distinguish estimates and unavailable values. Copy on phone/iPad; JSON export; optional own-render screenshot; no photos or automatic telemetry.
- Test synthetic intervals, no samples, resize, hidden, context loss, dropped frames, seek, route/time reproducibility and report roundtrip. Same production render loop, not a separate synthetic Lab path.

## Recent work and publication scope

The three-world generator covers 3006 scoped survey footprints; ten aerial review crops, checked access routes, measured overrides and generic properties. Its checks and evidence do not establish exact façade, entrance or 3D clearance everywhere. Retain numerical results as scoped, keep inferred properties labeled.

[Church walkthrough](../places/sk/landmark-walkthrough.md) tracks 151 required photos, 233 feature groups and 889 camera–feature assignments across Košice, Prešov and Zborov targets; these are requirements, not completed checks. The [fifth finish review](../places/sk/church-finishes/fifth/README.md) reports R2 on 46 inspected outputs in two engines, not full-model A3/R3/C3 acceptance. Geometry follow-ups remain: Košice vault/crypt stairs/bell frame/choir; Prešov upper stair and north panel; Zborov window/lectern/bay/door state. Showcase actual render and feasible route; do not publish unverified interior connectivity as continuous access. Keep geometry targets unchanged.

[Publishing instructions](../.agents/skills/world-building/publishing.md) separate Lab and restricted visitor. Current build supports archive-matched base build and mixed revision metadata; media-free build hides photo controls. Public visitor must not depend on archive media or silently reuse stale baked light. Preserve existing restricted site audience unless a public-safe bundle has been explicitly approved. [check-public](../tools/check-public.mjs) checks allowlisted paths, sensitive strings and selected data fingerprints; this is not an exhaustive final bundle rights/secret audit. Inspect actual generated output including assets, thumbnails, galleries, locale data, photo manifests and network requests. Maintain separate Lab/visitor outputs and publish matching revision manifests. Existing tests include property/street generator, camera, visitor flight/places, church finish and immersive checks; update old era/home assumptions without dropping geometry regressions. No CI workflow was found in the inspected tree. Run npm ci/test, relevant check commands, full builds and browser/device tests with release media. Verify live revision and rollback separately.

## Recommended implementation order

1. P0 manifest/schema, shared locale, provider boundary, public build policy, home stats and own-render captures. Build JSON-only fixture; maintain existing links.
2. One visitor controller: five worlds, same walk/fly/map/landmarks/settings, state/deep links, SK/EN parity.
3. Extract Lab comparison and export approved camera metadata; test on demand, errors, crop/pose, no embedded sources.
4. Generic tour player and ten routes, actual traversal/clearance checks; share timing with offline rendering.
5. Shared stats/collector and reproduction report; route benchmarks on desktop, actual iPhone/iPad, settings comparisons.
6. Curated Lab entry points, complete public-safe outputs, acceptance tests and publish only after verifying.

## Limits

Read selected source files, JSON records, tests and review documents at the pinned commit. No checkout execution, npm/Blender builds, actual generated-bundle audit, live site inspection or physical device measurements performed. No new application code, media, publication or benchmark results. Statuses are qualitative source findings, not a percentage completion score. Recheck against latest main before implementation.
