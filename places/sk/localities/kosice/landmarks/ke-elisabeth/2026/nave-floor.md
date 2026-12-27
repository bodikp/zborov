# St Elisabeth · the nave at walking height

[Parity brief](brief.md) · [Matched views](registration.md) · [Measurement script](../../../nave-measures.mjs) · [Round 57](reviews/checkpoint-57.md)

The continuous floor joints and the ends of the benches give two checks on the interior at eye level. The cameras stay fixed. The working height of the top of the paving is 0.055 m above the square datum. No measured doorway level or independent horizontal control fixes it. These values therefore test the scale of one interpretation.

## Measure from both ends

Run `node places/sk/localities/kosice/nave-measures.mjs`. Intersect the ray through each visible corner with that plane in the local metre frame. The script stores the frame crop, display scale and marks. No new point enters a camera solve. The earlier independent photograph selection stays separate.

| Photograph | Location | Edges on each diagonal | Mean side on each diagonal | Median side across both |
| --- | --- | ---: | ---: | ---: |
| [KE-FM-335233](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335233) | Westward, near the break between banks | 8 and 7 | 309 and 303 mm | 305 mm |
| [KE-WM-43591043](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-43591043) | Eastward, along the western aisle | 5 and 6 | 299 and 321 mm | 311 mm |

The first photo has the better registration. The second misses both camera limits. Individual edges range from 280 to 339 mm. Low contrast, hidden joints, camera roll, lens correction and the assumed floor and eye heights all affect these readings. Both runs are much shorter than the earlier 424 mm module. Use a provisional **308 mm**. A tape measurement over ten consecutive flags in each direction would distinguish the alternatives.

Six nearly opposite pairs along the bases of the western pews in KE-FM-335233 give 2.355–2.410 m between inner edges. Their midpoint moves from 17 cm north of the axis at x = 37.68 to 2 cm north near x = 30.44. Check this shift on a plan before moving the nave centreline. The raised boards start 1.199 m to either side. The lowest mouldings project further into the aisle to give 2.345 m between the two projecting edges. The narrow strips are uncertain in this oblique.

## The timber

[KE-FM-335231](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335231) shows the worn decking, bright red cushions and narrow relief on both sides. KE-FM-335233 looks in the same direction from further west. A separate chair stands at the break on each side. They share a visit. KE-WM-43591043 shows curved fronts and recessed backs towards the altar in 2015. [KE-DSA-09](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-DSA-09) shows the short runs near the pulpit and chairs by the southern shrine. Its elevation, date and perspective correction remain uncertain. Keep the missing isolated chairs, visitors and furnishing changes on the list for 2026.

At 385b148 the [reusable construction](../../../../../../../assets/architecture/church-pew.js) supplies the platform, shaped ends, inset backs, ledge and thin pads. The [site file](../../../../../../../assets/architecture/ke-elisabeth-interior.js) gives the row positions, aisle width, tints and cutbacks. Keep the existing [pews](https://zborov-lab.bodikp.chatgpt.site/reviews.html?open=landmark.sk.kosice.ke-elisabeth&q=landmark.sk.kosice.ke-elisabeth.interior.nave.pews) ID on the common bases. Below it use the side of the church, bank along the aisle, then `backs`, `cheeks` or `seats`. Eleven banks have 33 separately inspectable parts. The [shared varnished wood](../../../../../../../assets/material/timber/joinery/varnished/brief.md) takes its colour and wear from the workpiece. Exact pattern, species and relief depth remain provisional.

## The paving

The [polished paving](../../../../../../../assets/material/paving/stone/diagonal/brief.md) uses eight diagonals per 3.48 m repeat. Keep the room coordinates across the nave, side aisles and choir. The field varies stone colour, surface roughness, small pits and worn joints across 128 stones. The warm tint and distribution of tones reflect the photographs only approximately. The adjoining honed limestone retains its 636 mm module. Test the narrow reflected streaks on the aisle against both ends of the church and examine joint visibility through the nearest patch of reflected light.

## Light and contact

The [twelve focused reviews](reviews/nave-rounds.md) compare each change in WebGL and Cycles. The pew feet now bear on the raised sill, with a stepped cap and inset panels above. Test the dark foreground in both free views and the central break in KE-FM-335233. The small loose chairs, sharp local wear and carved foliage are still simplified or absent.

In the live scene [a second camera](../../../../../../../apps/asset-lab/polished-floor.js) reflects the lit geometry across the top of the flags. The camera shares the lens shift and roll of the viewer. A clipping plane excludes everything below the receiver. The view is reduced to 60% on each axis with a longest side of 512 px. Surface normals, viewing angle and local roughness alter the reflection. The reflection uses no reference pixels. It costs an additional scene draw for cameras in the nave volume, with a mipmapped half-float target. On WebGL devices without floating-point render targets this and the contact pass are skipped. The software fallback has no reflected scene. Cycles traces the same geometry and uses its own lighting. Check the closure and light at the [west entrance](west-gallery.md) in each engine.

The repeated dark bands and mottled surface improved. A longer glint still loses joints toward the east in Cycles. Colour and width are inferred under changing illumination. The first physical checks should cover an uninterrupted diagonal at the break, the outermost edge of each plinth and the threshold level relative to the aisle.
