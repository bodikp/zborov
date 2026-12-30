# E22 · Door glass, mirrors and shut lines

Left and right pairs compare the previous and new geometry using the same two registered cameras for each vehicle. Rows show Fabia II, Kodiaq, Sprinter and T5. Only the study factory selects the new geometry.

![E21 and E22 at each camera](review.jpg)

## Visual findings

- Fabia II. An upright seam stopped over the wheel. The panel now curves forwards to meet the arch. A first pass produced a second shut line near the front door. Restricting the deformation to the rear panel removed it. The handle moved forward. The C-pillar still has a crease and the mirror needs a more angular outer edge.
- Kodiaq. Thick cylindrical borders obscured the silver window trim. A first trial made the rear glass too dark and left the last pillar too thin. The next version widened that pillar and made the glass flatter. The front window still shows excessive contrast.
- Sprinter. Inset the cab glass into a painted surround and raised the drooping edge of the rear cargo pressing. A wave remains near the rear corner. The solid side panels and tall van mirrors remain in place.
- T5. A first version bent the hatch when straightening the rear side window. The final correction excludes the hatch. Seven longitudinal samples across each fixed quarter pane now span 5.6 mm in height. The dark join at the rear pillar remains too wide.

![Fabia in clay and yellow paint, earlier left and revised right](fabia.jpg)

## Checks and limits

[Colour and gradient residuals](local.txt) use the fixed photo polygons in pressings.py, with the intersection of foreground render masks. Both versions use the same cameras, light and paint per view. The Fabia comparison above uses a yellow paint override for visual inspection. The numeric run uses silver for both versions, including the view with the yellow reference. Average absolute RGB error decreased in all eight glazing regions. Gradient error rose in five, including the front Kodiaq and both T5 views. Reflections and differences in lighting contribute to both measurements.

[Glass and mirror ownership](glazing.txt), [hatch movement](access.txt) and [tyre clearances](clearance.json) were checked on the exported meshes. The tests check mechanical constraints. They cannot establish photographic accuracy.
