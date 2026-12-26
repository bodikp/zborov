# Landmark evidence and model decisions

Before editing, follow the [landmark modelling guide](modelling.md). Each **inventory** lists sources and leads. Each **period file** records which features they support, what the model does with them and what still needs checking.

## Košice · Staré Mesto

| Landmark | Inventory | Present study | Historical comparison |
| --- | --- | --- | --- |
| St Elisabeth Cathedral · Dóm svätej Alžbety | [Structure and interior](ke-elisabeth/evidence.md) | [2026](ke-elisabeth/versions/2026.md) | [Around 1910](ke-elisabeth/versions/1910.md) |

The [first Lab scene](../../kosice/square.md) includes a provisional 2026 cathedral shell and nave. The [Košice survey](../../kosice/cathedral-survey.md) now supports the roof section. [Photo Lab](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice) has 13 fitted and ten estimated cameras. See [five further rounds of review](ke-elisabeth/rounds-2026.md). There is no visitor model. The earlier period remains a research study.

## Zborov

| Landmark | Inventory | Village models | Isolated study |
| --- | --- | --- | --- |
| St Sophia · Kostol sv. Žofie | [Church and adjoining estate](sophia/evidence.md) | [1955](sophia/versions/1955.md) · [2026](sophia/versions/2026.md) | [1910](sophia/versions/1910.md) |
| Šerédy manor · Kaštieľ Šerédiovcov | [Manor and exhibition](manor/evidence.md) | [1955](manor/versions/1955.md) · [2026](manor/versions/2026.md) | — |
| St Margaret · Kostol sv. Margity Antiochijskej | [Parish church](margaret/evidence.md) | [1955](margaret/versions/1955.md) · [2000+](margaret/versions/2026.md) | — |
| St Anne · Kaplnka sv. Anny | [Chapel](chapel/evidence.md) | [1955](chapel/versions/1955.md) · [2000+](chapel/versions/2026.md) | — |
| Rákóczi manor · Rákociho kaštieľ | [Sources](rakoczi/evidence.md) | — | [1910](rakoczi/versions/1910.md) |
| Timber belfry · Drevená zvonica | [Sources](belfry/evidence.md) | [2026](belfry/versions/2026.md) | — |
| St John of Nepomuk · Sv. Ján Nepomucký | [Sources](nepomuk/evidence.md) | [2026](nepomuk/versions/2026.md) | — |

## Independent review

Read the period’s **Parity brief** before modelling or judging it. Give the reviewer the [judge prompt and run inputs](modelling.md#judge-prompt-v1). Record each verdict and the visible reason in the period file. A camera fit measures projection error only.

## Period coverage

These placements and studies refer to Zborov. The columns identify model slots. St Margaret and St Anne use the modern slot for a **2000+** reconstruction. Their [baseline review](parish-judgment.md), [rounds 1–5](parish-iterations.md) and [rounds 6–15](parish-rounds-6-15.md) identify the observations used for each part and the independent verdicts.

The mid-century village is **1955**. A missing model can mean that the structure was absent, that research remains open, or that a separate exterior still needs building. Keep these cases distinct.

| Landmark | c. 1910 | 1955 | 2026 |
| --- | --- | --- | --- |
| St Sophia | Early exterior with the estate | Provisional village shell | Village |
| Šerédy manor | Establish prewar roof and bays | Provisional village shell | Village |
| St Margaret | Separate the early repairs from later fabric | Provisional village shell | Village |
| St Anne | Check the 1902 to 1924 repair interval | Provisional village shell | Village |
| Rákóczi manor | Intact estate study | Possible ruins. Seek a dated view between R13 and R14 | Cleared |
| Timber belfry | Present cemetery layout postdates this period | Present cemetery layout postdates this period | Village and study |
| St John | Seek a dated bridge view showing the statue | Check survival, bank position and enclosure independently | Provisional village and study |

The [period rationale](../../research/methods/periods.md) and [clearance accounts](../../research/landmarks/rakoczi-manor.md#what-to-show-in-1955) explain the time slices. Neither the date of the statue nor a current geographic pin establishes a historical shelter.

## Checking a camera

[Landmark studies](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/RK-01) has six fitted cameras and three estimates for St John. Choose **Compare photo** and adjust opacity. For K25 open **Source** and use **Open local copy** with the uncropped postcard. For St John the Lab extracts the recorded crop from the full frame. Local files stay on the device.

**Show alignment** draws a ring at each image mark used in fitting, a square at each reserved mark and a white dot at the model projection. Orbit to inspect the geometry, then use **Reset view** to recover the registered frame. The two errors are mean Euclidean distances divided by full photo width. Checks are excluded from the camera solve. Marks from one image still share a lens and viewpoint. BEL-02 uses an independent angle with the belfry dimensions held fixed.

For an update, record the model year, source bounds and [named landmarks](../../assets/scenes/heritage-fits.js). Recheck their coordinates after geometry changes. Pixel origin is the top left. X, Y and Z refer to each model’s local frame in metres. Keep all marked points off people, occlusions and transient features. Mark reserved points with a trailing 1 before fitting. Use reasonably distributed controls at different depths.

Run `python3 tools/fit-heritage.py R04` with NumPy and SciPy, or omit the ID for all six. The robust perspective fit starts from approximate poses. It adjusts eye, direction, vertical field, vertical shift and roll. Shift is a fraction of frame height, positive down. Roll is in degrees, clockwise in the image. Compare the proposed poses and held-out errors before copying accepted values into the register. Estimates in [heritage.js](../../assets/scenes/heritage.js) stay at Support or Context. Use `node tools/render-heritage.mjs` for all twelve frames including overviews under `exports/heritage/`. Neither tool downloads photographs. Check the result by eye, record remaining discrepancies and run `node tests/heritage-studies.test.js`.

The [wayside models](../../assets/architecture/wayside.js) also appear in the 2026 village. The Rákóczi study includes the early St Sophia exterior in its own local frame. R04 and K25 have separate records against today’s church.

The four earlier 1955 and 2026 models share [construction code](../../packages/world/heritage.js). The [camera register](../../assets/scenes/landmark-views.json) describes the isolated 2026 models. An earlier photograph fitted to one of those buildings still needs a new check against the historical state. See [the period choices](../../research/methods/periods.md) and [the camera guide](../photo-lab.md).

See the [shared surface review](surface-review.md) for the material audit and authoring instructions. Each 2026 version records its own camera checks. All four 1955 exteriors are provisional. Open a **Study · 1955** entry in the Lab’s Production scene picker to check the older shells under live light.

For St Margaret and St Anne, compare the [aerial roof checks](parish-survey.md) with the [street elevations](../photo-lab.md#how-close-is-the-fit). The two checks measure different features.

## Reading the records

The first reviews reconstructed earlier choices from code, camera fits and comparisons. New sources are candidates for verification. Their inclusion does not establish what an earlier modeller saw. The [1910 estate model](rakoczi/versions/1910.md) is an isolated reconstruction. [Košice around 1910](ke-elisabeth/versions/1910.md) remains a research question.

Use the [new period template](modelling.md#period-template) for a new source, model decision or state, then [record the comparison](../world-building.md#5-verify-and-record-the-result).
