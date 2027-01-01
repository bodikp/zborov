# St Margaret · Corrected vault and door returns

[Target](../../target.md) · [Previous revision](../vault/README.md) · [Camera records](stations.json) · [All 39 curve readings](vault-checks.json) · [Frozen identities](manifest.json)

**Open against A2/C2.** Two fresh reviewers each inspected one full photograph and both unmarked renders on this revision. Their reports account for eight camera–feature assignments and 73 local instance IDs including exclusions and concealed details. Realism is deferred.

| Camera and instance report | WebGL | Cycles | Fit mean / max | Extra mean / max | Finding |
| --- | --- | --- | --- | --- | --- |
| [Ceiling](LM-154.md) | A1/C2 | A1/C2 | 0.165 / 0.402% | 0.454 / 0.617% | V01 reaches A2/C2. V06 remains A1/C2. The upper inner cups overlap the outer candles too much and several supports end in open rims. |
| [Vestibule](LM-155.md) | A1/C2 | A1/C2 | 0.352 / 0.867% | 0.480 / 0.738% | Vault and returns, inner doors and fixed furnishings reach A2/C2. Both sculptures remain A1/C1. P04 is unresolved through the closed doors. |

![Original ceiling and vestibule photos with the corrected WebGL and Cycles views](grid.webp)

Photographs [48](https://commons.wikimedia.org/wiki/File:Zborov11Slovakia48.JPG) and [47](https://commons.wikimedia.org/wiki/File:Zborov11Slovakia47.JPG) © Ing. Mgr. Jozef Kotulič, 5 August 2011, Wikimedia Commons, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Panels resized without cropping or warping. The photos and both sets of camera marks informed development.

## What changed in the model

The arch now narrows into the stone bases. The right jamb has a flatter lower collar. The stone rise has a projecting lower face and both skirtings turn into the jambs. The [section tests](../../../../../../../../../tests/parish-reconstruction.test.js) check a clear route with the doors folded and a narrower passage with just the right outer leaf shut. The true thickness of the masonry remains uncertain.

The lamp retains its measured cup positions. The outer arms now hang lower between the cups and hub. The inner candle tips separate from the outer bulbs. The register of 14 trial cameras is byte-identical to the previous two interior studies. Neither review extends to the other 12 cameras or the full assembly.

## Check the local profile

The opening blends into a wider tower. The previous vault was drawn to its intended width before the tower transform widened it again. Inverting the blend in the model keeps their observed width. The checks sample mesh vertices and project both curves into the original frame. Each row below shows the largest distance from a photo reading to the corresponding projected curve, clipped to the frame.

| Photo and curve | Readings | Previous maximum | Current maximum | Current worst photo point |
| --- | ---: | ---: | ---: | --- |
| LM-154 groin | 21 | 152.58 px | 18.78 px | 1448, 102 |
| LM-154 wall | 12 | 50.67 px | 13.83 px | 0, 1642 |
| LM-155 wall | 6 | 229.11 px | 22.66 px | 127.42, 0 |

These comparisons use the same 39 development readings in both versions. They diagnose local shape only. A nearest point on a smooth curve does not establish a 3D correspondence or count toward camera registration. At (3050, 2022), the old 97.10 px error falls to 3.08 px. Preserve the remaining outliers near the edges when refining the section.

Use the [render commands](../vestibule/README.md#reproduce-this-freeze) at the commit introducing this record, selecting LM-154 and LM-155. The exported vault-checks.json reproduces the curve readings. The register digest covers all 14 trial cameras.
