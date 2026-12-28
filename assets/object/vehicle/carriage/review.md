---
revision: b3dc97a8
achieved:
  accuracy: null
  realism: null
  coverage: null
comparisons:
  - {camera: profile, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: profile, renderer: webgl, accuracy: 2, realism: 1}
---

# Passenger carriage

[Brief](brief.md) · [Source selection](evidence.json) · [Fleet checks](../../../../evidence/collections/living-streets/README.md)

Use the Victoria images for the tub, seating, canopy and suspension. The earlier motorised derivative has little bearing on these parts.

## Driver’s box at b3dc97a8

General judge v1. Returning reviewer familiar with the profile. Examined both unmarked profile renders, the front oblique and the eight-angle sheet before the photographs and earlier renders. Parked 1910 street example. Provisional accuracy 2, coverage 2, realism 2 in Cycles and 1 in WebGL. Steering and access were outside this viewing.

Keep the wider rail and lamp spacing. In the palace oblique the near corner moves from about column 380 to 345 against 340 in the photo. The near lamp agrees better. The board still looks flat and too broad in profile. Check rake and curvature in both views. The leading hood hangs low in the oblique and the step well is shallow. A uniformly dark hood opening remains conspicuous in Cycles. Weak ground contact and flat cloth give the WebGL model a miniature appearance.

The reviewer considered the same exhibit likely from the hood, stay, lamp brackets, swept wings, axles and plinth. There is no inventory number in either image. Neither view verifies the long working shafts. Keep the oblique as supporting evidence.

## Leading bow at 2b456dbe

