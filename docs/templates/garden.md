# Garden planting · 2026

[Garden forms](../../assets/vegetation/garden.js) · [Property layout](../../assets/scenes/property.js) · [District photographs](../../evidence/collections/bardejov-district/README.md) · [Review procedure](../../.agents/skills/create-building-template/SKILL.md)

Use the six forms for garden studies. In a street view, judge the shape, the continuity of a planted run, the height relative to the fence, and the opening beside a path. At the gate, inspect the woody base, the clumps at the edge of the crown and the clearance for a person. Check the opposite angle and the view from above. The intended physical state is a modern garden in leaf. Species, season, trimming date, planting age and placement at an individual address remain unknown.

## Visible evidence

These are **Support** views from the district development set. I inspected all four at 960 px width. All are by Jozef Kotulič. The dates refer to the photos and three share a date. The photographs support design options only.

| Image and date | Where to look | Decision and limit |
| --- | --- | --- |
| [BJ-WM-16868287](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov#BJ-WM-16868287) · Kobyly · 2011-10-01 | Right, above the dark slats | The clipped hedge has an almost level crest with irregular shoots. Overlap the crowns along the fence. The slats obscure the stems. |
| [BJ-WM-173517296](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov#BJ-WM-173517296) · Brezov · 2025-08-24 | Behind the red panels and at the toe of the wall | Upright evergreens have separate tips. Low plants and yellow flowers occupy parts of the bank. The flowering bank combines these cues. Its extent and the connection of flowers to woody stems are illustrative. |
| [BJ-WM-16878538](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov#BJ-WM-16878538) · Kľušov · 2011-10-01 | Mid-frame, behind the low fence | Rounded light crowns appear between taller dark plants. Their spacing varies. Avoid using the same colour or height throughout the garden. |
| [BJ-WM-16899634](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov#BJ-WM-16899634) · Osikov · 2011-10-01 | Below the balcony, above the dark palings | A broad blue-green crown rises above the fence. A spreading conifer is one interpretation. The bottom of the plant is hidden. |

The loose hedge is a design alternative with more variation in height and branch spread. Its evidence list is intentionally empty. Verify with an unobstructed summer view of an untrimmed boundary before considering automatic assignment.

## Geometry and placement

Call `gardenShrub(frame, id, form, {width, height, depth})` in metres after resolving a free interval. Local X follows the fence. Y is up. The centre of the reserved rectangle sits at ground height. Split a run at a gate, then pass the free spans with independent stable IDs. Turn the frame at a return. The dimensions bound the whole interval including foliage. Shrubs share two materials, **joinery** and **leaf**. They emit no extra textures or camera-dependent geometry. A tapered leader and radial limbs sit inside a dark core. The outer sprays start on points sampled on the actual triangles of that core. `flowers: false` removes blooms from a bank while preserving its stem and leaf positions.

The table uses the default envelopes and seed `plot/left`. The dimensions are design choices. The triangle totals cover the whole interval.

| Form | Width × height × depth (m) | Roots | Triangles |
| --- | --- | ---: | ---: |
| hedge | 3 × 1.34 × 0.95 | 4 | 5,464 |
| bank | 1.65 × 0.47 × 0.74 | 3 | 5,348 |
| screen | 0.98 × 2.58 × 0.98 | 1 | 5,234 |
| loose | 3 × 1.56 × 1.24 | 3 | 5,778 |
| round | 1.32 × 1.09 × 1.18 | 1 | 5,234 |
| spread | 1.8 × 0.92 × 1.44 | 1 | 5,234 |

## Checks and decision

Run `node --test tests/garden.test.js tests/architecture.test.js`. Check root contact, dimensions, triangle counts, seed stability, an empty gateway and a perpendicular return. Rendered geometry and returned roots use the same coordinate frame. The property owns the planting exclusions. The older village planting and survey baselines still use [their original shrubs](../../assets/vegetation/shrubs.js).

**Keep as a study.** During development on base `70082d6`, the builder inspected the six forms together in software WebGL at 1440 × 620, with a second oblique view towards the bank. Earlier runs had very regular gaps at the clipped base and hard-to-see flower heads. Overlap increased, the skirt came down and small yellow heads now stand out. At close range the diamond-shaped sprays and patches of smooth inner surface still look stylised. An independent street review and evidence for species and exact planting positions remain open.
