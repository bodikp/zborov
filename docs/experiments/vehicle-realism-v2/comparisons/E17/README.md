# E17 · Kodiaq Scout hatch and rear bumper

The [Škoda rear studio image](https://cdn.skoda-storyboard.com/2017/01/Kodiaq_Scout_REAR.jpg) exposed the plate hiding the badge, missing reflector band and thin bumper trim. E17 raises the badge above the frame, adds a recessed pull and reshapes the rear guard. The lower panel, corner returns and reflectors now stay fixed when the hatch opens. Reflectors have their own material independent of the brake lights.

![E16 left and E17 right](rear.jpg)

The [studio cameras](poses.json) are approximate. For comparison, resize the [front](https://cdn.skoda-storyboard.com/2017/01/Kodiaq_Scout_FRONT.jpg) and rear images to 1000 px wide and crop 600 × 510 at (200,80). The reference centres are about 10 and 7 px right of the render centres. No camera metadata was available to lock perspective. The cabin is visibly wide, the guard lacks depth, and lamp shapes still differ.

## Cross-checks

We tried lowering the nose about 96 mm and narrowing the upper cabin by up to 12%. This aligned the front plate vertically in the approximate studio camera but dropped the oblique headlamp IoU from 81.05% to 11.61% and grille IoU from 74.71% to 24.72%. We discarded the deformation. Check the three-quarter studio images and camera height before changing the cabin.

The retained hatch revision kept the original oblique cameras fixed. Rear RGB error across 36,590 common car pixels dropped from 57.49 to 56.00 out of 255. Rear lamp overlap rose from 89.45% to 90.95% while rear glass overlap fell from 87.89% to 86.65%. Front, rear and Vienna outline IoUs changed from 94.80/95.58/88.66 to 94.85/95.52/88.56 percent. The other three models are unchanged and their measurements are carried forward.

![E16, E17 and E17 absolute colour error](oblique.jpg)

[Colour samples](colour.txt) · [Parts](parts.json) · [Outlines](scores.json) · [Grilles](grilles.json)
