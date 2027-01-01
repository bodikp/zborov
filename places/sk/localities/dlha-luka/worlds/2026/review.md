---
revision: "1447e44"
achieved:
  accuracy: 1
  realism: 1
  coverage: 1
---

# Dlhá Lúka · street review

[Target](target.md) · [World](world.json) · [Evidence](evidence.json) · [Asset needs](asset-needs.md) · [Survey and exclusions](../../README.md)

The independent reviewer `visit_review` used Visit judge v2, first at bd7f2c4 and returning at 1447e44. The first assessment was A1/R1/C1. The return covered six afternoon stations and the overview in the standalone WebGL visit, plus four diagnostic camera positions. The gate was recaptured at 1447e44. The other frames are from 148c2ed, identical except for the gate station. The reviewer inspected frames before the references and earlier results. The street views and aerial informed construction. No camera was fitted or held out.

## Spring and church verges

Builder check of `6dbdd0f5` against `fb868813`. Use [Mineralna-01 and Kostolna-01](cameras.json) at 600 pixels wide in the Lab world viewer. Offline Chromium used full WebGL with reduced motion. Both [Freemap photos](evidence.json) informed the change. The four independent image marks at each station still miss by a mean 26.7 px at the spring and 34.1 px on Kostolná. Use these provisional matches for broad comparisons only.

