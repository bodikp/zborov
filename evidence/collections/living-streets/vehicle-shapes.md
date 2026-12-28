# Vehicle shape review

First identify one photographed vehicle or a demonstrably consistent production variant. For hand-built transport use one documented example and configuration. Keep different examples separate. Next compare the complete silhouette, axle stations, roof, glazing, wheel openings and both ends with the camera held fixed. Verify the result on views that did not guide construction. Record disagreements and areas hidden from view. Start detail and finish work only when the body passes this review.

This is a source audit, not an approval. Each row lists a group to inspect together or a missing group. The links resolve through the asset's evidence register. A candidate still needs visual identification. The model sheets are orthographic views at the same scale within each sheet. Overall bounds include shafts, tyres, mirrors and attachments. Use `node tools/vehicle-shape.mjs /tmp/shapes` for all sheets and the available registered views.

| Key | Evidence | Group | Shape question |
| --- | --- | --- | --- |
| octavia | Same vehicle | LS-OCTAVIA-ERBEN-A LS-OCTAVIA-ERBEN-B LS-OCTAVIA-ERBEN-C | Match the pre-facelift estate in three views. Keep the Rejha and Montélimar pairs separate. Exclude RS and liftback outlines. |
| ro | Variant | VHC-IMHD-23720 VHC-IMHD-2453 VHC-IMHD-2454 | Early urban RO with four folding leaves per entry. Confirm the far end and roof from an urban example. Interurban rear views cannot establish them. |
| carriage | Candidate | LS-VICTORIA-1 LS-VICTORIA-PALACE | Opposite sides at the palace. Check the lamps, wing and body width. Verify the exhibit identity and rear before approval. |
| c734 | Candidate | VHC-IMHD-581 VHC-IMHD-587 VHC-IMHD-588 | Match one C 734 production series and fleet number. Check roof and door stations without training conversions. |
| crossway | Single view | LS-PH-CROSSWAY-1 | Identify bus 1406 and check length and floor version before transferring the window spacing to the 12 m model. |
| duster | Single view | LS-PH-DUSTER-1 | This is the Duster II facelift. Confirm intended phase and find the matching rear and side. |
| fabia | Variant | LS-PH-FABIA-1 LS-PH-FABIA-2 | Two different early five-door Fabia II hatchbacks, silver and yellow. Shared shell only. Never fit these as one car. |
| gig | Missing | — | A skeleton tandem cart cannot set the body profile. Find one period two-wheel gig with its shafts attached. |
| golf | Same vehicle | LS-GOLF-5K-01 LS-GOLF-5K-02 | Matching five-door 77TSI, photographed 19 seconds apart. LS-GOLF-ROME supplies the flank profile of a separate five-door. Exclude the three-door. |
| handcart | Candidate | VHC-ZALUZICE VHC-TERCHOVA | Pick one two-wheel frame. The load hides part of the bed. Exclude the four-wheel flatbed. |
| jawa | Same vehicle | LS-JAWA-1948-01 LS-JAWA-1948-02 LS-JAWA-1948-03 LS-JAWA-1948-05 | Both flanks and ends of one 1948 Pérák. Account for steering and stand lean. Exclude the later 353. |
| kodiaq | Candidate | LS-PH-KODIAQ-2 LS-PH-KODIAQ-3 | Both labelled 2018 Scout. Keep the Scout bumpers separate from standard Kodiaq geometry. |
| market | Missing | — | Seek a local covered wagon with matching hoops, bed and running gear. The American Conestoga cannot set the proportions. |
| praga | Single view | LS-PRAGA-BAHNA-061 | RN with covered military bed. Check cab and axle stations only. Find a civilian flatbed for the rear. |
| proxima | Single view | LS-PH-PROXIMA-2 | HS 120 is one possible configuration. Confirm tyre, cab and ballast options before selecting this version. |
| roadster | Candidate | VHC-FT53980 VHC-FT53983 | Local street bicycles establish context. Identify one frame, fork, carrier and wheel combination. |
| rto | Candidate | VHC-IMHD-73209 VHC-IMHD-100139 VHC-IMHD-100160 | Use restored RTO 236 together. Check restoration changes against the intended city service body. |
| s1203 | Candidate | VHC-S1203-E375 VHC-S1203-E387 | Identify a passenger 1203 with the correct window count. Exclude ambulance and cargo bodies. |
| sk1200 | Candidate | LS-PH-SK1200-1 LS-PH-SK1200-2 | Verify the same 1200 saloon iteration in both records and isolate the Škoda in the mixed photograph. |
| sprinter | Candidate | LS-PH-SPRINTER-1 LS-PH-SPRINTER-2 | Same blue high-roof panel configuration. Verify the wheelbase and overhang against the 5.93 m target. |
| t5 | Single view | LS-PH-T5-2 | Match the Transporter door, wheelbase and glazing. A Multivan front does not establish the rear body. |
| tatra | Single view | LS-TATRA-KOPRIVNICE-01 | Museum Tatra 111 confirms the bonnet and wings. The bed is obscured. Seek a clear view of the intended flatbed. |
| tgs | Single view | LS-PH-TGS-2 | Match 26.480 tipper axle layout, cab and bed. Keep the 18.400 out of the silhouette check. |
| timber | Single view | LS-TIMBER-FRICKA | Bare timber wagon at the Šariš Museum, Bardejovské Kúpele. Check wheel ratio, stakes and reach. Seek another angle and a loaded example. |
| tourer | Candidate | LS-PH-TOURER-1 LS-PH-TOURER-2 | Separate 1908 and 1912 Model T bodies. Choose one period touring configuration. |
| tr14 | Candidate | VHC-IMHD-280444 VHC-IMHD-280400 VHC-IMHD-280391 | Check the 14Tr series, roof equipment and pole position on one trolleybus. |
| trailer | Missing | — | Need a 1950s farm trailer with the intended tyre and drawbar arrangement. Exclude the cask wagon. |
| tudor | Single view | LS-PH-TUDOR-1 | Find the other end and profile of a two-door 1101. Verify the roof and wings separately from a 1102. |
| wagon | Same vehicle | LS-WAGON-KRACUNOVCE-01 LS-WAGON-KRACUNOVCE-02 | The right-hand ladder wagon in the Kračúnovce barn. The pole projecting from the adjacent vehicle is excluded. |
| z25 | Single view | LS-PH-Z25-1 | Check a 25 A with the same rear wheel and mudguard arrangement. Keep 25 K proportions separate. |

