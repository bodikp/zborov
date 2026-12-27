---
revision: null
achieved:
  accuracy: null
  realism: null
  coverage: null
---

# Rákóczi manor · Rákociho kaštieľ · 1910

[Brief and decisions](brief.md) · [Evidence](evidence.json)

Working base a3898ea. Reviewed the isolated meshes in five passes using the Lab software renderer. The final study including the court has 62,687 triangles across ten material batches. All poses are estimates in a local frame. Neither the early ground level nor the parcel transform has been surveyed.

- [RK-01](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/RK-01) initially clipped the arch. Reframed the view, moved the four upper openings away from the blank corner pier and added the round relief and roof finial. The range still appears longer between the arch and the inner corner than in the original. The balustrade looks low.
- [R04](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/R04) showed too few bays west of the gate. Extended that end by two bays and turned the paired towers towards the range. Both crowns remain visible. The nearer tower still hides too much of the centre gable. Ignore tree cover and figures.
- [K25](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/K25) exposed the missing step below the balustrade. Added a coursed return and provisional ground fall. The terrace is still shallower and the far roof less steep than on the card. RK-08 repeats this view.

Next, rectify LM-004 against surviving church corners and check the resulting span against an independent estate survey. Keep the c. 1910 state isolated until then. R13 shows ruined walls in 1944. R14 and the conflicting clearance accounts cannot resolve their survival in 1955.

### Camera and building review from de33f7c

Compared the three original frames with the starting Lab renders, then inspected successive software and Cycles renders of the same study mesh. LM-004 gives approximately 51 units of tower width and 117 between centres for 158 across the nave in the digitised drawing. Using the 15.8 m modern nave as a scale prior gave initial estimates of 5.1 m and 11.7 m. The model uses 5.2 m and 11.2 m. The partial hatching constrains the junction at one tower. It cannot settle the estate length. The ground fall, rear return and local pose still need a surveyed tie.

| Frame | Fit marks · mean | Reserved marks · mean | Visual comparison |
| --- | --- | --- | --- |
| [RK-01](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/RK-01) | 12 · 0.87% | 6 · 1.15% | Narrowed the chimney pair, enlarged and projected the round pavilion, moved the hip breaks and raised the rail. The four sashes track the photo. Two openings read strongly on the pavilion where one dominates the print. The arch is too bright against the empty ground. |
| [R04](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/R04) | 14 · 0.93% | 6 · 1.15% | The first render hid the centre gable. The setback exposes the door and gable. Rounded the lanterns, separated two lights and brought the dormers forward after the first Cycles comparison. The near cap is still high. The tree hides the physical seam. |
| [K25](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/K25) | 13 · 1.70% | 7 · 1.60% | Deepened the terrace return and checked the gate beneath the pier. The far crown and main ridge project low, and the far chimney remains left of the mark. The low-resolution print leaves the outer wall uncertain. |

Errors are percentages of image width as described in [Checking a camera](../../../../../../../../.agents/skills/calibrate-camera/references/heritage.md). All three images informed proportions. The reserved points test projection within each image. RK-08 duplicates K25. The isolated mesh has 61,093 triangles in 11 batches with ground. Check the garden end against an independently dated plan before changing the parcel or inferring ruins for 1955.
