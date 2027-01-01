# KE-FM-335215 · Bell chamber · Development review

**The floor frame turns the wrong way in both views.** In the Freemap photo the forward steel sill runs from the left joint across the whole foreground, descending slightly to the right. A second member crosses the bottom left. In both renders a rail rises steeply from the bottom edge toward the right foot. The left foreground joint and much of the surrounding ironwork disappear. This changes the space beneath the bells and the apparent supports, even though the bell pair is recognizable.

Reviewer **Codex bellframe2**, independent camera reviewer, Landmark judge v2. First exposure to this camera assignment, no previous verdicts or earlier renders consulted. One interior fit view of St Elisabeth, Košice, for the 2026 visitor geometry target. Inspected both full unmarked outputs at 1050 × 700, WebGL then Cycles clay, and the full 1200 × 800 [Freemap photo 335215](https://www.freemap.sk/#map=17/48.720387/21.257877&layers=X~I&show=gallery-viewer/335215), Juraj Zermegh, 2021-09-01, CC BY-SA 4.0. Watermark ignored. R2 mesh `2365965f6d2c637d3ecfe38a3772ea8b316ffc722a59101154475c28d4218286`, stations `68bd75407666c930f93e611013d676640e54e9e94fd3ad1660cee00692c47be5`. No whole-asset assessment.

| Scope | Target A/R/C | WebGL A/R/C | Cycles A/R/C | Resemblance in both |
| --- | --- | --- | --- | --- |
| Camera | 2/null/3 | 1/null/2 | 1/null/2 | Fail · floor and bracing |
| T02 | 2/null/3 | 1/null/2 | 1/null/2 | Fail · wrong support layout and incomplete chamber |
| T03 | 2/null/3 | 1/null/2 | 1/null/2 | Partial · pair present, operating lines incomplete |

Realism deferred throughout. Instance results below apply separately to both outputs. A1 applies only to joint fittings, crown detail and linkage fittings as a target exception. A missing visible part fails even at A1. WebGL shows the plate blocks and gives a clearer view inside the bells. Cycles shows the floor rails and the separation of the rear braces more clearly. The disputed silhouettes and intersections agree between engines.

## Registration

Both tests fail the 0.5% mean and 1% maximum limits on original width. Eight controls, all on the bells, give 1.068% mean and 2.073% maximum. The larger bell's left rim projects at (532,339) against (519,360), a 24.88 px miss. Three withheld marks on this same image give 5.658% mean and 14.232% maximum. The upper-left and lower-right clapper tips miss by 8.34 and 24.56 px respectively. The far frame foot projects at (696,585) against (864,618), 170.78 px off. These marks provide no independent view.

The eye at Y 35.612 m is only 0.877 m above the registered foot at Y 34.735 m. The visitor floor level relative to that foot remains uncertain. A fixed-pose projection with the nominal 15 mm lens field of 77.32° vertically in place of 83.61° moves the foot only to (708,609) and raises mean control error from 12.81 to 29.46 px. Lens angle alone cannot explain this miss. Verify the identity of that foot against the rear corner, then test station height and yaw against both sill directions and window jambs. Compare the frame joints against KE-WM-57758781 before relocating the shared bells.

## Visible instances

- **T02 · Floor and ironwork, major, A1/C2.** The photo shows a rear rectangle with low crossing ties, boards, broad feet, a left pair of uprights and diagonals and a dominant right crossing. Only the right crossing and a rough perimeter survive clearly. An extra diagonal cuts over the smaller bell's shoulder. The rear braces form repeated slender triangles. The missing low ties and left foreground assembly fail. Some foot and upper joint plates are plausible at A1/C2 for fittings. The near left gusset is missing. A definite floor opening and its depth cannot be established through the lower crop, so both stay open.
- **T02 · Chamber, A1/C2.** Overhead timber runs are present. The two main tall openings and sliver at left read as shallow grids. The photographed deep splays, open shutter leaves and arched rear recess are lost. A conspicuous ladder covers the left light where the original has a clear shaft of light. Its actual position needs the reverse angle.
- **T03 · Upper left bell, A2/C3 for exposed body and clapper.** Preserve its higher mouth, oblique flare and projecting clapper. The overlying diagonal masks the upper profile. **Lower right bell, A2/C3 for body, A1/C3 for clapper.** Keep the broader lip and lower hang. Its tip is about 21 px high and 12 px right. Both crown and axle attachments remain partly hidden. The overhead members suggest yokes at A1/C2, with the individual pivots and fine crown treatment open.
- **T03 · Operating gear, major, A1/C1.** The central hanging line crosses the larger bell in both outputs. The second line to the right, descending to a loop on the boards, is missing and fails. The overhead arm and pulley connections are unresolved. The photo alone does not securely assign each line to a bell.