At the spring the former tall green foreground now breaks into shorter dry tufts. The photograph still has more exposed ground at the right. The hedge converges too soon and the background roofs have the wrong proportions. On Kostolná the verge at the left is a little shorter. The paving and curb remain unnaturally uniform and the pole crosses the tower. Check the [placement needs](asset-needs.md#street-edges-and-planting) from another position. These two stills leave the existing route assessment unchanged.

Independent stills check by `four_town_eyes` (Codex, Visit judge v2, first review of this change). Keep the shorter, mixed turf near the spring. The second colour pass at `34be7407` barely changes the comparison. The even strip along the paving and the stripe on Kostolná still look planted in straight bands. Check fence and pole offsets from a second angle before moving either.

## Findings

**Accuracy 1.** At `#tower` the ochre shop, vertical sign, belfry above the left roof and pink flat roof opposite now agree broadly with DL-FM-511738. Wires, verge width and distant roofs differ. At spring way 70825895 the hedge and birches improve the approach against DL-FM-409444 and DL-FM-511745. Glazing, entrance and canopy remain uncertain. The [church review](../../landmarks/anna/2026/review.md) leaves the western extension and spire height open.

**Realism 1.** From Pánska the channel reads as a narrow strip across grass. Angular leaves stand out at the stop. Preserve the distinct masonry posts, gates, drainage and recessed openings on Kostolná. On the return towards the junction, paving meets a blank wall beside a rectangular grass patch. The shop canopy intersects the sign.

**Coverage 1.** The marker now identifies Dlhá from the path. The tower is hard to find before the turn. The final station frames both gateposts, the path and entrance. From above the roads, river and canopy trace the valley, with sparse cover beside the bridge compared with MP-167. Sampled gates and yards vary at 70824985 and 993213744. The overview cannot establish parcel completeness. The one L3 church and 1,029 L1 assignments include the shared pavilion, footbridge and ordinary building families. See the survey for counts, uncertain uses and selection limits.

To repeat the diagnostics in the local east/up/south frame use a 55° vertical field at 870 × 500. Aim from (144, 4.27, −563) towards (131, 4.4, −576) for Minerálna, (174, 2.9, −456) towards (183, 3.75, −455) in the north, (204, −10.89, 981) towards (195, −10, 981) in the south and (−21, 4, −33.5) towards (−13, 3, −4) for the return.

## Builder checks and limits

Open `dlha-luka.html#panska`. Run `node --test tests/dlha-luka.test.js tests/visitor-places.test.js`. The walker samples both directions of the 304.5 m route every 15 cm or less. Tests check height changes, sight lines at 0.4 and 1.55 m, support under the six stops, deck clearance and return to the same house and tree assets after moving away. The street controls constrain movement to the route corridor. A programmed centreline walk and stills leave unguided continuous navigation open.

The survey supplies 13,459 filtered canopy candidates. Six inferred pavilion birches and eight bank trees bring the total to 13,473. Each uses a stable library specimen rooted on the emitted terrain. Species, size and position are estimates. Far crowns still appear flatter.

Follow-up after the scored review moved the sign clear of the awning, removed the conflicting driveway and verge at 70825887 and added shared bank plants near the bridge. These changes have no independent rescore. Keep the A2/R2/C2 goal and through-walk acceptance open pending continuous inspection, current crossing and church access evidence, dated side and reverse views and wider parcel checks.

## Focused builder recheck · b845571

In the Chromium software WebGL visit, compare afternoon views at 870 × 500 and a 55° vertical field. From (157.5, −3.5, 18.1) look towards (158, −6, 4) and (157, −6, 33). Compared with 8478e72, the former flat strip now has a varying gravel edge and a visible downstream drop. The pale band across the drop remains abrupt. The water surface uses the shared ripple material and has no flow simulation. Bank planting still looks sparse beyond the span.

From (169, −3.55, 18.5) look at (135, −3.8, 17). Both rails lead to the paved path. From (−30, 4, −68) look towards (−43, 6, −91). Previously the right fence ran across the pavement into Hlavná. The boundary now turns behind the pavement and the opening frames the path between two planted edges. Compare the local [survey observations](../../README.md#pánska-and-the-churchyard). The diagnostic cameras were for inspection only.

Run `node --test tests/dlha-luka.test.js tests/visitor-flight.test.js`. Rays check the deck and paving joins at the centre and 60 cm either side. The gate test checks the boundary against road, pavement and approach. The keyboard test enters once and uses forward and turn inputs at a simulated 20 Hz to reach the gate and return. The largest observed vertical step was 4.9 cm. It follows known directions and cannot establish unaided orientation, actual frame rates or current passage. The scores above remain attached to the earlier independent review.

## Builder recheck · grounded walk

At e5b1174 the standalone Chromium WebGL afternoon visit at 900 × 540 shows the western end of the zebra meeting the pavement at #crossing. All six stops and the overview loaded. The stop sign remains partly behind foliage and the belfry is still difficult to find from #kostolna. Compared with 83a7d39 at the same southern viewpoint (204, −10.89, 981) looking at (195, −10, 981), the dark gap below the approach to the house is gone. At the spring the hedge meets the grass. The shared weathering now reaches the streamed roof material. Bright sheet roofs still look uniform at street distance.

Run `node --test tests/dlha-luka.test.js tests/architectural-detail.test.js`. Before the fix 92 of 135 gate reference points were over 20 cm above the terrain. All now agree with the rendered ground within 1 mm. This checks layout origins only. Four of 1,228 centreline samples missed hard surfaces at the western verge of way 1468574906. All now hit within 2 mm of the walker's support. A separate simulated 20 Hz forward and turn traversal using the composed surfaces reached the gate and returned to Pánska with a maximum vertical step of 5.3 cm. This leaves current public access and unaided wayfinding open. The independent scores above remain unchanged.

The southern edge follow-up used the same visitor with a diagnostic camera at (3, 55, 1340) facing (57, −6, 1268). The long blue roof now sits beside a continuous service drive. MP-167 shows a wider pale apron and an offset west wall. The L1 rectangle misses both details. A stream appears over the primary road in the distance and some paving breaks up at this height. Check the grade separation and depth precision before accepting the wider backdrop. The [survey report](../../README.md#l1-assembly) records the frame selection and potential rectangle conflicts.

## Follow-up on the Kostolná approach

[Camera Kostolna-01](cameras.json) uses [DL-FM-511738](https://www.freemap.sk/#map=17/49.331394/21.292793&layers=X~I&show=gallery-viewer/511738), photographed on 23 July 2023. The seven controls on the tower, shop and opposite terrace average 7.4 px error on the 600 × 450 frame. The four separate checks average 34.1 px. The worst misses by 84.7 px. The position is provisional.

In the assembled geometry view, the shop roof cuts across the lower tower and the pink corner building sits near the right edge as in the photograph. The nearest utility pole obscures the tower instead of clearing it on the right. The verge beside the pavement looks wider and the roofs at the bend form a row of pale gables where the photo shows broad red slopes. Check the pole station, shop setback and roof directions against another street angle before changing them. This comparison tests placement. It leaves the previous scores, current occupancy and lighting assessment unchanged.

## Follow-up at the Minerálna spring

[Camera Mineralna-01](cameras.json) uses [DL-FM-409444](https://www.freemap.sk/#map=17/49.336243/21.294964&layers=X~I&show=gallery-viewer/409444), photographed on 9 July 2022. Seven roof and post controls average 4.5 px error in a 600 × 400 frame. Two approximate birch bases and two eaves on the possible counterpart at way 70825794 average 26.7 px. Their identities are uncertain.

The geometry render puts the blue eaves above the approach, but the hedge turns too far left. The broad opening and rectangular glazing miss the cream frame and clipped upper corners. The low pitched house to the right fails to reproduce the taller flat roof in the photograph. Confirm the parcel and number of storeys before changing a template. The software view omits the visitor tree layer, so the birch checks use positions only. People, playground equipment and weather are outside this placement check.

## Shared frontage check · 2026

Compared with `51a60c33` in full WebGL at 520 px. At way 70825350 the old walk ran beside the garage and both strips ended over three metres short of the road. The wide opening now leads to the garage. The narrower one lines up with the steps. The fence line and building stayed fixed. The change in paving colour across the gate is still conspicuous.

Reproduce the overview and inside view with `node tools/compare-assembly.mjs exports/check dlha-luka house --webgl --full --width=520 --pose='[-29,11,-79,-10,1,-68,50]'` and a separate label with `[-15.8,2.42,-74.9,-11.6,1.4,-68,63]`. The side entrance check uses `[10,9.9,15,22,0.3,24,51]`. These are inspection poses. [Kostolna-01](cameras.json) and [the 2023 photo](https://www.freemap.sk/#map=17/49.331394/21.292793&layers=X~I&show=gallery-viewer/511738) show the wider street. They cannot resolve individual garage gates.

Run `node tools/compare-assembly.mjs exports/check dlha-luka --frontages` for the current exceptions. The 135 fence lines include 114 with fitted road edges. Of the 228 crossing endpoints on these lines, 16 previously missed or overshot the modeled road edge by more than 25 cm. All now fall within 8 cm of that edge. This measures the internal fit to the road centreline and assigned width.

Of 123 previous walks, 67 had paving triangle centres more than 3 cm inside a modeled footprint. The shared builder retained the other 56, rerouted 55 and added one. The same sample found no intrusions on the 112 current walks or 17 connected garage drives. Of 23 unresolved walks, 12 are obstructed, three exceed the reach limit, three have insufficient setback, four have no modeled door and one has only a vehicle entrance. One garage approach is obstructed. Gate positions inferred from templates still need street evidence. The public route and scores remain unchanged.

Independent focused review of both 70825350 views recommended keeping the change. No new obstruction or floating edge was apparent. The broad, uniform verge still looks sparse beside the more enclosed and planted frontage visible in 2023.

### Residential approaches

[Focused check of cd804869 against c42ff0ea](../../../../../../docs/experiments/residential-approaches/README.md). The shared stair and path fit connects 70825285. It keeps all 112 previously connected walks and 17 drives. A trial moved 12 blocked doors down by 36–91 cm. The retained build keeps those thresholds and leaves 22 walks and one drive unresolved.

In [Kostolna-01](cameras.json) and the reverse view, replacing the slab grid on part of way 436930810 gives a closer match to the continuous footway in [DL-FM-511738](evidence.json). Across the road, the gate and the tree shade survive. In the garden view, the fence still sits on the ground. Independent reviewer residential_eyes also found the verge too continuous and the far skyline too open. Check the wire fence, scrub, crossing wires and wooded rise against another view. The July 2023 image does not establish all 2026 conditions. Scores unchanged.

## L1 access · MP-167

44 plots accepted access changes from 103 proposals. Walks and drives share a single opening at 70825186 and 70825588. Two proposals (70825268 and 80058916) were withheld after aerial inspection near (−61,−356). Compare the placement against the grey paving beside each house. The same 130 of 153 entrances connect. Of the remaining 23, 13 are obstructed, four lack doors, three are too far, two have short setbacks and one permits vehicles only. The fresh comparison split evenly. The quieter road still needs better evidence on paired tracks.

[Local profile](frontage.json) · [Access proposals](access.json) · [Aerial comparisons and limitations](../../../../../../docs/experiments/numeric-town/README.md). These changes concern inferred layout only. World scores have not been reassessed.

## Shared L1 property assembly

All 1,030 L1 footprints resolve through the shared generator. The dedicated church stays separate. Existing entrances stayed at 130/153. Another 186 of 322 yard connections fitted. Independent MP-167 review prompted a shorter approach at 70825135 and driveway clearance fixes. The rear wing at 70825759 remains unrepresented and some eastern drives cross apparent grass.

See the [generated plans](properties.json) and [assembly audit](../../../../../../docs/experiments/numeric-town/README.md) for the counting method and comparison locations. This checks layout and leaves the world scores unchanged.

## Shared street assembly

The shared plan resolves all 148 survey lines, including ten waterways and the separately built footbridge. The established crossing, surveyed walk finish, channel, stop and bridge approaches retain their local fits. The first pass added 742 m of inferred sidewalk along Hlavná. [MP-167](../../../../../../research/maps/README.md) near the church and cemetery shows a grass verge and private approaches on that side. The [frontage observations](frontage.json) suppress that extra pavement on 378311566 and 493715981. Keep checking the long intervening stretch for short links. The mapped paths remain in place. The approach network still connects 130 of 153 entries.

### Walking-height street review

Hlavná keeps the measured crossing and grass opposite the walk. Way 57744261 retains its wide grassy bank. On the independent bend at 57744268, the road texture now varies across the lane and the drain meets the kerb without a green seam. MP-167 shows an unmarked bend with interrupted verges and private entries. The rendered openings still have unusually straight edges. All 130 connected approaches remain intact and the same 23 are unresolved. See the [inspection poses and checks](../../../../../../docs/experiments/numeric-town/README.md#walking-height-street-finishes).

### Property entrances and landscaping

On Hlavná the wide grass strip remains open by the crossing. On the separate 57744268 bend, stepped kerb ends now ramp down to both drain grates, wheel wear distinguishes the wider entry, and low plants sit between the openings. The scale of the paired entrances and the rectangular lawn margins remain estimates. MP-167 shows an unmarked, irregular edge with private approaches. A thin pale wedge still shows on the model road in front of the timber gate.

The fitted plots gained 220 low beds. An earlier proposal overlapped a tree near 70825135. The final placement clears trunks and gate crossings. The 22 walks and one garage still lack connections. See the [poses and aerial locations](../../../../../../docs/experiments/numeric-town/README.md#property-entrances-and-landscaping).
