# A furnished entrance as a bounded study

This was a proposal for the synthetic SNP street. The original goals, dimensions and performance limits below are examples for this experiment. Choose appropriate acceptance criteria for a new brief. See [other examples](../../world-building/references/study-history.md).

**Start on the synthetic SNP street.** Walk from a worn grass path through the gate and across a real threshold into the front room. Inspect the table, turn back to the windows, leave by the same door and walk to the next house. Record this route once and replay it in every build. This tests the hardest join between the two systems and leaves the surveyed map intact.

The existing sites have distinct jobs. The Lab is the place for repeatable experiments. The immersive world owns terrain, routes, collision and dated placements. Keep the first six landmark export IDs stable. Develop the following in an optional Lab scene and promote it by an explicit world release.

### 1. Make one entrance work

Use `streetLayout` and the existing SNP drive interval in `assets/scenes/streets.js`. Replace one generated frontage in the Lab with **H3 Podhradie, household I**. Its porch, two-sided heater, kitchen and pantry exercise both navigation and attachment geometry. The SNP setting is a test fixture. It supplies no evidence for this house at this address.

- Define an entry frame on each shell, with outward normal, sill height, clear width, step surfaces and yard anchor in local metres. Store the matching gate centre, driveway interval and road station on the plot.
- Compute one rigid transform from those frames. Choose valid shell dimensions and roof orientation before placing. Grade a short path from gateway to step. Derive its vertices, fence break, grass exclusion, drainage and collision from the same edges as the road. Reject a poor fit and retain the old frontage. Never stretch a window, a chair or a roof to fill a polygon.
- Transfer the visitor by the inverse transform at the door. Keep position, heading and speed continuous. Reconcile the outdoor 1.65 m and indoor 1.57 m eye settings with one visitor height over the actual support surface. Use the same cut in the wall for visibility and collision. Keep the camera indoors when switching detail.

**Exit test** — Replay the route in both directions. A 0.50 m diameter, 1.80 m tall probe reaches every intended room. Raycast across each material seam and step. Proposed tolerance for unintended gaps is 1 cm. Steps have explicit risers. Require zero buried footings, floating furniture, duplicated walls, intersecting gates and grass in the indoor footprint. Compare fixed cameras at road, gate, sill, kitchen and table in Three.js and Cycles.

### 2. A fictional street of twenty plots

Build one seeded neighbourhood with all six houses and both household arrangements. Reuse the SNP, Road 545 bend and Duklianska cross sections as stress cases. Include a missing sidewalk on one bank, a verge path, dropped kerbs, gates on a slope, a narrow plot, a mirrored farm and adjoining drives. Generate transitions at shared road stations. Test the joining of two streets separately because the current street studies have no general junction solver.

| What is visible | What to load | What remains stable |
| --- | --- | --- |
| Across the valley | Batched silhouettes and roofs | ID, footprint, height, ridge and year |
| Across the road | Walls, recesses, doors, glazing, yard and fence | Entrances, collision and ground contact |
| Looking through an opening | Room shell, stove, major furniture and diffuse light | Opening geometry and visible silhouettes |
| In the doorway or inside | Full keyed items, cloth, crockery, contacts and fine finishes | Item selections, saved edits and return path |

Use projected size, doorway visibility and arrival time to schedule work. Prefetch before the gate, retain the current and adjacent rooms, and evict the least recently viewed interiors first. Cache by recipe, material revision, light settings and geometry signature. Cancel stale jobs. Keep collision independent of mesh loading. Measure resident bytes, draw calls, triangles, texture uploads, dropped frames and the largest stall at every threshold.

**Exit test** — On the target iPad at 1280 × 720, warm up and run the same route three times. Require the 95th percentile frame interval at or below 33.3 ms on each run. Report cold entry separately. Require a repeat walk without growing live resource counts, visible gaps or decoration popping into an occupied room. Save per-stop screenshots and timings. Desktop results cannot certify the iPad target.

### 3. Fit the surveyed 2026 map

The current audit has 1,718 building features, 244 road features and 13 crossings. Of those, 299 buildings, 83 roads and one crossing need review. A mapped building may be a shed, service building or modern dwelling. Keep unmatched buildings as their existing shells. Prioritize the western footbridge and the uncertain roofs and footprints listed in [the survey notes](../../world-building/references/scene-rendering.md).

Start with **one verified block**, then a representative 50-building sample, then the village. Index each placement by stable world feature ID and time interval. Store survey geometry separately from the proposed shell, fitting residuals, gate, household preset, seed and per-instance edits. Keep the source IDs and confidence for footprint, use, roof, façade and interior separate. Protect measured geometry with a regression diff on every release. Keep the previous representation behind a switch until review passes.

**Exit test** — No displaced road, bridge or neighbouring roof, no speculative replacement of an uncertain feature, no two households assigned by accident, and no change to public route tests. Publish a visible coverage map with independent counts for surveyed shells, plausible typology and furnished studies. Sample every rejected fit and every changed survey outline.

### 4. Add historical layers with evidence

Use **one 1950s block first**, alongside the current 1955 viewer. Treat 1950 as the project reference year and retain 1955 as a distinct dated view. Record evidence for continuity before linking a modern lot to an older building. Follow with 1910, before the wartime rebuilding. Keep 1680 focused on evidence for the castle, manor and settlement. Withhold later house families and electrical items from that layer unless a specific older form has support.

A catalogue entry carries a rough period of availability. A placement has its own construction, repair, reuse and removal history. A chest may outlive a house. An electrical upgrade may be much younger. Model these as separate events with optional dates and alternatives. Use source links in the bilingual register. Keep family names, interviews, personal photographs and private survey packages outside public code.

Keep dates and supporting IDs with each local claim. Distinguish museum arrangements, regional comparisons and design choices. Preserve a documented change of roads between years. Never identify a household from an illustrative interior.
