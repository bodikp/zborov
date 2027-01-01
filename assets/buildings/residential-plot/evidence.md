# Residential plots · evidence for 2026

[Fixed brief](history/2026/brief.md) · [Development photos](../../../places/sk/districts/bardejov/evidence/bardejov-district/README.md) · [Material examples](../../materials/residential/evidence.md) · [Planting examples](../../vegetation/garden/evidence.md) · [Review](history/2026/reviews/history.md) · [Open the plots](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/property)

## What belongs in the first release

Give an ordinary house a usable front garden, boundary, street edge and service building. Allow a change of material, upper floor or window layout without multiplying house IDs. Keep a house with individual evidence, an incompatible footprint or an exceptional roof separate. Limit this version to the 2026 state. Older years need separate observations.

The [survey](../../../tools/template-survey.mjs) contains 368 development photographs from 62 villages in 121 village, author and date groups. The eleven images in six reserved villages already used in the transfer review remain outside design. The 12 views here link **20 district photographs from 15 villages** (ten Form and ten Detail) and three existing SNP photographs. Additional component precedents appear in the linked finish and planting registers. No Google Street View imagery or photo-derived textures were used for this set.

| Development tag | Photos | Villages | Form photos | Decision |
| --- | ---: | ---: | ---: | --- |
| Gable | 154 | 46 | 115 | Keep the short end facing the road as a family. A clipped tip, boards or a loft light can vary. |
| Eaves | 44 | 27 | 24 | Keep a separate entrance and rhythm for a long frontage. A blind end can abut a garage. |
| Hip | 70 | 33 | 38 | Use a continuous hip with optional upper storey and balcony. |
| Cross wing | 21 | 15 | 17 | Allow a shallow return. Keep deep courts, complex valleys and individually fitted roofs separate. |
| Upper floor | 59 | 30 | 52 | Vary height within the four houses. Retain the earlier upper-floor study as a comparison. |
| Outbuilding | 36 | 26 | 8 | A boarded farm building and a garage cover two kinds of service opening. Uses and layouts remain uncertain. |
| Fence / gate | 95 / 66 | 41 / 35 | 32 / 19 | Keep the construction of a panel independent of how a gate opens. |
| Hedge | 39 | 23 | 14 | Judge shape and coverage. Leave species unknown. |
| Driveway / paving | 40 / 28 | 27 / 19 | 11 / 1 | Keep section width and surface independent. |
| Drainage / verge | 98 / 65 | 42 / 38 | 17 / 9 | Join the route across a grass verge, a grated channel or a ditch. |

Counts overlap and include incidental buildings. An author may return to the same place. No row measures housing prevalence. Do not turn these counts into sampling weights.

## Follow the connections

At [the gate](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/property), change to **Wheel tracks**, **Garden path** and **From above**. All four views use the same 8 × 13 m street gable. The entrance is on the side. Trace the turn at the foot of the steps, the smaller gate and the road edge. The garage has a separate pair of tracks through the broader gate. The fenced area and the verge share these coordinates.

