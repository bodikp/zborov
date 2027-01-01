---
revision: 1561af3
achieved:
  accuracy: 1
  realism: 1
  coverage: 2
comparisons: []
---

# Civic finishes · Mestské povrchy · Review

## Cast bronze trial · 27 December 2026

[Cathedral comparisons](../../../../../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/reviews/extended-rounds.md) cover both the large and small mouths in a close underside and an oblique room view. The separate reviewer recognised the same finish across the pair, with excess mottling outside in WebGL and loss of detail in shadow on the larger bell in Cycles. Two sizes in one installation give limited transfer evidence. The earlier overall rating predates the new recipe. Existing stone, paving and roof bindings are unchanged in this trial.

**Prior photo coverage** · 3 assigned · 0 camera-matched · 0 matched pairs inspected. Count each image or panorama ID once across support, independent checks and direct comparisons.

## Reinspection · General judge v1

Codex, independent reviewer with prior exposure to these views and findings. I checked the unchanged 1561af3 render inputs and revisited the outputs and sources below.

I checked the same `south`, `west` and `square` views in Cycles and WebGL. The darker entrance stones in Cycles lose contrast in WebGL, which exposes regular rows of paving most clearly. The coloured roof survives both. KE-WM-131202490 shows more variation in paving bands near the tower. A1 and R1 reflect the plausible palette and conspicuous repetition. C2 spans principal surfaces and both outputs, with patina and nationwide transfer still uncertain.

## Decision

Keep the civic palette in the Košice Lab. Stone, roof, metal and paving are distinguishable on multiple exterior shapes, with both street and overview examples. Coherent scale is plausible but the checker-like courses and highly regular ground pattern fall short of a consistent close street illusion. No measured Slovak reflectance claim.

## Findings

Codex, independent review agent, General judge v1. No role in building the model. I saw the implementation and source descriptions before some captures. I reviewed unmarked output before the external photographs. Source thumbnails support broad relationships only. The 2026 Košice trial uses `assets/scenes/kosice.js` and the Lab 1561af3 `square/<key>.jpg` Cycles views at 1280 × 960. I also rendered the same exterior shot poses from compose() in Chromium WebGL at 800 × 600, sun vector (143, 189, 132), exposure 1.16 and a hemisphere fill. This fixture omits the browser controls and interior lighting. I inspected all three selected photographs at contact-sheet scale.

**Cycles.** At `south` the cathedral supports show alternating tan blocks wrapping around the bay and the roof reads as a coloured field. Stone tones vary almost as evenly on the wall as on the buttress. The `west` approach darkens the entrance courses and leaves the pale paving in direct sun at the edge. In `market` and `palace` a continuous small block pattern passes the steps and bench with little interruption. In `square` the multicoloured courses stand apart from the smaller chapel's dark diamond pattern. The thin central spire is visible, but its metal joints cannot be resolved.

**WebGL.** The `south` roof and stone remain distinct. In front of the lawn the paving has conspicuous curved bands. The same area reads much softer in Cycles. Resolution and filtering differ, so this does not establish curved geometry. The regular repeat remains apparent at `market` and `palace`. Complete WebGL draws at `market` and `south` were 3.30 and 5.41 million triangles. The `civicLibrary` definitions use 4.8 m fields for dressed masonry and glazed scales and 1.2 m for setts and patinated sheet. These are construction settings, not site measurements.

KE-WM-192132 shows a red turret where the present south view shows a grey cap. Date, viewpoint and cap identity need checking before changing pigment. KE-WM-130153898 shows a greyer cap, a gilded crown and a distinct ochre lattice on the chapel. The latter is legible from above in both outputs. KE-WM-131202490 describes the contrasting white Urban Tower and red roof, visible in the overview. None settles the green metal response.

## Remaining questions

Resolve the spire with a close oblique and compare the same pavement patch at matched resolution in both outputs. Test a second locality before widening use. No visitor run, measured roughness, wet variant or earlier matched baseline was assessed.

## Earlier record

The square exercises the finishes together. Material colour varies with daylight. No calibrated reference swatches are available.

[Košice placement and checks](../../../../../places/sk/localities/kosice/worlds/2026/parts/cathedral-square/README.md)

[Brief](brief.md) · [Evidence](evidence.json)
