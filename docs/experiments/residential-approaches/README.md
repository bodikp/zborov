# From the front door to the road

Can the same building and ground code put a plausible walk under a raised door on a bank, keep a driveway free of planting and preserve measured street geometry in another village?

This is a focused 2026 check of ordinary streets. Compare `c42ff0ea` with the geometry in `cd804869` and the shadow correction in `31bca5b1`. Hold viewpoints, footprints and daylight settings fixed. Judge both directions of a street. Reserve the three fitted photographs for details visible in them. A more plausible stair does not prove a historic step count.

## What changed

- [Residential assembly](../../../assets/scenes/residential.js) tests whether a flight fits between the wall, neighbouring properties and public paving. [Property placement](../../../assets/architecture/property.js) uses that result when emitting the opening. Keep the original raised entrance when the only proposed solution would remove the flight and substantially lower the floor. Report the blocked approach.
- [Ground support](../../../assets/ground/settlement.js) follows the drawn terrain triangles. At a gate, use the occupied strip, including a skewed crossing, for paving and plant clearance. Contact shading follows actual edges. Public asphalt can have a different finish from the private apron.
- [Street foliage](../../../assets/vegetation/distant-crown.js) samples more leaf positions with simpler blades at middle distance. The large lime example uses 5,331 samples instead of 1,777 under the same 10,800 triangle ceiling for this foliage layer.
- Bardejov and Dlhá Lúka use the shared flight and approach code. Zborov keeps its [surveyed gate runs](../../../packages/world/streetAccess.js). It shares the surface and boundary treatment, with its own tie into the surveyed road. No individual house was moved to make a view work.

## Geometry check

Run [measure.mjs](measure.mjs) from each checkout. It casts vertical rays at the emitted meshes, identifies each path by property and compares the foot of the stairs with the rendered turf plus the planned 48 mm paving allowance. The grade is the absolute height change over the first metre along the first straight segment, starting 4 cm out, shortened where necessary. A 30% grade is a warning for a visible ramp, not an accessibility standard.

| Measurement | Bardejov before → after | Dlhá Lúka before → after |
| --- | ---: | ---: |
| Connected walks | 48 → 48 | 112 → 113 |
| Base height errors over 10 cm on connected walks | 17 → 0 | 20 → 0 |
| Initial grades above 30% | 5 → 0 | 2 → 0 |
| Missing grade samples | 0 → 0 | 0 → 0 |
| Unresolved walks and drives in this planner | 0 → 0 | 24 → 23 |

On Kpt. Nálepku, Nos. 21 and 23 had path samples below the grass. Both now reach the public walk visibly. No connected walk was lost.

| Kpt. Nálepku | Risers | Initial grade | Door height change |
| --- | ---: | ---: | ---: |
| 15 | 5 → 7 | 34.2% → 12.9% | 0 |
| 17 | 7 → 9 | 35.0% → 15.9% | 0 |
| 19 | 9 → 13 | 35.0% → 11.9% | 0 |
| 21 | 3 → 5 | 35.0% → 18.2% | 0 |
| 23 | 8 → 12 | 35.0% → 17.5% | 0 |

Four other inferred thresholds moved down by more than 10 cm on short approaches. These are Kpt. Nálepku 16, 20 and 22 (145, 386 and 133 mm) and Puškinova 32 (130 mm). Prioritize a close oblique view of No. 20 to check whether the real stair turns or the floor is lower.

Dlhá Lúka retains all 17 connected drives and gains a walk at 70825285. An intermediate fit lowered 12 already blocked entrances by 36–91 cm. The final build retains the previous heights there. Leave 22 walks and one garage approach unresolved until the footprint, opening and available route can be checked.

On Duklianska, test the road-facing ends of 17 separate aprons. Exclude linked runs and the raised walk on the other side. The road end stood 20–21 mm above the modeled surface and now stands 9 mm above it. None of the 4,468 sampled paving vertices fell below that surface in either build. This small clearance limits clipping. It is not a measured kerb height.

## Repeat the comparison

Build the Lab from each revision and use the existing capture tool. For the baseline, pass the absolute path to the new measurement script while keeping the working directory at the baseline root. Its optional argument names the directory containing the built `production.js` terrain.

```sh
node docs/experiments/residential-approaches/measure.mjs dist
node tools/compare-assembly.mjs exports/after bardejov rise --webgl --full --width=768 --height=480 --pose='[3.84,6.34,412.8,-4.8,6.5,415.55,61]'
node tools/compare-assembly.mjs exports/after zborov Duklianska-02 --webgl --full --width=768
```

The poses below are inspection views in local metres, ordered as eye XYZ, target XYZ and vertical field of view in degrees. They are separate from evidence cameras. For a fitted view, omit the pose and height. The stored camera determines the crop, shift and roll.