For Zborov, use [SNP](https://zborov-lab.bodikp.chatgpt.site/discovery.html#snp) as a check on those design decisions. The following are **Support** for visible features and **Exclude** for any measured placement. They are three views of one property, all undated.

| SNP record | Locator and observation | What the generic model leaves out |
| --- | --- | --- |
| G7-01 | Above the white fence, a long pale roof with dormer and roof light turns towards the lane. | The long frontage uses mesh and two separate dormers. It has no fitted corner. |
| G7-01-2 | In the court a low garage and a covered bay meet the house roof. Paving runs to the opening. | The side garage meets a blind end and a narrower court. The passage and roof joint need separate evidence. |
| G7-01-3 | At the threshold the paving changes colour beneath a timber porch with a railing and flower boxes. | The side stair tests the route only. Neither its height nor the open canopy follows from this porch. |

## Which parts travel

The following district records are **Support**. Open a view to find its individual photo links and credits. The [English](../../../research/streets/bardejov.md) and [Slovak](../../../research/sk/streets/bardejov.md) registers record dates and originals. Use the listed features as examples only. Property boundaries, colours, dimensions and hidden elevations remain inferred.

| View | Observation and locator | Limit |
| --- | --- | --- |
| At the gate | BJ-FM-523014 shows a small light under a clipped end, BJ-WM-170563189 pale surrounds against worn pink plaster and BJ-WM-16899634 a clipped end above a rail. | The number of windows, setback and timber panels come from separate choices. |
| Wheel tracks | BJ-FM-523014 shows two paved runs meeting the gate. BJ-WM-16899638 shows lighter strips with grass between. | Neither supplies a track gauge or hinge construction. |
| Garden path / Cross wing | BJ-WM-172539927 shows a shallow roof above a projecting bay in front of recessed steps. BJ-WM-41340955 has a roof projection and a band above divided windows. BJ-WM-16878538 has open metal spans with solid posts. | The wing is simplified. The side stair on the default gable tests a different entry. |
| From above / Double garage | BJ-WM-170563153 shows a garage below a balcony and broad and narrow crossings over one channel. BJ-FM-24085 shows a boarded upper wall and brick panels at the side. | No plan, double garage, rear placement or turning measurement is documented. |
| Along the eaves | BJ-WM-172386346 shows paired openings beneath a long eave. BJ-WM-173517296 places blue mesh above a concrete base beside a ditch. | The gate and dormer rhythm are independent estimates. |
| Timber barn | BJ-WM-41338149 shows dark horizontal courses around broad doors. BJ-FM-24085 shows upright boarding high in the gable. | The lower horizontal courses and mixed cladding are missing from the upright version. |
| Upper floor | BJ-WM-61843221 shows the low roof above a broad base. BJ-WM-173535271 shows adjacent hips with different colours and courses. BJ-WM-170563153 shows a projecting balcony. | A combination of separate observations. The material beneath the surface is unknown. |
| Ditch crossing | BJ-WM-170563172 shows the circular mouth beneath a narrow slab at right. BJ-FM-738364 shows wider crossings, grass and asphalt repairs. | The depth, gradient and inner tube are illustrative. No hydraulic assessment. |
| Garage court | BJ-FM-523032 shows red courses running to a dark gutter. Compare G7-01-2 and G7-01-3 above. | Sheet and individual tiles can have similar profiles. |
| Boarded loft | BJ-WM-41340950 shows upright lines in the triangle. BJ-FM-738038 shows paired loft lights. BJ-WM-16868287 shows a hedge above slats. | The tall form, pitch and rear roof remain inferred. |

## Construction contract

The [plan resolver](../../architecture/residential.js) keeps the existing identities. Use a stable ID, family and dimensions in metres. Change only the fields with a reason to vary. A field source must accompany an explicit choice. A precedent in the plan's source list only explains that option. It does not assign its values to an address.

| Family | Template | Default width × depth | Minimum width × depth |
| --- | --- | --- | --- |
| Street gable | `g24-end` | 8 × 13 | 5.4 × 7 |
| Long frontage | `g24-eaves` | 13.6 × 8 | 9 × 5 |
| Hipped roof | `g24-hip` | 11.4 × 9 | 7 × 6 |
| Cross wing | `g24-projection` | 13 × 9 | 11 × 7 |
| Farm building | `equipment` | 8 × 6 | 5.6 × 4 |
| Garage or shed | `single` or `double` | 4.1 or 7 × 6 | 3.4 or 6.4 × 4 |

The upper limit is 22 × 24 m. Width bounds constrain the envelope. The builder still checks openings. The [plot](../../scenes/property.js) reserves a 3.5–12 m setback and 2–8 m verge. Do not stretch an incompatible plot. The [frontage](../../scenes/property-edge.js) checks the returns, sliding pocket and approaches. Choose wire, vertical steel, ornamental rail, timber, horizontal slats or a capped wall. A full drive or two tracks meet a swing or sliding vehicle gate. Both stay closed in the study. A pair of bays requires an additional full-width apron and taper.

```js
import {buildProperty} from './assets/scenes/property.js';
const {group,info}=buildProperty({
  id:'study/example',family:'end',width:8,depth:13,
  values:{bays:3,clip:.24},finishes:{roof:'standing'},
  pattern:'timber',plant:'bank',tracks:true
},library);
```

The [six recipes](../../scenes/property-studies.js) have no map or address IDs. Use the same model for the still, orbit and [village renderer](https://zborov-lab.bodikp.chatgpt.site/production.html#property). The latter places one temporary model on the existing Lab inspection site. The surrounding land and camera controls differ. A lighting, camera or detail change must never select a different building or plant. The visitor map and automatic selector remain separate.