## Comparing a photograph to the mesh

The three orthographic projections are properties of the model. They expose gaps, asymmetry and proportions but cannot establish fidelity to a real vehicle. Perspective photographs require an image-space comparison. Do not stretch a three-quarter photograph into a side elevation.

Run the following from the repository root to regenerate the eight comparisons.

```sh
node tools/vehicle-shape.mjs /tmp/vehicle-masks octavia ro carriage
node tools/vehicle-trace-report.mjs /tmp/vehicle-masks /tmp/vehicle-traces.html
```

The report loads photographs at the publisher URLs. For offline comparison of licensed Commons imagery, supply an optional final directory with the registered PNG crops named after the cameras. The imhd.sk photograph stays external.

The points in [vehicle-traces.json](vehicle-traces.json) are manual readings in the specified camera crops. The blue line interpolates photo marks. The red line follows the visible mesh boundary, sampled every pixel along the indicated axis. At each mark take the median across five adjacent half-pixel scans of the projected mask. For the side glass use connected panes within the indicated horizontal range to avoid measuring the windscreen. At the Victoria hood opening, stop above the seat. Absences remain unpaired. A positive signed difference is outward. A negative value is inward. The table gives the median signed difference and largest absolute separation in pixels. Projection, cropping, lens distortion, hand picks and mismatched features all contribute.

At b8a742d7, 312 of 321 marks on 37 sections have a corresponding model boundary. This is sampling coverage only. Treat mirrors, pillars, the wheel visible below the sill and the ends of the roof rails as potential changes in the measured feature. Inspect the image and check a second camera before changing any section. These construction views cannot independently establish Level 3.

