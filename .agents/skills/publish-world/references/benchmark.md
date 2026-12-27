# Lab benchmark and device comparisons

[Open the benchmark](https://zborov-lab.bodikp.chatgpt.site/#benchmark) or choose **Benchmarks → Device baseline** in the Lab header. Tap **Run benchmark** to start. Leave the tab visible and keep the device in one orientation. The test usually takes 35–60 seconds. A hidden tab, a resize or Stop ends the run and preserves any complete passes.

The first six passes use 1280 × 720 on WebGL 2. They cover the medium oak, a cherry leaf, a meadow in wind, an orchard, a forest and the 50,000-tree valley. The last pass repeats the valley motion in the full viewer with the current aspect ratio and normal pixel budget. The CPU preview uses 640 × 360 for its first six passes and is labeled separately. It cannot be compared directly with WebGL 2.

Each pass warms up for at least 850 ms and measures at least 3.6 s of frame intervals. The report includes the app revision when built with a Git SHA, browser and device class, idle animation callback rate, canvas resolution, FPS, frame counts and percentiles, update and rendering submission time, slow frames, peak work and memory estimates. Submission time measures CPU work including any driver stalls. It does not measure GPU execution directly. The device-size pass reuses the loaded valley. Browser scheduling, display refresh limits, power saving and thermal throttling can affect results.

Benchmark 2 keeps the same camera routes, timing, resolutions and detail thresholds as benchmark 1. The table now shows the longest frame too. An isolated hitch can be invisible at p95 or p99. In the report, check the CPU update and submission times for that frame. For scene transitions, compare the promoted form, number of frames with a mesh, and frames waiting. A fast pass with zero mesh frames may have ended before tree preparation completed. Build time on a worker can overlap rendering. Install time and the longest texture upload call are CPU timings.

The overlay refreshes about four times per second. FPS covers the latest half second. Max is the longest interval in the current pass. Draw calls, triangles, tree representations and blades come from the latest frame. The switch counts accumulate for the pass.

[Compare LOD in the orchard](https://zborov-lab.bodikp.chatgpt.site/#lod) to isolate visible changes with the same movement and wind off. A is automatic. B holds tree detail fixed. C locks the choice of front or side image. D freezes the grass layout. These are diagnostic controls. See the [vegetation experiments](../../create-vegetation/references/vegetation-lod.md) for measurements, limitations and next steps.

Use **Copy results**, or expand **View report** to select the text manually. The app never uploads benchmark results. Note the exact device model, browser and power mode when comparing runs. For consistent comparisons, keep orientation and power settings the same.
