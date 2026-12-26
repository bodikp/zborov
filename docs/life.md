# Reviewing people and animals

Keep the subject in its existing Lab scene. Register its role, body or species, clothing or coat, action, prop and placement separately. One camera **and one time** identify a still. Retain stills that fail even when the movement reads well. Use [landmark review](landmarks/modelling.md) for evidence scope and independent views.

## Pilot briefs

These are fictional vignettes. Judge at yard or table distance, then at arm's length in daylight. Judge the live WebGL model and its deformed surfaces. Exclude the independent concept illustrations, other characters, houses and sky except where they reveal scale, contact or an interaction.

| ID and state | Still | Motion | Missing independent check |
|---|---|---|---|
| farmer · 1950 | Face under brim, hat, shirt seams, trousers, work shoes, grip and tool | Draw and lift, weight shift, feet, both hands and response of cut hay | Dated local work dress, tool dimensions, loaded hay-raking take |
| hen · 1950 | Brown domestic chicken, comb, eyes, beak, feather direction, toes | Two pecks, balance, beak to seed, recovery, scan and variation in flock | Species footage at ground height and evidence of local stock |
| guest · 2026 | Seated woman, eyes, hairline, fabric, hems, hands, shoes, cushion | Turn-taking, gaze, blinks, gestures, weight on seat, feet and table clearance | Independent seated conversation with visible hands and feet |

## Evidence register

[Production credits and rights](../assets/life/credits.txt) cover the reusable assets. **RB14**, **RB05**, **RB-B** refer to the pinned Rocketbox Male_Adult_14, Female_Adult_05 and Bird_Chicken_Brown_01 respectively. Use the original preview and mesh as **Support** for transferred appearance only. RB05's table clip supports the authored gesture. **CMU80** is [80_34](../tools/life-motion.mjs), leaf raking, **Partial** for the path of a two-handed tool. The hen performance is hand animated. None of these sources independently establishes photographic realism, local dress or task accuracy.

