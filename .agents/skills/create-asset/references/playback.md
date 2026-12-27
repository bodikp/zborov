# Village life inputs and review tools

## Review controls

1. Save the base revision, brief and a baseline first. Use [the registered views](../../../../assets/life/studies.js) for lens target, frame rate, cycle interval and named eyes. Hold the side view out of fitting. Fix renderer, aspect, lighting, resolution and time before comparing revisions. Use the same action and props in isolation and in the scene.
2. Open the subject on the existing Life page. Pause, select a camera, step or scrub. The address records the preset, frame and isolation. Orbit is temporary. **Reframe** restores the preset. In **Review** save the unmarked canvas or wipe against a local baseline of the same aspect. Keep the reference's source ID and scope with the review.
3. Inspect face or head, garment or feather detail, full figure, back, load and contact. Render the unaltered action twice. Review at normal speed first, then quarter speed and frame step. Include transitions and natural spectator height. Record any missing views or footage. Keep offline shading and live renderer results separate.

## Capture and verify

Use the [release cache or conversions](#rebuild-the-people-and-hens) and build the Lab. The optional capture script uses Python with Playwright, Chromium and FFmpeg on the local build. It drives the same frame control as the viewer, captures the canvas without labels, and writes a camera and frame manifest. Use an output directory outside the build and Git. With no stride option it captures every frame. The MP4 repeats the sampled cycle twice at its original duration. Use the isolated view for a neutral sky and only the subject, contact surfaces and props.

```sh
npm run check:life
python3 tools/capture-life.py hen /tmp/review --view contact --frame 30 --width 960 --height 600
python3 tools/capture-life.py farmer /tmp/review --view hands --frame 16 --solo --width 960 --height 600
python3 tools/capture-life.py guest /tmp/review --solo --motion --stride 2 --width 448 --height 280
```

Keep the clip beside its camera and frame manifest. Follow [Replaying the review](#replaying-the-review) to distinguish playback gaps, sampled frames and a performance watched in real time. Record any missed intervals before drawing a conclusion about motion.

The source-only tests may skip absent media. The release check requires the licensed rigs, texture inputs, evidence keys, four verdicts and a valid review frame. It prints a digest covering the viewer, rig logic, views, shared materials, dependency lock and packed inputs. When it changes, inspect the diff, repeat affected captures and record the review before changing the digest in [reviews.js](../../../../assets/life/reviews.js). Preserve gaps as Unverified. The digest identifies the checked inputs. It cannot judge the images.

### Replaying the review

Build the Lab with its licensed inputs. Use the capture command for each of `hen`, `farmer` and `guest`. The optional `--mesa` selects ANGLE EGL on the Linux review host. The MP4 and its matching JSON stay together. Use fresh output folders for each playback.

```sh
python3 tools/capture-life.py hen /tmp/life --mesa --motion --solo --width 800 --height 500
python3 tools/play-life.py /tmp/life/hen-body-solo.mp4 /tmp/life/normal
python3 tools/play-life.py /tmp/life/hen-body-solo.mp4 /tmp/life/slow --rate .25 --start .6 --end 4.2
```

The reviewer used a local version of the player above. Chromium plays the video against the browser clock. Its video frame callback records the presentation time, expected display time, media time and the visible frame. Read each sheet left to right, top to bottom, with the zero-based source indices in `timing.json`. A missing callback can occur even when the browser reports no dropped frames. Preserve the first log, replay without competing renders and inspect any missing indices directly in the source clip. Compare normal speed, slow replay, the repeated-cycle boundary and selected details at native size. Record the actual coverage and limitations. A timing log alone gives no visual verdict.

### Rebuild the people and hens

For releases, use the previous Lab's `dist/world` as `ZBOROV_G7_CACHE` or prepare `exports/life/people` locally. Keep the source packs and exported media outside Git. Use [Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox/tree/0943055db6ec570bcef9f2c8b41c9e5467c808f9) and [CMU BVH](https://github.com/una-dinosauria/cmu-mocap/tree/09a07f54f3bbb58797325f009282d0b2048a2871) at the linked revisions. The Blender job lists name the required adult folders and animations and the brown and white chicken folders under Assets/Animals. Point ROCKET and CMU at the respective checkouts. Run with Blender 4.3, Node 24 and ImageMagick.

```sh
blender -b --python-exit-code 1 -P tools/life-people.py -- "$ROCKET" "$PWD/exports/life/people"
blender -b --python-exit-code 1 -P tools/life-hens.py -- "$ROCKET" "$PWD/exports/life/people"
node tools/life-motion.mjs "$CMU/data/080/80_34.bvh"
curl -fLsS 'https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/ludwikowice_farmland.jpg' -o exports/life/fields.jpg
convert exports/life/fields.jpg -resize 4096x2048 -strip -quality 85 exports/life/people/fields.webp
node tests/village-life.test.js
```

Use `loadPeople(old)` then `person(parent,id,assets[id])` from `assets/life/people.js`. Each instance owns its rig. Call `update(seconds)` and move walkers along a route at about 1.1 m/s. Use a fresh load or a skeleton clone for additional instances. The hen helper in `assets/life/hens.js` clones the skeleton of each bird. Run `npm run check:life` on the built Lab for the complete media, stale review and geometry checks.

Ground maps use Poly Haven's [Rocky Terrain 02](https://polyhaven.com/a/rocky_terrain_02) and [Cobblestone Floor 01](https://polyhaven.com/a/cobblestone_floor_01) under [CC0](https://polyhaven.com/license). For offline use, put the 1K diffuse JPEGs in `exports/life/soil.jpg` and `exports/life/paving.jpg` before building. The packer checks hashes, also accepts a previous Lab cache and falls back to Poly Haven URLs when inputs are absent.
