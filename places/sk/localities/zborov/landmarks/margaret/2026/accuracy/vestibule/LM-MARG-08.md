# LM-MARG-08 · West portal · Development review

Both views put the inner end of the left wall base cap about 40 px too far left (x369 against x408), widening the gap to the plinth. The right cap misses by about 17 px in the same direction. The adjacent portal bases agree much better. This is a moderate local discrepancy outside the main trim. Check the wall returns in an oblique with the portal pose held fixed. The most important unknown is how the exposed sill connects to the inner rise.

## Visible geometry

Target A2/C2 throughout. Each cell gives achieved accuracy and coverage for the visible assignment, shared by every listed instance. R is deferred and null throughout. Cross-view requirements remain open separately.

| Assignment | WebGL | Cycles | Evidence and severity |
| --- | --- | --- | --- |
| LM-MARG-08 | A2/C2 | A2/C2 | Both preserve the broken silhouette, rounded opening, open left half, closed right leaf and continuous outer step. Local profile differences below. |
| P01 · P01.01 P01.02 P01.03 P01.04 P01.05 P01.06 P01.07 | A2/C2 | A2/C2 | Both rakes reach the shelf with the central break intact. Opposed spirals flank the stepped pedestal, double bulb and cross. Minor simplifications include squarer ledges and flatter spiral faces. The lowest horizontal course ends about 13–14 px low with the rake tips close. Check the moulding profile before adjusting aim. |
| P02 · P02.01 P02.02 P02.03 P02.04 P02.05 P02.06 P02.07 P02.08 P02.09 P02.10 P02.11 | A2/C2 | A2/C2 | Outer order, three rolls and wedge keystone are distinct. Both grooved jambs end in stepped returns. Each impost has six front dentils. Both plinths retain the large lower roll but split the broad band above it into narrower ridges. Minor faceting at the crown and simplified bases. |
| P03 · P03.01 P03.04 P03.05 P03.06 P03.07 | A2/C2 | A2/C2 | Left half clear, right stile near centre. The curved light above the rectangular light and six recessed boards follow the photo. Minor differences include narrower square frame strips and a lower top edge on the middle frame, near y1799 against y1782. |
| P04 · P04.01 P04.03 P04.04 | A2/C2 | A2/C2 | The opening meets the stepped sill between both plinths. Its front edge near y2845 sits above a continuous low face reaching about y2895, consistent with the exposed stone and lower strip. Minor simplification of the nosing. |

WebGL weakens the leftmost board joint partway down. Cycles resolves five joints but shows speckling at the frame corners and cross intersection. Check for overlapping faces there. Clay cannot verify transparency. The bright sightline to the pews in both renders has no readable equivalent in the shadowed photo.

**Limits.** P03.02 P03.03 P03.08 are excluded under the target. P04.02 P04.05 P04.06 remain null in both outputs for concealed wall depth, inner rise and through clearance. Use LM-155 and a section through both doors for that decision. No full P04 or assembly approval. The loose mat, visitor and paving are outside this assessment.

## Review record

Independent westgate reviewer, Landmark judge v2, focused close view. Mesh `1cbd1a04ea9b37a5707576f4a2c65c481138cc5c49c8c54299f4f50dbd8d92f7`. Compared the full unmarked 2304 × 3072 [2011-08-05 photograph](https://commons.wikimedia.org/wiki/File:Zborov11Slovakia55.JPG) by Jozef Kotulič (CC BY 3.0) with `v4/LM-MARG-08-webgl.png` and `v4/LM-MARG-08-clay.png`. Used a native-size JPEG display copy for the full Cycles frame and original PNG details for both. Read the required brief including its historical summary. Marked the photo before seeing renders or station data.

`v4/stations.json` records 17 fit marks, mean 3.70 px (0.161%), worst 9.72 px (0.422%) at the left plinth foot, both within tolerance. It supplies no withheld result or pose uncertainty. Extra photo marks 3 and 4 repeat fit controls. The others are same-photo observations. In WebGL the board ends meet the inside rail at (1303,2670) and (1603,2672), visible within about 2 px. Photo marks (1305,2667) and (1595,2667) have about 3 and 5 px uncertainty. Shelf endpoints are less certain in shadow. No independent view tested.
