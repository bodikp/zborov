# Results

## E00 · Gate alignment

Absolute offset between the centre of the paving and the centre of each modeled opening at No. 28. [Reproduction](tooling.md#e00-gate-check) · [Historical frames](comparisons/README.md).

| Entrance | Archived layout at `2d9340f3` | Current plan at `e292a95c` |
| --- | ---: | ---: |
| Pedestrian gate | 0.879 m | 0.000 m |
| Vehicle gate | 1.837 m | 0.000 m |

The current builder centres both sections by construction. These numbers measure internal consistency. Actual gate locations, heights, walking experience and visual realism remain unverified by this check. The improvement predates this experiment.

## E01 · What the cameras establish

The [control](comparisons/E04-sun.jpg) is the current 30-house street. At station 231 m, look through the wide gate on the left toward the parking pad. The narrow gate on the right leads to a turn back toward the steps. Both crossings reach the right opening. From above the route makes a long dogleg around an empty patch. Its real shape is unresolved.

I inspected the SV-026, SV-028 and SV-029 **model views**. The attempted Google panorama inspection stopped at a traffic challenge. I used eight dated [Panoramax images](../../../places/sk/localities/zborov/evidence/zborov/images/panoramax.json) instead. They are by czecko, 24 August 2024, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The [property survey](../../../places/sk/localities/zborov/survey.md#duklianska-29-30-and-32) explains the numbering.

- **PX-e3f7f6e4, PX-05, PX-1778815e, PX-d06f1324.** Service wires cross the road. Trees, gates and fences screen the yards more heavily than in the visitor.
- **[PX-4c3e6028](https://panoramax.openstreetmap.fr/derivates/4c/3e/60/28/897a-4b72-9509-6b3acd1d17cd/sd.jpg), PX-df813eef.** The raised footway on the left, grassy strip on the right, double-to-single paint transition and yellow end wall at No. 29 are useful checks. The render leaves No. 6 exposed. The survey records a later roof and hard area there. Verify the tree and wire fence before restoring anything from 2024.
- **PX-06, PX-10e4c365.** The peach façade and two dormers locate the neighbouring stretch. Its arched ironwork and patterned apron contrast with the simpler model. These motifs cannot be assigned to No. 28.

The `px` pose uses the recorded position and bearing of PX-4c3e6028. The pole and gate disagree in apparent position. Camera height, pitch and lens are estimates. No independent marks establish a fit. **No calibrated reference, measured site offset or new accuracy score** follows from this experiment.

## E02 · Assembly

[Four paired angles](comparisons/E02-entrances.jpg) · [Walk samples](comparisons/E05-walk.jpg)

**A → A1.** At Nos. 28 and 29 I replaced only the four strips between the asphalt and the gates. The outside ends widen over the last 0.94 m. The sides turn down into the ground. The stock crossing material and its world orientation remain. The replacement also resamples the surface.

| Internal measure, world units | A | A1 |
| --- | ---: | ---: |
| Mean height above the survey surface at the road | 20 mm | 4 mm |
| Drive width at gate → road | 3.31 → 3.31 m | 3.31 → 3.95 m |
| Path width at gate → road | 1.01 → 1.01 m | 1.01 → 1.19 m |

The largest horizontal movement of a gate corner was 0.054 mm. All 3,360 upper triangles passed the terrain penetration check. Those are model measurements. The old dark gap is clearest in E. The revised approach sits better, but a dark wedge remains on the left of the narrow path at an angle. No evidence supports widening the sidewalk, adding a second one, or altering the inner route here. Planting, collision and movement through a gate were outside this render-only change.

## E03 · Materials

[Eight close views](comparisons/E03-paving.jpg) · [Displacement control](comparisons/E03-relief.jpg)

| Change | Observation and decision |
| --- | --- |
| A1 → P · align the shared pavers to the gate | Courses become legible. The old diagonal highlights still stripe several blocks. The orientation now changes under the gate. |
| P → W · darken the edge and two tyre paths | Almost indistinguishable in the blind close-ups. No separate case for making this a default. |
| W → B · reduce normal strength from 0.70 to 0.22 | Less rippling across the drive. B is the visitor candidate throughout the walk and renderer comparison. Still too regular up close. |
| S · [Brick Pavement 04](https://polyhaven.com/a/brick_pavement_04), Charlotte Baglioni, CC0 | Good variation, strong red shift, too dark with the sun off. A different paving material with no support for this site. |
| G · generated concrete | Best close-up under both lights. Restrained joints, mottled tops and some wear. No fair way to attribute the gain to a single map. The individual maps need correction before reuse. |
| H · generated concrete with relief | Stronger bevel shadows than H0 in sun and with the sun off. Both use the same 1 cm grid and 0.12 normal strength. At 231 m that grid adds 304,660 submitted triangles over G for little street-scale gain. Hold the mesh. |

The [generated maps](tooling.md#generated-material) show why inspection matters. The requested six units by twelve courses became four by eleven. Even after correcting the scale and repeating ten courses, the normal channels disagree with the height gradients. Derive normals from a verified height field before adopting a set. All trials retain an abrupt grass boundary.

## E04 · What real-time rendering costs us

[Sun](comparisons/E04-sun.jpg) · [Sun off](comparisons/E04-diffuse.jpg)

| Station 231 m, 768 × 480 | Current | Revised | What changed |
| --- | ---: | ---: | --- |
| Visitor · submitted triangles | A · 5,963,175 | B · 5,964,631 | Two more calls and 1,456 more triangles in B |
| Full foliage · submitted triangles | C · 18,956,551 | D · 18,958,007 | 13,693,568 leaf triangles instead of 721,536 |
| Cycles · transferred triangles | E · 14,839,350 | F · 14,840,680 | View-limited geometry, 12 samples and guided denoising |

**A and C tied. B and D tied.** Full foliage cost roughly 3.18× as many submitted triangles for the frame. This tests one real-time compromise, with the other visitor settings unchanged. It says little about different lighting algorithms or a view inside a tree. Six accumulated samples on a stopped camera improved wires and leaves, but the toothed road paint survived.

**Cycles** gives a clearer shadow under the eaves and exposes the detached edge in E. The road grain looks oversized, the glazing loses detail and the two sun-off frames go especially dark. The projection check agreed within 0.013 px. It measures the same mathematical camera across engines. Terrain sampling, shader support, lighting, materials and display transforms differ. See [transfer checks](log.md#e04--transfer-controls). There is no clean path-tracing-only comparison and no reason here to replace the visitor renderer.

## E05 · Independent judgment

The [blind reviewer](log.md#e05--independent-review) picked B and D together in the wide view, G up close, and **B ahead of A1 ahead of A on the walk**. These are preferences from one independent review. No whole-world score.

- **0–4 s and 12–16 s.** The broad crossing in A ends abruptly. A1 and B ease into the road. A and A1 show the strongest alternating bands on the drive. Posts pass in front of the windows and door convincingly.
- **3–6 s and 10–13 s.** The left lip of the pedestrian approach looks too high even in B. The edge is less visible head-on. The camera reverses at 8 s without turning its head.
- **Reserved angles.** At 222 m B keeps a small advantage. At 244 m B and A1 nearly tie. In SV-028 the mouths barely show. At 184 m the flare still helps on the neighbouring property. The overhead view reveals the discontinuity between the outer courses and the inner pad.
- **Across conditions.** The first tell was the repeated teeth in the road markings, then the fringed edge by the footway, broken wire silhouettes and spiky vegetation. The surface next to the gate matters more than a convincing individual paver when walking past.

### Road paint

[Compare A and L](comparisons/E05-road.jpg). L changes the read of the same 8-bit road field from one filtered sample to explicit interpolation of four neighbouring texels. The marked teeth all but disappear at 231 m in both lights. At 244 m the double lines and the white edge by the pavement are much smoother. No road was redrawn.

For a local check I measured the bottom of the continuous stripe in the sun view at **x = 320–719** in the native 768 × 480 frames. [report.mjs](report.mjs) interpolates the 162/255 mean-RGB crossing and subtracts a 17-column moving mean. Root mean square deviation was **0.734 px in A, 0.644 px with stationary refinement in B and 0.108 px in L**. Varying the threshold from 155 to 170 kept A above 0.73 and L below 0.13. This describes the high-frequency waviness of this line on this software renderer. It is neither a measure of geographic accuracy nor a general image quality score.

The returning reviewer preferred L in all three pairs. Dash ends look a little soft and the near kerb still looks corrugated. The improvement points to filtering precision as a likely cause on this driver. Four reads may cost more on a phone. Test the visible effect and cost on hardware before changing the shared shader. A and L use the same road geometry. Ancillary passes and streaming can change total draw counts between captures.

### Performance

Each run started a fresh browser process and used local assets. At 1280 × 720 the driver was **CPU llvmpipe**. Each pass sampled the route every 3 m in both directions, 25 intervals in all. Times include a forced pixel read for completion. The interval includes automation overhead. Neither device refresh nor user input is measured.

| Browser | First / settled draw since init | Median interval by pass | Interval p50 / p95 / worst | Draw p50 / p95 / worst | Peak street counter |
| --- | --- | --- | --- | --- | ---: |
| A | 97.6 / 134.5 s | 4,853 / 4,483 / 4,481 ms | 4,830 / 7,815 / 13,290 ms | 4,816 / 7,801 / 13,273 ms | 58.91 MiB |
| B | 96.9 / 143.5 s | 4,987 / 5,185 / 5,271 ms | 5,271 / 8,779 / 12,532 ms | 5,254 / 8,619 / 12,518 ms | 58.81 MiB |

The counter covers the street allocator, reservations, textures and detail buffers. It excludes process memory and the experiment's separate patch meshes. These runs establish neither memory savings nor a reliable time penalty on a GPU. Load times include local initialization and shader compilation. A physical desktop and tablet were unavailable. The proposed [33.3 ms tablet p95](../../../scenes/studies/duklianska-26-30/2026/README.md) remains untested.

## E06 · Cinematic stills

The [Blender study](cinema.md) reuses D's transferred street for a higher-sample repeat of F and three directed views. It follows the blind comparison. These plates have no effect on the earlier ranking.

[Decision and what would change it](decisions.md)
