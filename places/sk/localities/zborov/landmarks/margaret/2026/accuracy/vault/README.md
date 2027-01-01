# St Margaret · First vault and lamp revision

[Target](../../target.md) · [Previous three views](../vestibule/README.md) · [Exposed camera sets](stations.json) · [Local curve distances](vault-checks.json) · [Frozen identities](manifest.json)

**Both frames remain below A2/C2.** One fresh reviewer per photograph inspected both neutral renderers. The reports cover eight assignments and list all 73 camera-specific instance IDs, including concealed and excluded details. The two cameras retain their original fit and extra marks from the previous study. These checks are exposed. Realism is deferred.

| Camera and instance report | WebGL | Cycles | Fit mean / max | Extra mean / max | Finding |
| --- | --- | --- | --- | --- | --- |
| [Ceiling](LM-154.md) | A1/C1 | A1/C1 | 0.165 / 0.402% | 0.454 / 0.617% | V01 reaches A2/C2 on the visible vault. V06 fails. Two branches rise 75 and 105 px too soon and a front candle almost disappears. |
| [Vestibule](LM-155.md) | A1/C2 | A1/C2 | 0.352 / 0.867% | 0.480 / 0.738% | V03 reaches A2/C2. P04, V01, V02 and both sculptures remain open. The wall strip beside the left base is about 60 px too wide. |

![Original ceiling and vestibule photos alongside neutral WebGL and Cycles renders](grid.webp)

Photographs [48](https://commons.wikimedia.org/wiki/File:Zborov11Slovakia48.JPG) and [47](https://commons.wikimedia.org/wiki/File:Zborov11Slovakia47.JPG) © Ing. Mgr. Jozef Kotulič, 5 August 2011, Wikimedia Commons, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Panels resized without cropping or warping. Both views use the same model.

## Where the geometry still misses

The new casting carries heads, leaf collars, floral scrolls, a separate suspension eye and a smaller tier of six lamps. Two groins meet over the lamp. The lower wall curve is visible again at the upper corners of the vestibule view.

The 39 photo readings used to estimate the plaster profiles are separate from the camera controls. They were taken on 1536 × 1152 and 760 × 721 copies. Distances in the linked file are from a photo reading to the nearest point on the projected mesh curve inside the full frame, in native pixels. These traces cannot confirm wall depth or camera alignment.

An initial projection assumed uniform width. The actual model widens as the opening joins the tower. At (3050, 2022) the projected groin is 97.10 px away after applying that transform. The largest misses are 152.58 px on the groin, 50.67 px on the lower curve in LM-154 and 229.11 px on that curve in LM-155. These local failures remain visible even though both sets of camera marks fall inside their limits. Whole-assembly approval is open.

Use the [render commands](../vestibule/README.md#reproduce-this-freeze) at the commit that added this file, selecting LM-154 and LM-155. The register hash covers all 14 station records. Only these two were visually reviewed on this revision.
