# E07 · From isolated houses to a street

**Zborov 2026 at walking height** · [Target](../../../places/sk/localities/zborov/worlds/2026/target.md) · [World review](../../../places/sk/localities/zborov/worlds/2026/review.md#ordinary-streets-and-a-shared-gate) · [Open needs](../../../places/sk/localities/zborov/worlds/2026/asset-needs.md)

The [Cycles comparison](cinema.md) exposed an open edge below the paving at No. 28. The same problem of houses sitting apart from their surroundings was easier to see on ordinary approaches. We selected views where an empty lawn, a strip of paving or a repeated boundary dominates the frame. The test was whether the entrance made sense from the street and on the way back.

### What changed in the visitor

[![SNP 52, Osloboditeľov 11 and Lesná 7 before and after](comparisons/E07-gardens.jpg)](comparisons/E07-gardens.jpg)

The [shared garden generator](../../../assets/vegetation/garden.js) proposes low borders relative to a wall or a path. The [property network](../../../packages/world/propertyNetwork.js) requires evidence of low cover on the site and space clear of routes, walls, trees and other planting. The final version has **756 inferred sections at 305 properties**, distinct from 1,051 existing runs placed from the [aerial survey](../../../places/sk/localities/zborov/survey.md#yard-vegetation-in-the-2026-world). Their shapes, species and positions are estimates. A second pass varied the height sequence and stopped wall planting near the return after the reviewer spotted a repeated dark shrub, light shrub and flower bed.

[![Úzka 3, Námestie Čsl. Arm. 3 and Duklianska 28 before and after](comparisons/E07-approaches.jpg)](comparisons/E07-approaches.jpg)

At Úzka two straight paths once left a sharp tongue of grass at a shared gate. A short angled join now carries the same courses around the fork. Two entrances in the network qualified. The separate [Duklianska approach builder](../../../packages/world/streetAccess.js) carries the sides of raised paving down into the ground. Both use the shared paving layout. Darker outside courses, contact shading and an irregular verge reduce the impression of strips laid on top of grass. The [road shader](../../../packages/world/roads.js) interpolates the existing survey field more precisely near modern road paint, following [E05](results.md#road-paint).

### What the return revealed

[![Towards the door and back to the street through the Úzka gate](comparisons/E07-gate.jpg)](comparisons/E07-gate.jpg)

The gate, steps and two routes stay legible through the turn. A tree across the road went black for a frame while its leaf map loaded. The [tree layer](../../../packages/renderer/tree-layer.js) now keeps coloured clusters at the same root until the detailed leaves can be drawn. The return is a sequence of 20 poses at eye height 1.62 m on the walking surface. This samples transitions without establishing a frame rate.

### Where to spend the next pass

The reviewer kept the final version after comparing nine fixed views and three frames on the turn with earlier attempts. The near bridge rail is visible again. The tree stays green but the switch to finer leaves remains visible. Shortening the beds makes the yards at Lesná 7 and Osloboditeľov 11 look emptier. The biggest remaining problem is the uninterrupted lawn between homes. A district garden reference can suggest a planting habit. It cannot place a particular neighbour's fence.

Start with a view across two or more properties at Lesná and the matched approach to Duklianska 6 and 29. Look for a hedge, fence, change of grade or wear line that separates the plots. Follow the boundary to a gate and back. Check one neighbouring view that was left out of the fit. A successful change should make it clear which entrance and yard belong to each home, while keeping the walking route open and the bridge rail visible.

### Two direct world cameras

The [marks and poses](../../../places/sk/localities/zborov/worlds/2026/cameras.json) use the same solver and Lab comparison as the other worlds. Both [Panoramax frames](../../../places/sk/localities/zborov/evidence/zborov/images/panoramax.json) are by czecko, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), 24 August 2024, 2048 × 1151. They are one second apart on the same drive. Open the Zborov 2026 world photos in the Lab and select either camera. The Lab loads the two attributed photographs on demand.

| Camera and source | Fit marks | Mean miss | Held out | Mean miss |
| --- | ---: | ---: | ---: | ---: |
| Duklianska-01 · [PX-4c3e6028](https://panoramax.openstreetmap.fr/derivates/4c/3e/60/28/897a-4b72-9509-6b3acd1d17cd/sd.jpg) | 7 | 0.81% | 3 | 1.05% |
| Duklianska-02 · [PX-df813eef](https://panoramax.openstreetmap.fr/derivates/df/81/3e/ef/7fc3-48b5-9fb1-4cda3169a80d/sd.jpg) | 8 | 0.94% | 4 | 1.99% |

Errors are distances in the image divided by its width. The controls are gable peaks and eave ends at Nos. 6 and 29 and the dormer at No. 30. Both checks reserve the high window at No. 6 and the chimney at No. 29. The first also reserves the chimney at No. 6. The second reserves its wall foot and the far eave at No. 29. The geometry comes from the assembled houses. A small error here cannot validate a fence or a tree.

The recorded positions and roof fits disagreed. Preliminary fits suggested moving about 10 m back along the road. A centreline start put the paint near the middle of the image. We used the visible lane to initialise the eye 1.86 m off centre, 1.35 m above the road, with a 42° vertical field of view. These are assumptions. The paint helps constrain the fit and cannot independently validate it. The two views share that uncertainty.

Both photos show a tree against No. 6 and a much lighter boundary at No. 29 than the rendered piers and hard apron. The poles also disagree. The [later roof and canopy survey](../../../places/sk/localities/zborov/survey.md) does not establish that the same tree remained in 2026. Seek a newer reverse view before moving the boundary or reinstating a crown. Time of day, passing vehicles and the earlier roof colour are excluded.

### Reproduce

Use [the capture setup](tooling.md) with each revision's own daylight atlas. Compare `f799c4e5` with `4b5efc46`. Use the latter's capture scripts and camera records for both runs. The baseline needs just the first twelve poses. Use fresh output folders because the shot log appends.

```sh
cd docs/experiments/duklianska-realism
experiment=$PWD
cd ../../..
fixed=a51103006,a51103520,a51103479,a50952436,a51103438,a51103368,a51102834,v4,v5,w231,9,px
gate=$(printf 'g51103520-%s,' 7.65 6.9 5.9 4.9 3.9 2.9 1.9 1.2 1.2-45 1.2-90 1.2-135 1.2-180 1.9-180 2.9-180 3.9-180 4.9-180 5.9-180 6.9-180 7.65-180 7.65-0)
poses="v4,a51103368,a50952436,a51103006,a51103479,a51103438,a51102834,v5,a51103520,${gate}w231,lip,9,px,Duklianska-01,Duklianska-02"
# At the baseline use OUT=exports/before and POSES="$fixed" instead.
OUT=exports/after MESA=1 WIDTH=640 POSES="$poses" node "$experiment/capture.mjs"
node "$experiment/boards.mjs" exports/before exports/boards exports/after --village
node tools/photo-match.mjs sk.zborov@2026 --fit
```

Use the visitor's A sun mode. The two photograph comparisons follow the source aspect. `9` and `px` remain estimated context views. `lip` inspects the wide gate at No. 28 and cannot clear the smaller path beside it. See the [log](log.md) for the run conditions.
