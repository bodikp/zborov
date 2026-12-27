---
revision: null
achieved:
  accuracy: null
  realism: null
  coverage: null
---

# St Margaret · Kostol sv. Margity Antiochijskej · 2000+

[Brief and decisions](brief.md) · [Evidence](evidence.json)

**[Rounds 6–15 from `0b7dffa`](reviews/parish-rounds-6-15.md).** The tower in M03 rose to Partial for realism in Cycles. It retains Partial in WebGL. Closing the roof return removed the extra triangle, though the turret still stands too high above the eave. Keep the measured plan. M02 still obscures the annex in both outputs. Inside, only the chandelier reaches Partial realism in either output. The ceiling mount now closes against the vault and the ribs meet the chancel reveals. The repeating pews and carved margins, rigid figures and cloudy glass around the central door stile remain conspicuous. Check the silhouette of the lower brasswork in LM-155 as well as the estimated LM-154 crop.

**[Five rounds from `ce6f755`](reviews/parish-iterations.md).** The live LM-154 chandelier improved to Partial realism, joining the Cycles chandelier and live M03. All other church outputs still fail realism. The new gestures and crucifix are clearer. Repeated altar figures and dark panes still stand out. Resemblance is Partial except for M02, with LM-154 limited to shape. The nearer M02 trial earns Partial by exposing the annex but hides the tower’s side. Keep both stations and check a measured elevation before rescaling either building.

**2000+ reassessment of `75963a3`.** An independent reviewer rechecked the same WebGL and Cycles frames. LM-153 and LM-155 show part of the 2011 layout correctly, but the altar panels, repeated figures, vault ribs and opaque door glass still differ. LM-154 is Partial for shape only. The live M03 tower and Cycles LM-154 fixture are the two Partial realism results. M02 fails resemblance in both outputs. Check the camera against the visible south wing before revising the footprint. See the [results for all 18 outputs](reviews/parish-judgment.md).

**Parish pass based on `c664850`.** Read the [independent review](reviews/parish-judgment.md) for the [judge v1](../../../../../../../../.agents/skills/reconstruct-landmark/SKILL.md) verdicts, camera checks and next tests. The reviewer inspected the WebGL and path-traced views separately. None passed photographic realism.

Compared the nave, vestibule and chandelier against the 2011 photographs and the three church exteriors against the municipal views. Replaced the shallow altar, plain entry and seating with stepped tiers, stone returns, glazed inner doors and open pew ends. The estimated LM-154 now frames a two-tier fixture. In LM-155 a second inspection against LM-MARG-30 identified a misplaced child. Moved the child to the viewer’s left and raised it. Retained ordinary lighting and excluded flash. The carving, glass and vault still look synthetic. The photographed arrangement is in scope even if the fittings later changed.

M02 still fits 20 tower points at 1.14% while the chapel eave projects about 212 pixels left and 118 pixels low at 768 × 1024. Forcing a joint fit produced an implausible underground station. Preserved the mapped separation and exposed the disagreement in the shared view. M03 shows clearer opening depth but too many roof breaks. The [aerial check](reviews/parish-survey.md) also weakened slightly. Seek a measured section and a dated reverse view.

**Shared finish pass based on `e1c9fe5`.** Compared M02 and M03 over three surface and lighting passes. Rechecked the visible upper stages in M01, excluding the occluded base. The upper block now meets the sides and entry across the full 8.5 m width. A faint line remains in close views. Reducing the sky fill separates the M03 return from the lit entrance. The lower stain remains fainter than in the photograph. The photographed turret, buttress offsets and portal depth are still more complex. Rebuilt the isolated daylight map and verified both survey exports against the original roof samples. See the [shared tests](../../../../../../../../assets/materials/architectural-finishes/versions/base/surface-review.md).

Compared the renders before and after the modern changes based on `7834dad` by eye. Used the full frames with Cycles lighting, the church door open and both buildings visible for M01. Percentages are mean control point errors divided by image width. The municipal views have no verified capture year.

| Camera | Observations, changes and remaining differences |
| --- | --- |
| [M02](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M02) · 20 points · 1.14% | The round entry now has a stepped moulding and split pediment below four pointed openings. The fourth horizontal band has gone. The diagonal supports frame the door and the low red roof is visible beyond the right one. Upper louvres still look wide and dark. The clock face and finial are simplified. Ignore the foreground cross, pier and fence. |
| [M03](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M03) · 21 points · 1.28% | Removed the false lower openings on the side. The alternating corner stones, metal weather caps, triangular clock gables and spire vents now continue around the corner. A faint line still crosses the front. The shaded face is too bright, the ridge turret sits low and the north return is approximate. |
| [M01](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M01) · Partial · 26 points · 2.29% | A tower-only fit gave 0.89% but made the foreground chapel much too small. Refit with eight chapel points at the separate mapped position. The occlusion is closer. The spire tip projects low and the nave roof angle and turret setback still differ. Exclude wires, foliage, boundary and concealed walls. |

LM-MARG-05 stayed outside the fit. This 2011 street view supports the light main spire and separation of lantern and turret. LM-MARG-06 and LM-MARG-31 show the low entrance beside the projecting bay. An initial [aerial check](reviews/parish-survey.md) deteriorated until these wings were added. The rear junctions, clock artwork and modern interior remain provisional. Obtain the drawings listed by LM-MARG-20 and a dated view of the north side next.
