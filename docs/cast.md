# People and animals in Asset Lab

Each body and species has a single searchable entry in **Assets**. Open a subject and use the settings panel. The view buttons frame the face or head, full body and profile. People also have a clothing view. The **Assets** collection remains independent of the dated scenes. These are general studies with no claim about a specific resident or time.

| Asset record | URL fragment | Choices |
| --- | --- | --- |
| [Man](../assets/people/man/README.md) | `#people/man/body` | 3 faces, 3 hairstyles, 4 colours, 4 outfits |
| [Woman](../assets/people/woman/README.md) | `#people/woman/face` | 3 faces, 4 hairstyles, 4 colours, 3 outfits |
| [Child](../assets/people/child/README.md) | `#people/child/body` | 3 faces, 4 hairstyles, 4 colours, 4 outfits |
| [Beagle](../assets/animals/dog/README.md) | `#animals/dog/body` | Watch, walk, sniff |
| [Dairy cow](../assets/animals/cow/README.md) | `#animals/cow/body` | Watch, walk, graze |
| [Bay horse](../assets/animals/horse/README.md) | `#animals/horse/body` | Watch, walk, graze |

Choose a motion, scrub to pause on a pose, or play at quarter, half, normal or 1.5× speed. Reduced-motion preference starts playback paused. The page remembers a separate look per subject during the session. Copy the address to save the view, selected parts and action. For example, `#people/man/face/round/short02/chestnut/male_worksuit01/wave` restores the round face, short crop, chestnut colour, overalls and wave. Time and playback speed are temporary.

**Export GLB** saves the visible outfit, face and hairstyle on the skinned model with the chosen loop and embedded credits. The master GLBs contain all alternatives, so loading one directly into a 3D editor shows overlapping parts. Use an exported look for placement. In a custom loader show one `Hair_<id>`, one `Outfit_<id>` and the matching `Cuffs_<id>` if present. Always keep shoes and the common skin. Each garment has its own fitted skin boundary. The head assembly shares angular, round, blink and smile weights. These are shape variations of each base face. There is no full character identity scan or facial performance capture.

## Implementation and timing

[Registry](../assets/life/cast.js) · [Viewer](../apps/asset-lab/cast-view.js) · [Source IDs](../evidence/collections/life/sources.json) · [Credits](../assets/life/cast-credits.txt)

Use metres, +Y up, +Z forward, ground at zero. Human clips use the MPFB CMU skeleton with body-specific rest joints, sole height from the selected shoes and no forward locomotion. Treat the pelvis as a moving root. A world placement needs its own path, phase and contacts. Each selection starts a new loop at zero. Scrubbing retains the current action and changes to the look preserve its phase.

| Action | CMU BVH | Source range after calibration, exclusive end | Overlap at 30 Hz | Adult loop | Child loop |
| --- | --- | --- | --- | --- | --- |
| Walk | 143_32 | 134 to 298 | 6 samples | 1.167 s | 1.006 s |
| Wave | 143_25 | 310 to 655 | 10 | 2.567 s | 2.213 s |
| Laugh | 79_70 | 12 to 745 | 12 | 5.733 s | 4.943 s |
| Stretch | 143_30 | 48 to 369 | 9 | 2.400 s | 2.069 s |

Take every fourth 120 Hz sample. Turn to the common forward axis. Blend the overlapping endpoints and fit orientation and height to each rest pose. The child uses its own mesh and joint lengths with adult capture sped up 16%. Finger relaxation, blinks and expressions are authored. Garments and hair deform with the rig. Loose cloth, hair simulation and independent eye tracking remain open.

The animals use three separate Rocketbox binds with original actions at 30 Hz. Watch lasts 5.6 s. The walk periods are 0.933 s for the dog, 1.533 s for the cow and 1.267 s for the horse. Sniff and Graze last 6 s. The two sides are offset by half a stride and the hind legs by another 0.24 cycle. A three-link leg solve compensates for pelvis drop. Forelegs attach to the upper spine so the neck can lower separately. These actions have no independent animal capture.

## Rebuild

The release packer first looks in ignored `exports/cast`, then in `assets/life/cast` beside the world folder given by `ZBOROV_G7_CACHE`. Preserve the MIT licence. Without either cache, prepare the following inputs outside the public checkout. Use Python 3 with NumPy, SciPy and Pillow, and Blender 4.3.2.

1. Extract the [pinned MPFB archive](https://codeload.github.com/makehumancommunity/mpfb2/tar.gz/30c159e4632ce72a6c0c6ec9650987cf432608cc). Set `MPFB_DATA` to its `src/mpfb/data` directory. Only the CC0 core asset data is used.
2. Set `SYSTEM_ASSETS` to the [CC0 MakeHuman system archive](https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip) with SHA-256 `b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107`. Leave it zipped.
3. Set `CMU_BVH` to a directory with the four original BVHs in the table above. Take them from [this conversion](https://github.com/una-dinosauria/cmu-mocap/tree/09a07f54f3bbb58797325f009282d0b2048a2871/data), folders `143` and `079`. Keep original filenames and the calibration frame.
4. Set `ROCKETBOX` to [this Microsoft revision](https://github.com/microsoft/Microsoft-Rocketbox/tree/0943055db6ec570bcef9f2c8b41c9e5467c808f9). Include `LICENSE.md` and the actual FBX and TGA files for `Dog_Beagle_01`, `Cow_Black_01` and `Horse_Brown_01` under `Assets/Animals`.

```sh
python3 tools/cast-people.py "$MPFB_DATA" "$SYSTEM_ASSETS" "$CMU_BVH" exports/cast
blender -b --factory-startup --python-exit-code 1 -P tools/cast-animals.py -- "$ROCKETBOX" exports/cast
blender -b --factory-startup --python-exit-code 1 -P tools/cast-icons.py -- exports/cast
npm run build
node tools/check-cast.mjs
```

## Review

`node tools/check-cast.mjs --capture` writes the Lab software renderer's 320-pixel views, a default GLB export and a 15 fps sequence to `exports/cast-review`. Concatenate actions in the table order for people and in registry order for animals. Each action starts at zero and uses the ceiling of its duration times 15 frames. `--looks` samples four combinations per person from both face and full-body views at 16% of each action. The checks validate the master GLBs and a re-export, drive the selectors, inspect skinned vertices and compare the loop endpoints. A technical pass does not establish photographic realism. See each subject's review for visual findings and limits.

The existing café, harvest and hen studies, their evidence, and the visitor releases remain separate.
