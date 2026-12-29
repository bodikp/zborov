---
revision: "1447e44"
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
---

# Dlhá Lúka · street review

[Target](target.md) · [World](world.json) · [Evidence](evidence.json) · [Asset needs](asset-needs.md) · [Survey and exclusions](../../../../places/sk/localities/dlha-luka/README.md)

The independent reviewer `visit_review` used Visit judge v2, first at bd7f2c4 and returning at 1447e44. The first assessment was A1/R1/C1. The return covered six afternoon stations and the overview in the standalone WebGL visit, plus four diagnostic camera positions. The gate was recaptured at 1447e44. The other frames are from 148c2ed, identical except for the gate station. The reviewer inspected frames before the references and earlier results. The street views and aerial informed construction. No camera was fitted or held out.

## Findings

**Accuracy 1.** At `#tower` the ochre shop, vertical sign, belfry above the left roof and pink flat roof opposite now agree broadly with DL-FM-511738. Wires, verge width and distant roofs differ. At spring way 70825895 the hedge and birches improve the approach against DL-FM-409444 and DL-FM-511745. Glazing, entrance and canopy remain uncertain. The [church review](../../../../places/sk/localities/dlha-luka/landmarks/anna/2026/review.md) leaves the western extension and spire height open.

**Realism 1.** From Pánska the channel reads as a narrow strip across grass. Angular leaves stand out at the stop. Preserve the distinct masonry posts, gates, drainage and recessed openings on Kostolná. On the return towards the junction, paving meets a blank wall beside a rectangular grass patch. The shop canopy intersects the sign.

**Coverage 1.** The marker now identifies Dlhá from the path. The tower is hard to find before the turn. The final station frames both gateposts, the path and entrance. From above the roads, river and canopy trace the valley, with sparse cover beside the bridge compared with MP-167. Sampled gates and yards vary at 70824985 and 993213744. The overview cannot establish parcel completeness. The one L3 church and 1,029 L1 assignments include the shared pavilion, footbridge and ordinary building families. See the survey for counts, uncertain uses and selection limits.

To repeat the diagnostics in the local east/up/south frame use a 55° vertical field at 870 × 500. Aim from (144, 4.27, −563) towards (131, 4.4, −576) for Minerálna, (174, 2.9, −456) towards (183, 3.75, −455) in the north, (204, −10.89, 981) towards (195, −10, 981) in the south and (−21, 4, −33.5) towards (−13, 3, −4) for the return.

## Builder checks and limits

Open `dlha-luka.html#panska`. Run `node --test tests/dlha-luka.test.js tests/visitor-places.test.js`. The walker samples both directions of the 304.5 m route every 15 cm or less. Tests check height changes, sight lines at 0.4 and 1.55 m, support under the six stops, deck clearance and return to the same house and tree assets after moving away. The street controls constrain movement to the route corridor. A programmed centreline walk and stills leave unguided continuous navigation open.

The survey supplies 13,459 filtered canopy candidates. Six inferred pavilion birches and eight bank trees bring the total to 13,473. Each uses a stable library specimen rooted on the emitted terrain. Species, size and position are estimates. Far crowns still appear flatter.

Follow-up after the scored review moved the sign clear of the awning, removed the conflicting driveway and verge at 70825887 and added shared bank plants near the bridge. These changes have no independent rescore. Keep the A2/R2/C2 goal and through-walk acceptance open pending continuous inspection, current crossing and church access evidence, dated side and reverse views and wider parcel checks.

## Focused builder recheck · b845571

In the Chromium software WebGL visit, compare afternoon views at 870 × 500 and a 55° vertical field. From (157.5, −3.5, 18.1) look towards (158, −6, 4) and (157, −6, 33). Compared with 8478e72, the former flat strip now has a varying gravel edge and a visible downstream drop. The pale band across the drop remains abrupt. The water surface uses the shared ripple material and has no flow simulation. Bank planting still looks sparse beyond the span.

From (169, −3.55, 18.5) look at (135, −3.8, 17). Both rails lead to the paved path. From (−30, 4, −68) look towards (−43, 6, −91). Previously the right fence ran across the pavement into Hlavná. The boundary now turns behind the pavement and the opening frames the path between two planted edges. Compare the local [survey observations](../../../../places/sk/localities/dlha-luka/README.md#pánska-and-the-churchyard). The diagnostic cameras were for inspection only.

Run `node --test tests/dlha-luka.test.js tests/visitor-flight.test.js`. Rays check the deck and paving joins at the centre and 60 cm either side. The gate test checks the boundary against road, pavement and approach. The keyboard test enters once and uses forward and turn inputs at a simulated 20 Hz to reach the gate and return. The largest observed vertical step was 4.9 cm. It follows known directions and cannot establish unaided orientation, actual frame rates or current passage. The scores above remain attached to the earlier independent review.
