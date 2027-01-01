# St Nicholas · Prešov south entrance

**Keep geometry open.** The south approach now connects the nave to the porch. The 2026 gallery views still obscure the main aisle and a side window. Resolve the two viewpoints together before moving the pews or columns. The [whole church](../../../../../../../../landmark-walkthrough.md) still needs an independent walk-through.

[Three photo comparisons](south.webp) · [Eight inspection views](walk.webp) · [Camera and model changes](diagnosis.webp) · [Evidence and hashes](manifest.json)

![H05, H03 and D01 compared with WebGL and Cycles](south.webp)

## What the comparisons establish

| View | Finding | Remaining check |
| --- | --- | --- |
| H05 · across the nave | The first pose faced north. The corrected direction reveals the door pair, roundel and oratory on the south wall. The 2011 view shows the right inner leaf open when looking out. | The five-light head is too high and compressed. A pier hides most of the right window. Recheck the high stonework and the chandelier against the cross aisle. |
| H03 · under the west gallery | The three fluted shafts, south pews, chairs and door pair can be seen together. The nave aisle is physically open along its centreline. | A foreground pew fills the photographic sightline to the altar. Check the plinths, beam ends and aisle edges in H01 and H02 as well. |
| D01 · same gallery, looking farther south | The left shaft hides a tall side light, the projected door heads sit too far right and their relief is missing. Both inner leaves are closed in 2026. | Recheck the pose against the side light and both capitals. The lower door edges are partly concealed. Keep the smaller carvings for later. |
| Porch · both directions | The open inner leaf gives access to the porch. The outer pair is closed. R3 showed a blank inner face there and a dark stripe across the sill in Cycles. R4 brings both leaves through the opening and ends the paving at the nave joint. | The inner side of the outer leaves is a plain inference from exterior dimensions. The target excludes unseen door backs. The open state is historical. The street view is a separate stop. |

The [inspection sheet](walk.webp) includes an oblique low view across the floor and a view from inside facing the outer doors. Ray checks cover both inner door states, the oratory openings, gallery feet, the masonry above the jambs, the closed outer pair and the paving joint. No continuous path through a shut door is claimed. The opt-in church study and the lighter public street mesh remain separate.

## Independent visual checks

Each scored review covers a whole frame and its assigned features in both WebGL and Cycles. Scores below were identical across those two renderers for each listed row. R is deferred. These checks belong to specific revisions. No score has been transferred to a changed mesh.

| Revision and evidence | Frame | Mapped features or inspection |
| --- | --- | --- |
| R0 · [first H05](../H05.md) | A1/C1 | Wrong wall. The shared geometry appears again from the corrected direction in the [first two rows](diagnosis.webp). |
| R1 · [H05](r1-H05.md) | A1/C1 | I06 A1/C2, I08 A2/C2, I09 A1/C1. The balustrade read well in silhouette. The window head was missing. |
| R2 · [H03](r2-H03.md) | A1/C1 | I01, I02, I06 A1/C2. L06 and F04 A1/C1. |
| R2 · [D01](r2-D01.md) | A1/C1 | S08 A1/C1, I06 and I08 A1/C2. A vertical slit above the left door exposed a joint error. |
| R3 · [H05](r3-H05.md) | A1/C2 | I06 and I08 A1/C2, I09 A1/C1. The new reviewer found shallow scrolls and a thin projecting base. The R1 balustrade score cannot settle these concerns. |
| R3 · [six stops](r3-walk.md) | Free views | The reviewer found an ambiguous threshold and blank end to the porch. |
| R4 · [eight stops](r4-walk.md) | Free views | The reviewer found clear footing and closed outer doors in both engines. The right wall fitting overlaps a window. Check the fine floor joint and corner seams. All three R4 estimates above remain provisional. |

## Registration and sources

The first H05 fit averaged 1.36% of source width on the wrong wall. Five structural controls on the corrected view average 2.37%. The photographic relationship between the doors, oratory and window resolves the direction. The old fit illustrates why a small average cannot establish the right place.

H03 and D01 were taken 26 seconds apart on 14 March 2026. The estimated eyes are 0.27 m apart under the gallery. They share two inferred southern supports. H03 also shows the third. Their spacing and the mirrored north return remain provisional. All points were exposed during development. The largest errors below can affect visibility. No withheld result is claimed.

| Photograph | Credit and licence | R4 fit mean / max, % width | Other marks mean / max, % width | Worst other mark |
| --- | --- | ---: | ---: | --- |
| [H05](https://commons.wikimedia.org/?curid=16524824) · 16 September 2011 | Ing.Mgr.Jozef Kotulič · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 2.37 / 3.58 | 2.89 / 8.82 | Window |
| [H03](https://commons.wikimedia.org/?curid=186117501) · 14 March 2026 | Jozef Kotulič · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 1.98 / 3.63 | 3.68 / 5.96 | Altar base |
| [D01](https://commons.wikimedia.org/?curid=186117495) · 14 March 2026 | Jozef Kotulič · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 3.41 / 5.74 | 4.60 / 4.73 | Capital |

Photographs are oriented and resized in full. The [manifest](manifest.json) records their original hashes, the individual offsets, the stations and the unmarked renders. See the [first grid](../README.md) for the original H05 pose and its hashes. Coordinates are east, up, south in local metres. Controls contain native pixel marks. The camera angles use degrees. See [the landmark target](../../../target.md) for assignments, source roles and exclusions.

## Reproduce the views

Use the commit for each round in the manifest. R0 after turning and R1 use [h05.json](h05.json) at 1152 pixels. R1 opens the right leaf. R2 onwards use [older.json](older.json) with the same H05 pose and updated door marks, and [modern.json](modern.json) for the two 2026 views. The round names pair the two door states at each revision.

| Commit | Open inner leaf | Closed inner pair |
| --- | --- | --- |
| 13f6104 | — | turn · H05 before the entrance rebuild |
| 6430603 | south | — |
| 56daa2d | older | modern |
| 1d0792e | earlier | later |
| 3b2e383 | open | closed |

Run from the repository root for R4. R2 and R3 omit the sill and porch-out views.

```sh
p=places/sk/localities/presov/landmarks/mikulas/2026/accuracy/route/south
for state in open closed
do
  d=exports/mikulas-south/$state
  if [ "$state" = open ]; then
    node tools/mikulas-nave.mjs "$d" "$p/older.json" 1152 --south-door-open --entrance
    set -- H05 gallery-return turn-south south-aisle inner-door sill porch-out porch-return outer-door
  else
    node tools/mikulas-nave.mjs "$d" "$p/modern.json" 1152
    set -- H03 D01
  fi
  python3 tools/parish-webgl.py "$d" "$@"
  blender -b -t 3 -noaudio --factory-startup --python-exit-code 1 -P tools/parish-clay.py -- "$d" "$@"
done
```
