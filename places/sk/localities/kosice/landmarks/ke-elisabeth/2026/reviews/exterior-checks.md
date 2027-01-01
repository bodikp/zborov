# Exterior checks · 173c41c

Working observations by the builder after seeing both the photographs and the previous exterior review. The comparison uses full-frame fitted views from the [registration](../registration.md) with the square Cycles renderer. No reserved photographs entered this pass. There is no new asset verdict.

- KE-WM-192132 and 25282218 show one decorated field down the nave roof. The double cross, shield and two bands of white flowers now follow that slope. The exact tile counts and the continuation on other slopes remain inferred.
- KE-WM-8189793 and 192132 show five lights over the wide aisle window west of the south porch, with the last one against a corbel. KE-WM-11119443 shows the separate four bays of the porch gallery. The arches are deeper in the render than in the close view.
- KE-WM-11083245 and 53024365 show the trefoils and the hanging flowers over the doors. The depth of the carved panels, the faces and gestures and the light under the north canopy are still approximate.
- KE-WM-3915086 and 54777435 put the perforations of the east rail above the street. Its lower return and the paving beyond the wall are inferred. The rendered post alignment is still displaced. KE-WM-53530624 shows the octagonal stair turret and the paired lower foils under the top one. The turret silhouette, dark glazing and roof glare still diverge.

## Checking the check marks

Run `node places/sk/localities/kosice/exterior-rays.mjs` from the repository root. For all 39 check pixels the script traces the original fitted sightline against the cathedral alone. The error is the original distance to the intended projection as a percentage of image width. The first intersection is a model diagnostic, not a measured replacement coordinate. No mark was moved or dropped.

| View and native pixel | Error | First surface in this model |
| --- | ---: | --- |
| 8189793 · 497.1, 552.5 | 5.95% | The return of the south arm at x 33.83. The recorded point has x 32.00. Check which rail post is meant before moving a bay. |
| 11119443 · 662.9, 780.3 | 3.25% | The gallery at height 13.30 m, 0.65 m forward of the recorded wall plane. |
| 11119443 · 2129.6, 768.5 | 3.62% | The buttress at height 13.24 m, 0.71 m forward of that plane. |
| 54777435 · 2701.4, 2934.9 | 2.42% | The rail at height 0.51 m intervenes before the intended apse foot. |

The steep south photograph needs matching points on the face and return of the gallery. The southeast photograph needs an unobstructed view of the plinth before it can settle the setback. Keep a new set of independently identified landmarks separate from these diagnostic checks.

## North approach and choir · 6ad0ac1

Builder observations from the working photographs. The original camera controls and checks remain fixed.

