---
revision: "e30b79a"
achieved: {accuracy: 2, realism: 1, coverage: 2}
comparisons:
  - {camera: PO-B, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: PO-B, renderer: cycles, accuracy: 2, realism: 2}
---

# Hlavná 86 · 2026 exterior decision

[Brief](brief.md) · [Evidence](evidence.json) · [Fitted camera](cameras.json) · [Lab](https://zborov-lab.bodikp.chatgpt.site/presov.html#PO-B) · [Revisions and conditions](../../../README.md#review-and-rendering)

The assigned Landmark judge v1 reviewer for the palace assessed the unmarked street views, compared the references and then checked earlier outputs. The reviewer saw the sources in the first assessment at 7794981 and returned for 4d2f124 and e30b79a. One built variant, doors closed. The main test is at approximately 42 m, with the front, both obliques and entrance from roughly 7–23 m. The courtyard, interior and hidden roof are outside the brief.

**A2.** The rhythm, three projections and opening groups are evidence-based. Independent PO-WM-1186142 supports the paired front lights with glazed returns, offset upper groups of three and two, and lower singles then pairs. PO-WM-62079194 supports the hipped caps and shows more depth in the arcade of No. 84. The latest selected frontage view is from 2021. The current plaster, joinery, signs and height have no direct 2026 check.

**R1.** In Cycles the form and contact hold together at normal street distance. The live glass and the ornament at closer range visibly repeat. The near-black panes, blank plaques, angular frieze and striped supports prevent a convincing result across the brief. The reference street has planting missing here.

**C2.** The front, oriels, attic, doorway and both neighbours can be inspected. One fitted photograph leaves the other three proposed comparisons open. No. 84's return, the ends of the roof caps and detail under the bays need closer evidence.

## Inspection

For [PO-WM-86568983](https://commons.wikimedia.org/?curid=86568983), compare the visible front and adjoining street walls. Exclude the obscured door, wires, poles and shadowed road. The fit used nine points with 2.07% mean error and six separate checks at 2.39% of frame width. The right crest projects low. The constrained camera and lack of roll correction leave some slope error ambiguous. Both 696 × 522 outputs use the same geometry and camera.

| View | Engine | Photo | Likeness | Finding |
| --- | --- | --- | --- | --- |
| PO-B | WebGL | Fail | Partial | Little contact in shade. Blue panes stay flat. Direct afternoon light improves the cornice, while the cutouts and scrolls still read as a pattern. |
| PO-B | Cycles | Fail | Partial | Street shadow and base contact are credible at game scale. Cap depth, lower glass and the repeated supports give the render away even in the stronger afternoon light. |
| palac | Both | Fail | Partial | PO-WM-64027609 supports the number of windows. Rounded bases have improved. Cap corners read as dark triangles and the reveals remain shallow. Cycles afternoon shadows expose the coarse grille. |
| attic | Both | Fail | Partial | Glazed returns and undersides have depth. The mechanical ribs, dark overhang and sharp frieze differ from the softer carving. |
| south | WebGL | Fail | Partial | PO-WM-110097374 shows a planted margin and deeper return, with the base largely obscured. |
| portal | WebGL | Fail | Partial | The step is clear. PO-WM-53347076 supports a narrower diamond inset. The lattice and handles attract too much light in the afternoon. |

The independent closing review covered the rows above. The final Cycles south and portal frames were outside that review. The roof overview is context only. The whole-asset decision retains the weaker live result.

## Repair record

1. **ada988d to 9c20338.** A pole concealed the entrance and the arcade stopped at 88. Continued the profile, moved the lamp clear and built the oriel supports. Kept the more readable approach. The scallop count still differed.
2. **9c20338 to 7794981.** Corrected the nine spans, grouped the upper windows and fitted the oblique. Rejected the frontal fit for an impossible camera location. Independent inspection exposed horizontal and rectangular plaster seams and a fanlight inconsistent with 53347076. Moved that image from reserved to support.
3. **7794981 to 4d2f124.** Rebuilt the arches, vents, painted band, caps and recessed door. The plaster is continuous. Close inspection found a plinth vent on the doorstep and an overly wide grille.
4. **4d2f124 to e30b79a.** Removed the stray vent. Narrowed the inset, used a diamond lattice and rounded the bowls with lower pendants. The step and both obliques improve. Keep these changes. Direct light makes the grille more conspicuous.

**Open gate.** Two revisions still show repetitive carved work and flat reflections. For the next decision use a dated frontal photograph, both obliques with the street planting and a threshold close-up with a scale reference. Check the curvature and shadow of one real support and the actual grille width before repeating either detail. Retain a separate visit for verification.
