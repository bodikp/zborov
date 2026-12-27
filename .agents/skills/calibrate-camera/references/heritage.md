# Local cameras for the heritage studies

[Landmark studies](https://zborov-lab.bodikp.chatgpt.site/heritage.html#rakoczi/RK-01) has six fitted cameras and three estimates for St John. Choose **Compare photo** and adjust opacity. For K25 open **Source** and use **Open local copy** with the uncropped postcard. For St John the Lab extracts the recorded crop from the full frame. Local files stay on the device.

**Show alignment** draws a ring at each image mark used in fitting, a square at each reserved mark and a white dot at the model projection. Orbit to inspect the geometry, then use **Reset view** to recover the registered frame. The two errors are mean Euclidean distances divided by full photo width. Checks are excluded from the camera solve. Marks from one image still share a lens and viewpoint. BEL-02 uses an independent angle with the belfry dimensions held fixed.

For an update, record the model year, source bounds and [named landmarks](../../../../assets/scenes/heritage-fits.js). Recheck their coordinates after geometry changes. Pixel origin is the top left. X, Y and Z refer to each model’s local frame in metres. Keep all marked points off people, occlusions and transient features. Mark reserved points with a trailing 1 before fitting. Use reasonably distributed controls at different depths.

Run `python3 tools/fit-heritage.py R04` with NumPy and SciPy, or omit the ID for all six. The robust perspective fit starts from approximate poses. It adjusts eye, direction, vertical field, vertical shift and roll. Shift is a fraction of frame height, positive down. Roll is in degrees, clockwise in the image. Compare the proposed poses and held-out errors before copying accepted values into the register. Estimates in [heritage.js](../../../../assets/scenes/heritage.js) stay at Support or Context. Use `node tools/render-heritage.mjs` for all twelve frames including overviews under `exports/heritage/`. Neither tool downloads photographs. Check the result by eye, record remaining discrepancies and run `node tests/heritage-studies.test.js`.

The [wayside models](../../../../assets/architecture/wayside.js) also appear in the 2026 village. The Rákóczi study includes the early St Sophia exterior in its own local frame. R04 and K25 have separate records against today’s church.

The four earlier 1955 and 2026 models share [construction code](../../../../packages/world/heritage.js). The [camera register](../../../../assets/scenes/landmark-views.json) describes the isolated 2026 models. An earlier photograph fitted to one of those buildings still needs a new check against the historical state. See [the period choices](../../../../research/methods/periods.md) and [the camera guide](photo-lab.md).

See the [shared surface review](../../../../assets/materials/architectural-finishes/versions/base/surface-review.md) for the material audit and authoring instructions. Each 2026 version records its own camera checks. All four 1955 exteriors are provisional. Open a **Study · 1955** entry in the Lab’s Production scene picker to check the older shells under live light.

For St Margaret and St Anne, compare the [aerial roof checks](../../../../places/sk/localities/zborov/landmarks/margaret/versions/2026/reviews/parish-survey.md) with the [street elevations](photo-lab.md#how-close-is-the-fit). The two checks measure different features.
