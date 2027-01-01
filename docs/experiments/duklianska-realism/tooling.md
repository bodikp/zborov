# Tools and reproduction

Run from the repository root with Node 24 and the root lockfile dependencies. Record the revision, media and parameters of each capture in the [log](log.md).

## E00 gate check

Reproduce the [measurements](results.md) at `e292a95c`. The [original strips](https://github.com/bodikp/zborov/blob/2d9340f34d2e6909cd0746c13afffb91311d1ea5/packages/world/streetCraft.js) ran from a road station to a fixed yard point. The road guide and gate endpoints agree across these revisions. Intersect each old centreline with the gate line and measure along the fence from the gate midpoint. For the [current plan](../../../packages/world/streetAccess.js), use the midpoint of the paving section at the gate. Both distances are in survey metres.

```sh
node --test tests/street-render.test.js tests/privacy.test.js
node --input-type=module <<'JS'
import {station} from './packages/world/roads.js'
import {gates, accessPlan} from './packages/world/streetAccess.js'
const plan = accessPlan(true)
const sub = (a,b) => [a[0]-b[0],a[1]-b[1]]
const cross = (a,b) => a[0]*b[1]-a[1]*b[0]
for (const [name,edge,end] of [
  ['walk28',-3.48,[346.3,2.18]],
  ['drive28',-3.45,[347.2,4.29]]
]) {
  const gate = gates[name], [lo,hi,d] = gate
  const a = station(lo,d), b = station(hi,d), axis = sub(b,a)
  const start = station((lo+hi)/2,edge), line = sub(end,start)
  const fraction = cross(sub(start,a),line)/cross(axis,line)
  const old = Math.abs(fraction-.5)*Math.hypot(...axis)
  const [l,r] = plan.find(run => run.gate===gate && !run.link).sections[1]
  const current = Math.hypot(...a.map((v,i) => (l[i]+r[i]-v-b[i])/2))
  console.log(name,old.toFixed(3),current.toFixed(3))
}
JS
```

## Reuse for the visual trials

| Question | Starting point | Limit |
| --- | --- | --- |
| Which world and camera? | [Whole street](https://zborov-lab.bodikp.chatgpt.site/production.html#duklianska), [street cameras](../../../places/sk/localities/zborov/worlds/2026/parts/duklianska/cameras.json), [panorama and walking poses](../../../packages/world/streetRoute.js) | Use Houses (`g36`) for the current approaches. The [five-house compiler](../../../tools/g8-street.mjs) deliberately preserves the original lots. The elevated entrance view is an inspection pose. |
| Does the geometry connect? | [Street tests](../../../tests/street-render.test.js) and, after a matching Lab build, `node tools/audit-street.mjs` | Check the rendered edges and walk both ways even if the plan and clearance checks pass. |
| Can we repeat a shot? | [Visitor capture](../../../tools/render-street-live.mjs) with `--physical --daylight` for the built-in street checks when the matching atlas is available | Verify the revision, active daylight charts and populated textures. Preserve the exact camera separately for any additional shot. |
| Can we compare the renderers? | [Shared Cycles adapter](../../../packages/renderer/cycles-scene.js) and [earlier validation](../../../research/rendering/validation.md) | Confirm the export contains the current street and all relevant passes. The saved five-house Cycles frame cannot serve as E or F. |
| Can we sustain the quality? | [Street benchmark](../../../packages/world/streetTour.js) and [12 m route reference](../../../assets/scenes/g8-path.js) | The built-in world benchmark spans a longer route. Replay the short segment in the current world and label the two measurements separately. |

## Visitor and Cycles

Use fresh output folders under ignored `exports/`. The browser needs a matching Lab build (`dist/production.js`, `dist/street/views.json` and the street textures), the corresponding visitor `media` directory, Chromium, and Node Playwright available locally or on `NODE_PATH`. Point `CHROMIUM` at the executable if needed. This test does not call a deployed site. The harness intercepts local assets and blocks outside requests.

Start with a quick control, without any generated or scanned inputs. Use a matching baked atlas or recreate it in an empty staging directory with the shared bake tools.

```sh
D=docs/experiments/duklianska-realism
S="$PWD/exports/duklianska-run"
mkdir -p "$S"
ln -s "$PWD/packages" "$S/packages"
node tools/bake-daylight.mjs "$S"
blender -b --factory-startup -t 4 --python-exit-code 1 -P tools/bake-daylight.py -- "$S"
export MEDIA="$PWD/exports/site-zborov/media" ATLAS="$S/valley-gi.lut"
export MESA=1
node "$D/measure.mjs"
OUT="$S/check" RUNS='A:sun:26,28,29,w231;B:sun:w231' node "$D/capture.mjs"
```

`MESA=1` selects the software ANGLE / EGL path used here. Omitting it selects SwiftShader. Neither is a device benchmark. Each RUNS item contains variant, lighting mode, comma-separated poses and optionally the poses to transfer. Walk and benchmark runs supply their own poses. The [variant definitions](results.md) and [settings](log.md) describe the comparisons. The harness stores camera matrices and counters beside the frames. Stills append to `shots.jsonl`.

For the complete matrix, put the four generated PNGs described below and the four 1K JPEGs from [Brick Pavement 04](https://polyhaven.com/a/brick_pavement_04) in `$S/maps`. Rename the latter's diffuse, OpenGL normal, roughness and displacement files to `brick_pavement_04.jpg`, `nor_gl.jpg`, `rough.jpg` and `disp.jpg`. S loads the set but uses only the first three channels. Omit G, H, H0 or S runs when those sources are absent. A through F require neither set.

```sh
export OUT="$S/frames" PACKET="$S/transfer"
MAPS="$S/maps" RUNS='A:sun:w231;C:sun:w231:w231;C:diffuse:w231;A:diffuse:w231;A1:sun:w231;P:sun:w231;W:sun:w231;B:sun:w231;D:sun:w231:w231;D:diffuse:w231;B:diffuse:w231;B:refined:w231;S:sun:w231;G:sun:w231;H:sun:w231;G:diffuse:w231;A:sun:lip;A1:sun:lip;P:sun:lip;W:sun:lip;B:sun:lip;S:sun:lip;G:sun:lip;H:sun:lip;B:diffuse:lip;G:diffuse:lip;S:diffuse:lip' node "$D/capture.mjs"

# For Blender builds without integrated denoising, export OIDN_LIBRARY
# pointing to the local Open Image Denoise 1.x shared library.
for pair in C:E D:F
do
  packet="$PACKET/${pair%:*}-sun/w231"
  out="$OUT/${pair#*:}"
  SAMPLES=12 blender -b --factory-startup -t 4 --python-exit-code 1 \
    -P "$D/render.py" -- "$packet" "$out"
  cp "$packet/checks.json" "$out/"
done

RUNS='A:sun:entry,28,r222,r244,w184,px;B:sun:px,w184,r244,r222,28,entry;A1:sun:entry,28,r222,r244,w184' node "$D/capture.mjs"
WIDTH=512 WALK=32 RUNS='A:sun;B:sun;A1:sun' node "$D/capture.mjs"
for t in A B
do
  WIDTH=1280 TRIAL="$t" BENCH=4 OUT="$S/bench" node "$D/capture.mjs"
done
MAPS="$S/maps" OUT="$S/follow" RUNS='A:sun:w231;H0:sun:w231;A:sun:lip;H0:sun:lip;H:sun:lip;H0:diffuse:lip;H:diffuse:lip;A:sun:w231;L:sun:w231;L:diffuse:w231;A:diffuse:w231;A:sun:r244;L:sun:r244' node "$D/capture.mjs"
node "$D/report.mjs" "$OUT" "$S/bench" "$S/follow"
node "$D/boards.mjs" "$OUT" "$S/plates" "$S/follow"
```

For a single walk, encode at four new frames per second. The 24 fps presentation repeats each frame six times. Inspect the return as well as the outward view. `report.mjs` checks all 65 poses per variant and reports nearest-rank timing statistics for 25 samples per benchmark. Frame zero is the common starting position. Each pass then advances eight times in 3 m steps. Keep benchmarks separate from video generation.

```sh
ffmpeg -framerate 4 -i "$OUT/A-sun/%04d.jpg" -vf fps=24,format=yuv420p \
  -c:v libx264 -crf 16 -movflags +faststart "$S/A.mp4"
```

## Generated material

Four separate 1,254 × 1,254 lossless image-generation outputs. Generate `base.png` first. Request each other channel as an edit of the original base. Use the [shared map checks](../../../.agents/skills/world-building/photorealism.md). A newly generated tile will differ from this trial. The run's raw images and prompts are retained in the accompanying `Duklianska-materials.zip` outside Git.

The base depicts four 200 mm units across and eleven 100 mm courses. Crop the first 1,140 rows consistently across all channels, then repeat every 0.8 × 1.0 m. [aprons.js](aprons.js) does this before mipmapping. Only base colour uses sRGB. Height spans a nominal 6 mm with 85% as zero. The displacement tapers to zero at the gate. This is a material proposal, not measured relief.

Over the ten horizontal joints, the row-mean red-channel minima of the base and height fell within two pixels. With one-pixel central differences of height, the absolute normalized dot product of centred red normals with horizontal slope was 0.28, compared with 0.68 with vertical slope. Green was 0.39 horizontally and 0.27 vertically. That cross-axis response is suspicious even allowing for a change of sign. Good joint alignment alone cannot validate a normal map.

<details>
<summary>Image prompts and SHA-256 fingerprints</summary>

### base.png

Generate one seamless square 1:1 PBR BASE COLOR MAP for a real concrete-block driveway in rural eastern Slovakia. A strictly orthographic perpendicular close-up of a 1.20 m x 1.20 m patch of medium cool grey, lightly aged rectangular pressed concrete pavers. Exactly 6 full 200 mm pavers across by 12 courses of 100 mm high pavers, offset half a brick on alternate rows in running bond. Precisely horizontal and vertical narrow sand-darkened joints, tiny rounded bevels, subtle mottled aggregate and tiny blade-size specks of moss in occasional joints, local tonal variation between units. Use plausible, subtle greys, worn surfaces with slight staining. Neutral ambient diffuse albedo with NO directional shadows, highlights or gradients. Absolutely seamless repeat on BOTH axes, no borders, no text, no markings, no framing. Fill the entire frame with the tileable albedo texture, not a collage.

### normal.png

Convert this exact square texture into a tangent-space OpenGL +Y PBR normal map. Flat is RGB 128,128,255 lilac blue. Directional colors only from the chamfered paver edges sloping down into the sand joints and faint surface irregularities. No color or shadows or occlusion. Keep 100% of the input frame and the precise pixel structure of all ELEVEN staggered courses, FOUR pavers wide, original orientation. Do not add, remove, crop or move any joints. Output only that single lossless technical map at the same scale, edge to edge. No text, no labels.

### height.png

Convert this exact square texture into a monochrome PBR height displacement MAP. White projects out, black recedes. Approximated 6 mm range. Paver tops near 85% white, joint bottoms 10%, soft chamfers in between, restrained stone pores. No directional shading. Keep 100% of the input frame and the precise pixel structure of all ELEVEN staggered courses, FOUR pavers wide, original orientation. Do not add, remove, crop or move any joints. Output only that single lossless technical map at the same scale, edge to edge. No text, no labels.

### roughness.png

Convert this exact square texture into a grayscale PBR roughness map. White means rough. Concrete near 72% grey, slightly smoother on the worn crests, sand and grit in joints rougher and lighter. Represent how glossy each location is, never copy the albedo. Keep 100% of the input frame and the precise pixel structure of all ELEVEN staggered courses, FOUR pavers wide, original orientation. Do not add, remove, crop or move any joints. Output only that single lossless technical map at the same scale, edge to edge. No text, no labels.

```text
be885eca80f45256d676d83aa4eb8ec009a9d7e0237f612a59e826faa745fc39  base.png
5ba404dfc5e66bce305534e6d6c329294d64121a203d39e396dbef0e2fc4fec1  height.png
69a77e4ab32f9d887c57796b567d3c2e7d2fd69b723a5e84d940799caaecd520  normal.png
4f504f49b41d763ecafb4eeb3805cd90c4c711309e870c94073bc5f66068c83f  roughness.png
```

</details>
