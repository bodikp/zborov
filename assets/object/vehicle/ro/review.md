---
revision: b4f7a252
achieved:
  accuracy: 2
  realism: 1
  coverage: 2
comparisons:
  - {camera: boarding, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: boarding, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: street, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: street, renderer: webgl, accuracy: 2, realism: 1}
---

# Škoda 706 RO

[Brief](brief.md) · [Selected evidence](evidence.json) · [Reference limits and checks](../../../../evidence/collections/transport/README.md)

Keep object.vehicle.ro as a parked exterior example in the Asset Lab. No local service, plate or chassis attribution is established.

## Upper cab at b4f7a252

General judge v1. The returning reviewer saw the eight-angle exterior sheet and both unmarked street and boarding views in guided 48-sample Cycles and WebGL before comparing the original renders and the two imhd.sk photographs. The new windscreen rake reads better in both views. The forward side window now looks a little narrow in 2453. The centre roof remains flat, the rectangular cover conspicuous and the shoulder squared in 23720. The cab crown rises too far above the window line in 2453. Recheck pitch and roll before changing height.

Parked street exterior only. Accuracy 2, realism 2 in Cycles and 1 in WebGL. The light, uniform WebGL glazing makes the cabin look hollow, and the steps and wheels lack contact shadows. Coverage 2 until the rear taper, glazing and roof can be checked against an early urban rear oblique. This supersedes the earlier whole-asset estimate. See [two-camera measurements](../../../../evidence/collections/living-streets/vehicle-shapes.md#urban-bus-cross-check).

## WebGL ambient light at 6484289d

General judge v1, returning reviewer. Compared unmarked WebGL captures to the earlier Lab views, Cycles and the source photographs. Street now reaches 2/2 in WebGL. The lower skin has depth, the red is less saturated and the hubs are distinct. Seat silhouettes still repeat. Boarding stays at 2/1. The steps separate more clearly, but pale panes and flat openings remain conspicuous. No whole-asset rescore.

## Lower enamel and stair wells at 48c8d9f6

General judge v1. The returning reviewer inspected both cameras in both engines, then the previous renders and photographs. Subtle darkening towards the skirt helps both views. Recesses read deeper, though WebGL loses some separation between the treads. In Cycles the street glazing hides grips while the boarding view shows repeated seat backs and regular nosing highlights. The purple cab windows and saturated red side still read as synthetic in WebGL. No geometry regression or score change. The sources leave the exact amount of wear open.

## Boarding at 5da51b85

General judge v1. The returning reviewer inspected unmarked renders, the closed control and VHC-IMHD-2453. Lowering the camera improved the roof projection and revealed more background through the glass. Both openings, three intervening windows and front wheel agree well with the photograph. Two withheld sill marks average 4.9 px error. The crowd hides the rear hub and part of the stairs.

Cycles shows evenly bright stair edges and repeated seat silhouettes. The rear folded stack looks thin and dark. WebGL exposes the seats behind grey panes, with shallow steps and flat flank paint. The closed control shows four leaves per entrance. No body regression or whole-asset rescore. Keep this as a pose comparison.

## Targeted comparison at 796c0b3e

General judge v1. Returning reviewer, previously exposed to the sources. No whole-asset rescore.

The lining replaces much of the exposed red strip behind the seats in WebGL. Purple cab panes and an even red flank remain visible. In Cycles the dark glazing still obscures the handles. Both assessments are unchanged for the street camera. This recheck covers the glazing, lining and road surface.

## Urban interior at b75c87cc

General judge v1, returning reviewer. Street at 6–20 m retains the parked exterior assessment. In Cycles the glass merges the seats and rails into a dark band. In WebGL the panes look purple, with repeated seat shapes and an angular shadow. The rows of brown seats are less conspicuous, though some upholstery definition is lost. Both versions show the eight bays and distinct hubs.

The last broad window remains about 10–16 pixels low in 23720. Bright handles and varying upper openings are hard to pick out. No obvious entrance or exterior regression across eight angles and two access views. The detail crop repeats 23720. VHC-RO-DATA supports transverse seating, a conductor and outward folding doors. The exact seat map and vent positions need a clear opposite-side period view.

## Focused comparison at b4e9975f

General judge v1. The returning reviewer inspected the unmarked views and eight exterior angles before reopening familiar sources and previous renders. The registered cameras, fit statistics and reproduction steps below apply. Street exterior **2 / 2 / 3**. No new independent source.

In the 23720 crop, Cycles now distinguishes the recessed rear rim and projecting cap from the six front arms. The front casting still looks unusually flat and regular. WebGL also separates the two wheels and follows the window spacing. The repeating seats and flat glass remain more conspicuous than the wheel improvement. This oblique supports the recess but leaves its depth uncertain.

## Registered comparisons at 812a84b

The returning independent reviewer used General judge v1, inspecting the unmarked renders before the sources. Repeat the camera and lighting procedure below with the [camera register](cameras.json). The street exterior remains **2 / 2 / 3**. The glass change applies to WebGL.

### Driver side · VHC-IMHD-23720

The static GLB matches the previous Cycles input byte for byte. The same controls and limitations below apply. The Cycles frame agrees on all eight window bays but the wheel centres look alike where the photograph shows a deeper rear hub. WebGL follows the window spacing. The stronger glass reflections darken the cabin, though the row of outlined seats and identical wheel centres still draw attention.

## Registered comparisons at d8c10ab

The returning independent reviewer inspected unmarked stills before reopening the photographs. General judge v1. Use the Lab Compare view in model mode with the original finish, or the static GLB and `tools/render-vehicle-match.py` with [the camera register](cameras.json), `--camera` and the row ID. Cycles used 12 samples, Urban Street 02 and Asphalt 02. The controls measure fit. Verification needs independent evidence.

### Driver side · VHC-IMHD-23720

The 11 controls average 6.58 px and reach 13.29 px at 980 × 406. There are no reserved marks. Use Local photo with the 1920 × 1246 archive scan.

- **Cycles.** The six long bays between short panes agree with the photograph. The dark wheel openings stand out against the lighter centres. The rear rim lacks recess. Dust and tyre shadows help ground the bus.
- **WebGL.** The high crown and cream belt read clearly. Weak window reflections expose repeating seats but the two wheel centres look almost interchangeable. The broad areas of uniform paint read as synthetic.

The elevated monochrome view cannot settle wheel finish or exact hub depth.

## Wheel comparison at 5c76f7c

The returning reviewer inspected eight views, two motion poses, the WebGL model and the registered oblique before revisiting 23720, the wheel detail from 2454 and the reserved view 19556. The cast webs and finer panel seams read closer to the period images. The spokes look bright and flat against dark openings, especially in WebGL. The front and rear centres still resemble each other too closely. Both archive obliques suggest greater recess around a prominent rear hub. A clear detail of that hub is missing. The parked exterior remains **2 / 2 / 3**.

## Matched bus view at bfc196a

The returning independent reviewer inspected eight unmarked stills, the motion sheet and the [fitted oblique](../../../../evidence/collections/transport/README.md#fixed-camera-comparison-for-the-706-ro) before comparing the construction photographs. The full-resolution 19556, previously seen at smaller scale, was reserved from construction. It supports eight driver-side bays, rounded ends and the cream-over-red division. The view is distant and partly obstructed. It cannot verify the mirrors, grille spacing or the passenger doors. The other views support the round mirrors, central rods and arched glazing. The spokes look thin and regular, the grille dense and the luggage seams strong. The parked exterior remains **2 / 2 / 3**. The 2161 wheel poses and 63 combinations of steering and door positions cleared separately.

## Nose comparison at 5b3c5e1

The independent reviewer checked eight new views and two motion frames against the archive crops and the regional photograph. The shallower screen, vertical indicators and small handles read closer to the urban bus. The blades still look tightly spaced despite the ten rows modelled from 26127. The lower screen edge is straight, and the scale and mounting of the mirrors are weakly supported. No change to the parked assessment of **2 / 2 / 3**. Both entrances still show steps and rails with the leaves open. The motion frames have no independent street score.

## Earlier assessment

The rear roof rolls farther inboard, the glazing surrounds are slimmer and the upper panes of the three central bays have shallower divisions. The 2454 entrance measurement remains applicable. The newly reserved high views offer little detail, and the single-door coach in 3099 is a different body. The precise corner radii and glazing sections remain uncertain. The driver pane appears broad and the left flank more uniform than in the foreground bus of the archive views.

Accuracy 2 reflects the documented envelope and unresolved section and variant differences. Realism 2 reflects credible scale, reflections and road contact. The repeated surface finish, seats and small fittings still look rendered. Coverage 3 covers the stationary exterior including both sides, both ends, roof and opposing obliques. Driving, interior tours and service access fall outside the brief.

## Inspection

An independent Codex reviewer inspected the original unmarked views before reference comparison. The returning reviewer knew the earlier decisions. Earlier check material informed revisions. Eleven further photographs across the fleet were withheld until 88822d5. The three subsequent Dolní Kalná close-ups were consulted for the 1203 revision. See the collection for crops, specimen overlap and later use in revisions. No photographic camera has a registered fit.

Seven Blender 4.3 Cycles views use Urban Street 02, Asphalt 02 and a repositioned sun. The two 52 mm perspectives use 1000 × 550 at 12 samples. Five orthographic views use 660 × 363 at 5 samples. The studio script uses thin dielectric glass with angle-dependent reflection and a clear coat on enamel and ivory. The portable GLB uses alpha transparency and standard metallic-roughness materials. Intel Open Image Denoise was applied in sRGB. Paving and background are part of the inspection setup.

## Parked exterior recheck

Narrower cab glazing improves the window rhythm. The side divisions, squared rear and front fittings still differ from the historical examples.

The same independent reviewer examined 59 unmarked Cycles views across the fleet at 44f6722 and four follow-up views covering the 14Tr, 1203 and handcart at 446d605. The other five exports were byte-identical. The rendering setup replaces the glass shader, so these views cannot verify browser opacity. This score excludes the simulated driving exercise.

## Fleet exterior check

At c7c7e7c the returning independent reviewer inspected eight exterior views and four entrance poses before comparison. Both pairs at each entrance fold outward. The steps and rails are now visible. The rain shields are less distinct, the windscreen corners squarer and the grille spacing tighter than on the early examples compared. Both sets of images informed construction. See the [entrance checks](../../../../evidence/collections/transport/README.md#early-706-ro-entrances) for the limits of the pose tests.

A subsequent check against VHC-RO-SMOKOVEC supports the rounded crown, two windscreen panes and divided grille. The model has taller glazing and closer slat spacing. This front view from 1954 cannot confirm the urban door variant.

The working assessment remains **2 / 2 / 3** in accuracy, realism and coverage order for the stationary street exterior. See the [Blender comparisons and limits](../../../../evidence/collections/living-streets/README.md#three-blender-benchmarks).
