---
revision: null
achieved:
  accuracy: null
  realism: null
  coverage: null
---

# St Elisabeth Cathedral · Dóm svätej Alžbety · 2026

[Brief and decisions](brief.md) · [Evidence](evidence.json)

The whole building and setting count. Image masks limit geometric measurements only. Earlier reviews used a narrower brief. See [the latest comparisons and open issues](reviews/rounds-2026.md), [phases 5 and 6](reviews/review-2026.md) and [all source observations](../../../../../../../../evidence/collections/kosice/cathedral-review.tsv).

### Five further rounds

**26 December 2026.** Started from the Košice study at d0909fc and integrated shared work through 0b7dffa. The [review](reviews/rounds-2026.md) covers the changes, setbacks, source limits and independent judgments. All 676 catalogue candidates were inspected again. The register now selects 79 image sources and eight written or mapped sources. Four new [estimated angles](../../../../../../../../.agents/skills/calibrate-camera/references/photo-lab.md#košice) cover the south porch, gallery screen, crypt edge and bell fittings. There are 13 fits and ten estimates. The original 19 cameras, closed condition, source pixels and eight square cameras stayed fixed.

**Decision.** Keep the 2026 study in the Lab. Both renderers gave a partial resemblance in 28 of 31 views. The western street, aerial context and palace approach failed. No view passed for photographic realism. Check the obstructed crypt sight lines and the west openings before refining the carving.

**Organ checks.** The central pipe rim moved from (23.6, 14.8, −9.5) to (23.57, 14.047, −9.5) m. Only this model coordinate changed in the [three withheld checks](../../../../cameras.json). The two checks per view remain outside the fit. They have informed the modelling and cannot independently validate it. The measurements below supersede the matching Check cells from the third visual check. All other means and all Fit columns are unchanged.

| Image | Previous mean | Current mean in source pixels | Current mean as fraction of full width |
| --- | --- | --- | --- |
| KE-FM-335233 | 0.85% | 6 px | 0.86% |
| KE-WM-62898223 | 0.90% | 55 px | 1.78% |
| KE-WM-43599052 | 1.86% | 32 px | 0.70% |

The close view improves as the farther view worsens. A measured section through the organ, gallery edge and window sill would distinguish an error in the case from one in the depth of the loft. The pulpit discrepancies recorded below remain.

### Third visual check

**Phases 5 and 6, 26 December 2026.** Started from d531dce, integrated ce6f755 and reviewed the revised working tree. The target is 2026. The modern photographic evidence spans several visits after 2000. KE-WM-198025179 dates the neighbouring chapel, with no confirmed 2026 view of the nave. Use the open festive altar, ordinary daylight and closed portals as a study state. Record differences in dressings, construction, vegetation, people and lighting, even when the exact date remains unknown.

Phase 5 added dressed courses, roof patterns, glass, diagonal floor slabs, the hanging group, a tiered chandelier and the [crypt and tower studies](../../../../../../../../assets/architecture/ke-elisabeth-fittings.js). The two reserved obliques were inspected with geometry fixed. Neither contributed measurements. Phase 6 used the independent findings to rework the clock housings, short tower, portal sculpture, chapel porch, Alžbetina corner shops, vault returns, gallery opening, stair treads, altar, pew fixings and room supports. The second look at those two obliques is a regression check with prior exposure.

**Camera corrections.** The source pixels stayed fixed. On KE-FM-335231 and KE-WM-43591043 the upper pulpit mark is the canopy underside at model height 6.2 m. The lower mark on KE-WM-43591043 is the rim at 4.31 m. The top of the central pipe group moved to 14.8 m from its former nominal check height of 16.1 m. Those corrected checks have informed the work. They remain outside the solver and cannot serve as fresh validation. The [register](../../../../register.mjs) also constrains the eastward eye to the aisle. Without the additional prior it moved under the gallery.

Each column gives count, mean pixel distance at source width and mean as a percentage of full width. Checks never enter the fit.

| Image | Fit | Check |
| --- | --- | --- |
| KE-WM-192132 | 9 · 55 · 2.17% | 2 · 51 · 2.01% |
| KE-WM-11372359 | 9 · 65 · 1.88% | 2 · 58 · 1.68% |
| KE-WM-8189793 | 10 · 27 · 2.60% | 2 · 43 · 4.16% |
| KE-WM-11119443 | 7 · 59 · 2.09% | 2 · 83 · 2.94% |
| KE-WM-11314642 | 10 · 60 · 2.85% | 2 · 45 · 2.13% |
| KE-WM-11395408 | 9 · 31 · 1.57% | 2 · 35 · 1.77% |
| KE-WM-192136 | 9 · 62 · 3.24% | 1 · 14 · 0.71% |
| KE-WM-11083245 | 8 · 27 · 1.29% | 2 · 11 · 0.51% |
| KE-FM-335231 | 8 · 6 · 0.94% | 2 · 47 · 6.87% |
| KE-FM-335233 | 8 · 3 · 0.49% | 2 · 6 · 0.85% |
| KE-WM-62898223 | 8 · 26 · 0.84% | 2 · 28 · 0.90% |
| KE-WM-43599052 | 8 · 33 · 0.71% | 2 · 86 · 1.86% |
| KE-WM-43591043 | 10 · 64 · 2.10% | 2 · 123 · 3.99% |

On a 480 px comparison the westward canopy mark still misses by about 58 px while the far arch threshold misses by 8 px. The reverse rim now misses by 31 px. The earlier reverse check mean of 0.84% worsened to 3.99% after correcting the marked features. Do not move the pulpit to fit one direction. Measure its offset from the north crossing pier, one clear bay, and the canopy height. Then check the opposite angle. The [estimated studies](../../../../../../../../.agents/skills/calibrate-camera/references/photo-lab.md#košice) have no point scores.

The [nave test](../../../../../../../../tests/kosice-cameras.test.js) checks parallel clear rays from x = 25.6 to 55.5 m at three offsets and four heights, plus seven floor samples. This is a static clearance check. Navigation, doors, landings, connected stair routes, roof space and inaccessible rooms remain unverified. See the [aerial recheck](../../../../cathedral-survey.md) for the roof and its limits.

### Earlier studies

First [Lab scene](https://zborov-lab.bodikp.chatgpt.site/square.html#south) on working base 745fe70, 26 December 2026. The [shell and nave](../../../../../../../../assets/architecture/ke-elisabeth.js) share the [block frame](../../../../../../../../scenes/locations/kosice/cathedral-square/2026/README.md). The geometry spans about 61 × 41 m including projections. The full south projection and buttresses run wider than the 36 m summary in LM-KE02. Confirm which extremities that figure includes. The top of the north cross is 59.24 m above nominal paving. The main ridge is 29.5 m and the provisional vault crown is 23.52 m. Model dimensions only.

The south and west views reproduce the high and low towers, paired entry and stacked openings. The profile lacks the depth of the portal carving, gable sculpture and chapel details. The gallery view shows three arches and the reversed pulpit. The altar, glass, outer aisles, rib curves and lighting are schematic. The two reserved obliques remain unsolved. No photographic residuals, LiDAR fit, organ survey, crypt or walkable stair. Check the roof and vault independently before interpreting the air space between them.

### First visual check

The shared [modelling guide](../../../../../../../../.agents/skills/reconstruct-landmark/SKILL.md) arrived after the first model, revision 69fe6b2. These are the builder’s findings using the v1 criteria after seeing the sources. Independent review is pending. All five cameras are estimates with zero fitted and zero withheld control points. Compare full 4:3 frames at 1280 × 960 in ordinary daylight with portals closed. The nave uses six soft proxy lights. No inherited Zborov camera or baked light map applies.

| View and output | Photographic realism | Resemblance and follow-up |
| --- | --- | --- |
| square · Cycles | Fail. Hard repeated roof diamonds and uniform blank end walls read as a model. | Partial. KE-WM-10959273 supports the crossing and offset tower. The eastern roof and chapel overlap still need a registered southern oblique. |
| south · Cycles | Fail. The smooth tympanum above the two doors lacks stone relief. | Partial. Compare KE-WM-192132 and KE-WM-11119443. Stacked openings read correctly. Gable carving and side chapel profiles are simplified. Check depth in a second oblique. |
| west · Cycles | Fail. Gloss and colour repeat across the flat window fields. | Partial. KE-WM-11314642 supports the asymmetric skyline. The clock lantern and central tracery need profiles from closer angles. |
| nave · Cycles | Fail. The repeated glass circles and flat altar screens are conspicuous. | Partial. KE-WM-43591043 supports three windows and the pulpit on the left. Closing the inner choir removed exposed roof tiles above the altar. Obtain sections before adjusting pier or vault spacing. |
| organ · Cycles | Fail. Flat pipe faces and simplified gallery openings. | Partial. KE-FM-335231 and KE-FM-335233 support the reversal and three arches. Verify gallery depth and case width against another visit. |
| square · Live | Unverified | Centre ray reaches St Elisabeth. Lighting and materials need visual review. |
| south · Live | Unverified | Centre ray clears the palace after moving the camera. Inspect the portal. |
| west · Live | Unverified | Check the relative tower heights against the Cycles view. |
| nave · Live | Unverified | Check the exposed aisle edges and the sanctuary light. |
| organ · Live | Unverified | Check gallery contrast and pipe spacing. |

### Second visual check

Working base 028de2e, 26 December 2026. Builder review using the [v1 criteria](../../../../../../../../.agents/skills/reconstruct-landmark/SKILL.md#independent-review) after seeing the references and earlier renders. The [section study](../../../../cathedral-survey.md) supersedes the earlier ridge estimate. The crest rises 3.75 m to 33.25 m. The measured roof slopes leave the pier grid and vault height open. The shell and [interior](../../../../../../../../assets/architecture/ke-elisabeth-interior.js) share the same coordinates. Fixed doors, ordinary daylight and eight soft interior lights. No crypt, continuous stair ascent or measured illumination.

The [eight scene cameras](../../../../../../../../scenes/locations/kosice/cathedral-square/2026/README.md) are estimates. Compare Cycles at 1280 × 960, 14 samples, with the previous release. The added pews and fittings improve the size cues but hide the pier bases and parts of the side aisles. The deeper southern porch leaves the door faces harder to see. The extra light changes the apparent colour of the vaults.

| View · Cycles | Photographic realism | Resemblance and next test |
| --- | --- | --- |
| square | Fail. Sharp repeats across the red roof and flat roofs below the windows. | Partial. Steeper crossing and offset towers agree better with the aerial shape. Check the polygonal east hip in a second high view. |
| south | Fail. Ring mouldings flank a conspicuously bare triangular field. | Partial. The paired doors now sit back under a vaulted porch. Check the pendant and parapet against the close approach. |
| west | Fail. Dark uniform glazing and flat gable cutouts. | Partial. The new three entrances and clock read at street scale. Check the lantern profile from the northwest. |
| nave | Fail. Each altar panel repeats the same stiff figure shape. | Partial. Aisle vaults, high altar and pulpit side read together. Check a section through the crossing and canopy. |
| organ | Fail. The gilded loops and pipe banks repeat exactly. | Partial. The centre opens through the twin-spired case and gallery. Check its depth in a second visit. |
| east | Fail. Black shops and repeated upper mouldings. | Unverified. Only a sliver of the cathedral is visible. Check this frontage separately. |
| market | Fail. The shop panes lack interior depth. | Unverified. Street context only. Check the balcony row in the house study. |
| palace | Fail. Uniform window recesses and repeated pink plaster. | Unverified. Street context only. Check the façade bend separately. |

For the [registered cameras](../../../../../../../../.agents/skills/calibrate-camera/references/photo-lab.md#košice) compare full frames in the original aspect, Cycles at 480 pixels wide, four samples. These are placement checks. Review fine carving at higher resolution before changing profiles. The 113 manual controls and 25 withheld marks use the same model. Each error column gives **point count · mean distance in original pixels · percentage of image width**. Multiple views of the same face or visit share uncertainties. No fit measures absolute position.

| View · Cycles | Fit | Withheld | Photographic realism | Resemblance and next test |
| --- | --- | --- | --- | --- |
| KE-WM-192132 | 9 · 55 · 2.17% | 2 · 51 · 2.01% | Fail. Even stone tone across the full southern wall. | Partial. Window tiers line up broadly. Check the offset of the clock above the low tower. Foliage obscures the door. |
| KE-WM-11372359 | 9 · 65 · 1.88% | 2 · 58 · 1.68% | Fail. Flat side roofs and repeated tile fields. | Partial. The transept stands forward. Check the tower overlap separately from the much lighter chapel to the right. |
| KE-WM-8189793 | 10 · 27 · 2.60% | 2 · 43 · 4.16% | Fail. Sparse gable ornaments and even joints. | Partial. The short tower needs a darker upper stage. Check porch depth where the near edge leaves the frame. |
| KE-WM-11119443 | 7 · 59 · 2.09% | 2 · 83 · 2.94% | Fail. Blank stone around the two circular mouldings. | Partial. The recessed arch reads. Check the pierced parapet, carved bands and convergence from farther away. |
| KE-WM-11314642 | 10 · 60 · 2.85% | 2 · 45 · 2.13% | Fail. Faceted clock and blank flanking walls. | Partial. The triple entry sits below the unequal towers. Street ends before the eye. Check the lantern in a nearer frame. |
| KE-WM-11395408 | 9 · 31 · 1.57% | 2 · 35 · 1.77% | Fail. Featureless side and rear walls. | Partial. The main window and tower spread read. The flanking roof angle needs a lateral check. |
| KE-WM-192136 | 9 · 62 · 3.24% | 1 · 14 · 0.71% | Fail. Flat tower shaft between the stages. | Partial. Single check misses the wider disagreement across the tower. Inspect an unobscured northwest view. |
| KE-WM-11083245 | 8 · 27 · 1.29% | 2 · 11 · 0.51% | Fail. Pegs stand in for relief figures above the doors. | Partial. Paired doors and stepped relief agree in outline. Check depth and alternating stone bands. |
| KE-FM-335231 | 8 · 6 · 0.94% | 2 · 60 · 8.75% | Fail. Flat light on the pews and simplified canopy edge. | Partial. Three gallery arches agree. The projected floor mark misses by 11 px and the nearer pulpit by 108 px. Check depth before changing the case. |
| KE-FM-335233 | 8 · 3 · 0.49% | 2 · 23 · 3.40% | Fail. Repeating floor colour and bare bench backs. | Partial. The gallery and arcade fit better than the height of the central aperture. Check it in both organ studies. |
| KE-WM-62898223 | 8 · 26 · 0.84% | 2 · 123 · 4.01% | Fail. Tubes repeat without a pierced surround. | Partial. Twin spires and open centre read. Test the upper opening separately from the parapet. |
| KE-WM-43599052 | 8 · 33 · 0.71% | 2 · 166 · 3.60% | Fail. Pipe groups end in hard straight edges. | Partial. Low angle exposes wrong spacing around the central glass. Check the case recess in profile. |
| KE-WM-43591043 | 10 · 60 · 1.95% | 2 · 26 · 0.84% | Fail. Flat panel figures and repeated glass discs. | Partial. Three chancel lights, winged altar and pulpit on the left. Check the vault ribs and missing suspended fittings. |

Software preview at 320 pixels wide, no WebGL. Same fits as above. The colour check caught white clipping in the packed vertex colours. Decoding the normalised bytes restored the stone and roof colours.

| View · software | Photographic realism | Resemblance |
| --- | --- | --- |
| KE-WM-192132 | Fail. Aliased patterned roof and flat shadows. | Partial. The stepped windows and porch remain legible. The neighbouring chapel is omitted. |
| KE-WM-43591043 | Fail. Flat light around the chancel windows. | Partial. The sanctuary and pulpit remain visible. Recheck the glass at full size. |
| KE-FM-335231 | Fail. Dark, featureless pews. | Partial. The three arches and pulpit reversal read. The same pulpit discrepancy remains. |

**At that point** each live WebGL view, the walking route and the two reserved obliques remain unreviewed. This is a builder check with no independent verdict. Next obtain pier and bay measurements to resolve the pulpit in both directions, check the organ opening in profile, then compare portal depth and stone bands in opposing obliques.