General judge v1. The returning reviewer compared the unmarked 48-sample guided Cycles and WebGL profile with the eight exterior angles, then checked the earlier profile and the Cuernavaca photograph. Keep the rounded lip. The front and oblique openings are continuous and the 20 px shortfall is largely gone. The [section check](../../../../evidence/collections/living-streets/vehicle-shapes.md#leading-bow-at-the-cuernavaca-pose) uses the same photo that guided construction.

The underside still looks padded and nearly black in Cycles. The edge merges into the outer cloth in WebGL and the wheels cast weak shadows. The footwell remains shallow, and the opening narrows abruptly above the passenger seat. Bow depth, opening width and shaft geometry still need independent evidence. Provisional parked exterior accuracy 2, realism 2 in Cycles and 1 in WebGL, coverage 2. The separate 2161-frame clearance check passed. Neither steering nor access was part of this visual review.

## Raised rear wing and hood span at b987ca17

General judge v1. A returning reviewer inspected the unmarked 48-sample guided Cycles frame, WebGL profile and eight-angle sheet before comparing the earlier render and LS-VICTORIA-1. The trailing wing curve and crown follow the photograph more closely. The opening still ends in a wedge about 20 pixels short of the rounded leading bow. The central footwell looks shallow and heavy. WebGL weakens ground contact and lights the spokes too evenly. See [profile measurements](../../../../evidence/collections/living-streets/vehicle-shapes.md#victoria-profile-and-blender-studies).

Provisional parked street accuracy 2, realism 2 in Cycles and 1 in WebGL, coverage 2. The source guided construction. A front oblique of the same carriage with its hood raised is needed to check depth and bow curvature. The shafts and opposite side lack direct evidence. Access and steering were outside this visual review. The separate motion check cleared 2161 sampled frames. Whole-asset grades remain open.

## WebGL ambient light at 6484289d

General judge v1, returning reviewer. Compared unmarked WebGL captures to the earlier Lab views, Cycles and the source photographs. The lighter hood and the rim wear are closer to LS-VICTORIA-1. Regular ripples and the small pivot still give away the construction. Profile 2/2. No whole-asset rescore.

## Raised bow and turned leather at 1fe2630e

General judge v1, returning reviewer. In the eight angles the new bow clears the other parts and the shorter overhang agrees better with LS-VICTORIA-1. Cycles shows a narrower joint and a tapered apron but the leading edge still looks angular and its underside nearly black. In WebGL the apron folds read better while the pivot almost disappears and the diagonal ripples are regular. Profile scores hold at 2/2 in each renderer. The rig cleared 2161 sampled frames.

The Vienna comparisons were added after this review. They do not change the scores or supply a second photograph of the same carriage. See the [period comparison](../../../../evidence/collections/living-streets/README.md#vienna-carriages).

## Hood and apron at 2f9c3c92

General judge v1, returning reviewer. Profile accuracy and realism remain 2 and 2 in both renderers. In Cycles the broad centre of the stay and the squared apron give away the construction. The blue-grey finish, rising worn seam and overlap at the tub agree better with the photograph. In WebGL the stay and apron are clearer. Repeating diagonal ripples in the upper leather stand out. The source shows a narrower iron and more irregular folds.

The close-up repeats LS-VICTORIA-1. The [five hood marks](../../../../evidence/collections/living-streets/README.md#victoria-hood-fittings) guide the geometry. The 2161-frame wheel check cleared the body. Neither test establishes the whole-asset score.

## Targeted comparison at 796c0b3e

General judge v1. Returning reviewer, previously exposed to the sources. No whole-asset rescore.

In the profile view the softer contact shadows and asphalt help the wheels sit on the road. The rim wear still repeats and the lower leather folds look shallow in Cycles. In WebGL the mottled hood and smooth spokes give away the model. Both renderers retain accuracy 2 and realism 2 for this view.

The separate LS-MEXICO-2024 check in the [fleet notes](../../../../evidence/collections/living-streets/README.md#second-museum-carriage) was performed after freezing geometry. It shows a comparable overall arrangement, with clear differences at the step, hinge and wheels. It is a comparison against another vehicle.

## Focused comparison at b4e9975f

General judge v1. The returning reviewer inspected the unmarked views and eight exterior angles before reopening familiar sources and previous renders. The registered cameras, fit statistics and reproduction steps below apply. Street exterior **2 / 2 / 3**. No new independent source.

The LS-VICTORIA-1 profile supports irregular loss of blue paint and a gathered skirt. In Cycles the new wheel finish breaks up the solid rim, but the reference has longer exposed strips along the spokes and deeper folds under the seat. In WebGL the hood and opening line up with the seat. Scattered flecks, stiff cloth and the softer ground shadow remain visible. The museum example cannot establish wear in service in 1910.

## Registered comparisons at d8c10ab

The returning independent reviewer inspected unmarked stills before reopening the photographs. General judge v1. Use the Lab Compare view in model mode with the original finish, or the static GLB and `tools/render-vehicle-match.py` with [the camera register](cameras.json), `--camera` and the row ID. Cycles used 12 samples, Urban Street 02 and Asphalt 02. The controls measure fit. Verification needs independent evidence.

### Profile · LS-VICTORIA-1

The ten wheel controls average 3.03 px and reach 11.33 px at 968 × 648. No marks were reserved. The museum display lacks the projecting shafts and is a different example.

- **Cycles.** The crown, step and front board follow the photographed profile. The first visible mismatch is the regular skirt. The raised bows and curved iron hold up better than the clean, even wheel finish.
- **WebGL.** The sharp shadow is conspicuous. The hollow well and relative wheel sizes agree. Light catches the lamp and the step reads clearly. The dark canopy obscures its folds and the fresh paint has less variation than the museum sample.

## Step and upholstery at 6d0849b

The returning reviewer confirmed that the broad front strap and narrow loop resolved the step issue. The quieter hood gathers read well at street distance. The cushion and skirt remain visible in Cycles and WebGL, although the skirt is flatter and more regular than the museum cloth. Eight views, two steering poses and the fitted profile showed no regression in entry, stance or contact. The full 2,161-pose wheel check passed again. The photo now informs the seat edge and strap and cannot independently verify them. The provisional exterior assessment remains **2 / 2 / 3**.

## Exterior check at 2c948b2

The returning independent reviewer inspected eight Cycles views, two steering poses, WebGL and the wheel-fitted view before comparing the references. LS-VICTORIA-GYUMRI was held out from construction. Its low entry, elevated box and iron support the arrangement, while its different body and two-horse hitch leave the shafts and exact 1910 configuration unresolved. The hood height and wheel proportions closely follow LS-VICTORIA-1, which guided construction. The step support looks thin, lower hood folds repeat and the dark opening hides the passenger cushion and skirt.

The provisional street exterior assessment remains **2 / 2 / 3** at 6–20 m. All 2,161 sampled steering poses cleared the wheel-band test. The mobile Lab loaded the motion view. The reviewer saw selected poses only.

## Exterior check at f144195

The returning independent reviewer checked eight unmarked Cycles views, two steering poses and one WebGL view before revisiting LS-VICTORIA-1 and the period references. These were previously seen and inform construction. The raised crown, curved iron and gathered side panels now read as fabric in both renderers. The lower folds look too regular and pronounced. The rear surface looks too smooth. The opposite panel is inferred, with no independent measured chassis check.

The working assessment for the street exterior at 6–20 m is **2 / 2 / 3**. Both sides, both ends, roof, obliques, access, stance and road contact were visible. The 2161-pose wheel-band check against the body supports steering coverage. This does not settle normal-speed motion or all moving parts. Keep the whole-asset assessment open.

## Earlier fleet exterior check

The returning independent reviewer inspected eight unmarked Blender views and two moving poses at 28792be. The curved step, low entry, raised coach box and wheel proportions agree with the general arrangement at street distance. The canopy still reads stiffly. The rims and spokes look thin and the shafts appear more level than those on the working carriage in Fortepan 22953. At 3e03f6b the same reviewer rechecked the eight views and motion poses. Wider felloe sections and tapered spokes now support a flat iron band. The upward sweep of the shafts agrees better with Fortepan 22953, now construction evidence. The hood remains stiff and the two images alone cannot verify a turn. The separate 2161-frame geometry check found no outer-band contacts with the fixed body. See the [profile and limits](../../../../evidence/collections/living-streets/README.md#victoria-profile-and-motion).

The working assessment for the exterior is **2 / 2 / 2** in accuracy, realism and coverage order. The driving exercise has no final score. These Blender comparisons do not grade the separate WebGL lighting.