| View | Observed issue | Next check |
| --- | --- | --- |
| Erben B | Low front roof median −0.5 px hides a 24.75 px peak near the rear. | Inspect the transition to the rear pillar, keeping axle stations fixed. |
| Erben A | Bonnet median +26 px, against +4.75 in B. | Separate camera height and foreshortening from the turn of the bonnet. |
| Erben C | Far rear corner median +30 px. | Test camera roll and roof taper before changing rear width. |
| Urban 706 RO | Roof median −15.25 px, progressively farther inboard towards the back. | Recheck the camera against the exposed roof and both wheel centres. |
| Victoria | Raised hood crown median +3.75 px and rear wing −7.75 px. | Seek a second angle on the same vehicle. Fitted wheels are controls. |

## Estate section trial after e6a6634f

The two additional estate views bring the total to 451 paired points out of 460 on 51 sections. The report gives the median absolute gap across all paired points in each view, so inward and outward errors cannot cancel. Closely spaced picks are correlated. The view total depends on the sampling pattern.

The Erben images informed the front wing and rear taper. With the original cameras, the mean absolute gap in pixels fell from 7.32 to 6.08 in B, 11.66 to 9.43 in A and 14.00 to 12.29 in C. The median in C actually rose from 10.75 to 11.25. The far rear corner peak fell from 59.75 to 40.25, while the rear glass base peak rose from 15.75 to 18.75. Neither corner nor window is resolved.

The Montélimar pair shows the same display 17 seconds apart. The white car has different wheels from the silver Erben car. Treat it as a separate example of the body style. Run `python tools/check-octavia-pair.py` to regenerate [the two diagnostic poses](octavia-montelimar.json). The wheel-only fit shares an estimated outer rim radius and focal length across the pair. The 19 wheel marks provide 23 scalar coordinates, each within 2 px. They were used for fitting and cannot count as verification.

The rear return median changed from +10.25 to −1.25 and from +8.75 to +0.25 px. Bonnet medians changed from +0.25 to −15.25 and from +3.25 to −12.75 px. Overall mean absolute gaps moved from 11.24 to 11.23 and from 10.36 to 10.36 px. The rear improvement transferred. The front improvement did not.

The fitted principal points are displaced horizontally by about −87 and +100 px. The crop and lens remain uncertain. In a sensitivity trial fixing the focal length at 1200 instead of approximately 1080 px and refitting the wheel controls, the largest wheel coordinate error was 2.41 px. Nearest projected vertices within two columns gave approximate roof medians of −15 and −8 px instead of −24 and −20 px. These vertex estimates only test sensitivity. Keep the original mask measurements and seek a better constrained camera before altering the height.

## Urban bus cross-check

The boarding view adds 92 points in six sections, for a total of 543 paired points out of 552 on 57 sections. It shows another early urban bus. Its roof controls and wheel informed the camera. The front outline projects too far forward in both street and boarding views, by medians of 15.75 and 12.25 px. The roof has a different pattern. At boarding the median is only −3.25 px but moves from −9 at the back to +25 near the front. The street view also has a progressive slope error in its window heads. Separate roll and perspective from the front corner curvature. Check the pillar near column 938 before interpreting the 50.25 px window head discrepancy as an actual window height.

At the next cab revision the windscreen and upper front roll back progressively from the bumper. Both cameras and all photo points remain fixed. Front medians fall to +6.75 px in the street and +2.75 px at boarding. Easing the bend into the cap lowers the boarding roof peak from 25.25 to 21.75 px. The street roof drift persists, as do the 26.75 px peak at the lower front and the gap in the boarding glass near the pillar. The moving model clears 63 door samples and 2161 clip samples.

## Victoria profile and Blender studies

