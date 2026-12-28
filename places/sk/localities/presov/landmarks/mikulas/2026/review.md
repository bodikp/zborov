---
revision: "6f3c9d6"
achieved: {accuracy: 2, realism: 1, coverage: 2}
comparisons:
  - {camera: PO-M, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: PO-M, renderer: cycles, accuracy: 2, realism: 1}
  - {camera: PO-S, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: PO-S, renderer: cycles, accuracy: 2, realism: 2}
---

# St Nicholas · 2026 exterior decision

[Brief](brief.md) · [Evidence](evidence.json) · [Fitted camera](cameras.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-S) · [Revisions and measurements](../../../README.md#review-and-rendering)

## Decision at [6f3c9d6](https://github.com/bodikp/zborov/commit/6f3c9d6)

Independent Landmark judge v2, first exposure. See [Hlavná review scope and conditions](../../../README.md#review-and-rendering). All fitted comparisons below show partial resemblance in both renderers (A2). Keep the exterior in the Lab at A2, R1, C2.

The tower, pinnacles and southern bays are evidence-based and recognizable at street distance. Keep the closed entrance, steps and paired tracks. Repeated tracery and opaque glazing remain visibly synthetic. The model covers principal approaches but omits important eastern and northern exceptions.

- **PO-S · 62103685.** The five-light window is too broad and tall. The ridge turret disappears from this angle. Cycles gives convincing buttress relief at game scale (R2), though the roof and lights give away both renders. Both fail photographic realism.
- **PO-M · 153985168.** Bosses and steps line up in broad outline. Panel and tread proportions differ. The round window should read further back. The dark WebGL split above the doors and the heavy repeated stone rim in Cycles both fail photographic realism (R1).

Of 13 photographs, 186115445, 186115446, 186115449, 186115450, 131418389 and 131418390 support the tower, stair and south rhythm. The tracery in 153985169 is more varied. Compare the east roof breaks, low round opening and arched projection in 116626982 and 165736058, allowing for scaffolding. Independent 1038445 checks the plan, 11878102 only portions of the base and paving. West and north joinery remain uncertain. The west view clears the lamp but foliage intrudes, and the walk shows a pale notch under the apex. A clear northern elevation and an eastern roof survey would resolve the largest gaps.

## Earlier decision at e30b79a

The assigned Landmark judge v1 reviewer for St Nicholas inspected the unmarked views before consulting originals and compared prior renders last. First exposure at 7794981. The reviewer returned for 4d2f124 and e30b79a. One built variant, doors closed. The inspection covers the park, tower, aisles, south door, eastern chapels and facing street from about 17–79 m, with separate views of the west and north thresholds. Interior, passing activity and private areas were excluded.

**A2.** The tower and spire, pinnacles, porch, stair and polygonal east returns have several lines of support. The 54.36 × 35.12 m outer extents and 71.22 m tower approach published figures with uncertain endpoints. The early aerial PO-WM-1038445 supports gross placement and projection only. PO-WM-11878102 independently shows the stepped plinth and more differentiation between cobbles and paving. Direct west and north references, surveyed heights and roof joint measurements are missing.

**R1.** Darker glass and the red roof improve distant colour. Repeated crowns and checkered panes, simplified stone and regular hedges look synthetic at the declared street scale. New tile edges introduce visible interference bands in WebGL. In Cycles, granular tiles meet a much smoother hip. Bright afternoon light improves legibility of the buttress depth but leaves both issues visible.

**C2.** The principal approaches, entrances, roofline and opposing church are represented. Only one camera has a fitted comparison. The street evidence leaves important thresholds, exceptions in tracery, cap returns and roof joins unresolved.

## Inspection

[PO-WM-62103685](https://commons.wikimedia.org/?curid=62103685) shows the south elevation in 2017. Exclude sculpture, trees, café umbrellas and the lower courses they hide. Nine fit marks give 1.64% mean error. Five separate marks give 1.41% of image width. Treat the pre-maintenance source as evidence for stable fabric. Use PO-WM-186115445 and 186115446 to check the south side in March 2026. The gallery depth cannot be inferred from projection error.

| View | Engine | Photo | Likeness | Finding |
| --- | --- | --- | --- | --- |
| PO-S | WebGL | Fail | Partial | The blind bay, stair and clock read. Tile bands persist in changed sun. The arcade is shallow and copper too even. |
| PO-S | Cycles | Fail | Partial | Tower proportions hold. The join of smooth and rough roof zones and repeated coloured panes stand out in both lights. |
| mikulas | Both | Fail | Partial | Park approach confirms tower hierarchy. Turret stage is short and pale, shrubs read as repeated blocks. Cycles afternoon exposes a strong change at the hip. |
| doorway | Both | Fail | Partial | PO-WM-153985168 and 153985169 confirm four mullions between five glazed lights and the oculus. Jamb depth is visible. The curved apex, figurative glass and carved leaves are simplified. |
| choir | Both | Fail | Partial | PO-WM-116626982 supports the massing and two church roofs. Cap slopes, pale masonry joints and repeated window heads differ. |
| west | WebGL | Fail | Unverified | The pointed surround connects. Generic leaves, flat wall and jamb courses stand out. The south tower return gives no direct threshold check. |
| north | WebGL | Fail | Unverified | Clear door and seated hood. Repeated panes remain visible. Current porch construction lacks direct evidence. |
| passage | WebGL | Fail | Partial | PO-WM-165736058 supports separation only. Scaffolding hides detail. The model has abrupt paving contacts and repeated stone strips. |

The 696 × 522 independent closing set included the above views. Cycles west, north and passage were outside that inspection. Builder check of the final west and north morning Cycles images confirms that both doorways are clear. A small dark triangular artifact is visible at the bottom edge of the west paving in Cycles. Neither image verifies the as-built entrances.

## Repair record

1. **ada988d to 9c20338.** A low twin portal and dark roof opening failed the early comparison. Joined the choir valleys, added the turret and rebuilt the full-height south bay around one door. Kept the silhouette improvement.
2. **9c20338 to 7794981.** Adjusted the north and west approach, buttress clearance and stair, fitted the park photo and checked against original portal details. The independent reviewer identified an extra tall western window and an incorrect count of southern lights.
3. **7794981 to 4d2f124.** Closed the blind bay, corrected the five lights and six stair slits, added the stair belt, gallery dormer and paired clock apertures. The wider inspection caught stone crossing the north door and a detached-looking hood.
4. **4d2f124 to e30b79a.** Split the plinth, seated the canopy and connected the west arch. Kept these gains after visual and ray checks. North framing also changed. The new roof and glazing improve distant colour, with a regression in aliasing and pane repetition.

**Open gate.** Repeated glazing and roof revisions still fall short at inspection distance. The next test should compare filtered tile courses and individual leaded bays at two distances. Obtain straight-on and oblique evidence of the west and north thresholds and surveyed roof breaks before assigning their dimensions. The east view needs a separate registration beyond the south fit.
