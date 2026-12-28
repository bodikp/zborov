---
revision: "6f3c9d6"
achieved: {accuracy: 2, realism: 1, coverage: 2}
comparisons:
  - {camera: PO-L, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: PO-L, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: PO-T, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: PO-T, renderer: cycles, accuracy: 2, realism: 1}
---

# Svätá Trojica · 2026 exterior decision

[Brief](brief.md) · [Evidence](evidence.json) · [Fitted camera](cameras.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-T) · [Revisions and conditions](../../../README.md#review-and-rendering)

## Decision at [6f3c9d6](https://github.com/bodikp/zborov/commit/6f3c9d6)

Independent Landmark judge v2, first exposure. See [Hlavná review scope and conditions](../../../README.md#review-and-rendering). All fitted comparisons below show partial resemblance in both renderers (A2). Keep the exterior in the Lab at A2, R1, C2.

The angled choir, lantern and vestry establish the church in the street. The revised grilles are clearer. Plain plaster, simplified profiles and roof surfaces remain visible in both engines. The school clearance, north return and upper joins are insufficiently established for full coverage.

- **PO-L · 186273092.** Too little school overlaps the church, exposing an extra bay. The entrance projects too far left and a valley replaces a steeper break at the choir. The fitted eye and shift hit bounds. Flat WebGL plaster and portal fail photographic realism (R1). Cycles eaves and recessed shadows yield a partial result (R2).
- **PO-T · 109479227.** The choir and open lantern register but the vestry roof is too shallow. The flat WebGL panels and simplified Cycles roof and wall fail photographic realism (R1).

Eight photographs were examined. The vestry pitch and paired flank levels in 54553123 and lantern crown in 7098970 merit further comparison. Check the exact door location in 8532751 before adopting its curved pediment, inscriptions and smaller leaves. Images 116626982 and 165736058 and the independent aerial 1038445 support placement with little vertical control. March photographs share a session. An independent cross-section through the school and church would help distinguish framing from a footprint error.

## Earlier decision at e30b79a

The assigned Landmark judge v1 reviewer for Holy Trinity saw unmarked images first, then references and earlier outputs. First exposure at 7794981, with prior exposure for 4d2f124 and e30b79a. One built variant, closed door. Main views include the east pavement, northern flank, school side and passage, with the nearest dedicated oblique about 17 m away. Neighbours establish spatial context. The interior, private areas and transient objects are excluded.

**A2.** The offset lantern, stepped end, low vestry and two tiers of openings are identifiable across photographs. The early aerial PO-WM-1038445 independently supports the plan beside the school and behind St Nicholas. Its roof finishes are obsolete. The pitched roof, west doorway and relative height of the vestry need a new section or registered opposite view.

**R1.** Repeated dark glazing, bright outlines and weak contact at the base read as modelled. More oblique light gives credible direction and depth but window surrounds still cast box-like shadows. Added seams break into dots on the WebGL hip. Pale Cycles stone blends into the pavement.

**C2.** All four approaches are represented. Only the east view has a fit. The school masks the far return. The northern end, concealed joins, door construction and lantern hardware are not settled by direct checks.

## Inspection

[PO-WM-109479227](https://commons.wikimedia.org/?curid=109479227) constrains the south and east masonry, lantern and vestry. Exclude wires, traffic, trees and deep returns. The school-side door is invisible. Ten fit points give 1.85% mean error and six checks 2.08% of frame width. After moving the lantern the fit mean increased from 1.77% while the check mean fell from 2.20%. The camera can affect visible return width, but cannot account for extra window bays.

| View | Engine | Photo | Likeness | Finding |
| --- | --- | --- | --- | --- |
| PO-T | WebGL | Fail | Partial | Angled wall, drain, open lantern and bay counts read. The left return looks too wide. Dotted seams, flat glass and broad afternoon shade stand out. |
| PO-T | Cycles | Fail | Partial | Strong stepped mass. The vestry pitch looks shallow, the base fades and afternoon shadows reveal excessive lower window projection. |
| trojica | Both | Fail | Partial | Two vestry returns and three main pairs agree with PO-WM-54553123. The vent is close to the window. Smooth orange vestry roof next to strong main seams. Directional light in Cycles exposes repeated panes. |
| flank | WebGL | Fail | Partial | The continuous flank and pale panels improve agreement. Upper glass and white triangular surrounds repeat conspicuously. |
| lantern | WebGL | Fail | Partial | PO-WM-186273092 supports the door position and open lantern. The model reads round-headed where the photograph suggests a flat lintel. The school shadow is credible in the afternoon. Threshold and grille remain shallow. |
| passage | WebGL | Fail | Partial | PO-WM-165736058 supports an open route between the churches. Paving is uniform. The opposite porch and gap width remain uncertain. |
| overview | Cycles | Fail | Partial | Aerial PO-WM-1038445 supports the gross arrangement. Roof colours look miniature and the cathedral masks the passage. |

The separate reviewer inspected the entries above at 696 × 522. Cycles flank, school and passage were outside the closing set. PO-WM-8532751 shows an older square opening and broken pediment. Its assignment to the present doorway remains uncertain.

## Repair record

1. **ada988d to 9c20338.** The school obscured the entrance and the lower lights had the wrong heads. Opened the approach and modelled the portal and paired window types. Wider framing accounts for some of the gain.
2. **9c20338 to 7794981.** Corrected background returns and fitted PO-T. The separate check against 54553123 exposed three vestry return windows and four main pairs instead of two and three. Reclassified the check photograph as support.
3. **7794981 to 4d2f124.** Corrected both counts, added the vent, moved the lantern away from the hip, extended the shaft and modelled the star. Refit with the original image marks. The oblique retained a weak plinth and a missing drain.
4. **4d2f124 to e30b79a.** Added vertical base panels, vestry corner drainage, folded seams and slimmer sills. The clear flank and corner improve. Retain these gains while recording broken seam edges in WebGL and lost contrast at the base in Cycles.

**Open gate.** After repeated roof and opening changes, obtain the school approach with an unobscured doorway, a long northern oblique showing eaves and plinth, and a view along the passage. Keep an independent angle for checking. Verify choir width, vestry pitch and vent position before further proportion changes. Test continuous seams and recessed glazing in both lights.
