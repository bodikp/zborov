# E16 · Wheel fitment

The four studies now have shaped tyre sections with tread grooves, recessed cap centres and model-specific rim sizes. The Fabia, Kodiaq and Sprinter also have revised wheel faces. See [specifications and uncertainties](sources.md) and [export measurements](fitment.json).

## What changed in the fixed cameras

Mean distance to 16 marked hub centres fell from 5.56 to 4.21 px across eight photographs. Most of the improvement comes from moving the cap inboard. On both Škodas the previous track with just the cap correction scored better than the new track. We retained the published track estimates for physical plausibility. See [hub measurements](hubs.json).

| Metric | E15 | E16 |
|---|---:|---:|
| Mean silhouette IoU, eight fitting views | 96.56% | 96.61% |
| Vienna Scout IoU, previously inspected | 88.55% | 88.66% |
| Wheel RGB error, weighted by pixels | 40.09 | 39.64 |
| Arch RGB error | 42.42 | 42.48 |
| Whole vehicle RGB error | 51.18 | 51.15 |

Only nine of sixteen wheel crops improved. Wider T5 spokes increased error in all four T5 crops, so we discarded them. The rims remain approximate and the overall colour change is small. [Per-crop errors](colour.txt) · [Silhouettes](scores.json) · [Parts](parts.json) · [Grilles](grilles.json)

Rows show Fabia, Kodiaq, Sprinter and T5. Columns show E15, E16 and E16 absolute colour error against the photo.

![Wheel comparison](wheels.jpg)

## Steering

All 16 wheels cleared the tested surfaces. The tightest sampled gap at 30° steering was 5.51 mm on the Kodiaq. On the course the smallest gap was 15.98 mm on the Sprinter. This static sweep omits suspension travel. [Clearance report](clearance.json)

![Inspection renders](inspection.jpg)

[Colour renders](colour.jpg) · [RGB errors](rgb.jpg) · [Outline errors](diff.jpg)

## Next comparison

The [2017 Škoda press set](https://www.skoda-storyboard.com/en/press-releases/skoda-kodiaq-scout/) shows a consistent blue Scout from [front](https://cdn.skoda-storyboard.com/2017/01/Kodiaq_Scout_FRONT.jpg), [rear](https://cdn.skoda-storyboard.com/2017/01/Kodiaq_Scout_REAR.jpg) and [two](https://cdn.skoda-storyboard.com/2017/01/Kodiaq_Scout_34FRONT.jpg) [oblique angles](https://cdn.skoda-storyboard.com/2017/01/Kodiaq_Scout_34REAR.jpg). Use these studio images to check grille, glass and lamp proportions independently of the existing cameras. They may be renderings.