- KE-WM-80649081 shows two stopped windows with small grilles high between the cusps, then four narrow glazed windows around the northeast projection. MP-180 ways 972295233–243 distinguish the inner shafts from the projecting toes. The lower vents, short return and three openings in each sacristy parapet can be checked with `node --test tests/kosice-exterior.test.js`. The parapet sections, pier heights between setbacks and lean-to junction remain estimates.
- MP-180 ways 972295226 and 972295227 give different plans for the choir stairs. KE-WM-54777435 and 80649081 distinguish the stepped crowns and adjacent pinnacles. The new south crown projects at (493, 213) against approximately (535, 197) on the 1,000 px wide 54777435 frame. The mismatch in horizontal position persists in 3915086 and 53530624. The [east hip](../../../../research/cathedral-survey.md#cross-on-the-eastern-hip) also projects left of its photographed foot. Keep the mapped stair base until another measurement separates the pose error from the masonry.
- KE-WM-64118206 shows the cut in the left door, three iron straps on each leaf and two opposing patterns of branches. KE-WM-11118762 shows the chain, slab and procession in the lower register. The positions and cut depth of the individual figures remain interpretive. The portal and Prešov window share a profiled stone rib. The north door uses a separate section. The two towns also share a carved limestone surface. Neither transfer establishes the condition of the actual stone.

### Lamp positions

Project the MP-180 lamp nodes with `project(view.pose,[x,y,z],width,view.aspect,view.site)` after `registerCathedral()`. Use y = 0 and 3.19 m. The two image widths below refer to the complete upright photographs. The observations were used to estimate height.

| View | Width | MP-180 node | Observed foot | Projected foot | Observed tip | Projected tip |
| --- | ---: | ---: | --- | --- | --- | --- |
| KE-WM-41185511 | 328 | 6553377016 | 296, 415 | 300, 411 | 288, 267 | 288, 271 |
| KE-WM-80649081 | 1850 | 6553377017 | 1436, 1290 | 1457, 1290 | 1440, 1160 | 1458, 1169 |
| KE-WM-80649081 | 1850 | 6553377018 | 1182, 1304 | 968, 1299 | 1182, 1151 | 971, 1146 |

The last correspondence is uncertain. A forced match on the ground plane puts the eastern lamp near (54.35, −33.10), over four metres from its mapped position. Check post identity and date on another northern view. The paired planters, chains and commemorative plaque visible in 80649081 were missing at that checkpoint.

### North memorial and chains

MP-180 ways 591076419, 591076420 and 591076421 supply the three runs of posts. Node 11553587057 places the portrait. Projecting the point onto the return sets the lateral offset. KE-WM-43629211 shows the grille to the left, the inscription running round three sides and the opposed ribbons. The 2015 photograph informed both modelling and inspection. It cannot verify the 2026 wreaths. Letter spacing, ambiguous letters, bronze portrait and crest remain approximate. The smaller wreaths in this model leave the lattice visible. The temporary offerings at the foot are omitted.

The three tall plants and low iron bowls use estimated positions from KE-WM-80649081. The walking camera clears the nearest bowl or planter rim by over one metre and the chain centreline by 0.95 m at 5 cm sampling. The form of the ironwork and the heights of the posts remain estimates.

### East approach and the south stair turret

- MP-180 lamp node 6551804556 replaces an inferred post at (61.44, −45.00). At 1850 pixels wide in KE-WM-80649081 the head now projects to (255, 847), previously (1800, 525). The photographed tip is near (360, 1029). Fitting the apparent foot at (353, 1397) at street level would move the post nearly five metres to (68.33, −37.38). Retain the mapped location until the identity of the post and the camera position can be checked. The terrace and tram posts in 3915086 and 54777435 also disagree with the mapped row. The photographs span different years.
- In KE-WM-54777435 at 850 pixels wide, the rays through (392, 354), (391, 354) and (347, 366) previously met plaster at z = −4.39. Bringing the upper south glass out from −4.417 to −4.364 places the three hits on the glazing. The two white spots above the pierced rail disappeared in the render.
- KE-WM-53530624 and 54777435 show adjoining lancets under the stair cap. The two short edges of way 972295226 share one opening above their slight bend. The three lower slits on the southeast face remain partly obscured by the adjoining support. Recheck its projection and the angle of the lower turret independently. The views above were used for modelling.

### East landing and track

At 7f5bb53 the raked stone return pointed along the wall. MP-180 area 917207768 and path 47059227 put six steps across the short dimension. The return descends along their north edge. The five treads and lower landing divide a 0.90 m drop into six equal rises. A downward scan of the paving alone, every 47 mm east and 57 mm south from (64.007, 5.021) to (82, 23), found 121,028 single hits after changing the diagonal at the park. The bed of the former tram line follows way 28210333 with the recorded 1435 mm gauge. The section and metal finish are inferred.

At 1031 pixels wide in KE-WM-3915086 the two ends of the wall project to (233,686) and (595,658). The photograph puts the post bases around (450,750) and (789,665). A trial adding both endpoints at ground level to the camera controls moved the eye from (89.47,1.66,12.55) to (83.78,1.75,15.21). The near post improved to (447,749), the far post only to (695,666). Mean error at the two separate cathedral checks rose from 1.29% to 3.80% of image width. The original camera, checks and mapped wall remain in place. Verify the track and wall offsets independently before adopting any new fit.

### Choir facets and pinnacles

MP-180 part 972572156 provides three exposed segments on the south side of the choir. Continue each pair of adjacent segments to their intersection inside the support. The wall through (62.91, −3.58) and (66.34, −3.58) meets the line from (67.71, −3.76) to (70.04, −4.30) at (66.933, −3.580). That second line meets the continuation of (71.12, −5.20) to (72.57, −6.96) at (70.458, −4.397). The previous turns were (67, −4) and (71, −5.44). The easternmost facet still uses the previous axial opening. Check the transition into that bay separately.

I inspected the fitted Cycles frames of KE-WM-54777435, 53530624 and 3915086 and the model from (76, 13.6, 6.5) looking towards (70.6, 14.1, −4.42). The shaft now rises in front of each setback. A row of turned leaves follows each side. The crocket profile and repetition, reflected diamonds, junction with the adjacent stair and the worn surfaces of the photographed lower piers still differ. In the southeast roof trial, the per-tile roughness retained both rosette bands under the same sky. The wall, carving and tile checks used modelling evidence and do not establish independent agreement.
