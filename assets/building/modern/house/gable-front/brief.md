---
id: building.modern.house.gable-front
era: "2026"
scope: sk.bardejov-district
viewing: street
target:
  accuracy: 2
  realism: 3
  coverage: 2
---

# Gable-front house · Dom so štítom do ulice

[Evidence](evidence.md) · [Template Judge v1](../../../../../.agents/skills/world-building/review.md#template-judge-v1) · [Review](reviews/history.md)

## Parity brief

- **Target** — Ordinary rural end-gable houses in Bardejov district as a modern study. Include a row and a detached example under daylight. Base revision `e2bcaa8`.
- **Judge** — Mass, roof end and covering, contrasting gable, openings and recesses, plaster, plinth, flashings, gutter and downpipe, side entrance, contact at grade and credible variation across the street. Judge wall and opening returns in close and oblique views.
- **Context only** — Test gate and path alignment. Planting, background houses, roads, trees and sky provide scale. Flag visible scene defects separately.
- **Ignore** — Wires, weather, signs, parked vehicles, private contents, precise paint colour, individual ornament, hidden sides for resemblance.
- **Evidence limits** — No fitted camera or verified instance. Photographs of surviving fabric from different years support options. The depth, roof pitch, unseen walls, condition and dimensions are illustrative. No assignment to 1955 or any parcel.

## Source selection

| Sources | Use | Feature | Limits |
| --- | --- | --- | --- |
| BJ-FM-191734 BJ-WM-69392685 BJ-WM-41340949 | Support | Repetition, openings, clip and roof variation | One row per village, no measured frequency |
| BJ-WM-170563186 BJ-WM-172386325 | Support | Sheet joints, contrasting upper wall, uneven wear | Material and condition inferred |
| BJ-WM-170563189 | Support | Tight pair, transom, belt and raised base | Exclude motif, inscription and exact deterioration |
| BJ-WM-41340950 BJ-WM-41320710 | Support | Vertical gable boards | Exclude hidden structure and side walls |
| BJ-WM-16868215 | Support | Paired tall openings | Exclude stacked balconies from this family |
| BJ-FM-738038 | Support | Full second storey, clip and a guarded loft | The front structure is a different building |

## Decisions

| Feature | Sources | Model choice and confidence | Test or gap |
| --- | --- | --- | --- |
| Roof | BJ-FM-191734 BJ-WM-170563186 BJ-WM-172386325 | Reuse metric metal and tile finishes, separate tip fraction and pitch. Add folded seams to standing sheet. Strong shape, estimated 600 mm pans. | Inspect both pitches from above and below, including full tip and clip. |
| Openings | BJ-WM-170563189 BJ-WM-41340949 BJ-WM-16868215 | Choose regular or closer lower windows, optional transom and paired slim loft lights. Medium. Recess and sash section are estimates. | Check short gables and extreme widths. Keep balcony slabs out of the small guard option. |
| Height | BJ-FM-738038 | One or two full storeys below the loft. Medium. Keep the base distinct. | Check the taller outline and side door. |
| Gable finish | BJ-WM-41320710 BJ-WM-41340950 BJ-WM-172386325 | Independent boards, contrasting render or continuous render. Strong distinction, artistic tint. | Maintain vertical grain at cut edges and continuity beside the loft. |
| Base and wall | BJ-WM-170563189 BJ-FM-191734 | Expose base height and finish. Reuse masonry and plaster. Weathering and repairs remain estimates. | Check step rise, plinth edge, sill projections and footing from inside the fence. |
| Street | BJ-WM-69392685 BJ-FM-191734 | Exercise fixed combinations with different gates and setbacks. Strong repetition, illustrative spacing. | Preserve separate walks and drives. No claim to reproduce a surveyed ditch or plot. |

## Review

See [the review log and release decision](reviews/history.md). Keep Livov, Chmeľová and Sveržov out of the settings above.

## Construction limits

Start from `{template:'g24-end', width:8, depth:13}` in metres, then pass sparse, dated changes with a source through the [resolver](../../../../architecture/resolve.js). The [five plots](../../../../scenes/house-row.js) exercise a 6–8 m width range and 11–15 m depth range. Their settings are deliberately different. No random frequency model selected them.

| Parameter | Supported setting | Dependency |
| --- | --- | --- |
| Plan | Rectangular, width and depth at least 4 m | The upper input limit of 60 m guards the shared builder. It does not make such a house typical. |
| Roof | Rise/run 0.4–1.1, top clip 0–0.45, rise capped at 4.45 m | The overhang continues outside the wall. An unclipped gable can have exposed clay laps. A clip changes the top of the roof only. |
| Front | One to three bays, regular or close, one or two storeys | Two storeys repeat the selected bay count. Transoms are optional. Existing six-light frames keep their own divisions. |
| Loft | Plain, vent pair, single light, rail, twin lights or blank end | Fit the whole group under the rake. A clear height below 42 cm omits the opening. Blank end also suppresses ground-floor openings on the end wall. |
| Finish | Continuous wall, contrasting render or vertical boards above the eave | Use the existing metric grain orientation once. The independent lower wall options are render, roughcast and smooth plaster. |
| Base | 25–90 cm | Recalculate step count, apron and contact height. Below-grade vertices share the grade limit for splash shading. |

These bounds are design choices. The [test observations](../../../../../places/sk/districts/bardejov/evidence/bardejov-district/transfer.json) stayed separate from the decisions. The first group tests three villages. The follow-up also keeps Andrejová, Becherov and Beloveža out of design. No test image supplies a setting for the street.


[Machine-readable selection](evidence.json) · [Model](asset.json) · [Review](review.md)