| World | View | Pose |
| --- | --- | --- |
| bardejov | rise | `[3.84,6.34,412.8,-4.8,6.5,415.55,61]` |
| bardejov | west-down | `[2.23,7.06,438,-4.5,6.84,420,61]` |
| bardejov | west-up | `[4.11,6.02,404,-3.7,6.67,419,60]` |
| bardejov | push-north | `[-117.54,12.11,421,-102,11.7,400,58]` |
| bardejov | push-south | `[-112.45,8.79,382,-102,10.03,402,59]` |
| dlha-luka | shop | `[-16,3.71,-17,0,2,-35,57]` |
| dlha-luka | return | `[-31.98,3.33,-75,-9,2.52,-48,61]` |
| dlha-luka | inner | `[13.8,2.54,10.68,17.3,2.13,32.6,52]` |
| zborov | up | `[1018.834,-146.53,-1578.684,1027,-146.05,-1601,56]` |
| zborov | down | `[1033.316,-146.014,-1593.05,1009,-147,-1587,57]` |
| zborov | 28 | `[1026.416,-146.186,-1586.234,1020.421,-146.9,-1598.89,53]` |

Bardejov and Dlhá Lúka used full WebGL with SwiftShader. For Zborov, continuous playback was too slow on this CPU. Both captures used Mesa llvmpipe, the visitor engine and baked daylight, stepping until the street had loaded, materials were ready and detail transitions had settled. Compare the same scene on the same backend. These stills do not measure walking performance or changes between detail levels.

## What the views establish

- [Bardejov](../../../places/sk/localities/bardejov/worlds/2026/review.md#residential-approaches). In `rise`, the paved ramp below the left door no longer forms a wedge. In `west-down`, the far end of the path crosses the lawn to the sidewalk. Both Puškinova views show a clear private apron. Check the gaps between kerb sections. [Nalepku-01 · BJ-FM-674877](../../../places/sk/localities/bardejov/worlds/2026/evidence.json) supports a denser, more continuous summer canopy than either render. Some leaf shapes still look detached.
- [Dlhá Lúka](../../../places/sk/localities/dlha-luka/worlds/2026/review.md#residential-approaches). The old slab pattern is gone from the photographed length in [Kostolna-01 · DL-FM-511738](../../../places/sk/localities/dlha-luka/worlds/2026/evidence.json) and `return`. The continuous surface agrees better. The road margin and fence line remain too far apart. `shop` and `inner` are controls with little visible change.

- [Zborov](../../../places/sk/localities/zborov/worlds/2026/review.md#residential-approaches). The public walk and private driveways now have different surfaces. At `28`, the smaller road lip is subtle and the side edge on the narrow path remains dark. [Duklianska-02 · PX-df813eef](../../../places/sk/localities/zborov/worlds/2026/evidence.json) shows a much stronger planted boundary and woodland silhouette.

### Why the walk still looked ribbed

In both `up` and `down`, switching the public walk to asphalt removed the crosshatch but exposed diagonal stripes across the walk and kerb. The independent review also picked this up. From the same uphill pose the bands survived disabling baked daylight. Applying a polygon offset did not remove them. Temporarily increasing the sun shadow bias cleared them. That setting can detach real shadows at a fence or stair, so the experiment kept the existing lighting settings.

The [streamed street panels](../../../packages/renderer/streetPanels.js) supplied positions, UVs and colours. Flat shading derives a normal while shading a fragment, too late for the vertex shader that offsets shadow receivers. [Cluster drawing](../../../packages/renderer/g8-clusters.js) now supplies the parent surface normal to the four corners and both refinement rings when the street renderer requests it. It costs three additional bytes per streamed vertex. Page files and geometry stay unchanged.

In the foreground the strong ribs disappeared in both directions. Fine aggregate and two longitudinal strips remain visible. There is still some diagonal variation farther away. As a local check, measure mean absolute change in luma between adjacent image rows in each fixed footway crop. Use 8-bit sRGB values weighted 0.2126, 0.7152 and 0.0722, with coordinates measured from top left on the 768 × 480 renders.

| View and crop (x, y, width, height) | Original | Surface pass | Shadow correction |
| --- | ---: | ---: | ---: |
| up (598, 406, 76, 61) | 17.5 | 9.5 | 5.2 |
| down (41, 406, 122, 61) | 17.1 | 8.2 | 5.0 |

This measures local contrast in two crops. It would also fall if the surface were blurred. Inspect the aggregate, kerb and cast shadows alongside it.

## Independent check

The reviewer `residential_eyes` used `residential-views-v1`, a focused comparison without a whole-world score. The reviewer had no prior exposure to these stills, reviewed the towns in the order above and returned to Zborov for the shadow correction.

> Read the ordinary residential scope of the dated world target. Ignore landmarks. At walking height, inspect the unmarked candidate views first, then the fitted source photograph with its date and camera limits, then the corresponding previous views. Judge stairs and approaches, road and fence transitions, planting and overall street plausibility. Distinguish modeled improvements from details the evidence can actually verify. Report visible improvements, any regression or objection to retaining the candidate, and the largest remaining gap.

The reviewer recommended retaining the three changes. On returning to Duklianska, the reviewer saw legible individual pavers at No. 28 and no strong diagonal ribs in either direction. A thin dark side and some loss of masonry detail remain in the fitted view.

The checks concern still views. The route tests cover navigation and geometry. Neither establishes freedom from shimmer in motion on a phone.