For new observations use the [town registers](world-building.md#2-inspect-and-register-evidence). Classify each feature as Compare, Partial, Support, Context, Exclude or Pending. Record parent ID, licence, take, visible interval, frame rate, cuts and viewpoint. Adjacent frames from a take count once. Reserve a second angle or take. Keep private and third-party reference media out of Git and the public Lab.

## Procedure

1. Save the base revision, brief and a baseline first. Use [the registered views](../assets/life/studies.js) for lens target, frame rate, cycle interval and named eyes. Hold the side view out of fitting. Fix renderer, aspect, lighting, resolution and time before comparing revisions. Use the same action and props in isolation and in the scene.
2. Open the subject on the existing Life page. Pause, select a camera, step or scrub. The address records the preset, frame and isolation. Orbit is temporary. **Reframe** restores the preset. In **Review** save the unmarked canvas or wipe against a local baseline of the same aspect. Keep the reference's source ID and scope with the review.
3. Inspect face or head, garment or feather detail, full figure, back, load and contact. Render the unaltered action twice. Review at normal speed first, then quarter speed and frame step. Include transitions and natural spectator height. Record any missing views or footage. Keep offline shading and live renderer results separate.
4. Use a separate reviewer with the following prompt. Provide the brief and unannotated current frames first, references second, baseline and automated diagnostics last. Keep the builder's verdict out of the handoff. Log prior exposure. Preserve previous results. A new rig reopens all affected stills and motion, a clothing edit reopens the stressed poses and a placement edit reopens contacts. Only claim parity for independently passed views and actions.

### Life judge v1

> Restate the intended subjects, periods, distances, exclusions and unknowns. Flag gaps. Do not change the assets or fit.
>
> 1. Inspect the current stills at viewing size and native resolution. Would the subject pass for a photograph? Name the first giveaway or strongest support, including a face or head, material boundary and load-bearing contact.
> 2. Watch the normal-speed clips before scrubbing. Would the action pass for real footage? Identify the first revealing timestamp, weight transfer, contact, release and loop boundary. Separate authored motion from playback issues. Mark motion realism Unverified if you cannot watch the performance. Describe any sampled frames as such.
> 3. Judge appearance against the specified role, species, time and place. Separately judge behaviour, load, timing and tool use against available sources. Identify unknowns. Asset previews establish transfer only.
> 4. Inspect the reserved angle. Read the baseline and diagnostics last. Give one row per output or interval, with the first clue, regression, and up to three fixes with second views or times that could disprove them. Never infer realism from passing tests.

Use **Pass** for convincing appearance or direct agreement within scope, **Partial** for credible details with visible defects or limited agreement, **Fail** for a visible giveaway at viewing size or a defining contradiction, **Unverified** for missing output or insufficient support. Keep four independent verdicts. No averaging.

## Capture and verify

Use the [release cache or conversions](../README.md#rebuild-the-people-and-hens) and build the Lab. The optional capture script uses Python with Playwright, Chromium and FFmpeg on the local build. It drives the same frame control as the viewer, captures the canvas without labels, and writes a camera and frame manifest. Use an output directory outside the build and Git. With no stride option it captures every frame. The MP4 repeats the sampled cycle twice at its original duration. Use the isolated view for a neutral sky and only the subject, contact surfaces and props.

```sh
npm run check:life
python3 tools/capture-life.py hen /tmp/review --view contact --frame 30 --width 960 --height 600
python3 tools/capture-life.py farmer /tmp/review --view hands --frame 16 --solo --width 960 --height 600
python3 tools/capture-life.py guest /tmp/review --solo --motion --stride 2 --width 448 --height 280
```

The source-only tests may skip absent media. The release check requires the licensed rigs, texture inputs, evidence keys, four verdicts and a valid review frame. It prints a digest covering the viewer, rig logic, views, shared materials, dependency lock and packed inputs. When it changes, inspect the diff, repeat affected captures and record the review before changing the digest in [reviews.js](../assets/life/reviews.js). Preserve gaps as Unverified. The digest identifies the checked inputs. It cannot judge the images.

## Pilot run on e2bcaa8 plus the Life changes

The base Lab used the five Rocketbox adults, CMU arm paths and simple shape-based hens. Save any future baselines using the same cameras. Original scene screenshots do not support pixel-aligned comparisons. For this run use WebGL in Chromium, daylight from the pinned farmland panorama, metres, no random pose variation, 960 × 600 PNGs and 448 × 280 silent two-cycle MP4s. The camera half-angle is 0.32 radians vertically at this aspect. The parked horse, background walkers and host have no verdict here.

| Subject | Registered contact | Cycle and clip | Changes from base |
|---|---|---|---|
| [Farmer](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/farmer/contact/16) | f16 at 27 Hz | 129 frames, 27 fps capture | Pin thighs while bending, fit both grips, roll the head level, support the lower corners of all 13 teeth and bend loose straw. The fringe rebounds without accumulating a new pile. CMU samples 236–374 at 30 Hz include a ten-sample blend. |
| [Hen](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/hen/contact/30) | f30 and f51 at 30 Hz | 114 frames, 15 fps capture | Convert two textured bird armatures, coordinate the neck and body, hold toes steady and place grain. The repeated pecks target the same spot. Hen behaviour is authored without footage. |
| [Café guest](https://zborov-lab.bodikp.chatgpt.site/life.html#2026/guest/contact/54) | f54 at 30 Hz | 484 frames, 15 fps capture | Fit the crossed legs, cushion and table to the seated clip. Check the shoes as well as the seat. The gesture is conversational, with no recorded dialogue. |

### Geometry

The baseline farmer drove a tooth up to 62 mm below grade and lifted the boots as he bent. The new 120 Hz sweep of one stroke measures a minimum tooth height of 1 mm and both wrists within 2 mm of their targets. The hen beak now comes within 3 mm of the seed centre on both pecks on both skins. The guest's first clearance check overlooked tilted shoes. Check the heel **and** ball on each foot every frame. In the recheck all four stay within 2 mm of grade, the closest sampled tabletop clearance is 1.7 mm and the lowest seated point spans 449–466 mm above grade inside the cushion. These are sampled vertices and joint positions. They cannot rule out all intersections or establish visual realism.

### Independent review · Life judge v1

A separate reviewer had no prior captures or builder verdict. Brief and source descriptions were available together. The reviewer examined unmarked full figure, head, clothing or plumage, hand, back, foot and contact frames before the reserved side angle, original asset previews, earlier screenshots and diagnostics. The hen has no hand camera. The reviewer then saw the corrections. Video Understanding supplied ordered samples of the two-cycle solo clips. These support individual pose observations. Continuous playback, frame pacing, conversational timing with the host and the visitor-height action in context remain unchecked.

| Subject | Photographic stills | Appearance evidence | Motion realism | Action evidence |
|---|---|---|---|---|
| Farmer | Fail | Partial | Unverified | Partial |
| Hen | Fail | Partial | Unverified | Partial |
| Guest | Fail | Partial | Unverified | Partial |

- **Farmer.** Shirt placket, belt and shoe stitching transfer from RB14. At f16 bright, angular hands and a smooth shaft gave the model away. The release around 2.74–2.96 s shows little hay transport. The second pass adds longitudinal grain, corrects shadow banding and fixes crossing fingers by retaining each knuckle's height as the finger curls. The reviewer confirmed an ordered finger wrap at f16 and f76. Palm-side clearance still needs a reverse angle. The rigid crown, light hands and elbow corners still need work. The clip supports a two-handed gesture only.
- **Hen.** RB-B supports the brown pattern. The beak meets grain and toes stay planted. The second dip and recovery read in samples around 1.73–2.27 s. The wing, comb and tail stay too solid from the side and rear. No dated breed or independent timing reference was available.
- **Guest.** The checked jacket and jeans match RB05. The hand clears the chin and the elbow floats clear of the table in side f54. The hand withdraws around 11.5 s. The f54 shoe study improved from Fail to Partial after the heel adjustment and new contact shadows. The revised samples show stable feet through the lean and release. Portrait shading improved. The hard hairline, angular elbow and weak cushion compression still show the model. Eye contact and turn-taking require another view and a partner clip.

The recheck used the same isolation cameras and body views. The revised guest was captured again at 15 fps. The final grip check uses f16 and f76 and a diagnostic 9 fps export of the unchanged stroke timing. Keep these findings provisional. No subject has passed photographic or motion parity.

## Five rounds after the pilot

The base was `784701a`, with the Life studies from `028de2e`. A separate review agent followed all five rounds. The reviewer saw the brief and earlier pilot findings, then the unmarked current images and the corresponding earlier views. The reviewer reserved the side views until the other images had been assessed. The later comparisons therefore benefit from earlier observations. The 960 × 600 stills use the original cameras and daylight. Three additional camera presets on the same page show the palm side of the upper grip, the far sleeve and both faces at the table. The Both guests view keeps both chairs in isolation.

| Round | What changed | What the reviewer saw |
|---|---|---|
| 1 · 8 stills | Subdivide the sleeves and hands in the original skin. Blend colours at the cuffs and keep four normalized bone weights. | The farmer's hands better match the face and the elbows look rounder. The upper fist remains a wedge and the guest's checks bend into a sharp V. |
| 2 · 9 stills | Pinch the felt crown, shape the brim, refine the head meshes and retime eyelid closure after the captured pose. | The crown and band separate. Both pairs of lids close at the sampled instants. A gap remains at the guest's temple. A subsequent geometry check found an empty strand layer. The round 2 hair observations apply to the underlying mesh alone. |
| 3 · 11 stills | Attach feather layers, comb and wattles to the bird. Aim and close the beak on different kernels. | The two grains lift at different positions. Flat feather roots interrupt the mottled wing and the wattle looks round. Check the rear view before accepting the edge. |
| 4 · 18 stills | Shift weight through the farmer's knees, bend loose stalks along the captured draw and compress the café seat at the moving garment vertices. | Stance and the cushion edge improve. The reviewer saw the shaft crossing the brim at side f76. A 3D check confirmed that it also crossed the face. |
| 5 · 32 stills and 6 paired views | Offset the shaft and shoulder on the lift. Shade the brow and both grips. Fit strands to the guest's actual skinned surface. Tuck feather roots under the wing and narrow the wattles. | See the recheck below. |

### Geometry recheck

- The farmer's [lift](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/farmer/reverse/76/solo) clears the face and hat. The 120 Hz sweep gives minimum sampled clearances of 14.5 mm and 33.9 mm, using an 18 mm radius along the shaft. The feet and toes remain within 0.1 mm of their anchors. The lowest tooth ranges from 1 to 179 mm above the soil. The maximum horizontal movement of a stem centre between f16 and f25 is 124 mm. The fringe returns to rest. No permanent pile accumulates.
- Both hen skins pass the [first](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/hen/contact/30/solo) and [second](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/hen/contact/51/solo) beak tests within 3 mm. Kernel centres start 16 mm apart. They follow the tip on pickup and disappear, then reset before the loop. One toe vertex is checked for slip. The tests cannot establish swallowing or live bird timing.
- The guest's lowest sampled upper cushion surface rises from 449 mm at [rest](https://zborov-lab.bodikp.chatgpt.site/life.html#2026/guest/contact/0/solo) to 464 mm in the [lean](https://zborov-lab.bodikp.chatgpt.site/life.html#2026/guest/contact/54/solo). The four heel and ball probes stay within 2 mm of the paving through 484 poses. The closest body vertex over the table clears it by 2.2 mm. These are vertex and joint checks, with no guarantee of full surface separation between samples.

### Independent recheck · Life judge v1

| Subject | Photographic stills | Appearance evidence | Motion realism | Action evidence |
|---|---|---|---|---|
| Farmer | Fail | Partial | Unverified | Partial |
| Hen | Fail | Partial | Unverified | Partial |
| Guest | Fail | Partial | Unverified | Partial |

- **Farmer.** At [side f76](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/farmer/side/76/solo) and f80 the handle runs continuously in front of the brim. The portrait and full figure confirm the separation. The palm view shows curled fingertips at f16, with a loose-looking wrap. The upper fist still reads as a rigid shape. The straw response does not yet show the weight of a gathered bundle.
- **Hen.** The [wing](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/hen/clothes/0/solo) blends into the mottled body more convincingly and the wattle is slimmer. Tail roots and a narrow one-sided fan remain conspicuous in the rear view. Follow the two grain pickups at f30–32 and f51–53.
- **Guest.** The [far arm](https://zborov-lab.bodikp.chatgpt.site/life.html#2026/guest/reverse/54/solo) reveals the supporting palm. The hair outline is softer, with fine dots near the ear and a straight lock above the brow. The checks still form a hard V over the elbow. The [paired view](https://zborov-lab.bodikp.chatgpt.site/life.html#2026/guest/exchange/54) exposes the partner's eye line during the lean.

The final solo clips repeat the cycle twice. Farmer and hen use all poses at 27 and 30 fps respectively, at 448 × 280. The guest uses every other pose at 15 fps, at 512 × 320. The register and source limitations above still apply.

The reviewer used ordered samples from Video Understanding. At 1.00 and 1.70 seconds the hen reaches the grain. The tail still lifts as a unit. The guest brings her hand up as she leans forward, withdraws it around 11.5 seconds and returns to stacked hands by 12.75 seconds. The additional paired stills at f0, f54, f180, f348 and f389 show both participants. They face one another at the start and end. The guest's gaze drops towards her hand in the middle. The paired frames do not establish eye contact or conversational timing.

The farmer's boots hold position. The teeth enter the straw around 0.56–0.67 seconds and lift clear around 2.74–2.85 seconds, with little visible change to the pile. No large pose jump was evident around the sampled joins at 4.78 seconds for the farmer, 3.80 seconds for the hen or 16.13 seconds for the guest. Continuous playback, real-world timing and task resistance remain unverified. Keep the photographic and motion judgments separate.
