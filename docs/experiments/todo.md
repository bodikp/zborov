# Experiments TODO — agent modeling efficiency

2027-01-01 · Research backlog, not a visitor-release requirement. Finish the [2026 release](../plan.md) first. The primary goal is to understand how efficiently agents work with the current [world-building skill](../../.agents/skills/world-building/SKILL.md), identify recurring friction, and improve the shared workflow without compromising geometry, evidence, realism or reproducibility.

## P0 — Have agents evaluate their own workflow

Pilot a short efficiency retrospective at the end of substantial modeling, fitting, rendering, or review tasks. Use existing experiment logs and actual command/run records wherever possible; do not create a second quality-review system. A small improvement can have a short report. For larger tasks, retain enough evidence for an independent agent to diagnose bottlenecks.

Ask the agent:

> What did you accomplish, how efficiently did you do it using the existing skill and tools, where did you lose time, and what would make the next similar task faster or more accurate? Distinguish measured facts from estimates and suggestions. Point to concrete files, commands, and examples. Recommend the smallest useful shared improvement, not a rewrite.

Suggested report (brief Markdown, preferably appended to the existing experiment log):

| Field | What to record |
| --- | --- |
| Task and outcome | Starting revision, model/effort if known, target, completed scope, final revision and open issues; link actual quality evidence |
| Time and resources | Elapsed wall time; agent/tool/renderer time if measurable; parallel workers and critical path; tokens/cost only if surfaced by runtime (otherwise unknown) |
| Workflow | Existing skill sections/tools reused; new helpers written; number of builds, renders, numerical evaluations, meaningful edits and review rounds, distinguishing retries from intended work |
| Iteration yield | Initial vs final comparable metrics; accepted/rejected edits and major regressions; time to first usable result; where progress stalled |
| Friction | Repeated scene construction, slow rendering, excessive images/context, tool discovery, setup, manual measurements, repeated diagnosis, missing APIs, unclear instructions, or avoidable validation/rebuild work |
| Improvements | Up to three prioritized suggestions, each with concrete evidence, expected benefit, risk, and a minimal test; distinguish skill guidance, shared tooling, asset library, and infrastructure changes |

Where possible break elapsed time into evidence preparation, modeling/implementation, fitting, preview, verification/review and integration. Avoid inventing token counts, reasoning time or precision unavailable from Codex. Distinguish measured subprocess time from agent elapsed time; overlapping tasks cannot simply be summed to infer wall time. Don't reward fewer iterations alone: numerical fitting may deliberately execute hundreds of cheap trials, and a quick low-quality result is not a win. Keep independent final quality decisions and reserved evidence intact. No obligation to log private reasoning; report observable work and results.

Start with agents doing real Zborov tasks, not a separate synthetic benchmark. Compare retrospectives across landmark, vehicle and town work. After a few examples, review recurring friction, select one improvement, measure it on a second task and update the skill/tool only when evidence supports it. Keep this pilot optional until the format proves useful; don't expand the skill with heavy reporting bureaucracy.

## P1 — Persistent Blender vs current headless Python

We currently use reproducible scripts, Blender/Cycles, shared Three.js geometry, fast diagnostic renders and numerical tools. A persistent Blender session could reduce initialization and whole-scene rebuilds and expose fast viewport and scene queries. MCP is an interface to Blender (including Python execution), not a different geometry engine. Test persistence separately from protocol and rendering quality.

- Baseline: existing headless Python workflow, e.g. a church window/portal or vehicle component with a fixed set of calibrated views.
- Persistent Python worker: load the same scene once; run generator changes or replace a named component, render the same cameras, query geometry. Keep authoritative source and deterministic clean rebuild.
- Optional MCP worker: use the same persistent scene and equivalent operations through [community Blender MCP](https://github.com/ahujasid/mcp-for-blender) or [Blender Lab MCP](https://projects.blender.org/lab/blender_mcp) if available. Inspect tools and versions before use. Compare protocol overhead and agent usability, not unequal render settings.
- Use the same scene, scripted sequence of about 20 edits, hardware, engine, resolution, samples, cameras and validation for all variants. Compare cold startup, first result, per-edit rebuild/render/query latency, total wall time, memory, output equivalence, failed edits, cleanup and clean replay. Separate cheap viewport/clay previews from matched final-quality Cycles renders. Try independent workers for concurrent component authors; avoid uncontrolled shared mutable scene state.
- If worthwhile, expose a minimal worker API for load/reset, component regeneration, render, geometry queries and export; isolate processes and scratch paths, bound resource use, log commands, validate incremental output against a fresh rebuild, preserve existing tests. No MCP dependency in production/visitor runtime. Do not adopt until a bounded trial demonstrates value.

## P2 — Better feedback per agent iteration

Review whether the existing skill directs agents to the cheapest informative check first. Test inexpensive neutral/clay, silhouette/edge/normal and part-ID renders before expensive photorealistic renders; query actual mesh properties rather than infer dimensions visually; use numerical optimization for continuous parameters instead of asking an agent to guess each change. Escalate to Cycles or independent visual review when the question requires it. Reuse existing camera registers, vehicle solvers, town generator, rendering and review tools. Where measurements stall, document whether the issue is evidence, camera, parameterization, optimizer or model topology rather than repeatedly tuning the wrong thing.

Measure quality versus elapsed time at checkpoints, not just final appearance. Compare locked views and withheld checks; preserve evidence attribution, ARC targets, interaction/clearance and browser suitability. Record rejected experiments. Consider shared tooling only when it transfers across multiple assets.

## P3 — External comparison (deferred)

When a bounded Codex subagent run is practical, reuse an existing benchmark object and exact input/prompt, not a newly invented benchmark. Start with 3DHarnessBench S2 (e.g. PanelDoorFactory or CeilingClassicLampFactory), four fixed reference renders, hidden ground-truth mesh for evaluator only. Its standard runner has one generation plus three scheduled edits. Use published outputs/evaluator, verify the specific model/track and per-object baseline first. Compare the same model/effort and time budget with (A) their original feedback loop, (B) a normal coding agent, (C) our skill/tools. Record actual model access and metrics; if Astra is only available through Codex, use a supported subagent configuration rather than assuming API credentials. Do not claim identical benchmark conditions if the runner cannot be reproduced. One-Shot 3D Bench locomotive is an optional text-to-model/animation test, not geometry reconstruction ground truth.

Relevant references: [3DHarnessBench](https://github.com/llada60/3DHarnessBench), [One-Shot 3D Bench](https://huggingface.co/datasets/cfahlgren1/oneshot-3d-bench), [SceneAnything](https://research.nvidia.com/labs/rtr/project/sceneanything/), [OpenSceneAnything](https://github.com/rohanarun/OpenSceneAnything), [Jon Tojek apartment](https://projects.tojek.com/apartment-blender/). See [related.md](../../related.md) for research inventory. None of these experiments has been executed for this TODO.

## Completion

A useful result is a measured bottleneck and a validated, transferable improvement (or an explicit decision not to change anything), not adoption of a new framework. Store experiment records here or with the owning asset, and link them from this backlog as work completes. Do not change the current release priorities, skill, toolchain or renderer merely to pursue these ideas.
