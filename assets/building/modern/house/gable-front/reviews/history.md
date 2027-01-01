# Street gable · 2026 review

[Explore the row in 3D](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/row) · [Adjust a house](https://zborov-lab.bodikp.chatgpt.site/houses.html#g24-end) · [Brief](../brief.md) · [Evidence](../evidence.md) · [Workflow](../../../../../../.agents/skills/world-building/assets.md#building-templates-and-plots)

## Decision · 26 December 2026

**Publish the study. Hold automatic selection.** A single family covers the five illustrative houses, from a low boarded gable to two full storeys with a guarded loft light. The review found the variation in upkeep and glazing too small. Whole-house transfer remains unverified. No change to a Zborov address, historical state, distribution, collision or visitor release follows.

### How to inspect it

Use the image to inspect the Cycles output. Select **Explore in 3D**, orbit around the joint, then **Reset camera** to return to the comparison. In Houses, select a starting house to load one of the five combinations. Try a different wall finish with the same dimensions. The controls change the study only. The row combines observations from several places. There is no map fit.

## Final visual review

The independent reviewer used [Template Judge v1](../../../../../../.agents/skills/world-building/review.md#template-judge-v1) and the [fixed parity brief](../brief.md#parity-brief). The first review started without previous exposure to the asset or photos. The reviewer saw all nine Cycles studies, then all nine WebGL views, all ten district precedents and eight reserved frames, then the former default and draft images. The same reviewer returned for each correction. They saw three further reserved frames after the third build. The last check revisited all 18 outputs, comparing the previous return, eave, pair and lights views last. Each later assessment revisits the same reviewer’s earlier findings. No fitted comparison, image score or unobserved elevation earned credit.

Each cell reads **realism / construction / regional resemblance**. P means Pass, M means Partial, F means Fail and U means Unverified. The cost columns report triangles and draw calls for the complete live camera, including surroundings.

| View | Cycles | WebGL | Triangles | Calls | Visible reason and uncertainty |
| --- | --- | --- | ---: | ---: | --- |
| [Oblique](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/end) | M/P/P | M/P/P | 641,024 | 58 | Recessed lights and clipped tip read well. Unusually even plaster and dark live panes. |
| [Street front](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/front) | M/M/P | M/P/P | 641,024 | 58 | One window above two is legible. Dark pockets under the Cycles verge. A shrub partially covers the left sill. |
| [Side and rear](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/return) | M/P/M | M/P/M | 639,304 | 57 | Steps meet the approach and the plinth wraps. Bays repeat. Side layout is an inference. |
| [Sill and eaves](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/eave) | M/M/U | M/M/U | 534,174 | 54 | Gutter and outlet connect. Faceted joins and narrow slivers still show. A close local photograph of the joint is missing. |
| [Roof](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/ridge) | M/P/M | M/P/M | 534,210 | 55 | Ridge, pans and apron connect. Long runs lack transverse joints and differential ageing. Live seams alias. |
| [Along the row](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/row) | M/P/P | M/P/P | 1,130,280 | 75 | Upright boards, tip differences, height changes and gate spacing read well. Chimneys and maintenance repeat. |
| [Looking back](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/reverse) | M/P/P | M/P/P | 1,277,084 | 82 | Two storeys and a guarded light are legible. The tile rows now read in both outputs. Dark glass and repeated sashes. |
| [Raised base](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/pair) | M/P/M | M/P/M | 1,087,842 | 67 | Transoms and close pair above a high base. No belt around the wall. Planting obscures a corner. |
| [Twin lights](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build/lights) | M/P/M | M/P/M | 1,148,232 | 72 | Strong recesses, contrasting upper wall and tile laps. Twin lights are closer than in the reference. Curtains repeat. |

**Set variation is Partial in both outputs.** Differences in mass, gable, frames, transoms and gates read from either end. Repeated condition, curtain folds, sill treatment and chimney position still give away the generator. The hard horizon and empty road are context limitations.

### Iterations

| Survey signature prefix | Finding | Action and opposing check |
| --- | --- | --- |
| `f12932d4f8b3` | WebGL realism failed on end, front, pair and lights due to a shoulder patch. The camera tilted. Both outputs failed the eave joint, row boarding resemblance and reverse tile realism. | Corrected face winding, removed a second UV rotation, allowed registered low viewpoints, replaced the solid gutter and closed pipe ends with a channel and joined bends. Checked both sides and the row. |
| `728f5357ef55` | The patch and whiteout cleared. The smaller gutter exposed a dark fascia end. The live red roof still failed on reverse. Narrow twins could exceed the rake in a parameter sweep. | Closed the ends, fitted grouped loft openings below the slope and built lapped clay courses on plain gables. Checked reverse against lights and front against pair. |
| `b857c256833f` | The red checker cleared. Stronger weathering caused conspicuous white and red bars at the plinth on return in both outputs. | Clamped below-grade splash and bounded light loss before vertex colour conversion. Added a regression test for base heights and door thresholds. |
| `9897e5663f4b` | Both return views moved from Fail to Partial for realism. The bars also cleared at the eave and behind the raised pair. No further visible regressions recorded. | Retain the exposed limitations. Repeat a fresh transfer test when the design changes. |

The working base was `e2bcaa8`, integrated with `028de2e`. The complete final survey signature is `9897e5663f4b05cdcceee426a6a7265e87c0a5f44793cf5476347da196c15400`. The [cameras and plots](../../../../../scenes/house-row.js) use metres, a 4:3 crop and stable keys. The detached house uses `study/end`. The row uses `row/` and the plot name. The selected dimensions, finishes and plant seeds are in the scene. The plots have illustrative dimensions.

The family views used Blender 4.3 Cycles, 840 × 630, nine samples, seed 128, denoising and the shared daylight setup. The live fixture used Three.js r188, WebGL 2 with software rendering and the same initial and reset poses at 840 × 630. The detached scene had 18 MiB and the row had 21 MiB of unique texture source buffers. These figures exclude mipmaps, shadow targets and other GPU allocations. They do not establish a tablet frame rate.

## What transferred

See the [machine-readable cases](../../../../../../places/sk/districts/bardejov/evidence/bardejov-district/transfer.json), [first photographs](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov&set=Reserved+villages+%C2%B7+first+test) and [follow-up](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov&set=Reserved+villages+%C2%B7+follow-up). Each row covers a visible observation. The builder exercised the default, both parameter changes and the four partial constructions. It did not generate speculative houses for Family or Unknown. A successful construction says nothing about the remaining fields.

| Village and credit | ID | Outcome | What was tested |
| --- | --- | --- | --- |
| Livov · PavolG | BJ-FM-142275 | Parameter | One lower bay, one loft light and clipped tip. Adjacent decoration excluded. |
| Livov · PavolG | BJ-FM-142276 | Component | Close pair below a dark gable. Missing projecting skirt roof and gutter. |
| Livov · PavolG | BJ-FM-142271 | Component | Paired vents and boards. Missing skirt roof and horizontal lower timber. Same walk as the two above. |
| Sveržov · Jozef Kotulič | BJ-WM-41321860 | Default | Clipped silhouette and one loft opening only. Lower front obscured. Sheet colour is outside the test. |
| Sveržov · Jozef Kotulič | BJ-WM-41321857 | Parameter | Two full levels and a pointed end. Ground hidden. |
| Sveržov · `*Martin*` | BJ-FM-56590 | Component | Full tip and single light possible. Three stacks exceed the single-stack option. |
| Sveržov · Jozef Kotulič | BJ-WM-41321871 | Family | A low sloping roof and deep gallery change the mass. Residential use unconfirmed. |
| Chmeľová · Raest | BJ-WM-52669860 | Unknown | Civic garage entrance. No usable dwelling test here. |
| Andrejová · matushaun | BJ-FM-399796 | Component | Plain left gable and loft light possible. Apparent side dormer unsupported on this family. Connection uncertain. |
| Becherov · PavolG | BJ-FM-199715 | Family | A long hipped block with multiple dormers requires a different generator. Building use uncertain. |
| Beloveža · M. F. | BJ-FM-743224 | Unknown | A vehicle opening dominates the small end. Exclude from dwelling inference. |

**Transfer is Partial for visible components and Unverified for whole houses.** The first eight observations were withheld from design, with possible pilot thumbnail exposure. The last three followed the third build. The [screening notes](../../../../../../places/sk/districts/bardejov/evidence/bardejov-district/README.md) document sampling, shared authors and limits. All cases have now been seen. The display correction received a repeat check on these examples. There was no new blind final round.

## Next tests before adoption

1. Compare differently maintained houses in the same light. Inspect transverse joints, repaired sheets and local wall ageing from ridge, return and row.
2. Use independent exposures of a window return to check reflection, dark recesses and curtain repetition from pair, lights and front.
3. Obtain a readable local view of the gutter outlet and verge before refining the elbow and fascia. Check eave against front. Seek a second independent street with projecting skirt roofs before adding that component.

Use new streets and photographers for the next transfer review. Preserve the existing deterministic village assignments until these tests and the local geometric fit justify a change.
