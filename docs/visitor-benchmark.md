# Phone and iPad comparison

Open [Košice](https://zborov.bodikp.chatgpt.site/?world=kosice&era=2026&profile=balanced&day=0&bench=1#singing-fountain) on each device in Safari, in landscape, at default zoom. Keep Low Power Mode consistent. Wait for the scene to load. Enter a device label if useful. Run Fixed view and Camera sweep. Completed tests save automatically. Copy or download JSON to keep a longer record. For repeatability run each three times and retain the individual runs. The main site keeps the five latest valid runs per browser across worlds and devices using that browser profile.

Other start views use the same renderer and Balanced preset.

- [Prešov](https://zborov.bodikp.chatgpt.site/?world=presov&era=2026&profile=balanced&day=0&bench=1#neptune)
- [Dlhá Lúka](https://zborov.bodikp.chatgpt.site/?world=dlha-luka&era=2026&profile=balanced&day=0&bench=1#panska)
- [Bardejov](https://zborov.bodikp.chatgpt.site/?world=bardejov&era=2026&profile=balanced&day=0&bench=1#egidia)
- [Zborov](https://zborov.bodikp.chatgpt.site/?world=zborov&era=2026&profile=balanced&day=0&bench=1#sophia)

## Measurement

Both tests reset to the selected station and continuously submit the moving-quality pipeline. After at least three seconds of warmup, measure ten seconds of frame intervals. Fixed view holds the pose. Camera sweep rotates about world up by 20 degrees times sin(2πt/10) with t in seconds. It stays at the station. Resize, visibility change, context loss, a changed buffer, navigation or cancellation stops the test. Results cover rendering after load. They do not measure loading, walking physics, or a tour.

FPS is interval count divided by elapsed seconds. Percentiles use nearest rank. Frame times include scheduling and fence waits. cpuMs covers the JS update and submission, including possible stalls. GPU elapsed time is unavailable. Counts come from Three.js after the view reset and include auxiliary draws inside that submission. Earlier environment probe draws are excluded. MiB estimates cover scene geometry and material maps, excluding render targets, driver allocations and shader caches. Check the actual buffer dimensions before comparing FPS. Reports include the optional device label and browser user agent. The server excludes the user agent and URL. Copy and download are manual.

## Source audit

The visitor uses streetView and the shared worldView pipeline. The Lab uses the same underlying assets but can select other lighting, studies and views. Zborov now uses street trees, streamed ground cover and textured terrain. Retest it before comparing devices. Older Zborov results measured the simplified survey view. A stationary on-demand viewer cannot provide a meaningful continuous FPS measurement without scheduling fresh draws.

JS dependency totals for the benchmark build, including the common entry, in MiB. Gzip is calculated per file locally. These figures exclude terrain, images and other non-JS requests and do not predict GPU cost.

| Entry | Raw | Gzip |
|---|---:|---:|
| Home | 0.85 | 0.24 |
| Prešov | 1.18 | 0.38 |
| Košice | 1.45 | 0.49 |
| Dlhá Lúka | 2.09 | 0.63 |
| Zborov | 3.96 | 1.33 |
| Bardejov | 5.56 | 1.85 |

## Retrieval and retention

Opening Benchmark reads this browser’s recent runs. Completion posts the measurement to the same-origin `/api/benchmarks` endpoint. GET returns the last five summaries newest first. Both calls use a random browser key in the X-Benchmark-Key header. Never share the key. D1 stores a digest, the optional device label, revision, test parameters, summary and frame timings. The device label is for identification only. Clearing site storage starts a new history and does not remove the previous records on the server. Multiple tabs using the same key share history. An interrupted test leaves the list unchanged. If saving fails, download JSON before another run.

For cross-device analysis use the main Site’s authorized database overview and table rows tools. Select `benchmark_runs` on DB and match run ID, revision, device and station. Treat labels as untrusted. There is no public list. Keep the Site access restricted. Review authentication and abuse controls before opening access to anonymous visitors.

Build the client and capture covers as in the visitor README. Run `node tools/build-explore-worker.mjs` after checking the captures. Deploy the resulting client, server and ordered drizzle migrations with the existing Site identity and the DB binding. The static-only local build supports measurement and export without server history.
