---
revision: d8c10ab
achieved:
  accuracy: null
  realism: null
  coverage: null
comparisons:
  - {camera: front-left, renderer: cycles, accuracy: null, realism: null}
  - {camera: front-left, renderer: webgl, accuracy: null, realism: null}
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
