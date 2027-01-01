# Prešov · St Nicholas · East-facing nave

[Target and photo IDs](../../target.md) · [Comparison grid](grid.webp) · [Geometry and image hashes](manifest.json) · [Sources](evidence.json) · [Camera controls](controls.json) · [Residual vectors](residuals.json)

**Development only.** Three of 63 photographs cover the same opening between the nave and sanctuary. None of these three poses passes registration. H01 and H07 look along the central aisle and H09 looks across from the north pews. The grid places the full photograph, WebGL and Blender Cycles side by side. The two existing [street cameras](../../cameras.json) remain separate.

## Shared model

The study recovers a previous interior and tower prototype and fits it inside the existing street envelope. The nave, polygonal choirs, entrance passages and tower occupy one frame. A Blender study provides the shared figures on the cross beam. The piers, arch orders, vaults, stair flights, glazing openings and furniture are procedural. No reference pixels enter the mesh or either renderer.

The new choir arch wraps around the beam. The two pier altars have different frames, figures and crowns, and the high altar has three individual canopies. The aisle, pews and suspension positions were revised together across the three views. D02 and D21 resolve the beam and shrine groups. D12 and D17 distinguish the two pier altars. D18 shows the pulpit from the side.

Only the nave is under review here. The plan supplies relative layout. Vault curvature, pier heights, furnishings, sculpture poses and the division of the reported stair count among landings are estimates. The stair and headroom tests exercise model clearances. They provide no survey of the tower. The default town builder still emits its previous geometry.

## Registration

[Controls](controls.json) use metres east, up and south in the church frame. Each pose lists the eye, yaw from north towards east, pitch up, vertical field of view, vertical shift in image heights and roll. Angles are in degrees. Points contain XYZ followed by native photo XY from the upper left. N and S distinguish the two sides. Original crops and aspect ratios are retained.

A joint pinhole trial used marks on 795 px high previews, focal and position priors, and shared estimates for the beam, pier faces and nearby fittings. The table below projects their corresponding locations on the resulting mesh, including the less certain pier feet, pew ends and table. Marks at the altar crest and base were excluded from that solve but inspected during development. No blind marks are available for this iteration. Reserved E12, E14 and H08 were excluded from this pass.

| View | Fit mean / max (% width) | Worst location | Exposed altar mean / max (% width) | Withheld |
| --- | --- | --- | --- | --- |
| H01 | 1.376 / 3.803 | Near north pier | 3.030 / 3.322 | Open |
| H07 | 1.263 / 4.243 | Table | 1.617 / 2.714 | Open |
| H09 | 1.883 / 6.436 | Table | 2.094 / 3.137 | Open |

The limits remain 0.5% mean and 1% maximum for each camera and each set separately. Check the camera height and lens against stronger near and far anchors before interpreting the table discrepancy as a change of floor level.

## Independent development reviews

[H01 · 9 assignments](H01.md) · [H07 · 7 assignments](H07.md) · [H09 · 10 assignments](H09.md)

Each reviewer compared one original with both native renders at the [recorded revision](manifest.json). The estimates allow visual diagnosis. All three registrations, the other 60 photos and the whole-building decision remain open for this candidate. Realism is deferred.

H01 and H07 score provisional A1/C2 for composition in both renderers. H09 scores A1/C1. The north pulpit hides the St Joseph roundel, the near pier capitals are too wide, and the overhang screens the vault in H07. Keep the beam and both attendants in place while checking those larger relationships. H09 also exposes the bulky capped benches and gaps in the seating.

H01 suggests three rises on axis. H09 shows two clear risers beside the carpet. Keep the count open until a near view distinguishes a tread from a change of paving. Neither earlier score settles that disagreement.

## Reproduce the comparison

Use the commit that introduced this record. The exporter writes one mesh, three cameras, the WebGL bundle and the numerical diagnostics. Both renderers check the same hashes. The optional final command rebuilds the Calvary source separately with Blender 4.3.2.

```sh
node tools/mikulas-nave.mjs exports/mikulas
python3 tools/parish-webgl.py exports/mikulas H01 H07 H09
blender -b --factory-startup --python-exit-code 1 -P tools/parish-clay.py -- exports/mikulas H01 H07 H09
blender -b --factory-startup --python-exit-code 1 -P tools/mikulas-calvary.py -- exports/mikulas/calvary.js
```

## Photo credits

The grid contains uncropped, resized copies of [H01 by Jozef Kotulič](https://commons.wikimedia.org/?curid=186117494) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [H07 by Palickap](https://commons.wikimedia.org/?curid=62118556) and [H09 by Blazej Polacko](https://www.freemap.sk/#map=18/48.997944/21.239746&layers=X~I&show=gallery-viewer/579248) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The photographs retain their respective licences. Source files, full renders, authoring caches and restricted supporting photos stay outside the repository.
