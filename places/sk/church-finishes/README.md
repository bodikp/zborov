# Church finishes

**R2 reached in all 46 daylight renders.** Each church passed independent visual review in WebGL and Blender Cycles at visitor scale. The [fifth review](fifth/README.md) gives the evidence, including remaining visual weaknesses, for every camera and lighting condition.

| Church | Street and entrance | Interior | WebGL at R2 | Cycles at R2 |
| --- | --- | --- | --- | --- |
| Košice · St Elisabeth | [Compare](fifth/kosice-outside.webp) | [Compare](fifth/kosice-inside.webp) | 7 of 7 | 7 of 7 |
| Prešov · St Nicholas | [Compare](fifth/presov-outside.webp) | [Compare](fifth/presov-inside.webp) | 8 of 8 | 8 of 8 |
| Zborov · St Margaret | [Compare](fifth/zborov-outside.webp) | [Compare](fifth/zborov-inside.webp) | 8 of 8 | 8 of 8 |

R2 means that the forms, finishes, contact and lighting hold together convincingly in a high-quality game. This study covers daylight stills of the detailed buildings from the street, at the entrances and inside. Motion, night, the surrounding town, and performance on a visitor’s device remain untested here. The changes are confined to the studies.

The [geometry review](../landmark-walkthrough.md) and its outstanding issues stay on record. The full 151-camera accuracy review with 889 feature assignments is a separate task. Its neutral controls, photo registrations, evidence and scores stay in place. The finish study cannot confer an accuracy or coverage score.

| Review | Outputs meeting R2 | What changed |
| --- | --- | --- |
| [First](first/README.md) | 9 of 46 | Established the baseline with painted panels and a common material library. |
| [Second](second/README.md) | 15 of 46 | Revised timber, reflections, windows and lighting. |
| [Third](third/README.md) | 31 of 46 | Improved portal carving, glazing and contact with the ground. |
| [Fourth](fourth/README.md) | 39 of 46 | Zborov passed both renderers. Remaining issues included the hanging Madonna and Prešov’s spire and porch. |
| [Fifth](fifth/README.md) | 46 of 46 | The medallion, copper, portico, Calvary and pews passed close inspection. |

## Required evidence

Use the exact poses and roles in the linked station files. Each carries a digest of the parent neutral model and station file. Each church has five photo views. The other views inspect a nearby angle or repeat a camera with a lower sun.

| Church | Exterior and entrance | Interior | Nearby inspections | Repeat in low sun |
| --- | --- | --- | --- | --- |
| [Košice · St Elisabeth](kosice.json) | KE-WM-192132, KE-WM-11083245 | KE-WM-43591043, KE-FM-335231, KE-WM-43587403 | north-east | KE-WM-11083245 |
| [Prešov · St Nicholas](presov.json) | E01, E11, E15 | H07, H09 | north-landing, choir-steps | E11 |
| [Zborov · St Margaret](zborov.json) | M02, LM-MARG-06, LM-MARG-08 | LM-153, LM-155 | side-door, aisle | LM-MARG-06 |

An independent reviewer scores each of the 23 conditions in both WebGL and Cycles. First inspect unmarked frames, then details at native size and the corresponding source. Check oblique views for contact and depth, then read the same materials under the second sun. Record the first visible failure, the affected renderer and any reliance on inference. All 46 verdicts must be R2 or higher. A missing, outdated or failed verdict keeps the church open. Never average the results.

### Early reviews

- **Košice** · Both renderers scored R1 on the three interiors and the north portal. Rigid robes, dark joinery, bright vault colour, uneven floor reflections and masonry competing with the carving were visible even with the altar panels in place.
- **Prešov** · All eight WebGL conditions scored R1. Reviewers called out a red roof that read as a sheet, brickwork across the porch shafts, black retables and pews, excessive yellow and weak contact at the choir steps.
- **Zborov** · M02 and LM-MARG-08 scored R2 in WebGL. The other six scored R1. Dotted roof seams, uniform metal, opaque glass, empty frames and lost pew detail stood out.

These findings describe working drafts. Later reviews must cover the complete current builds.

## Reproduce

Use the repository Node dependencies, Chromium with WebGL 2, Python with Playwright, and Blender 4.3 with NumPy and Open Image Denoise. The bundled denoiser is used where available. On builds without it set OIDN_LIBRARY to the external OIDN 1.x shared library. The first study used five Cycles samples per pixel and denoising. The second used six in Prešov and five elsewhere. The third used nine in Prešov, six in Zborov and five in Košice. The fourth and fifth reviews use the settings below. Increase SAMPLES for inspection.

Place the four original JPEGs named by evidence ID in exports/church-art, or set ART_ROOT to their directory. [The artwork ledger](../../../tools/church-artwork.mjs) gives the page, author, licence and exact byte digest. The export checks each file and writes CREDITS.txt. Use KE-WM-53025457.jpg, D12.jpg, D17.jpg and LM-153.jpg. Only the flat painted fields sample these originals. In Zborov this includes the two wall pictures and the small painting high on the retable. In particular LM-153 is also the reference for the view of the Zborov paintings. Those details are source dependent. Keep the source terms with any redistribution.

From the repository root, run

```sh
for church in kosice presov zborov
do
  case "$church" in
    kosice) edge=772; samples=5; low=KE-WM-11083245-late ;;
    presov) edge=752; samples=6; low=E11-late ;;
    zborov) edge=752; samples=6; low=LM-MARG-06-late ;;
  esac
  out="exports/finish/$church"
  node --max-old-space-size=5340 tools/church-study.mjs "$church" "$out" "$edge"
  ids=$(node -p "Object.keys(require('./$out/scene.json').views).join(' ')")
  python3 tools/church-webgl.py "$out" $ids "$low"
  SAMPLES="$samples" blender -b --factory-startup -noaudio --python-exit-code 1 -P tools/church-cycles.py -- "$out" $ids "$low"
done
node --test tests/church-finishes.test.js
```

To verify the original geometry controls separately, regenerate each unpainted export. Compare the mesh and station digests in each revision.json with the neutral record in the corresponding [Košice](kosice.json), [Prešov](presov.json) or [Zborov](zborov.json) station file.

```sh
node tools/elisabeth-walk.mjs exports/neutral/kosice 1050 --square
node tools/mikulas-nave.mjs exports/neutral/presov places/sk/localities/presov/landmarks/mikulas/2026/accuracy/route/visit/controls.json 692 --north --entrance --visitor
node tools/parish-walk.mjs exports/neutral/zborov
```

The local finish export includes the mesh, per-vertex linear pigments, surface maps, lights and camera records. Both renderers consume the same mesh and UVs. The church views use the existing metric material library and sky, plus new woven, folded-metal and painted marble finishes. The Zborov finish variant replaces overlapping seam strips with continuous folds and adds entrance paving. The parish and its cameras undergo the same rigid change of coordinates. The original unpainted export remains available through tools/parish-walk.mjs.

Window lights approximate daylight entering the building. WebGL uses a shadow map, environment light, local sources and screen-space occlusion. Cycles uses broad area lights and diffuse bounces. Compare their results separately. These images do not measure historical light levels or establish exact pigments.

To produce comparison sheets after rendering, put the authorised originals in a separate directory as ID.jpg. The script checks their SHA-256 values against the existing evidence ledgers, omits the unlicensed M02 photo and reports the individual render hashes. Use a new output directory to preserve the evidence for earlier verdicts.

```sh
python3 tools/church-compare.py exports/finish exports/church-photos exports/comparisons
```
