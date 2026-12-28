---
revision: 8e03194f
achieved:
  accuracy: null
  realism: null
  coverage: null
comparisons:
  - {camera: rear-right, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: rear-right, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: rear-left, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: rear-left, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: front-left, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: front-left, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: front-low, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: front-low, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: front-high, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: front-high, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: rear, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: rear, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: side, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: side, renderer: webgl, accuracy: 2, realism: 1}
---

# Škoda Octavia III Combi

[Brief](brief.md) · [Source selection](evidence.json) · [Fleet checks](../../../../evidence/collections/living-streets/README.md)

Check the long roof, rear pillar, leading lamps and tail lens outline. The two RS views have different bumpers. Use the 4659 mm standard length and estate height, excluding the short-wheelbase drivetrain options.

## Screen and side camera at 8e03194f

General judge v1. Returning reviewer familiar with the sources, all fourteen unmarked comparisons and the eight-angle sheet first, followed by the earlier renders and the photographs. Parked street example at 6–20 m. Provisional accuracy 2, coverage 2, realism 2 in Cycles and 1 in WebGL. Access, steering and the visitor experience were outside this viewing.

Keep the continuous screen sweep and corrected camera. The bumper ends near column 770 instead of 742 against 782 in the side photograph. Preserve the wheelbase and overhangs. The crown looks slightly high in profile. The rails nearly disappear in both Erben front views and Rejha 01. The front shoulder remains angular from high up, the lower nose upright from the left and the floor too exposed from low down. WebGL loses the change of curvature across the flank and weakens tyre contact.

The far corner extends about 20 px too far left in Erben C. Constrain yaw using the plate and wheels before revising taper. Check Rejha 02 for the pinched lower tip of the quarter glass. The straight rear still shows a step above the rear pillar and an isolated far wheel in WebGL. The full silhouette remains open.

## Estate corners at 87aa0efa

General judge v1. A returning reviewer inspected all fourteen unmarked matched views and the eight-angle sheet, then consulted the earlier renders and photos including the separate Montélimar pair. Parked exterior at 6–20 m in the 2026 scene scope. Accuracy 2, realism 2 in guided 48-sample Cycles and 1 in WebGL, provisional coverage 2. No whole-asset approval. Access, motion and visitor rendering were outside this visual review.

