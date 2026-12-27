---
revision: "1561af3"
achieved:
  accuracy: 2
  realism: 1
  coverage: 2
comparisons: []
---

# Cross-wing house · Dom s priečnym krídlom · Review

[Brief](brief.md) · [Evidence](evidence.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/houses.html#frontage-projection) · [Earlier group review](../../../../buildings/regional/history/2026/review.md)

**4 photos assigned · 0 matched · 0 matched pairs inspected.**

Independent Codex review, Template Judge v1. I had reviewed Zborov landmarks and read the survey notes, with no role in building this house. I inspected the unmarked renders before the photos and read the group findings last. The 2026 Bardejov district study uses the saved `1561af3` WebGL front (800 × 600) and street views (840 × 630). I tested the lower size limit in WebGL at `6d6ed39` with unchanged model inputs, level ground, `study` seed and 48° field of view.

**A2 · R1 · C2.** The interruption of the eave by a room with an upper light has local support. The ordinary street views are convincing from the front, but the permitted shallow variant shows a conspicuous roof intersection from behind. Both cap forms, with and without dormers, and the rear test give representative coverage.

| View | Realism | Construction |
| --- | --- | --- |
| WebGL 14 × 9 m | Partial. The projecting room casts a clear edge shadow, with dark, similar windows across both floors. | Partial. The doorway clears the wing. The cap meets the main roof but flashing is indistinct. |
| Cycles `survey/projection` | Partial. The deep shade under the cap helps, though the two dormers look identical. | Partial. The return pipe runs down the wing. The fence hides the foot of the stairs. |
| WebGL `crossRoof` | Partial. The gable and canopy read clearly. A stripe crosses the orange wall. | Partial. The offset opens space at the door but the valley edge is hard to follow. |
| Cycles `crossRoof` | Partial. The canopy shadows are convincing. The junction still reads as a dark wedge. | Partial. The new cap clears the upper window. The hedge hides the threshold. |
| WebGL 8 × 4 m, front | Partial. The narrower room stands well forward, with repeated dark glazing. | Partial. The stairs fit beside the projecting wall but the dormer sits close to the wing eave. |
| WebGL 8 × 4 m, rear and high rear | Fail in both. A second triangular roof edge breaks through the rear tiles below the chimney. | Fail. The cap extends through the opposite slope. The same high view of the default shows continuous tiles. |

**Resemblance and variation · Partial.** I opened all four photos. PX-a7284b47 and PX-b9c4285c cover one bend. The former shows an orange centre with a high window and blank lower panel, the latter a yellow wing with a short hip. PX-de52b8c9 supports smaller dormers on a different building. BJ-WM-172539927 supports a projecting gabled volume. The two stacked windows, dormer pair and hip together remain a composite. The 13 × 9 m [plot](../../../../scenes/property-studies.js) switches to a ribbed gable, a canopy and no dormers.

**Priority.** Preserve the upper light. Limit cap penetration or reject incompatible depths. Recheck `cap: gable`, `offset: -0.11`, `wing: 3` at 8 × 4 m from (8, 2, −9) toward (0, 2.35, 0), then from (−6, 11, −9) toward (0, 3, 0) at 52°. The failed combination is a boundary test, with no evidence of its use on an occupied plot.

This is a Lab study excluded from automatic selection. Generalization is Unverified. No reserved street or paired earlier build establishes transfer or a change over time.
