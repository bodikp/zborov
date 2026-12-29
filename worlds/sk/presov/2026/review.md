---
revision: null
achieved:
  accuracy: null
  realism: null
  coverage: null
---

# Prešov · Hlavná 2026 · Assembly checks

[Free visit](https://zborov-lab.bodikp.chatgpt.site/presov-visit.html#neptune) · [Target](target.md) · [Implementation](world.json) · [Evidence](evidence.json) · [Open asset needs](asset-needs.md)

Whole-world levels remain open. The independent assessment below covers ordinary streets and public context only. The existing [guided walk](https://zborov-lab.bodikp.chatgpt.site/presov.html#walk) retains its level plaza and original crossing for repeat comparisons.

The [502 m itinerary](../../../../apps/visitor/presov-path.js) circles Neptune, takes the gap in the rail, passes the south porch and west tower, visits both sides of Holy Trinity, returns between the churches and crosses opposite Metodova. Follow the pavement around the planted strip to the museum. Start anywhere using the eleven numbered destinations. The map stays north-up.

The first park alignment ran into the rail end near (32,54) and furniture near (41,91). On the east pavement the direct line from the new crossing to 82 ran through a planted border. The route now goes around those obstacles. The [regression test](../../../../tests/presov-visit.test.js) drives the same movement code both ways with short steps and checks ground against triangle intersections at all stops. Computer clearance does not establish accessibility or human wayfinding. The surface index assumes one ground level per horizontal location and stops at the survey boundary. It does not simulate stairs inside buildings or access through private passages.

The [survey](../../../../places/sk/localities/presov/survey.md) improved the crossing and grade. Street views retain simplified shop windows, repeated fronts and provisional thresholds. Check the far end of the carriage passage, planting and the upper outline of the school during a reverse walk. The free camera uses sky reflections for travel. The photo study retains its local reflection probes. No device performance target, new independent photo fit or level 3 judgment is claimed.

## Neptune lawn

Builder check of `6dbdd0f5` against `fb868813`. In the Lab world viewer use full WebGL at 560 × 364, reduced motion. The two free poses below give eye XYZ, target XYZ and vertical field of view. [PO-WM-54553132](https://commons.wikimedia.org/?curid=54553132) informed the grass height and roughness. It shows a different angle in 2011. The stress pattern is an estimate.

- `PO-park [37.6,1.135776,87.78,49.7,1.3,86.61,52]` shows shorter grass and a thinner fringe around the stone apron. The first trial overdid the bare soil. Retaining some green in dry turf helps. A pale strip persists beyond the rim.
- `PO-path [35.3,0.907040,59.7,47.8,1.05,80,52]` looks across the lawn from the promenade. Tufts around the bin are shorter, but distant clumps still form rows. The curb itself is barely visible. Check it on foot before changing the [park edge](asset-needs.md#park-approach-and-fountain).

Independent stills check by `four_town_eyes` (Codex, Visit judge v2, first review of this change). Keep the shorter fringe and the revised colour. In the same two poses at `34be7407`, with light and planting fixed, rusty flecks blend into olive grass under the left side of the apron and beside the bin. The repeated rows beyond the bin are still visible. Test clump spacing there with the colour held fixed.

## Street-level pass

From the [crossing](https://zborov-lab.bodikp.chatgpt.site/presov-visit.html#crossing), the original opening through Sedria showed sky at pavement height. The free visit now carries the piers over the vault and places a distant frontage beyond the returns. The sightline test starts five metres outside the mouth and looks down the passage at eye height. The distant frontage gives depth only. Its orientation, height and windows are inferred. The mapped through route remains open under the arch.

Looking north from [No. 82](https://zborov-lab.bodikp.chatgpt.site/presov-visit.html#east), the shop windows originally read as flat dark panels. At 80, 80A, 82 and 84 the walk adds glass in front of shallow displays and blinds. Elsewhere the shared shop fronts gain stall risers, threshold grates and occasional hanging signs. Stock, sign designs, pipe fittings and weathering are illustrative. The opening centres still come from the earlier study. Current tenants and interiors remain unverified.

The entrance views use a smaller shadow region around the fountain, four church doors and the museum. Compare both sides of the ten-metre transition while moving, especially the distant row when turning away from the doors. Touch-first screens request a 2048-square shadow map instead of 4096. Browser emulation cannot establish frame pacing on a phone. The fixed-camera gallery remains a separate baseline.

## Ordinary fronts and infill

Builder checks for the [surveyed visit](../../../../places/sk/localities/presov/survey.md#street-walls-and-roof-profiles). At (−33, −0.7) looking west towards (−50, −6), the old infill between 87 and 91 presented its blank back to Hlavná and projected across the pavement. The replacement faces the street, shares the two end joints and has paving at its base. From (−40, 2) the west row now has shop interiors visible through the glazing, set-back upper windows and individual cornice heights. The school has a windowed return into the gap. At (31.1, 49.2) looking southwest, the high block and lower neighbouring roof separate at the bend.

The [walk test](../../../../tests/presov-visit.test.js) follows the west pavement 1.6 m from the fronts from 81 to 91 and back. It checks the split in the southern row, a northward sightline, the openings above 84 and the full original itinerary. A walkable strip does not establish every doorstep height. The reverse views and classroom window spacing still need current street photographs. The shops reuse the townhouse display cases and suggest different premises without identifying tenants. No landmark or world score changes.

## Visit judge v2 · 8e14e15 · ordinary streets and public context

Independent reviewer `visit_judge`, first viewing, with no prior exposure to the implementation, references or outputs. The judge inspected eight unmarked 840 × 480 views, eight fitted cameras transferred to the graded visitor at 640 × 480, additional reverse positions and three 16-frame sequences along the west row, east approach and park. The sequences used both daylight directions and the balanced Chromium software profile without contact shadows or reflections. The judge examined individual frames, then evidence and placements, then the older comparison views. Normal-speed playback, device performance and continuous visual travel remain unverified. The three landmark assets were excluded.

- **Accuracy 1.** The street sequence, Metodova arch, school gap and changes in roof height have evidence. The generic west houses and No. 90 lacked individual opening layouts. In PO-L the school corner lined up but the sapling hid the doorway. PO-WM-110097374 showed a smaller stair fan at 80A.
- **Realism 1.** Looking west from the park, shelving tilted with the ground at (−5, 62). The terrain dip is real. Matching handles, repeated entrance signs, opaque school panes and weak ground contact broke the illusion on approach. Preserve the glazed recesses, open pavement and split roof at the bend.
- **Coverage 2.** Both rows, school, ends of the strip, park and crossing were sampled. The route worked both ways. On the reverse approach from 82 the visitor stopped 2.7–2.8 m short of 80A across the whole frontage. Background shells entered the frame at its ends.

### Follow-up work awaiting independent review

The [infill placements](placements.json) now carry 24 L1 fronts, including the former edge shells. The [walking assembly](../../../../assets/scenes/presov-fronts.js) selects eleven L2 properties with shared and local geometry. The west row and 90 use [individual elevations](../../../../assets/scenes/presov-houses.js). The school has return hoods, court furniture and a revised sapling position. No. 82 has open attic apertures. The 80A stair flight has its own walkable surfaces. The route test now climbs to 0.75 m from the façade, returns and checks that the door still blocks passage. The park displays use stepped shop levels. Recheck the join to the pavement, the school sightline and concealed thresholds on the next independent pass. The earlier levels apply only to 8e14e15.
