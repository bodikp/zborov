# Road transport · Cestná doprava

These sources constrain five parked exterior studies for Slovak streets. They establish plausible vehicle types and do not prove service in any locality. External images are cited only.

The technical tables and right-side drawings on imhd.sk distinguish the two city buses from their interurban counterparts. For the 706 RO and RTO, the Czech headline lengths include towing hardware. The shorter imhd.sk body lengths leave 260 and 290 mm respectively for that hardware. Use the MTZ height for the RTO. The 14Tr width excludes mirrors and its height includes stowed collectors. For the C 734, the two sources agree on the 5,600 mm axle spacing. For the 1203, manufacturer dimensions describe the original van. Czech specifications supply the wheelbase and the museum pair shows a passenger derivative.

The photographs ending in CHECK were set aside before inspection of the first candidate. The imhd.sk photos are separate exposures from the profile illustrations on the same pages. Publisher independence is limited. Treat differences in paint, later restorations and subseries separately from the geometry. Compare evidence at the linked source before using town-specific markings.

## Profile check

Run `node tools/check-vehicle-profiles.mjs <private directory>` with the original transparent right-side illustrations from the technical pages, saved under the names below. These illustrations informed construction. This is a regression measurement, not a blind accuracy test. The calculation aligns the two wheel centres and ground, rasterizes triangles, and counts the intersection over union of occupied pixels. It pads the source canvas so protrusions count against agreement. For the 14Tr the top 101 source rows with extended poles are excluded because the model is parked. The van has no comparable profile in this selection.

| Model | Input name | imhd.sk illustration | Source pixels | Overlap |
| --- | --- | --- | --- | --- |
| RO | im182.pic | 00000200 | 426 × 121 | 87.45% |
| RTO | im48.pic | 00000195 | 432 × 126 | 92.35% |
| C 734 | im55.pic | 00001127 | 442 × 123 | 87.44% |
| 14Tr | im33.pic | 00000376 | 454 × 221 | 94.24% |

The drawings are illustrations, without a consistent scale between dimension chains. For example the RO axle span of about 229 pixels gives 42.4 pixels per metre, which would put the 10.4 m body at 441 pixels, wider than the entire 426 pixel image. Preserve the published wheelbase and envelope. Outer-mask agreement cannot establish the position of windows or internal detail. Confirm against factory sections and physical measurements before treating the profiles as verified.

## Changes after the first assessment

The CHECK images became supporting evidence after e289770. Additional imhd.sk gallery views distinguish the small single RO rear window from the wider divided RTO glazing, the C 734's rear stripe breaks and the two 14Tr retrievers. A restored coach, test trolleybus or fleet repaint cannot establish all fittings on a production example. Roof plans, date-specific lamps, actual plates and operating routes remain uncertain.

### Škoda 1203 perspective study

VHC-S1203-P1 was inspected again at 2400 × 1600. The EXIF lists a 61 mm equivalent lens. At 900 × 600, the visible hub centres are near (417,442) and (682,404), and headlamps near (261,377) and (102,366). A pinhole trial at 1525 px focal length left individual errors of tens of pixels once roof corners were included. In particular the near side door jamb was too far aft. The revised body moves the jamb forward, adds the bonnet shoulder and sun visor, and follows the photographed wheel arch cut. The image is oblique, so do not treat it as an orthographic or a verified match. The additional event views show alternative trim. No exact local vehicle or livery is claimed.

## Further photographic checks

After the assessment of 1ed3f45, entrance panes became openings in the door skins, the RTO acquired thicker wheel lips and outboard indicators, the trolleybus gained low lamps, and the 1203 received a partial rear wheel cover. The photographs used for those decisions are recorded as support. Thirteen additional exposures were withheld until 46a1543. These exposures subsequently informed revisions, including the C 734 rear plate carrier at 189a50c. Photographic independence is limited by repeated vehicles.

### Front proportions at 46a1543

Use the near pane clear height divided by the distance from its upper edge to the centre of the corresponding headlight. This removes the arbitrary image scale. Both spans are vertical in the image, with the upper and lower gasket edges picked near the centre of the pane. The photos have uncorrected perspective and the lamp can be closer to the lens than the pane. Read these ratios as diagnostics. A difference of a few pixels can change them by several points.

To reproduce the photo readings, crop the source from its upper left by the listed geometry in pixels (width × height + x + y), then resize to 320 pixels wide. The three rows are upper glass edge, lower glass edge and lamp centre. For the model take the same readings in the 660 × 363 front elevation. Read the glass at the side of the C 734 sign, above the black scuttle.