The revised nose slopes down toward the bumper on both sides. The upper wing remains angular in front-high, the lower face upright in front-left and the underfloor gap conspicuous in front-low. The rear taper helps the front obliques, but the far corner in rear-right still projects about 20 pixels too far. The rear-left quarter window looks pinched and the roof end looks shorter in profile. The roof meets the screen abruptly and steps down onto the rear pillar in the UK oblique labelled rear. WebGL flattens the transitions and weakens wheel contact. Keep the axles fixed. Check the far corner and camera yaw before adjusting the overhang. See [measured gaps and lens sensitivity](../../../../evidence/collections/living-streets/vehicle-shapes.md#estate-section-trial-after-e6a6634f).

## Whole outline at b8a742d7

General judge v1, returning reviewer. Inspected both Erben front views, rear-right and profile in 48-sample guided Cycles, Rejha front-left in draft Cycles, the five corresponding WebGL frames, the orthographic sheet, previous revision and photographs. Keep the bumper return. All three front views now contain the corners. Hold the overall shape. The bonnet stays high to the tip, the windscreen meets the roof abruptly and the rear above the shoulders is too wide. Check camera yaw before lengthening the tail. WebGL shows excessive daylight beneath the sill. Guided denoising improves clarity separately from the corner changes. Scores stay at 2/2 in Cycles and 2/1 in WebGL. The other two cameras retain previous assessments. See [full-body review](../../../../evidence/collections/living-streets/README.md#full-body-review).

## Rear quarter at 91d3ee34

General judge v1, returning reviewer. Inspected the unmarked rear, side and both rear obliques in both engines, the upper and lower front in Cycles, the eight-angle sheet, the diesel and Essen studies and the source photographs. Keep the revised shoulder, flap and heater lines. The upper seam and handle improve. The seam still kinks near the arch. WebGL loses the dotted heater artefact but the cabin looks exposed and the sill lines break. The lamps remain flat with striped returns. Both front views of the same car show excess at the nose, smaller-looking wheels and pale headlamp discs. See the [same-car check](../../../../evidence/collections/living-streets/README.md#one-estate-in-three-views-at-91d3ee34). Reviewed scores hold at 2/2 Cycles and 2/1 WebGL. Other views retain their previous assessments. Whole-asset levels remain open.

## Lower insert at 45cc694c

General judge v1. The returning reviewer inspected unmarked rear, left-rear and right-rear frames in both renderers and the eight-angle sheet before opening the references. In each view the painted corners and taper are closer. The reversing chamber lost its dark band but now looks opaque. The red ribs repeat, and the reflector is narrow. Cycles shows a heavy hatch seam and a step below the rear pillar. Dotted rear glass, broken side seams and weak wheel contact remain conspicuous in WebGL. Keep the revision. Scores hold for all three cameras, 2/2 in Cycles and 2/1 in WebGL. Other views retain the previous assessment.

The two right-facing comparisons put the fuel flap and upper door seam behind their photographed positions. This corrects the earlier direction estimate. See the [three-view check](../../../../evidence/collections/living-streets/README.md#three-view-fuel-flap-check). Preserve the lower seam clearance over the rear wheel when revising the shoulder.

## WebGL ambient light at 6484289d

General judge v1, returning reviewer. Compared unmarked WebGL captures to the earlier Lab views, Cycles and the source photographs. All seven WebGL comparisons remain at 2/1. The softer highlights cost metallic contrast at the rims and shoulder. Tyre contact looks weak in profile, the door seams break up and the windscreen reflection ends abruptly. Concentric lamps at the front and a flat dark band between red ribs at the rear still read as model parts. The rear black insert has a square end.

The separate [diesel flank check](../../../../evidence/collections/living-streets/README.md#independent-diesel-flank) confirms that the black trim wraps too far around the corner and the clear lens is too dark. The rear pillar and filler door also differ in projection. Check those against another car before adjusting the geometry. No whole-asset rescore.

## Rear corners at e50c3464

General judge v1. Returning reviewer, unmarked views followed by Erben C, Rejha 02 and the preceding model. The bright ledges above the lamps and deep indentations below them are substantially resolved on both sides. The diagonal folds around the plate and the C-shaped guides now read more like the photographs. Both photos informed construction.

| Camera | Cycles first clue | WebGL first clue |
| --- | --- | --- |
| Rear left | Dark band across the clear lens, square end to the lower trim | Graphic red ribs and broken door seams |
| Rear right | Thick dark shut line beside the lamp and step at the pillar base | Two-tone clear centre and exaggerated shading on the plate recess |

Both sources show a finer, textured clear chamber and a tapered black insert within the painted bumper. The remaining five scores are from previous comparisons. No whole-asset reassessment. At 4.6594 m the revised closed body meets the length target. Both optic centres were checked on the meshes. The wheel and hatch checks passed again.

## Targeted comparison at 796c0b3e

General judge v1. Returning reviewer, previously exposed to the sources. No whole-asset rescore.

Rear-left only. The black triangle is closed. In Cycles the shoulder now has a bright shelf above the lens and the corner looks indented below it. The source has a continuous painted shoulder. The flat red lens face and jagged seams still stand out in WebGL. The asphalt helps the contact area, though the shadow edge is too sharp. Accuracy 2 in both views, realism 2 in Cycles and 1 in WebGL. The other five cameras retain the last full comparison pending another complete review.

## Revised tailgate at 11758d55

General judge v1, returning reviewer. Unmarked renders first, then photographs and the previous revision. Street exterior at 6–20 m remains at accuracy 2, Cycles realism 2, WebGL realism 1 and coverage 3. The tapered lid, larger opening, inclined glass and lamp returns read better. The held-back Erben 177 thumbnail had been seen before. Its flush fittings, diagonal plate recess and fine clear lens remain useful comparisons.

| View | Cycles first clue | WebGL first clue |
| --- | --- | --- |
| Rear left | Dark triangle above lamp, groove below | Solid red block and dotted heater lines |
| Rear | Disconnected lid, lens and quarter | Opaque inset and uneven shading |
| Side | Pinched return under lens | Broken seams and large polygonal shadow |
| Front left | Pale projector and fog discs | Sharp reflection boundary on glass |
| Front high | Simplified lights, nose partly cropped | Door stripes and hard lamp rings |
| Front low | Projecting bumper and small-looking rims | Flat glass and hard underbody shadow |

Open hatch still exposes a heavy sill and boxy trim. A subsequent repair at 8dee0ee5 extends the quarter over the upper lens edge and rounds the lower return. The registered rear-left Blender view no longer shows the dark triangle. Scores above are for the earlier revision.

## Left rear at 232ca6f7 · LS-OCTAVIA-REJHA-02

General judge v1. The returning reviewer had seen the thumbnail. Both unmarked views were inspected before the full photograph. The body and other scores carry forward from b4e9975f. See the [pose and checks](../../../../evidence/collections/living-streets/README.md#left-rear-check-for-the-second-octavia).

- **Cycles.** Roof height, wheel locations and rear door agree. Striped lamp faces and a pale rear window draw the eye. The rear pillar is upright and the hatch looks narrow. The tail projects roughly 25 px beyond the car in the full 1032 px comparison.
- **WebGL.** The window divisions agree. Reflections change abruptly across the glass. The flank shading is uneven and the bumper looks angular.

Wheel options and trim differ. The ten controls average 0.91 px but the three separate rear marks average 23.18 px. The lens discrepancy persists when using the badge as a control. Keep the original wheel camera for verification.

## Focused comparison at b4e9975f

General judge v1. The returning reviewer inspected the unmarked views and eight exterior angles before reopening familiar sources and previous renders. The registered cameras, fit statistics and reproduction steps below apply. Street exterior **2 / 2 / 3**. No new independent source.

A ray through (637,350) on the side frame hit an inward-facing enamel triangle. Anchoring the rear of the pressing corrected its orientation.

- **Side · LS-OCTAVIA-2014.** Cycles holds the arch without the slit, though the projected tail is short. WebGL also has continuous shading there, with broken-looking door seams and ripple in the doors.
- **Rear · LS-PH-OCTAVIA-2.** Cycles preserves the repair. The striped lamps and upright pillar still differ from the SE L. The WebGL quarter is smooth but the lamp blocks and flat glazing remain conspicuous.
- **Left front · Rejha 01.** The quarter is clean on the opposite side in both renders. The pale projector and cropped nose remain visible in Cycles. The abrupt screen reflection still stands out in WebGL.
- **High and low · Erben A and B.** Retain the findings below for both renderers. The front geometry and wheel-only poses are unchanged. The [perspective test](../../../../evidence/collections/living-streets/README.md#octavia-front-perspective-sensitivity-at-b4e9975f) shows why crop disagreement alone cannot establish bumper depth.

## Registered comparisons at 812a84b

The returning independent reviewer used General judge v1, inspecting the unmarked renders before the sources. Repeat the camera and lighting procedure below with the [camera register](cameras.json). The street exterior remains **2 / 2 / 3**. The glass change applies to WebGL.

The reviewer also checked eight exterior angles, the open panels and sampled motion poses. The sweep cleared 2,161 motion samples and 63 opening combinations. These tests establish clearance only.

### Front

The Erben frames now inform construction. The wheel fits remain as recorded below. Three separate checks at the badge, plate and near fog lamp average 11.77 px (high) and 12.59 px (low), reaching 14.90 and 14.48 px. Rejha 01 is a separate estate, previously seen as a thumbnail. At 1032 × 580 its wheel marks average 0.70 px and reach 2.11 px. Its three nose checks average 18.24 px and reach 25.12 px. Wheel options and camera perspective leave the overhang uncertain.

- **High · Erben A.** In Cycles the parked blades follow the glass. The pale projector catches the eye and the nose still crosses the frame edge. WebGL agrees on the lower intake but shows a grey windscreen and outlined lamp rings with the same crop error.
- **Low · Erben B.** The reshaped corners wrap better in Cycles. The shallow fog lamp and roughly 25 px excess projection remain visible. WebGL has the same projection issue despite good grille placement. The dark glass and rippled reflections give away the doors.
- **Left · Rejha 01.** Cycles agrees on lamp layout. White reflections and flat projectors stand out. The nose clips and the alloys appear small. In WebGL the bonnet creases agree but the screen reflection ends abruptly above shallow lamp interiors. The same crop discrepancy persists.

### Rear and side

The fits and limitations below still apply.

- **Rear · LS-PH-OCTAVIA-2.** In Cycles the hatch and filler agree. Striped lamps and a dark slit aft of the wheel draw attention to the upright pillar. WebGL shows less of the cabin, but blocky lamp faces, thin reflectors and the same pillar stand out.
- **Side · LS-OCTAVIA-2014.** In Cycles the stance agrees while the slit recurs. The tail looks short and the lamp return narrow. WebGL follows the window line, but uneven reflections and broken-looking seams draw attention to the abrupt taper.

## Registered comparisons at d8c10ab

The returning independent reviewer inspected unmarked stills before reopening the photographs. General judge v1. Use the Lab Compare view in model mode with the original finish, or the static GLB and `tools/render-vehicle-match.py` with [the camera register](cameras.json), `--camera` and the row ID. Cycles used 12 samples, Urban Street 02 and Asphalt 02. The controls measure fit. Verification needs independent evidence.

### Front views · LS-OCTAVIA-ERBEN-A and B

The 778 × 432 frames use ten wheel marks each. High and low mean errors are 0.83 and 0.72 px, with maxima of 2.87 and 2.99 px. Three reserved nose marks average 27.42 and 25.56 px respectively. The near fog lamp projects 52 and 47 px to the right. Perspective and trim both contribute.

- **High, Cycles.** The stance reads correctly but the nose clips the frame. Raised blades and a straight transition to the roof interrupt the glass reflections.
- **High, WebGL.** The silver finish and wheel contact hold together. Weak screen reflections, the square lamp surround and high wipers catch the eye. The passenger-side corner falls outside the photograph’s framing.
- **Low, Cycles.** The long roof and cabin height agree. The bumper projects about 35 px beyond the reference and lacks depth underneath. Light on the wheel arch reads better than the flat fog lamp.
- **Low, WebGL.** The stance and glazing line survive this angle. Flat side reflections, the extended nose and dark empty grille badge stand out. Shadow anchors the wheels.

### Side · LS-OCTAVIA-2014

Ten controls average 1.66 px and reach 3.35 px at 920 × 518. No reserved marks. Trim and wheel choice differ.

- **Cycles.** The upper rear quarter follows the reference. The pinched bumper and blank front corner stand out. The glass and lens returns look short. The opposite windows are visible through weak reflections.
- **WebGL.** Roof length and rear stance agree. Ripples in the doors, strong parallel lines at the door edges and the dark window band dominate the silver flank.

### Rear · LS-PH-OCTAVIA-2

Fifteen controls average 11.66 px and reach 31.83 px at 1300 × 635. No reserved marks. Depths on the hatch and lamps are estimates.

- **Cycles.** The opening and estate roof have the right overall proportion. The upright pillar and pinched bumper corners make the tail too square. Road contact reads well.
- **WebGL.** The two-piece lamp placement and roof rails agree. Flat glass, red returns and a dark, sharply outlined hatch stand out against even silver paint.

## Independent front comparison at 5c76f7c

The returning reviewer inspected the unchanged model, motion poses and two wheel-fitted renders before comparing the two new May 2013 sets. The exterior remains **2 / 2 / 3**. The photos support stance, roof height and estate silhouette. The front bumper projects about 35 pixels too far in the lower view and the higher view clips the nose. The roof-to-screen transition is straight and the parked wipers conspicuous. The [camera sensitivity check](../../../../evidence/collections/living-streets/README.md#independent-front-views-of-the-octavia) leaves some perspective uncertainty. The additional rear thumbnails support the general shape only. These images had no part in modelling through this revision. The whole-asset decision remains open.

## Street exterior at b490965

The returning independent reviewer inspected the eight exterior views, two motion poses, open panels, fitted views and Lab WebGL before returning to the photographs. All six photo comparisons now inform construction. The pillars, sills and loading lip improve access views. The 2161 wheel samples, 63 opening and steering combinations and point checks of the doorways support coverage of the exterior at 6–20 m. They cannot prove continuous hinge clearance or passenger access.

The working assessment is **2 / 2 / 3**. The rear pillar looks upright, the lamp returns look flat and the bumper corners pinch. WebGL shows doubled door seams and faint reflections on the glass. LS-OCTAVIA-CAB supports the dashboard arrangement only. The trim and engine bay are approximate. The whole-asset decision remains open.

## Exterior check at db9b742

The returning independent reviewer inspected eight unmarked renders, both registered views and two motion frames. LS-OCTAVIA-AU2 and LS-OCTAVIA-AU4 were reserved from construction. The door lengths, side glass and stance now fit the photographed estate better. The sharp break below the rear pillar, roof join, bumper corners, shallow lens returns and space over the rear tyres still read as modelled. Different equipment limits the two Australian checks. The working assessment remains **2 / 2 / 2**. Separately the steering sweep cleared all 2161 samples of the 72-second course. This only tests wheel clearance against the modelled body.

## Earlier fleet exterior check

The returning independent reviewer inspected eight unmarked views, two motion frames and a camera-matched view at dc5c991 before comparing the photographs. Rounded rear quarter glass, wider hatch, shaped grille and revised optics improve the exterior at street distance. The D-pillar remains too narrow and upright. The base of the quarter light kinks, the bumper reflectors are thin, the arch gaps large and the windscreen shallow in profile. The lamp interiors lack depth.

A subsequent comparison with LS-OCTAVIA-2014 supports the estate silhouette and rear lamp placement. The front door looks short and the glass band shallow, especially at the windscreen. The side photograph is slightly oblique.

The working assessment for the exterior is **2 / 2 / 2** in accuracy, realism and coverage order, up from 2 / 1 / 2 at 8457ff5. See the [camera fit and limits](../../../../evidence/collections/living-streets/README.md#octavia-camera-and-articulation-checks). The moving street brief has no final score.
