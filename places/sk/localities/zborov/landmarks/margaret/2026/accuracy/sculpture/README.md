# St Margaret · Sculptures in the west vestibule

[Geometry target](../../target.md) · [Full comparison](grid.webp) · [Individual scores](scores.csv) · [All 14 trial cameras](stations.json) · [Photo evidence and assignments](evidence.json) · [Frozen files](manifest.json) · [Previous vault review](../profiles/README.md)

**Open against A2/C2.** At room scale the figures flank the doorway at the right heights. The child’s raised hand is wrong in both the wide and close views. The adult’s beard meets the child’s hair and closes a gap visible in the photo. Mary’s raised gaze and palm contact are lost. These are geometry findings. Realism is deferred.

Three independent reviewers each inspected a full original, both unmarked neutral renders and details on the same mesh. The [score table](scores.csv) contains three camera rows, eight group rows and all 79 camera-local instance rows. The existing target excludes the two occurrences of the unresolved halo. A passing frame score leaves failed features open.

| Camera and review | WebGL | Cycles | Fit mean / max | Exposed checks mean / max | Finding |
| --- | --- | --- | --- | --- | --- |
| [Vestibule](LM-155.md) | A2/C2 | A2/C2 | 0.352 / 0.867% | 0.480 / 0.738% | V04 fails. P04 covers the visible approach and threshold. Passage beyond the closed doors remains unverified here. |
| [Mary](LM-MARG-14.md) | A1/C1 | A1/C1 | 0.207 / 0.461% | 0.070 / 0.086% | V05 fails. The mantle, rock and bracket are present. The hands, gaze, folds and sash ends need work. |
| [Adult and child](LM-MARG-15.md) | A1/C1 | A1/C1 | 0.108 / 0.248% | 0.077 / 0.109% | V04 fails. Keep the shelf and globe positions. Move the child’s right fist up to the collar, restore the head gap and recheck the adult’s grasp. |

![Original photographs alongside neutral WebGL and Blender Cycles views of the vestibule and its two wall sculptures](grid.webp)

[47 · Vestibule](https://commons.wikimedia.org/wiki/File:Zborov11Slovakia47.JPG) · [45 · Mary](https://commons.wikimedia.org/wiki/File:Zborov11Slovakia45.JPG) · [46 · Adult and child](https://commons.wikimedia.org/wiki/File:Zborov11Slovakia46.JPG). Photographs © Jozef Kotulič, 5 August 2011, Wikimedia Commons, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Resized and placed side by side with the renders. The three photos share a session.

## Reconcile the views

The [local ID list](../base14/subjects.csv) names the child’s hands by image side in LM-155 and by anatomical side in LM-MARG-15. The child’s right hand on image left is **LM-155 V04.05** and **LM-MARG-15 V04.06**. Both reviewers independently found the same error. The opposite hand stays on the sphere. Mary’s wide-view result covers her position and broad form. Her close view shows the deficiencies in the carving.

The sculpted surfaces, shelves, fingers, feet, drapery and cheek profiles occupy the same assembly for every view. The shelf returns show that the two close views look from opposite sides. The poses use ten original fit observations each with two further marks outside each pose fit. Depth, the camera lens and the backs of the figures remain uncertain. All the marks informed development, including the extra sets. None count as fresh withheld evidence.

The [24 cross-view readings](sculpture-checks.json) project those controls into the unaltered vestibule camera. The largest discrepancies there are 13.50 px on Mary’s shelf and 12.50 px at the adult’s foot. The file also gives the distance to the nearest trim triangle in model millimetres. The 5 mm flag is a local diagnostic. A bevel corner is a virtual intersection and the sphere centre is intentionally inside its surface. The nearest surface may be occluded or belong to a different fold.

The right sash estimate is **5.71 mm off the cloth**. The original check at (670, 1385) lies around 120 px above the photographed pointed tip. Its small projection residual says little about the accuracy of the hem. The nearest trim point projects 10.13 px from that check. Keep the check and inspect the actual lower tip separately. No mark was moved or dropped to resolve this discrepancy.

## Status of the shared model

Six trial cameras meet both numerical limits on their development sets. They are LM-MARG-01, LM-MARG-14, LM-MARG-15, LM-153, LM-154 and LM-155. M02 meets the fit limits alone. Seven miss at least one limit, including the [west portal](portal-checks.json) on its declared corners. Eleven cameras and the whole assembly have no new independent visual verdict on this revision. Earlier reports belong to their own frozen geometry. The public village keeps its existing model.

Use the introducing commit and the [rendering instructions](../vestibule/README.md#reproduce-this-freeze) with LM-155, LM-MARG-14 and LM-MARG-15. The export includes the complete camera register, portal audit and sculpture measurements. The manifest identifies the uncompressed mesh and each reviewed original and render.
