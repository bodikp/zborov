# Reviewing people and animals

[World building](world-building.md) · [Pilot briefs](#pilot-briefs) · [Review procedure](#procedure) · [Playback instructions](#replaying-the-review) · [Rounds 11–15](#rounds-1115-from-0b7dffa) · [Published findings](../assets/life/reviews.js)

**Current decision for the three pilots.** Keep them as Lab studies. The last independent review found visible giveaways in both stills and motion. For the farmer, examine the shoulder recoil during the loaded draw. For the hen, watch the legs under the moving breast. For the guest, watch the fingertips as they pass the cup. The [timed review](#timed-playback-and-coverage) states which frames were actually inspected.

Keep the subject in its existing Lab scene. Register its role, body or species, clothing or coat, action, prop and placement separately. One camera **and one time** identify a still. Retain stills that fail even when the movement reads well. Use [landmark review](landmarks/modelling.md) for evidence scope and independent views.

Set the [visit goal](world-building.md#choose-a-goal) in the brief. An overview can omit activity. On a walk, specify the spectator position, required action and what happens if the rig is unavailable. Check the path with and without the actor. A placement change reopens the affected contacts and sightlines. A new motion or close appearance claim requires the corresponding independent review below. The illustrative 1950 action supplies no local evidence of a person in the 1955 village.

## Pilot briefs

These are fictional vignettes. Judge at yard or table distance, then at arm's length in daylight. Judge the live WebGL model and its deformed surfaces. Exclude the independent concept illustrations, other characters, houses and sky except where they reveal scale, contact or an interaction.

| ID and state | Still | Motion | Missing independent check |
|---|---|---|---|
| farmer · 1950 | Face under brim, hat, shirt seams, trousers, work shoes, grip and tool | Draw and lift, weight shift, feet, both hands and response of cut hay | Dated local work dress, tool dimensions, loaded hay-raking take |
| hen · 1950 | Brown domestic chicken, comb, eyes, beak, feather direction, toes | Two pecks, balance, beak to seed, recovery, scan and variation in flock | Species footage at ground height and evidence of local stock |
| guest · 2026 | Seated woman, eyes, hairline, fabric, hems, hands, shoes, cushion | Turn-taking, gaze, blinks, gestures, weight on seat, feet and table clearance | Independent seated conversation with visible hands and feet |

## Evidence register

[Production credits and rights](../assets/life/credits.txt) cover the reusable assets. **RB14**, **RB05**, **RB-B** refer to the pinned Rocketbox Male_Adult_14, Female_Adult_05 and Bird_Chicken_Brown_01 respectively. Use the original preview and mesh as **Support** for transferred appearance only. RB05's table clip supports the authored gesture. **CMU80** is [80_34](../tools/life-motion.mjs), leaf raking, **Partial** for the path of a two-handed tool. The hen performance is hand animated. None of these sources independently establishes photographic realism, local dress or task accuracy.

For a new subject, link its brief and review from here. Keep reusable rig and clip choices with the subject, dated placement with the [local study](../places/sk/README.md#where-artifacts-belong), and the on-screen summary with the asset. For new observations use the [source rules](../places/sk/README.md#source-records). Classify each feature as Compare, Partial, Support, Context, Exclude or Pending. Record parent ID, licence, take, visible interval, frame rate, cuts and viewpoint. Adjacent frames from a take count once. Reserve a second angle or take. Keep private and third-party reference media out of Git and the public Lab.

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

Keep the clip beside its camera and frame manifest. Follow [Replaying the review](#replaying-the-review) to distinguish playback gaps, sampled frames and a performance watched in real time. Record any missed intervals before drawing a conclusion about motion.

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

## Rounds 6–10 on ce6f755

The same independent reviewer returned with prior knowledge of rounds 1–5. The three subjects use their existing cameras and page. All changes to the rigs run in the public WebGL scene. The licensed GLBs and the captured motion sources are unchanged. The stills are 960 × 600 pixels. The new clips are 800 × 500 at the native study rates, with the full cycle repeated once. They use the full figure or full bird view in isolation. The paired café stills show the second actor. The solo clips cannot establish the timing of the exchange from both sides.

| Round | Change to the rig | What to inspect |
|---|---|---|
| 6 · 11 stills | Layer the tail on both sides with curved vanes, shafts and coverts. Flex the tips as the body dips. | [Rear](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/hen/back/0/solo) volume improves. The repeated edges are sharper than the body texture. The tail still pitches with the torso. |
| 7 · 14 stills | Aim both eyes at the partner or tool, follow the gaze with the lids and shift the brows, mouth corners and jaw. Vary roughness over eyes and lips. | The farmer looks down at work. Compare [both guests](https://zborov-lab.bodikp.chatgpt.site/life.html#2026/guest/exchange/54/solo) with the guest portrait at f180. The guest's gaze sometimes looks strained. The phrases are authored without dialogue. |
| 8 · 9 stills | Replace the straight fringe strips on RB05 with swept locks fitted to the head and move the ends through the lean. | The part and back have more coverage. The first version left strong bands along the part. |
| 9 · 14 stills | Curl the ends of the farmer's fingers toward the wood, oppose both thumbs, shade the grip and release the guest's fingers in stages. | [Palm side](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/farmer/reverse/16/solo) still suggests a gap at the thumb. Check the guest's low hand as the elbow withdraws at f349. |
| 10 · 26 stills | Drive oblique folds in both sleeves from each elbow angle. Lower the guest's stacked hands toward the lap at rest, soften the hair part and limit eye rotation. | Compare [rest](https://zborov-lab.bodikp.chatgpt.site/life.html#2026/guest/hands/0/solo) and [lean](https://zborov-lab.bodikp.chatgpt.site/life.html#2026/guest/hands/54/solo). Inspect the outside of the work shirt on the reverse lift. |

### Replaying the review

Build the Lab with its licensed inputs. Use the capture command for each of `hen`, `farmer` and `guest`. The optional `--mesa` selects ANGLE EGL on the Linux review host. The MP4 and its matching JSON stay together. Use fresh output folders for each playback.

```sh
python3 tools/capture-life.py hen /tmp/life --mesa --motion --solo --width 800 --height 500
python3 tools/play-life.py /tmp/life/hen-body-solo.mp4 /tmp/life/normal
python3 tools/play-life.py /tmp/life/hen-body-solo.mp4 /tmp/life/slow --rate .25 --start .6 --end 4.2
```

The reviewer used a local version of the player above. Chromium plays the video against the browser clock. Its video frame callback records the presentation time, expected display time, media time and the visible frame. Read each sheet left to right, top to bottom, with the zero-based source indices in `timing.json`. A missing callback can occur even when the browser reports no dropped frames. Preserve the first log, replay without competing renders and inspect any missing indices directly in the source clip. Compare normal speed, slow replay, the repeated-cycle boundary and selected details at native size. Record the actual coverage and limitations. A timing log alone gives no visual verdict.

### Independent timed review · Life judge v1

The agent inspected the ordered playback images in groups, used the video tool to check source frames and reviewed selected intervals at quarter speed. These observations support judgments of displacement, contact and continuity. Human perception during uninterrupted viewing, close facial motion in the portrait view, the second actor's full performance and comparison to independent footage remain unverified.

| Subject | Photographic stills | Appearance evidence | Motion realism | Action evidence |
|---|---|---|---|---|
| Farmer | Fail | Partial | Partial | Partial |
| Hen | Fail | Partial | Partial | Partial |
| Guest | Fail | Partial | Partial | Partial |

**Farmer** · Both normal-speed plays covered the 9.556 s sequence. Chromium reported 12 dropped frames under load and zero on retry. The reviewer inspected 245 ordered callback images from the retry and filled 13 gaps from the first play, checking those against the source. The ¼× replay covered all 78 frames from f60 to f137, including the join at f129. Torso, stance and hands move together. Stalks flick back at 0.07–0.15 s, and the lift at 2.74–2.93 s suggests too little resistance. The raised fist looks carved and the outside of the sleeve has a new sharp point at f76.

**Hen** · One 7.602 s playback returned all 228 images and the ¼× replay returned all 108 from 0.60–4.20 s. Both had zero reported drops. The reviewer checked all 228 frames against the source as well. Both pickups and releases read in motion, with no obvious slip of the feet. At about 0.73 s the tail pitches with the trunk and the legs barely give. The grain reset becomes visible near the end of a cycle in close view.

**Guest** · Three plays of the 32.267 s sequence yielded 889, 935 and 936 callback images with 50, 15 and 19 browser drops respectively. The combined record covers all 968 indices. Quarter speed captured all 52 images at the release and 39 across the join, with zero drops. Her fingers briefly overlap the table edge in projection around 0.57–0.77 s. The stronger clue is the long held lean from 1.8 to 11.3 s with little visible weight on the arm. Her hands settle into the lap by 12.9 s. The reviewer saw no obvious jump between f483 and f484. The gaze still looks high, and the crown shows bands near the part.

### Geometry checks

The tests seek backward through the new morphs and check that the same time restores each shape. For both people, the iris axis follows a nearby target within the allowance for a small fixation shift. The grip probes use skin vertices weighted to the last bone in all ten digits. At f16 and f76 the closest vertices for each fingertip are 15–18 mm from the centre of the shaft. That does not establish pressure, or exclude a local intersection with a handle whose radius is about 16 mm.

For the guest the sampled vertical gap between the lower hand and nearby thigh vertices is 7.5 mm at f0, 14.4 mm at f389 and 7.7 mm at f483 in the placed chair. The f0 gap measured about 3 mm before the seat height and foot constraints were applied in the scene. The closest body vertex over the table clears it by 2.1 mm in the 484 sampled poses. The first trial of the new finger curl clipped the tabletop on the way out of the lean at f349. Holding the support fingers closer to the captured pose until the hand clears the table resolved the sampled intersection. Both hen skins retain the original beak and toe checks.

## Rounds 11–15 from 0b7dffa

A new reviewer started with the brief and the unmarked round 11 captures. The reviewer saw the earlier output after the first assessment and knew the subjects for the later rounds. The same three entries open in the existing Lab viewer. The work changes live rigging, shading and motion. The seven source rigs, the motion files, the lighting and the cameras are unchanged.

| Round | Work | Observation and recheck |
|---|---|---|
| 11 · 17 stills | Transfer the hen's skin weights and markings to curved flank feathers, give the tail a delayed response and bend the legs over planted feet. Settle new grain into place during recovery. | At [the side](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/hen/side/60/solo) the original solid tail projected through the new fan. The neck flattened at 0.77 s. Both photographic and motion judgments were Fail. |
| 12 · 19 stills | Shade the lids, cheek, chin and knuckles on the moving skin. Add short stubble under the brim and round the folds on the outside of the sleeves. | [Farmer portrait](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/farmer/portrait/16/solo) showed low contrast under the lids. The guest's low hand was hard to separate from the elbow. Motion left open. |
| 13 · 20 stills | Lighten the eyes, soften the stubble boundary, bring each thumb around the shaft and integrate drag, lift and settling on the loose stalks over repeated draws. | The reviewer saw the [tines clear the pile](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/farmer/contact/76/solo) and both hands hold. Shoulders recoiled with little response in the knees. Stills and motion both Fail. |
| 14 · 13 stills | Fit the roots of the bob against the head mesh, move the ends on a turn and divide the change in gaze between neck and eyes. Look toward the cup during the exchange. | At [f54](https://zborov-lab.bodikp.chatgpt.site/life.html#2026/guest/exchange/54/solo) the direction of attention read more clearly. The part showed a hook and overlapping strips, clearest at f116. Motion left open. |
| 15 · 73 stills and 20 before the hay correction | Refit all three after review. Tuck the tail base, add a neck bend and deepen the crouch. Move the hips with the loaded draw and let a ridge of straw form in the path of the teeth. Fit finer locks and shift the lower hand under the sleeve as the guest opens her palm twice. | Check [the first approach](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/hen/body/23/solo), [the loaded draw](https://zborov-lab.bodikp.chatgpt.site/life.html#1950/farmer/side/16/solo) and [the reply](https://zborov-lab.bodikp.chatgpt.site/life.html#2026/guest/hands/278/solo). All three actions reopened for playback. |

### Geometry checks

Both hen skins carry 203 additional flank feathers each. The checks verify shared skeletons and normalized weights. Both foot joints stay within 0.1 mm of the placed anchors for all 114 poses, with the lower leg lengths preserved. The pelvis drops about 21–22 mm on the strikes. The beak reaches each target within 3 mm on just f30 and f51, respectively. The kernel then follows the beak for three frames. A single planted toe probe and joint checks leave the rest of the sole untested.

The farmer's pelvis rises 56 mm between f16 and f28. Sampled shaft clearances at 120 Hz reach minima of 31 mm at the face and 23 mm at the brim. At f16 and f76 the nearest fingertip skin vertices measure 15–18 mm from the shaft axis. Stems travel up to 88 mm horizontally from f16 to f25. At f76 the centres of 132 stems sit at least 60 mm higher than at both f72 and f84. The motion uses precomputed contact and damping at 27 Hz with interpolation during playback. A repeated cycle returns to the same pile. The contact model does not simulate lasting redistribution or forces on the hands.

The guest's opening beats peak around 9.28 and 10.19 s. The right wrist at f278 reaches over 80 mm farther forward than at f240. The test seeks back to the gesture after the second beat. The sampled lower hand still clears the thigh by 7.5, 14.4 and 7.7 mm at f0, f389 and f483. The closest sampled clearance above the tabletop is 2.1 mm. Vertex distances do not establish contact pressure between fingers, sleeve and chin.

### Timed playback and coverage

The baseline and final body captures have matching manifests for all three studies. Each renders one full cycle in isolation at 800 × 500 and plays it twice. The unmarked stills are 960 × 600. The independent agent inspected the timed Chromium images in order, checked missing images against the encoded source and sampled the original videos at native resolution. This gives a frame-by-frame review of movement and contact. It leaves uninterrupted human viewing and the partner's complete performance untested.

| Stage | 1× callbacks over two cycles | Reported drops at 1× | ¼× callback coverage |
|---|---|---|---|
| R11 hen | 223 of 228 | 2 | 80 of 81 |
| R13 farmer | 225 then 208 of 258 | 3 then 2 | All 90 |
| R15 hen | 80, 177 then 221 of 228 | 56, 25 then 2 | 79 of 81 in both runs |
| R15 farmer | 230 of 258 | 2 | 84 of 90 |
| R15 guest | 910 of 968 | 25 | 282 of 286 requested, plus one at the end |

The first round 15 hen run competed with other renders. The final retries ran after rendering stopped. Browser counters and callback gaps measure different stages. The slow intervals cover the join and another strike for the bird (f105–185), the loaded return and join for the farmer (f63–152) and the guest's outward gesture through the join (f264–549). The guest's slow log also includes f550 because Chromium gave 18.333333 s for 550/30 s. The [player](../tools/play-life.py) now selects the exact range of frame indices used to count coverage. A separate check from 18 s to 550/30 s returned exactly f540–549 with no reported drops.

### Independent recheck · Life judge v1

**Hen** · The tail no longer has a dark block sticking through the rear. Neck curvature improves around 0.77–0.87 s. Both pickups read at 1.00 and 1.70 s. The head lifts earlier after the second strike. The belly pivots over stiff shanks and pinches against the thigh. Repeated wing edges and a sharp upper tail root show up in the plumage view. The reviewer found no visible jump at the join at 3.80 s.

**Farmer** · The first round 15 lift left two stalks apparently suspended above the crossbar. Reducing the lift of stems near the top of the pile removed the pair. The reviewer checked each frame from f72 through f84. A crest rises behind the tines and settles as a group. Both hands stay with the shaft, the knees flex and the feet hold. The shoulders still spring up at 0.81–1.04 s with little resistance from the hay. The loop at 4.78 s reads cleanly. Hair at the temples looks painted and the fingers show little change in pressure on reversal.

**Café guest** · Compared with round 10 the smoother hairline and chin lift help at f54. Dark seams remain at the crown. The straight fingers travel together past the rim at 0.77–1.13 s. The gesture at 9.27 s breaks up the long lean, but the cuff pinches and the lips hardly respond. The low hand stays clear of the table in the reverse view. Continuous weight on the supporting arm is unresolved. No obvious jump at the 16.13 s join.

| Subject | Photographic stills | Appearance evidence | Motion realism | Action evidence |
|---|---|---|---|---|
| Farmer | Fail | Partial | Fail | Partial |
| Hen | Fail | Partial | Fail | Partial |
| Guest | Fail | Partial | Fail | Partial |

Keep all three as Lab studies. The new reviewer held the movement to a real-footage standard and judged all three below it. The earlier Partial ratings remain recorded above. A change in reviewer and the extra angles make the grade change alone unreliable as a measure of regression. No new dated local appearance sources or independent performance footage were added.
