# Landmark evidence and model decisions

Before editing, follow the [shared evidence procedure](../world-building.md#landmark-evidence). Each **inventory** lists sources and leads. Each **period file** records which features they support, what the model does with them and what still needs checking.

| Landmark | Inventory | Village models | Isolated study |
| --- | --- | --- | --- |
| St Sophia · Kostol sv. Žofie | [Church and adjoining estate](sophia/evidence.md) | [1955](sophia/versions/1955.md) · [2026](sophia/versions/2026.md) | [1910](sophia/versions/1910.md) |
| Šerédy manor · Kaštieľ Šerédiovcov | [Manor and exhibition](manor/evidence.md) | [1955](manor/versions/1955.md) · [2026](manor/versions/2026.md) | — |
| St Margaret · Kostol sv. Margity Antiochijskej | [Parish church](margaret/evidence.md) | [1955](margaret/versions/1955.md) · [2026](margaret/versions/2026.md) | — |
| St Anne · Kaplnka sv. Anny | [Chapel](chapel/evidence.md) | [1955](chapel/versions/1955.md) · [2026](chapel/versions/2026.md) | — |
| Rákóczi manor · Rákociho kaštieľ | [Sources](rakoczi/evidence.md) | — | [1910](rakoczi/versions/1910.md) |
| Timber belfry · Drevená zvonica | [Sources](belfry/evidence.md) | [2026](belfry/versions/2026.md) | — |
| St John of Nepomuk · Sv. Ján Nepomucký | [Sources](nepomuk/evidence.md) | [2026](nepomuk/versions/2026.md) | — |

The [Landmark studies](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi) page uses seven estimated local cameras. [Study poses](../../assets/scenes/heritage.js) record the eye and target in metres, vertical field of view in degrees and source aspect ratio. For SJ-01 use the recorded pixel crop. For K25 open the Source link and compare a local copy in the original proportions. Local files stay on the device. Run `node tools/render-heritage.mjs` to render all ten frames including overviews under `exports/heritage/`. The tool does not download evidence. Keep the estimates at **Support** until a fit to the correct period is verified. The two [wayside models](../../assets/architecture/wayside.js) also appear in the 2026 village.

The four earlier 1955 and 2026 models share [construction code](../../packages/world/heritage.js). The [camera register](../../assets/scenes/landmark-views.json) describes the isolated 2026 models. An earlier photograph fitted to one of those buildings still needs a new check against the historical state. See [the period choices](../../research/methods/periods.md) and [the camera guide](../photo-lab.md).

See the [shared surface review](surface-review.md) for the material audit and authoring instructions. Each 2026 version records its own camera checks. All four 1955 exteriors are provisional. Open a **Study · 1955** entry in the Lab’s Production scene picker to check the older shells under live light.

For St Margaret and St Anne, compare the [aerial roof checks](parish-survey.md) with the [street elevations](../photo-lab.md#how-close-is-the-fit). The two checks measure different features.

## Reading the records

The first reviews reconstructed earlier choices from code, camera fits and comparisons. New sources are candidates for verification. Their inclusion does not establish what an earlier modeller saw. The 1910 study records hypotheses only.

Use the [landmark procedure and new period template](../world-building.md#landmark-evidence) for a new source, model decision or state, then [record the comparison](../world-building.md#5-verify-and-record-the-result).
