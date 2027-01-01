# Duklianska street realism · Experiment plan

The following is the original test design. See the [actual trials and limitations](results.md) and [run log](log.md). B denotes the candidate taken through the comparison. A preference in this study does not grant approval for the live world.

**Prediction.** At No. 28 a continuous, believable route through the property will matter more to a pedestrian than extra shading detail. If the current routes already look convincing, or a renderer change alone fixes the dominant defect, revise that prediction. Keep failed comparisons in the [log](log.md).

## E01 · Freeze the assembled street

Use the current [2026 street](../../../places/sk/localities/zborov/worlds/2026/parts/duklianska/README.md) in visitor WebGL. Pin the revision and matching media. Confirm the active houses, textures and daylight coverage on the surfaces in frame. The [earlier six-view trial](../../../places/sk/localities/zborov/worlds/2026/review.md#six-views-at-the-r3-target) encountered a lighting fallback. Rebuild any invalidated bakes with the same light settings. Save the poses, image size, exposure, sun, sky, planting state and detail settings so every variant can replay them.

- **Reference views.** Start with SV-028 at No. 28 and SV-026 and SV-029 for neighbouring context. Inspect the [panoramas](../../../research/streets/README.md) against the [survey](../../../places/sk/localities/zborov/survey.md). Confirm what each actually shows. Check camera fit on independent marks before measuring placement errors. Keep an uncertain view as context. SV-029 and SV-030 share an origin.
- **Walking view.** Follow the opposite pavement from station 225 to 237 m and back, looking towards No. 28. Save the same 12 m approach for every trial. Use an elevated view to diagnose joins.
- **Unseen angles.** Before editing, reserve two oblique views from beyond opposite ends of the walk. Keep them out of tuning. These check whether the construction holds together away from the reference camera. Only dated real evidence can verify its historical accuracy.

## E02 · Change assembly alone

Inspect the verge, road edge, pedestrian and vehicle crossings, gate posts, parking area, path turn, stair landing and fence line as one continuous route. Check widths, slopes, ground contact, planting clearance and changes in paving direction. Follow the sidewalk past adjoining plots. Verify where a sidewalk or dropped kerb actually exists before adding one.

Compare **A** (current visitor) with **A1** (placement and joins only). Keep the existing finishes, assets and renderer. A win should remove a visible problem in the full frame and on the return walk without introducing a collision, floating edge or implausible turn. If no supported correction remains, record A1 as unchanged.

## E03 · Change the assets

Hold the accepted layout fixed. Try one improvement at a time where the whole frame still looks artificial. Candidates include window recesses and reflections, plaster and paving, or the transition from grass to exposed soil. Compare the [four-map material method](../../../.agents/skills/world-building/photorealism.md) with the existing finish and a licensed scan where useful. Test displacement separately. The clay-tile trial demonstrated a technique and provides no evidence for the roof covering here.

Keep changes that survive a second light and viewing distance. Test a shared improvement on another property before changing its default. **B** is the accepted combination in the visitor. Record which individual changes earned their place.

## E04 · Isolate the rendering limits

| Same street and cameras | Current inputs | Accepted layout and assets |
| --- | --- | --- |
| Visitor WebGL with adaptive detail | A | B |
| Three.js with full detail and relaxed budget | C | D |
| Blender Cycles with the same full geometry | E | F |

Compare **A → A1 → B** for separate assembly and asset gains. **B → D** tests the cost of real-time compromises. **D → F** tests what path tracing adds. Use C and E to check whether the same differences existed before the improvements.

Match projection, geometry, material channels, light directions and exposure. Check an unlit and a neutral render for transfer errors. Verify alpha cutouts, glazing, normals, displacement and colour transforms. Flag mismatches and rerun affected pairs before attributing differences to the engine. Repeat under direct and overcast light. Keep relaxed-budget stills separate from moving browser frames.

## E05 · Decide what to invest in

Use the [visit judge](../../../.agents/skills/world-building/review.md#visit-judge-v2) for an independent comparison. Show anonymised full frames and normal-speed walks before revealing the variants or photographs. Record the first giveaway, where it occurs, any regressions and whether the preference holds on the reserved views. Then compare with real evidence for accuracy. Allow a tie or an inconclusive result.

- A defect that survives Cycles points back to construction, placement or source material. If D clears a defect visible in B, isolate the expensive setting. If F alone clears it, test the specific missing effect, such as indirect light under an eave, in the shared renderer.
- Benchmark A and B on the intended tablet and desktop. Report cold load, three warm passes, p95 and worst frame interval, memory and visible detail changes. Use the [street study’s](../../../scenes/studies/duklianska-26-30/2026/README.md) proposed tablet budget of 33.3 ms p95 at 1280 × 720. Leave hardware performance open until measured on device.
- Finish with the [comparisons](comparisons/README.md), a [decision](decisions.md) on the next investment and any evidence-backed [asset needs](../../../places/sk/localities/zborov/worlds/2026/asset-needs.md). State what remains uncertain and what transfers beyond this street.