| Vehicle | Exposure | Crop | Photo rows | Photo ratio | Approx. model ratio |
|---|---|---|---|---|---|
| RTO | 280492 | 410×500+666+537 | 99, 210, 330 | 0.48 | 0.58 |
| C 734 | 152764 | 300×350+980+384 | 82, 202, 275 | 0.62 | 0.59 |
| 14Tr | 353697 | 480×520+850+660 | 56, 195, 262 | 0.67 | 0.67 |
| 1203 | VAN-X5 | 1700×1970+350+310 | 49, 141, 307 | 0.36 | 0.46 |

The archival RO detail 23011 crops the lamps. At 320 pixels wide its near pane spans about 132 pixels vertically and 212 horizontally at mid-height. Its apparent aspect ratio of 0.62 is lower than the roughly 0.8 in the front orthographic. The image includes an oblique view of a curved screen. A height correction cannot be inferred from this alone.

The trolleybus and interurban bus are close on this one measure. The RTO and van retain larger residuals, both photographed obliquely. The 1203 visor hides part of the opening. The archival RO cab interiors 85719 and 3090 do not establish the door side. The restored RTO 236 appears repeatedly and the 14Tr images show 6309 under wire. In 295782 the relevant rear is the left vehicle. The right has a different door layout. The utility bodies in the Karosa set do not resolve production lamp options. These measurements cannot validate the complete shape, parked collector geometry or historical finish.

## Additional fleet comparisons

Thirteen exposures were reserved until d94556b. The RTO frontal view 73209 subsequently informed f360586. The 1203 cargo body VAN-X6 provides only cab context. Its bed and later fittings are outside the microbus study.

### City RO door stations

In 2454 resized to 720 px width, the nose is near x = 666 and the front axle at x = 579. The outer side contour runs from y ≈ 218 at the crown to y ≈ 415 at tyre contact. With the published 2.97 m height this gives about 66.3 px/m. Using that scale and the nose alone, the predicted jamb positions from front to rear are x = 505, 420, 159 and 73. The open entrances have observed boundaries near 504, 425, 162 and 80. The front axle prediction is 573. The 1–7 px differences are about 0.02–0.11 m under this approximation. Perspective, curved nose, passengers obscuring the edges, and the difference between the folded entrance and closed leaves limit precision. Photos 2453 and 2454 show the same event. Do not count these as two independent checks.

### Front window proportions

Repeat the earlier procedure with the crops below at 360 px width. Ratios use the visible opening rather than the hidden glass behind seals.

| Vehicle | Exposure | Crop | Photo rows | Photo ratio | Interpretation |
|---|---|---|---|---|---|
| RTO | 73209 | 695×635+145+70 | 35, 133, 243 | 0.47 | Another exposure of 236. After revision the front at f360586 reads about 0.47 (rows 85, 157 and 238). This is a construction check. |
| C 734 | 586 | 650×770+705+145 | 14, 220, 348 | 0.62 | Fleet 1632 has the inner lamp pair and rectangular centre panel. A narrow corner pane is visible. |
| 14Tr | 280391 | 950×1020+815+177 | 66, 217, 299 | 0.65 | The measuring vehicle 6266 has different signage and roof equipment. |

These are local checks. A near match on one ratio cannot settle compound curvature, hidden sections or historical service. The newer 14Tr photographs include 6311 in addition to 6266. The two exposures of 6311 show a different finish and equipment from the earlier 6309 set.

## Lens and body revisions

Eleven additional exposures were held back until 88822d5. The table uses the preceding crop convention, now resized to 304 px wide. Readings are approximate and give the visible clear height relative to the distance from the top seal to the near lamp centre.

| Vehicle | Exposure | Crop | Photo rows | Photo ratio |
|---|---|---|---|---|
| RTO | 100139 | 1040×1030+200+694 | 35, 118, 212 | 0.47 |
| C 734 | 35884 | 615×700+926+588 | 37, 179, 269 | 0.61 |
| 14Tr | 300239 | 673×770+960+361 | 54, 215, 300 | 0.65 |
| 1203 | VAN-X7 | 1580×1560+833+353 | 30, 107, 234 | 0.38 |

The RTO front reproduces an earlier reading on the same restored bus. The Karosa training vehicle and 14Tr 6278 corroborate earlier proportions but have different fittings. The ambulance shows a lower fraction than the model. Its visor, angle and cab trim make a direct section correction uncertain. Neither ambulance checks the passenger body window sequence. The additional archival RO photographs include elevated views and a one-door coach. Their rooflines are useful, but the parked coach cannot check the urban door layout.

For c73021a, Dolní Kalná DSC4810 shows a dark grille with offset lettering, round yellow auxiliary light and a silver bumper holding the plate. DSC4818 has a different bumper and DSC4820 lacks that lamp. The chosen trim follows 4810. These three details were construction evidence. No reading of the windshield is possible from these crops.

## Earlier non-motor vehicles

The wagon, handcart and bicycle are separate examples for a street around 1955. For the Slovak traditional culture encyclopaedia entries, open the photograph in the article gallery. The dates in the titles are the archival captions. Other links lead to the original file records. The Slovak scope identifies where the studies may be used. It does not describe the location of every comparison.

