# Duklianska street realism

**Zborov · 2026 · E00–E07**

[E07 · Ordinary streets, shared entrances and two fitted road photos](street-progress.md)

Which changes make someone walking past No. 28 believe the street is real?

[Cycles stills](cinema.md) · [Results](results.md) · [Comparison boards](comparisons/README.md) · [Decisions](decisions.md) · [Original plan](plan.md) · [Run log](log.md) · [Reproduce](tooling.md)

**How far can the same assets go in Blender?** [E06](cinema.md) keeps the exported materials and geometry fixed for four high-resolution stills. The daylight shot shares the browser's camera. Three directed shots explore the same frontage with different lenses and low sunlight.

**The clearest improvement was in the road paint.** Repeated teeth along the white lines survived full foliage and Cycles. Reading the same road data differently in WebGL reduced [measured edge wobble](results.md#road-paint) from 0.73 to 0.11 pixels on the software renderer. The returning reviewer preferred the change in both views and both lighting conditions.

[![Current road on the left and shader interpolation on the right](comparisons/E05-road.jpg)](comparisons/E05-road.jpg)

**At the gates**, a gentler approach and quieter paving helped on the [return walk](comparisons/E05-walk.jpg). The independent reviewer preferred [generated concrete](comparisons/E03-paving.jpg) up close. The street still falls short of [R3 at walking height](../../../places/sk/localities/zborov/worlds/2026/target.md).

**Where to invest.** Check paint and verge transitions on real devices, then verify the boundary, planting and route to the door against better site evidence. Keep the visitor's adaptive trees. The [extra 13 million leaf triangles](comparisons/E04-sun.jpg) made no clear difference here.

[Visit the published street](https://zborov-lab.bodikp.chatgpt.site/production.html?sv=28#duklianska). E00–E06 describe the earlier control and experimental renders. E07 moves selected treatments into the visitor source. The world score and the published site revision are separate decisions.
