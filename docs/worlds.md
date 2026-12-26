# Which visits work?

[Choose a goal](world-building.md#choose-a-goal) · [Run the checks](#run-the-checks) · [Module boundaries](architecture.md) · [Lab](https://zborov-lab.bodikp.chatgpt.site/places.html)

Start with **Šerédy manor → St Sophia → Kamenec footbridge → back**. The two Zborov dates already share the three stops. Improvements to the roof, a person or a single doorway can ship separately. The first decision is whether you can make the trip and recognize where you are.

This is an index of visits and open work. Update a row when its scope or availability changes. Keep measurements, assignments and verdicts with the linked owners. The observations below came from the workflow review based on `da92e53`. Run the checks again for the revision you intend to use.

## First visit in two periods

- **Visit** — Zborov, 1955 and 2026. Start at the [manor stop](https://zborov-lab.bodikp.chatgpt.site/production.html#manor). Follow the [village walk](../packages/world/villageWalk.js) to the [church stop](https://zborov-lab.bodikp.chatgpt.site/production.html#sophia) and the [footbridge stop](https://zborov-lab.bodikp.chatgpt.site/production.html#footbridge). Turn around and retrace the route. The links open the modern stops separately. Use [the earlier village](https://zborov-lab.bodikp.chatgpt.site/production.html#village-1955) for the other period. Jumping between views only checks the destinations.
- **Goal** — Walk the public route in daylight. At each stop identify the next path and the destination from eye height. Give adjoining façades and distant planting an overview goal. Finish when travel, return, orientation and switching periods work. Crossing the span, entering a house, reading an inscription and meeting a character are separate tasks.
- **Inputs** — Keep the [three camera stations](../packages/world/waypoints.js) and use the road network and [dated shells](landmarks/README.md#period-coverage) of each year. The 1955 reconstructions are provisional. Use existing inferred houses where assigned. No new address claims, modern wear copied into 1955 or automatic placement of a residential study.
- **Verify** — Run the first three checks below. Inspect forward and reverse approaches, footing on the bank, obscuring foliage and visible gaps between ground and structures. Repeat after a period switch. Record device, settings, any stalls and a view of each problem. Run a separate device benchmark for a frame-rate claim.
- **Result** — The source paths are about 279 m in 1955 and 272 m in 2026 each way. The station checks passed and the player traversed both paths in both directions in the collision test. The two browser builds agreed on a different, short crossing and a furnished yard. A continuous visual walk on a target device is still open. Historical fidelity and close realism keep their existing verdicts.

## Other starting points

| Place and goal | Available now | Open question and next isolated task |
| --- | --- | --- |
| [Makovica 1680](https://zborov-lab.bodikp.chatgpt.site/production.html#castle-1680) and [present ruins](https://zborov-lab.bodikp.chatgpt.site/production.html#castle) · Overview | The world switches between the fortress, village and ruins. The [castle research](../research/castle/README.md) and [renderer checks](rendering.md) cover different questions. | Choose one approach and a fixed opposite view. Check the gate silhouette and ground before adding a room. The period switch alone gives no access or visual verdict. |
| [Duklianska](https://zborov-lab.bodikp.chatgpt.site/production.html#duklianska) · Walk | The Lab compares G13 and G36 on the same street. G36 fits parts to 29 residential buildings. [Residential plots](templates/residential/review.md) remain separate experiments. | Walk both sides at No. 28. Compare the path, gates and landing under the same settings. Check [device cost](duklianska-2026.md#measuring-the-street) before changing defaults. |
| [St Margaret and St Anne](https://zborov-lab.bodikp.chatgpt.site/production.html#margaret) · Walk, with selected close studies | Modern village placement, 2000+ brief and [nine review cameras](landmarks/parish-rounds-6-15.md). The interior and chapel exterior have separate limits. | Test the approach and threshold in the assembled village. Improve the chandelier in LM-154 and recheck LM-155 independently. Leave the M02 overlap unresolved until there is stronger evidence. |
| [Košice square](https://zborov-lab.bodikp.chatgpt.site/square.html#square) · Overview | The 200 m block and nave are [composed in the Lab](../kosice/square.md). The [cathedral review](landmarks/ke-elisabeth/rounds-2026.md) separates the street, exterior and interior. Around 1910 is a research state. | Test the western approach, portal and nave as one accessible route before claiming a walk. Preserve the nave passage while improving a frontage. There is no Košice visitor build. |
| [Furnished yard](https://zborov-lab.bodikp.chatgpt.site/production.html#homestead), [plots](https://zborov-lab.bodikp.chatgpt.site/production.html#property) and [Life](life.md) · Studies | Removable test layers and timed performances. The yard exercises shared construction in both builds. The plot viewer uses flight. The 1950 farmer and hen are illustrative. | Test a gate or a prop at one known contact. Keep the route usable without the actor. Establish local evidence and collision before using a study as a dated village placement. |

## Run the checks

Use Node 24, Python 3 and `npm ci` at the repository root. A local world check can use the public source alone. Generated galleries and archival inputs have [separate release requirements](world-building.md#shared-releases).

| Question | Command | Limits |
| --- | --- | --- |
| Do the stops still lie on both paths? | `node --test tests/world.test.js` | Checks station positions, the survey map and links. |
| Can the player traverse the geometry? | `npm run check:world` | Includes both directions of the [village routes](../packages/world/checks/village-walk.mjs), spans, sidewalks, room paths and the 2026 road audit. This uses the player and collision model without a browser. |
| Do both entry points still agree? | `npm run build` then `npm run check:visit` | Requires Python Playwright and Chromium. [Visit replay](architecture.md#regression-checks) checks scene construction across periods, then two short 2026 motions in Chromium. |
| Did the street edition break a connection? | `npm run check:street` after the Lab build | CPU check of routes and fitted parts. Use [G36](duklianska-2026.md) to inspect the rendered result. |
| Does the Košice composition still hold? | `node --test tests/kosice-square.test.js tests/kosice-cameras.test.js` | Checks camera sightlines, coverage and nave clearance. A clear ray cannot prove a person can get through a door. |

For the next independent edit, name the stop, feature, controlling evidence and regression view. For example, change the response of plaster at St Sophia, keep the measured opening and 1955 paint choice, recheck the church from both directions and compare a second building using that recipe. If only a stain is specific to the building, keep it on that building.

## What the review caught

The Lab and visitor used the same engine but initialized the furnished yard at different times. The early Lab replay contained an empty group. Both cameras still moved. The corrected replay checks that the yard adds visible geometry and that both builds agree. The street audit also used terrain from a potentially older visitor export. It now takes the public terrain and views from the same Lab build. These are regression checks, independent of any photo judgment.