The Lubina image supports sloping ladder uprights and the larger rear wheels. The Bardejovské Kúpele museum view and the weathered Prša example give additional context. None establishes a precise bolster section or local measurement. The 1953 photograph from Veľké Zálužice is the closest period evidence for a hand-drawn two-wheeler, but shows a low platform. The box and parking legs are inferred. The 1960 street photographs establish bicycle use, wheel scale and common fittings. The more legible frame is a step-through. The diamond frame is a design choice supported in form by later foreign comparisons.

All these photographs were available during revision. There is no blind camera fit. Grain, the amount of oxidation, leather tone and traces of road dirt are illustrative. The eight views for each study cover opposing obliques, both sides, both ends, overhead and a low chassis angle. They use the exported static geometry, with no load, rider or team.

### Early 706 RO entrances

The body description in [VHC-RO-DATA](https://imhd.sk/ba/popis-typu-vozidla/182/%C5%A0koda-706-RO) assigns two **outward** four-leaf doors to the early urban series, inward two-leaf doors to later buses and one four-leaf entrance to the interurban version. The direction matters even with the same projected width. The earlier rig had the sign reversed. Image 2454 shows the stacked leaves and rounded panes on an early example. Its passengers obscure the treads. The stair count, rise, nosings and maximum hinge travel are estimates. The type description documents the rain deflectors.

At c7c7e7c the floor has separate openings at both entrances. The three mouldings stop at the jambs. Run `node --test tests/vehicle-motion.test.js` to check the paired hinges at 21 fractions and cast rays through both openings at the three moulding heights. The Blender clip at 30 fps shows the shut doors at 1200, partial opening at 1208 and both sets open at 1220. These checks do not establish pneumatic timing or the exact hardware.

The revised grille uses separate shallow blades either side of three vertical ribs. Compare the close-up of 22 in 23011 with 26127. The radiator cover on 14 in 23632 obscures much of the grille. Blade count and the front bumper cannot be transferred across this set without qualification.

### Early 706 RO nose study

IMHD 26127 supplies the visible pair of ten-blade banks, the centre ribs and the approximate depth of the glass opening. In the enlarged 300-pixel crop of the front, a pane measures about 85 pixels vertically against a body width of about 290 pixels at the belt. The old orthographic was about 55 against 166. The revised projection is about 106 against 360. The image is small, slightly oblique and shows a damaged bus. Its radiator layout is a choice for the study, with no transfer of damage or inference about other production batches. IMHD 23011 guides the badge, seam, handle and tall marker housing. The marker colour and lettering strokes are estimates. The blade count is ambiguous in 23632 because a cover obscures the core. The 1954 Smokovec view supports a shallow rolled upper corner but gives no exact pane radius.

### Fixed camera comparison for the 706 RO

Use the foreground bus in VHC-IMHD-23720, a 980 × 406 crop at (699,834) in the 1920 × 1246 image. Run `python tools/fit-ro.py` with NumPy and SciPy. It uses the same projection and output format as `tools/fit-octavia.py`. Use the first two camera rows and the negated third row, transpose the result for Blender, use the returned origin and set the lens to 36 × focal / 980 mm. Horizontal and vertical shifts are (490 − cx) / 980 and (cy − 203) / 980. The fitted focal length refers to the scan, with unknown cropping.

The fit uses two wheel centres, approximate tyre extrema and one point on the far front bumper. The two hub errors are about 1.8 and 3.0 pixels. Tyre extrema differ by up to 13.3 pixels along one axis. The lane, body and roof are outside the objective. Do not assign all remaining error to the body. Depth estimates, shadows, camera roll and the angle around the nose can move features together.

The left flank shows six broad panes between the two short end windows, consistent with the elevated coach in 23411. No rack or ladder is transferred. At x = 267 the first broad opening spans roughly rows 133–199 on the scan, 128–212 after fixing the count and 132–204 with the revised aperture. At x = 790 the last broad opening spans about 59–118 on the scan and 69–134 in the revision. Readings use a narrow strip at each station and include the dark rubber. The rearward drift needs another view. The same camera was used throughout. This is construction evidence.

The long raised roof edge appears on 2453 and 2454. Roof fittings, seams, colour and vent depths remain inferred. The front wheel of 39 guides the cast arms. The paired rods above the screen appear on 14 and 67, with uncertain purpose. In 26127 the near mirror spans about 46 pixels against roughly 750 pixels across the two panes. A 142 mm housing on a bent pillar arm is an estimate, supported by the bracket close-up in 23011. The rectangular overhead mirrors and front roof markers have been removed.

### RO wheel centres

In the 2454 detail of vehicle 39 the six arms widen near the centre and carry visible clamps at the rim. On 23720 the front centre and rim read lighter than the tyre. The earlier model used two round rods per arm. The revision uses ribbed webs with a narrow waist and separate clamp heads. The rear twin retains a shallower hub. The alloy colour, rear casting and depths are estimates. The tonal contrast in a monochrome print cannot identify the finish. The three lower hatch outlines are finer because the fitted view gives little support for prominent black joints. Their positions remain inferred.

### Outer rear wheel on the early RO

In the 23720 crop, compare the light front webs at (232,334) with the dark inner band and projecting centre at (683,263). The rear twin now has an open outer tyre and rim, a deep barrel and a separate cap. The inner arm count follows the front casting in 2454 by analogy. Neither web depth nor the exact fastener pattern is measured. The two-sided ray test in tests/vehicles.test.js checks visibility through the wheel opening only.

### Seating seen through the RO glazing

VHC-RO-DATA gives approximately 23 to 26 seated passengers plus two staff for the urban version. The body description lists upholstered transverse rows in 2 + 1 or 2 + 2 layouts, the conductor by the rear boarding door, plastic interior panels, linoleum over a wooden floor, wooden anti-slip gratings and incandescent ceiling lamps.

The example uses nine pairs on the driver side and six singles between and beyond the two entrances. This gives 24 passenger places. The driver and rear-facing conductor have separate seats. The particular row pitch, desk and pole positions, upholstery colours, glazing density and number of ceiling fixtures are estimates. The seat check counts occupied intervals in horizontal rows by casting rays down onto the cushions. It also checks the stair approaches at three heights. The test concerns clearance for this reconstruction. It cannot distinguish fleet variants.

### Glazing and interior return

In 23720, low bright grips interrupt the dark band of seat backs. The first Lab version showed a red strip behind the seats, the reverse face of the exterior enamel. The lining now runs from deck to belt and returns into the jambs. The 36 mm inset and grey-brown finish are estimates. Door leaves still show some red. The aisle grips project 119 mm above the frame. Test three heights across both clear entrances with the lining in place.

The Lab benchmark floor uses [Poly Haven Asphalt 02](https://polyhaven.com/a/asphalt_02) (CC0), the 1K diffuse image at 0.286 repeats per metre as in the Cycles comparison. This is neutral inspection scenery. The road material in 1955 is outside this test. The relief derived from brightness, the softer sun shadow and the change in glass transmission affect the WebGL comparison with older captures.

### Boarding at Vinohrady

[VHC-IMHD-2453](https://imhd.sk/ba/galeria-media/52/%C5%A0koda-706-RO/2453/Prestup-z-elektri%C4%8Dky-na-autobus-%C5%A0koda-706-RO-39-pri-%C5%BDST-Vinohrady) shows both passenger entrances open. Use the original 1920 × 1085 frame and the crop in the RO camera record. Both folding pairs at each entrance use the same pose as the Lab door control. The roof line constrains camera elevation. The two independent sill marks average 4.9 px error in the 1160 px crop. Passengers obscure the rear hub and parts of the steps. Do not infer step dimensions from that image.

### RO lower finish

The step centres in 2453 are partly hidden. Their worn nosings, darker risers and the amount of road dirt are finish estimates. The enamel map repeats horizontally over four metres, with its vertical coordinate tied to height above the road. Check the model from the opposite pavement in both 2453 and 23720. Keep the trim separate from the red skin so it can reflect the sky independently.

### Lab ambient visibility

The garage and the registered WebGL comparisons for the Victoria, 706 RO and Octavia use the same Blender visibility study. Bake after changing the geometry or ordering of the rig.

```sh
node tools/vehicle-occlusion.mjs /tmp/vehicle-light
blender -b --python-exit-code 1 -P tools/vehicle-occlusion.py -- /tmp/vehicle-light ro octavia carriage
cp /tmp/vehicle-light/{ro,octavia,carriage}.ao assets/lighting/
node --test tests/vehicle-light.test.js
```

Each file stores one unsigned byte per visible opaque vertex of the closed rig, in draw order. A value of 255 denotes full exposure. The Blender script fires 48 rays per unique position to a range of 1.25 m, weighting hits by distance and projected angle. It uses the clearer side of each two-sided sheet. The approximation is local. It omits the ground plane, transparent panes and long-range shadows.

Only indirect light receives this attenuation. Broad panels and the step wells get a smaller correction to limit interpolation across large faces and shadow left by closed doors. The light stays attached to moving parts, so opening a door does not expose the interior to new indirect light. The sun and shadow map still respond to the pose. The garage and comparison also use AgX tone mapping with the street environment. Driving, the other fleet models and the fallback without a matching visibility file keep their previous settings. Recheck dark recesses, lamp highlights, wheel rims and the open entrance beside the earlier view. Neither a visibility bake nor a tone curve supplies historical evidence.
