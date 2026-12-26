# St Margaret and St Anne · 2026 visual review

[Modelling workflow and judge v1](modelling.md#judge-prompt-v1) · [Church brief](margaret/versions/2026.md#parity-brief) · [Chapel brief](chapel/versions/2026.md#parity-brief) · [Photo Lab](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#LM-153)

**No output passed photographic realism.** The live M03 tower and the Cycles LM-154 chandelier looked plausible at viewing size. Close inspection revealed synthetic details in both. M02 failed resemblance in both renderers because the chapel hides the church’s south wing.

## Review inputs

An independent reviewer read both briefs and used the same v1 instructions for the first review on the working tree at `e1623e2` and the final LM-154 and LM-155 recheck at `745fe70`. The reviewer had seen the photographs, the baseline and earlier revisions and had supplied feedback. This was an informed review.

- **Scope** — Church exterior and interior, fixed crosses, altar, pews, vestibule and chandelier. Include St Anne’s exterior, its finish and its overlap with the church. Leave out the chapel interior. Treat the fence, roadside crucifix, gates, piers, paths and vegetation as context. Exclude flash, exposure, glare, weather, people, temporary objects and concealed areas.
- **Sources** — See [church inventory](margaret/evidence.md) and [chapel inventory](chapel/evidence.md). Use the uncropped reference matching each row at the registered aspect. LM-153 and LM-155 are provisional 2011 interior references. LM-154 supports shape only. LM-MARG-30 supports sculpture details. Use only the visible portions of M01. Compare 2012 chapel form separately from the later paint pattern in M01, M02 and LM-ANNE-38. Check the silhouette against LM-MARG-05, outside the fit. The municipal dates and 2026 pigments remain uncertain.
- **Live** — Photo Lab WebGL with 64-sample diffuse bakes and ordinary daylight. Closed doors for LM-155 and the three St Anne studies. The other views are open. Grounds on for M01–03 and off for the three isolated chapel cameras. LM-154 is estimated. The other eight cameras are fitted.
- **Cycles** — `WIDTH=720 SAMPLES=18 PASSES=1 npm run render:landmark` with Blender 4.3.2 and Open Image Denoise. Same aspect, poses and door states. The reviewer opened both outputs at viewing size, then at the native 720-pixel width, and compared them to the full sources. Earlier live frames were inspected last.

## Points reserved from the fit

The units below follow the [camera register](../photo-lab.md#maintain-the-register). Each tuple gives model coordinates followed by reference pixels at 960 pixels wide. These checks use the same capture as the controls. They cannot establish the 2026 state.

| View | Fitted points | Reserved points | Observation |
| --- | --- | --- | --- |
| LM-153 | 12 · 0.83% | 4 · 1.63% | The partly obscured apex accounts for the largest discrepancy, about 34 pixels vertically. |
| LM-155 | 13 · 0.91% | 3 · 0.30% | The inner returns and threshold are close. The glass and figures still differ. |

```text
LM-153  [0,7.91,-20.11,515,287]  [-1.51,6.77,-26.24,425,439]  [1.51,6.77,-26.24,615,439]  [0,.44,-23.18,514,831]
LM-155  [1.16,2.35,2.74,260,401]  [-1.16,2.35,2.74,686,401]  [0,.22,2.61,479,807]
```

## Per-output judgments

| View | Output | Realism | First clue and detail check | Resemblance | Applicable agreement and biggest gap |
| --- | --- | --- | --- | --- | --- |
| LM-153 | Live | Fail | Repeated square pew ends dominate the aisle. A tile grid with dark joints, a thin flat runner and identical rigid figures under each arch read as a model. The front gallery band is conspicuously bright against its ceiling joint. | Partial | Runner, table and stepped altar align. The pointed sanctuary, rib intersections, upper painted imagery and right hanging lamp are missing or indistinct. |
| LM-153 | Cycles | Fail | Unbroken pale highlights repeat on every pew. Warm bounce under the gallery is credible, but the gilded niches repeat rigid figures and the carpet has little pile or edge relief. | Partial | The high windows and chancel steps register well. The top altar image is replaced by a repeated figure, the lower tier lacks the side recesses and the crucifix is simplified. |
| LM-154 | Live | Fail | The central metalwork and cups look painted flat yellow. Abrupt bends and square collars repeat below each candle. Fine vertical lines interrupt the plaster behind. A soft contact shadow at the hanger does little to integrate the flat metal finish. | Unverified | Shape only. Two tiers and upright candles agree, but scrolls and the lower brasswork are simplified. Estimated pose and supporting-only evidence do not establish the 2026 fixture. |
| LM-154 | Cycles | Partial | Believable brass highlights and warm vault bounce at viewing size. Close inspection shows faceted stem, polygonal bends, repeated angular joints and plain candle cups. | Unverified | Shape only. The hanging rod and overall spread are close. The closely curled arms, turned cups and stem ornament differ. The exact count and current state are unconfirmed. |
| LM-155 | Live | Fail | Faceless wall sculptures and stiff angular drapery flank the opening. Uniform dark glass and broad plain wood strips flatten the door. The stone bands have little granular variation. | Partial | Double doors, stone arch, dark bowl and shelves agree. The child is now correctly raised on the viewer’s left of the adult. The straight gown, weak supporting hand and missing blue orb still differ from LM-MARG-30. |
| LM-155 | Cycles | Fail | Recess shading and shelf contact are plausible. The polygonal figures remain obvious and the glazing reads as nearly opaque dark panels, with only two diffuse reflections. | Partial | The child’s placement, door profile, paired bars and kneelers correspond. The figures lack the turned heads and layered green and brown folds in LM-MARG-30. More of the chandelier enters the frame than in LM-155. |
| M01 | Live | Fail | Oversized repeated blocks beneath St Anne’s eaves, broad mottling on plaster and dark outlines on the tower courses read as miniature construction. The green turret is too even in texture. | Partial | Chapel eaves and lantern over the tower corner correspond. Main tip projects low. Ridge cross projects about 53 px left and 91 px low at source size. This does not isolate a height error. |
| M01 | Cycles | Fail | The chapel foreground has nearly featureless walls, knife-straight junctions and chunky capitals. Thin cast shadows give the sill depth, but the nave and turret roof finishes barely separate. | Partial | Same useful overlap and low spire projection. The visible nave roof recedes too quickly and the distant roofline stops early. The wall and trees conceal the lower levels in the source. |
| M02 | Live | Fail | Ink-like louvre stripes, regular alternating corner patches and rectangular trim on the right read as a graphic. Close up, the openings have depth but fine edges break into alternating light and dark pixels. | Fail | The tower’s four openings, dial and door are close. The shared chapel eave begins near (438, 824) instead of (650, 706) at 768 × 1024. It covers the south wing seen in the photograph. |
| M02 | Cycles | Fail | Smooth, broad, nearly single-colour tower surfaces and the identical sharp chapel returns give away the model. The recessed arch and slats cast plausible shadows, though the sheet and plaster have very little material differentiation. | Fail | The same misplaced shared silhouette shows the entire lantern where only the chapel edge should enter. The hidden low wing cannot be judged from this render. |
| M03 | Live | Partial | The light return, shaded wall and visibly deep openings read plausibly at viewing size. At native size bright quoin outlines, a faint horizontal joint, repeated metal caps and the abrupt roof junction give it away. | Partial | Tower courses, intermediate ledge and portal align closely. North return breaks into several roofs where one clean slope is visible. Too much dark turret drum is exposed, and local staining is faint. |
| M03 | Cycles | Fail | The broad tower face looks moulded. Regular ruled lines down the support and abrupt triangular roof pieces are obvious. Credible shadows under ledges coexist with little surface relief or staining at the return. | Partial | The ridge cross is closer here than in M01. The lower north roof geometry and turret exposure still differ. The threshold is cropped. |
| LM-158 | Live | Fail | Heavy blocks at the eaves and a flat grey door inset draw the eye. Dark outlines surround nearly every trim joint, and an isolated bright line crosses a bottom board. | Partial | Door, left handle, two arches and finial correspond. Surround is heavy and the drum looks wide with too much visible side glazing. |
| LM-158 | Cycles | Fail | Large cream fields look uniformly smooth. The deep door shadow is credible, but square-ended trim, sharp capitals and black glazing look manufactured at miniature scale. | Partial | Entry is recognisable. The door opening and pilasters remain broad, with little of the small stepped relief visible under the fanlight. |
| LM-159 | Live | Fail | The rear memorial resembles two flat panels with a perfect oval on top. Four identical rings and hard rectangular casing stand out against softly mottled walls. | Partial | Slab, four fittings, broken pediment and blank field are correctly placed. Oval relief is narrower and simpler. Exact carving remains unresolved. |
| LM-159 | Cycles | Fail | Roof folds catch convincing highlights. The unbroken flat wall and sharply divided memorial panels still read as a model. The ring mounts and oval have minimal surface variation. | Partial | The upper relief, pediment returns and broad lantern glazing differ. The earlier flaking paint is excluded. |
| LM-ANNE-08 | Live | Fail | Block capitals and repeated, even edge shadows on the pilasters are visibly synthetic. The roof has convincing seam direction but the lunette reads as a flat dark insert. | Partial | Correct intervening plain bays, high lunette and edge-on finial. Lantern glazing wraps more visibly and the sill and capital profiles are heavier. |
| LM-ANNE-08 | Cycles | Fail | Direct light on the roof and side return is plausible. Long flat wall gradients, identical square capitals and a black semicircular window lack fine material response. | Partial | The visible octagon and side opening are close. The drum is broader and the upper roof transition more angular. Current wear is unknown. |

## Prior frames

Compared with the church baseline at `c664850`, LM-153 gains a low arch, separate patterned runner, open pew ends, sanctuary windows and stepped altar. The earlier LM-154 shows only plaster, so framing accounts for part of the apparent gain. The chandelier is now visible. The first LM-155 pass added the glazed inner door and sculpture, placing the child too low and on the viewer’s right of the adult. The church shows deeper reveals, quarter-marked dials, a lower intermediate support ledge and a better ridge silhouette. The earlier M02 omitted the chapel. Showing both buildings exposes a shared camera or geometry problem. A small tower residual cannot validate that relationship. In M03 the new returns obscure the former stray tall light but introduce several competing slopes.

Compared with the previous chapel finish pass, the lantern’s cream cornice, divided lights, star finial, framed entrance, corrected handle and raised rear oval improve St Anne. The live door pane now reads as a brighter flat rectangle. Cycles changes cast shadows and brass reflections without fixing geometric repetition. No photograph establishes the exact 2026 finish, precise roof junctions or present-day interior.

### Final recheck on 745fe70

Compared with the preceding live and path-traced frames, both replacement LM-155 views correct the child’s side and height. The doorway, wall figures’ shelves, bowl, camera framing and light distribution remain consistent. The child is still unusually straight beside the adult, with little visible support under the legs. The reviewer found no meaningful change in the two LM-154 chandelier frames and no new regression in either view. The warmer vault and stronger highlights in Cycles come from light transport and material response. All four verdict pairs stand after the correction.

## Three priority fixes

1. Resolve shared-view registration with independent camera and survey evidence. Preserve measured separation. Check M02’s exposed south wing and eave position against M01’s lantern crossing and LM-MARG-05. Use M03 to guard against an excessive ridge-height change.
2. Refine the interior carving, drapery and metalwork. Keep the corrected child position in LM-155 and check the supporting hand, turned heads, orb and folded robes against LM-MARG-30. Check for distinct figures and the upper image in LM-153, then verify the lower chandelier, hanger and cross together in LM-154 and LM-155.
3. Rework the visible exterior junctions and surface scale. Check the continuous north slope and flashing in M03 and M01. Test slimmer corner returns, plaster relief, sheet roughness and recessed glazing in LM-158, LM-159 and LM-ANNE-08 under the same daylight in both outputs. Use LM-ANNE-38 for the later paint pattern.
