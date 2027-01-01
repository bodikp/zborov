# Prešov · visitor geometry handoff

**Geometry work paused with two major findings open.** An independent visual reviewer inspected all five areas, using 43 original photographs, 65 initial views in both renderers and a follow-up of three camera changes. Two viewpoints were replaced and one added. The published set contains 66 views of one unchanged mesh at `a21186c`. This is a rough inspection of the detailed study on main. It gives no new ARC scores.

| Area | Decision and evidence from neutral WebGL and Blender Cycles |
| --- | --- |
| [Street](street.webp), [roofs](roof.webp), [north entrances](north.webp) and [returns](returns.webp) | **Go.** The low north vestibule is distinct from the four-shaft porch. Both engines show the stepped choir, blind bay, smaller lights and continuous roof returns. Check the dark vertical seams in Cycles E02. |
| [Aisles and west passage](aisle.webp), [sills](sill.webp) and [turn south](turn.webp) | **Go.** Both engines show the west passage, stoups, grille, paired doors and organ. Moving off H03 and D01 exposes the aisle and light. The revised gallery view looks over the rail. The H06 comparison now looks into the west passage. Cycles shows dark striping at the threshold and rail joints. |
| [Nave and sanctuary](choir.webp) | **Go.** Pew aisle, rib crossings, lamps, beam, pulpit, flanking altars, steps and crown read in both directions. |
| [Tribune](sides.webp), [cases](cases.webp) and [reverse views](reverse.webp) | **Hold.** H02 and D13 show a low arch, grille and vaulted space with a lancet above the panels. A full-height wall blocks that view in both engines. The organ and tribune read clearly. Recheck the assignment of D16 before moving the shrine relative to the light. |
| [Spiral and lower stages](lower.webp) and [bells and upper flights](upper.webp) | **Hold.** The new platform 2 view shows the shuttered window behind the flight. Its bottom tread is cropped. T10 and T12 show a post-supported intermediate landing and turn where both engines show one straight flight. The enclosure, bells and upper doors read. Cycles has a dark patch at the spiral exit. |

The [plan](https://medievalheritage.eu/wp-content/uploads/2017/09/Presov-Konkatedrala-Mikulasa-plan-01.jpg) and north photographs constrain bay order. Heights, internal divisions and case placement remain estimates. Doors use the closed state. The ray checks in `tests/mikulas-interior.test.js` include an open state, tread clearances and floor contact. The review used stills. It does not certify a continuous playable route.

## Evidence and reproduction

[Source links, authors, licences, file hashes, cameras and render hashes](manifest.json) · [21 estimated camera inputs](controls.json) · [Development residuals](residuals.json) · [Target](../../../target.md)

The public comparisons resize and orient full frames and keep their original licences. E10, E16 and E17 are linked only. The reviewer saw all three locally. Each row labels the camera estimate or identifies a separate area comparison. Free inspections have no fit score. E12, E14 and H08 were inspected on this freeze. Keep them out of calibration and record this exposure for future validation.

From the repository root, set `p=places/sk/localities/presov/landmarks/mikulas/2026/accuracy/route/visit` and choose a scratch directory for `out`.

```sh
node tools/mikulas-nave.mjs "$out" "$p/controls.json" 692 --north --entrance --visitor
python3 tools/parish-webgl.py "$out"
blender -b -t 3 -noaudio --factory-startup --python-exit-code 1 -P tools/parish-clay.py -- "$out"
```

The geometry commit identifies the building. Use the camera tool from this handoff for the final stations. WebGL uses local depth occlusion and Cycles uses four samples. The final station hash starts with `61210f10` and the mesh hash with `16815f27`.
