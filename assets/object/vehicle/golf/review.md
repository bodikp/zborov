---
revision: null
achieved:
  accuracy: null
  realism: null
  coverage: null
comparisons:
  - {camera: front, renderer: cycles, accuracy: null, realism: null}
  - {camera: front, renderer: webgl, accuracy: null, realism: null}
  - {camera: rear, renderer: cycles, accuracy: null, realism: null}
  - {camera: rear, renderer: webgl, accuracy: null, realism: null}
  - {camera: profile, renderer: cycles, accuracy: null, realism: null}
  - {camera: profile, renderer: webgl, accuracy: null, realism: null}
---

# Volkswagen Golf VI

[Brief](brief.md) · [Source selection](evidence.json) · [Fleet checks](../../../../evidence/collections/living-streets/README.md)

Compare the rounded headlight ends, narrow horizontal grille and wide red rear clusters. Use the ordinary 4199 mm body, excluding the longer GTI.

## Full-frame exterior comparison

The standard Lab Photo comparison opens the isolated photograph beside the Cycles plate. Use Silhouette error and RGB difference to inspect individual pixels. [Method and reproduction](../../../../tools/vehicle-depth.md#compare-the-entire-parked-car).

| Photograph | Starting IoU | Revised IoU | Missing pixels | Extra pixels | RGB mean absolute error / 255 |
| --- | ---: | ---: | ---: | ---: | ---: |
| White 77TSI front | 92.95% | 95.92% | 144,229 | 114,831 | 40.05 |
| Same car rear | 91.40% | 95.86% | 172,320 | 109,179 | 41.92 |
| Grey five-door profile | 92.20% | 95.71% | 38,386 | 78,402 | 42.47 |

The baseline is 9c22dc4f. Both geometry and camera poses changed. All three views were used for fitting. The manual traces include uncertainty at tyre contacts, mirrors and shadows. Colour is measured over the overlap only. The grey car has different wheel trim. The rear glass looks pale, the lamp surrounds and bonnet edges differ and the wheels, local plate and reflected surroundings remain illustrative. Whole-asset scores stay open.

## Earlier depth-assisted body trial

The [fitting experiment](../../../../tools/vehicle-depth.md) compares the same manually reshaped shell with three displacement fields. The trial body used front depth plus the front and rear photo outlines. The Rome profile informed manual modeling and was excluded from solving the displacement field. Sampled gaps are 8.36 px in front, 11.12 px at the rear and 8.81 px in profile. The roof still projects low in the rear photograph. The left-side cabin, upholstery choices and local plate are illustrative. The lamp facets incorporate intensity samples from the two public-domain images. The current build has no new independent scores.

## Earlier five-door reconstruction at db90662b

The two obliques show the right side of the same white 77TSI. The grey Rome car checks five-door proportions only. The camera fits use wheel centres and bounds, plus the horizontal badge position on the white car. Their mean residuals of 2.5, 2.3 and 2.2 pixels describe registration.

Using the [photo traces](../../../../evidence/collections/living-streets/vehicle-traces.json) and the double-resolution masks from `node tools/vehicle-shape.mjs /tmp/shapes golf`, read the first opaque pixel from the indicated edge along each sampled row or column. Round the signed displacement to the nearest source pixel before averaging absolute values.

| View | Samples | Earlier body at c5f83a5b | Rebuilt body |
| --- | ---: | ---: | ---: |
| Front oblique | 22 | 19.9 px | 10.8 px |
| Rear oblique | 17 | 20.8 px | 17.0 px |
| Profile | 21 | 20.6 px | 9.5 px |

These samples guided construction. They cover the upper outline and ends at 850 or 860 pixels wide. The rear roof still projects too low and the hatch corners need rounding. No left-side registration or measured panel sections.

## Independent review of db90662b

General judge v1 inspected three parked views in Cycles and WebGL, then checked the selected photos and prior model. Provisional exterior accuracy 2, realism 1, coverage 1. Keep the improved axle placement, roof sweep and door spacing. Hold silhouette approval. The bonnet breaks abruptly into the wing and WebGL exposes the circular lamps. The rear glass sits low under a square roof edge. The tail lamps stop short of wrapping around the corners in both renderers. The profile shows a sharp pillar join and WebGL makes the sill look detached.

The rig check exercised the doors, bonnet, hatch, wipers and lights through a full cycle and verified return to rest. Whole-asset levels remain open pending roof and opposite-side inspection, access and steering clearance at street distances. Recheck the rear corner in both obliques before refining finishes.

## Earlier fleet exterior check

The painted rear pillars and narrower grille separate the model from the estate. Rear curvature and lamp transitions need work.

The independent working assessment for the exterior is **1 / 1 / 2** in accuracy, realism and coverage order. See the [inspection method and limits](../../../../evidence/collections/living-streets/README.md). The street brief includes motion and clearance, so the whole-asset scores stay open.
