# St Margaret and St Anne · 2000+ visual review

[Five subsequent rounds and the latest verdicts](parish-iterations.md) cover the camera trial, revised models and lighting. This page records the baseline.

[Modelling workflow and judge v1](https://github.com/bodikp/zborov/blob/74e151dc2a5952c25253ab8ff8c67ee4ebb03f78/.agents/skills/reconstruct-landmark/references/judge-v1.md) · [Church brief](../brief.md#parity-brief) · [Chapel brief](../../../chapel/2026/brief.md#parity-brief) · [Photo Lab](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-153)

**No render passed photographic realism.** Both reviewers gave Partial to the live [M03 tower](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M03) and the Cycles [LM-154 chandelier](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-154). The other 16 outputs looked synthetic at viewing size.

| 2000+ review | WebGL | Cycles |
| --- | --- | --- |
| Photographic realism | 1 Partial, 8 Fail | 1 Partial, 8 Fail |
| Resemblance | 7 Partial, 1 Partial for shape only, 1 Fail | 7 Partial, 1 Partial for shape only, 1 Fail |

**What changed.** The 2011 nave and vestibule are direct evidence for the visible interior. Their actual differences still count. LM-154 previously had an Unverified resemblance verdict for an exact-year fixture. The new reviewer could judge the visible shape as Partial in both outputs. The camera, arm count and exact finish remain unverified. The same frames were used for both reviews.

**The clearest failure is [M02](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M02).** The tower fits its 20 points at 1.14% mean error. At the 768 × 1024 reference size, the left edge of the chapel eave is near (438, 824) in the render and (650, 706) in the photograph. The lantern and entrance fill the right side and obscure the south wing. Another joint fit put the camera below ground. Check the pose, lens and site survey together before moving either building.

## Review inputs

The [original review](https://github.com/bodikp/zborov/blob/7557d76/docs/landmarks/parish-judgment.md) used a single-year brief. A fresh reviewer used judge v1 on the same nine pairs from `75963a3` with the revised **2000+** briefs in the working tree based on `d531dce`. The camera poses, geometry and lighting are unchanged. Differences between verdicts reflect the brief or reviewer judgment. The new Lab readout displays the reserved points below.

- **Scope** — Church exterior and interior, fixed crosses, altar, pews, vestibule and chandelier. Include St Anne’s exterior, its finish and its overlap with the church. Leave out the chapel interior. Treat the fence, roadside crucifix, gates, piers, paths and vegetation as context. Exclude flash, exposure, glare, weather, people, temporary objects and concealed areas.
- **Sources** — See [church inventory](../../evidence.md) and [chapel inventory](../../../chapel/evidence.md). Use the uncropped reference matching each row at the registered aspect. LM-153 and LM-155 directly establish the visible arrangement on 5 August 2011. LM-154 supports shape only. LM-MARG-30 supports sculpture details. Use only the visible portions of M01. Compare 2012 chapel form separately from the warm paint pattern in M01, M02 and LM-ANNE-38. Check the silhouette against LM-MARG-05, outside the fit. The municipal capture dates, repaint date and exact pigments remain uncertain.
- **Live** — Photo Lab WebGL with 64-sample diffuse bakes and ordinary daylight. Closed doors for LM-155 and the three St Anne studies. The other views are open. Grounds on for M01–03 and off for the three isolated chapel cameras. LM-154 is estimated. The other eight cameras are fitted.
- **Cycles** — `WIDTH=720 SAMPLES=18 PASSES=1 npm run render:landmark` with Blender 4.3.2 and Open Image Denoise. Same aspect, poses and door states. The reviewer reported no prior exposure to the images, read both briefs through Decisions, inspected the renders at 324 and 720 pixels wide, then compared the full photographs. Earlier live frames were inspected last.

## Points reserved from the fit

The units below follow the [camera register](../../../../../../../../.agents/skills/world-building/discovery.md#photo-lab). Each tuple gives model coordinates followed by reference pixels at 960 pixels wide. These checks use the same capture as the controls. They test projection within a photograph and cannot confirm a different visit.

| View | Fitted points | Reserved points | Observation |
| --- | --- | --- | --- |
| LM-153 | 12 · 0.83% | 4 · 1.63% | The partly obscured apex accounts for the largest discrepancy, about 34 pixels vertically. |
| LM-155 | 13 · 0.91% | 3 · 0.30% | The inner returns and threshold are close. The glass and figures still differ. |

```text
LM-153  [0,7.91,-20.11,515,287]  [-1.51,6.77,-26.24,425,439]  [1.51,6.77,-26.24,615,439]  [0,.44,-23.18,514,831]
LM-155  [1.16,2.35,2.74,260,401]  [-1.16,2.35,2.74,686,401]  [0,.22,2.61,479,807]
```

## Per-output judgments

| View | Output | Realism | First clue or strongest evidence | Resemblance | Main agreement and discrepancy |
| --- | --- | --- | --- | --- | --- |
| M01 | Live | Fail | The chapel’s broad mottled panels and thick, equally shaded capitals look miniature. The louvres break into stripes. | Partial | The lantern overlaps the tower corner correctly. Too little pale spire shows above the gables and the ridge turret projects too close to the tower. |
| M01 | Cycles | Fail | The flat cream chapel wall and annex lack material variation even where they meet their bases. Sill shadows have credible depth. | Partial | Both roof landmarks read, but the exposed nave roof is a narrow strip and the turret sits low. The oblique camera may contribute. |
| M02 | Live | Fail | The chapel reads as stacked blocks against the tower. The bright louvre stripes and stippled reveal edges intensify the effect. | Fail | The four openings and split pediment agree. The chapel entrance and lantern fill the right side where only an edge should appear, hiding the attached wing. |
| M02 | Cycles | Fail | Sun reaches the reveals convincingly, but the broad tower face looks like one matte sheet with faint rectangular patches at the edges. | Fail | The tower stages align fairly well. The full chapel front obscures the red annex roof and side bay visible in the photograph. |
| M03 | Live | Partial | Tower light and shade read well at a glance. Up close a faint diagonal seam crosses the shaded return and white pixels trace the arched edges. | Partial | The stepped support and clock stages agree. The extra triangular roof at the tower junction and excess exposed turret drum break the photographed roofline. |
| M03 | Cycles | Fail | The pristine, featureless shaded return and ruler-straight buttress grooves look moulded despite convincing cap shadows. | Partial | The upper openings agree. The roof shoulder sits too low against the turret and the lower junction lacks the visible localized wear. |
| LM-153 | Live | Fail | Repeated block figures dominate the retable. The runner has a pattern but little thickness, and every pew end has the same hard square profile. | Partial | Aisle, table and tiers align. The lower paired side panels become single tall figures, and painted areas above the sanctuary arch are absent. |
| LM-153 | Cycles | Fail | Warm bounce gives the aisle depth, but identical gilded figures and the straight-limbed wall crucifix still look like toys. | Partial | The sanctuary opening and table are recognizable. The vault lacks the converging rib detail behind the upper tier and the pew cheeks lack their curves. |
| LM-154 | Live | Fail | The arms look like jointed rods, with flat ochre cups, angular curls and little reflection. | Partial, shape only | The two levels and candles read, but the tight spiral scrolls and textured sweeping branches are reduced to angular bends. |
| LM-154 | Cycles | Partial | Reflections across the cups and central stem work at viewing size. Close inspection reveals polygonal knobs and abrupt bends in the arms. | Partial, shape only | The lower sweep is recognizable. The central pierced scrollwork and turned cup supports are much too plain. |
| LM-155 | Live | Fail | Blank faces and straight pleats on both shelves stand out first. The dark panes read as solid panels. | Partial | Door divisions, bowl and child on the left agree. The group lacks the carried pose, facial carving and layered robes visible in LM-MARG-30. |
| LM-155 | Cycles | Fail | The deep arch shades naturally. Faceted hands and faces and two hazy spots on otherwise black glass give it away. | Partial | The arch and glazed door layout agree. The jambs are too uniform, the push bars end square and the figure silhouettes lack folded drapery. |
| LM-158 | Live | Fail | The chunky cornice blocks and grey rectangle of door glass look pasted on. A dark patch stops abruptly at the right jamb. | Partial | The paired arches agree with LM-158 and the warm trim with LM-ANNE-38. The lantern shows three broad glazed faces where one central opening dominates the photograph. |
| LM-158 | Cycles | Fail | The arch casts a plausible shadow but the perfectly flat wall, oversized capital blocks and black glazing look manufactured at miniature scale. | Partial | The fanlight bars agree. The corner capitals project too heavily and plaster between the lantern lights is too narrow. |
| LM-159 | Live | Fail | A uniform dark halo outlines the rear relief. The four rings and smooth oval read as graphic marks on a flat plate. | Partial | Slab height, four rings and blank wall agree. The medallion is too tall and narrow and the split pediment rises too steeply. |
| LM-159 | Cycles | Fail | Metal seam highlights are plausible. The perfectly smooth wall and two flat grey slab panels lose the scale of masonry. | Partial | The memorial sits low as required. The central relief is oval, the head moulding too narrow and the lantern too extensively glazed. |
| LM-ANNE-08 | Live | Fail | The side wall has broad cloudy bands and a uniform dark fringe around the sill. Even the small radial panes read as opaque. | Partial | The plain flanking bays and window height agree. The opening takes too much of the surround and the sill is thin. |
| LM-ANNE-08 | Cycles | Fail | Raking light catches the roof folds, but the unbroken wall and identical hard-edged pilaster tops still look modelled. | Partial | The main roof slope and lunette location work. The drum again shows broad adjacent windows and the projecting sill is undersized. |

## Prior frames

Compared with the church baseline at `c664850`, LM-153 gains a low arch, separate patterned runner, open pew ends, sanctuary windows and stepped altar. The earlier LM-154 shows only plaster, so framing accounts for part of the apparent gain. The chandelier is now visible. The first LM-155 pass added the glazed inner door and sculpture, placing the child too low and on the viewer’s right of the adult. The church shows deeper reveals, quarter-marked dials, a lower intermediate support ledge and a better ridge silhouette. The earlier M02 omitted the chapel. Showing both buildings exposes a shared camera or geometry problem. A small tower residual cannot validate that relationship. In M03 the new returns obscure the former stray tall light but introduce several competing slopes.

Compared with the previous chapel finish pass, the lantern’s cream cornice, divided lights, star finial, framed entrance, corrected handle and raised rear oval improve St Anne. The live door pane now reads as a brighter flat rectangle. The rear medallion has lost its round silhouette. The older chapel frames also have a higher resolution. The reviewers disagreed over the side sill in LM-ANNE-08. One found it heavy and the other too thin. Check the profile and projection in another angle before changing it. Cycles changes cast shadows and brass reflections without fixing geometric repetition. The precise roof junctions, paint composition and unseen interior surfaces remain uncertain.

### Earlier recheck on 745fe70

Compared with the preceding live and path-traced frames, both replacement LM-155 views correct the child’s side and height. The doorway, wall figures’ shelves, bowl, camera framing and light distribution remain consistent. The child is still unusually straight beside the adult, with little visible support under the legs. The reviewer found no meaningful change in the two LM-154 chandelier frames and no new regression in either view. The warmer vault and stronger highlights in Cycles come from light transport and material response. All four verdict pairs stand after the correction.

## Three priority fixes

1. **Resolve the shared sightlines.** Test M02 pose and field of view against the tower and annex before changing the mapped buildings. Only the chapel edge should enter at right. Preserve the M01 lantern overlap and check spire, gables and roof relationships in M03 and LM-MARG-05. A single view cannot isolate camera error from placement.
2. **Rework the interior carving and metalwork.** Separate the paired retable panels, model the figures’ gestures and robe folds and turn the chandelier bends into continuous scrolls. Check LM-153 and LM-155 at room scale, LM-MARG-30 for carving and LM-154 against the fixture fragment in LM-155.
3. **Refine the exterior relief and surfaces.** Give the lantern more wall between lights, scale down the block capitals and distinguish folded sheet, glass and plaster through edge profiles and roughness. Check all three chapel elevations for the same visible opening pattern, then inspect the tower returns in M02 and M03 for broken edges and localized wear in both outputs.