At the unchanged Cuernavaca pose, lowering the slack span behind the centre bow changed the hood crown median from +3.75 to +0.25 px and the peak from 5.75 to 1.75 px. Lifting both rear wings changed the visible wing median from −7.75 to 0 px, with a 2.25 px peak. Two marks on the hood mouth still lack a corresponding outer boundary. The rear and opposite side remain unverified. The black [closed carriage at the palace](https://commons.wikimedia.org/wiki/File:BlackCarriagePalacioCV.JPG) and the [Casa de Morelos exhibit](https://repositorio.inah.gob.mx/o-352599) have different bodies. Neither supplies a new view of the blue Victoria.

The Blender source cages are regenerated by `tools/vehicle-panels.py`. The fifteen panels cover the carriage tub, hood, rolled bow, side fans and wings, the RO roof crown and cover, and the estate bonnet, fascia, roof, windscreen and front pillars. The runtime also assembles the procedural geometry, applies body corrections and defines the moving joints. Editing the exported study or animation alone cannot update those definitions.

Run `blender -b -P tools/vehicle-blender-study.py -- models crops Vehicles-study.blend` with stationary GLBs named by asset key, an open-door RO as `boarding.glb`, and the eight Commons PNG crops named by camera ID. The twelve scenes link the assembled mesh for matching poses. Blue curves sit one metre in front of each camera. In camera view they represent photo points, with an inverse projection check at every point. Hide the curves to inspect the model. Never read their depth as a measurement. The eight photos are packed with credits in the Blender text editor. The three bus scans and palace oblique remain external.

## Leading bow at the Cuernavaca pose

The earlier profile missed the two frontmost samples above the hood opening. The remaining five gave a small signed median despite the missing tip. A new horizontal scan at 16 measured heights follows the outer edge down to the apron. Search columns 450 through 649 only, so the driver's box cannot intercept this scan. The upper scan stops at row 199 to exclude the seat.

At b987ca17 the side scan had a signed median of −19.5 px and a maximum absolute separation of 25.25 px. Replacing the straight tube with a subdivided rolled edge changed the median to +0.5 px and the peak to 1.75 px. All seven upper marks now pair, at a median of +0.25 px and peak of 3.25 px. The aperture was modelled against this very photograph. The forward roll and the curl underneath remain inferred in depth. The assembled study now pairs 561 of 568 picks in 58 sections.

## Estate screen and pillars

The additional 2014 side view brings the comparison to 643 pairs from 650 picks across 65 sections. At fixed poses the compound screen and swept pillars reduce the absolute side screen median from 9.75 to 8.5 px and the peak from 12.75 to 11.25 px. The two Montélimar medians improve from −23.5 and −14.75 to −22.5 and −12.25 px. There is no uniform gain. The two Erben front medians move from +11 and −0.5 to +13 and +1.25 px. The side roof moves from −8.75 to −9.75 px. Do not infer a change in rear length from the −39.5 px side return without resolving the view from the wheels. The swept glass also changes wiper clearance. Check intermediate positions and the exact return to park.

## Second photograph of 706 RO number 39

[Bratislava vehicle 39](https://imhd.sk/ba/vozidlo/5921/%C5%A0koda-706-RO-39) links both the boarding scan and [Gaštanový hájik](https://imhd.sk/ba/galeria-media/52/%C5%A0koda-706-RO/2454/39-v-Ga%C5%A1tanovom-h%C3%A1jiku). The latter is a check of the same physical bus with open doors. It is separate from the driver-side street bus. The crowd hides the rear wheel and most of the sill. Use the full 1920 × 1412 scan and crop at (0,500) to 1840 × 660.

Run `python tools/fit-ro-hajik.py` to reproduce the diagnostic camera. The front tyre, jambs and landing alone admit a below-ground camera. A soft standing-height prior brings the eye to 1.71 m. The largest horizontal jamb discrepancy is 14.2 px. Leave the roof and front face free. The 113 extra marks give 756 pairs from 763 picks in 71 sections. The wheel median is −0.75 px. The roof is 20 px low at the median. Window heads sit 11.5 px low and bases sit 7 px low at the median. The nose median is +3 px but the maximum separation is 40.75 px. Confirm the effects of camera pitch and roll before changing roof height across the other two views.

## Side camera orientation

With the screen revision held fixed, the 2014 tyre fit gave a 1.7 px mean but placed the camera centre at x = −1.10 m. The rear plate at x = −2.317 m would face away from the photographer. The plate is visible in the photograph. The new solution uses its signed projected width and approximate centre as additional soft constraints, widens the focal prior to allow for a crop and places the eye at x = −3.17 m. The implied zoom is uncertain. The ten wheel marks now give 2.0 px mean error. Run `python tools/fit-octavia.py --side --camera` to reproduce the pose.

No body vertex moved between these checks. The rear return median changes from −39.5 to −6.5 px, the windscreen from −8.5 to −3.5 px and the belt line from +5.75 to +1.75 px. The roof changes sign to +8.25 px. The bonnet now extends 8.75 px beyond the photograph at the median, previously 3.25 px. The plate influences the fit, so the rear check is no longer independent of the camera. A long lens or cropped frame can approximate this view. The EXIF value alone cannot establish which occurred.

## Victoria in the Palace of Cortés

The [front oblique](https://www.flickr.com/photos/chucky21/1524226173) is dated 17 February 2004. The photographer identifies the palace. The swept rear wing, lamp caps, hood configuration, dropped step, display plinth and projection of the wheels are consistent with the Commons profile. The earlier photo has no white card on the box. The metal strap and leather folds differ by side. No accession number is visible. This is a probable match. Do not substitute the enclosed carriage in the same gallery. Keep the photograph external.

Run `python tools/check-victoria-palace.py --pair`. The default camera uses only ten visible rim extrema, with residuals between −2.47 and +3.64 px. The optional fit estimates symmetric points on the board and lamps while allowing both cameras to move. At the assumed axle spacing it gives a 1.212 m rail, 1.160 m base and 1.560 m lamp spacing. It leaves both registered cameras untouched. The raised centre rail was previously 0.84 m across and the lamps only 1.032 m apart. The Blender tub now fans out above the turning gear. The front wheels clear the body throughout the 2161 samples of the steering clip.

The fit is limited by roll, lens and symmetry assumptions. The eleven registered trace scenes now give 813 pairs from 823 picks on 78 sections. At the original front camera the projected board top pairs at all nine picks, with a peak separation of 10.75 px instead of 24.75 px on eight picks. The lamp cap pairs at four marks instead of three. The far edge crosses the profile scan at x = 230 where the photo already shows the footwell, giving a 79.25 px vertical error. The upper right board corner at y = 113 crosses the horizontal scan early, by 42.25 px. Retain both discrepancies. The exhibit omits the working shafts. The far side and rear have yet to be confirmed independently.

## Estate rear corners across two lenses

The Erben C rear-right camera uses hubs, rim heights and both plate ends. A full-resolution inspection places the rear rim near rows 326 and 420 at the comparison size, against the initial 331 and 416. To check sensitivity run `python tools/fit-octavia-rear-right.py --rim .226 > /tmp/right.json` and pass that file as the third positional argument of `node tools/check-octavia-envelope.mjs - - /tmp/right.json`. The .216 and .236 trials bound the radius assumption. Keep the original photo registration for comparison. Before the new taper the earlier projected vertices at row 280 lay 22.6 px outside the contour. Remeasurement gave 23.7 to 24.7 px across all three trials.

The independent camera on Rejha 02 uses the other side of a different estate with a longer lens. The twelve trace scenes now have 890 pairs from 914 picks in 84 sections. On the two registered rear views the far corner medians change from +20.25 and +17.75 px to +8.5 and +8.25 px. The high and low Erben front rear-return medians change from +9.25 and +5.25 to −0.75 and −3.25 px. The 2014 side return stays at −6.5. Montélimar 01 and 02 change from −1.25 and +0.25 to −10.25 and −4.75. The first trial pinched the rear pillar. Keep the shallower taper and the extended Blender cant rail for review.

The reversing lens centre is measured from the modified optic. Original image points stay fixed. The separate check means increase to 4.5 and 16.2 px for right and left. At the left rear the wheel-only camera also puts the plate centre about 15 px right and 13 px low. Retain that discrepancy. The upper window returns and valance still need checking. A regression test uses the median absolute gap to nearby mesh vertices, distinct from the signed raster medians here.

For the alternative plate-constrained left camera use `python tools/check-octavia-front.py rear-left --plate > /tmp/left.json`, then `node tools/check-octavia-envelope.mjs - - /tmp/right.json - /tmp/left.json`. This changes the left camera roll and leaves a vertical disagreement at the plate. At row 219 the gap falls from +38.9 to +22.8 px. At row 350 it moves from +2.5 to −6.1 px. The upper corner correction survives this check. The lower correction depends on the projection. Neither alternative replaces the Lab cameras.
