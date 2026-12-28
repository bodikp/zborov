---
revision: "a684744"
achieved:
  accuracy: null
  realism: 1
  coverage: 1
---

# Dlhá Lúka · first visit review

[Target](target.md) · [World](world.json) · [Evidence](evidence.json) · [Asset needs](asset-needs.md) · [Survey](../../../../places/sk/localities/dlha-luka/README.md)

Run `node --test tests/dlha-luka.test.js` and open `dlha-luka.html#panska` in the Lab. The six selectable stations belong to one 304.5 m public walk. The test checks the centreline against built solids at 0.4 m and 1.55 m, resolves the world, checks deck clearance and station support against the rendered mesh, then walks the path in both directions. Movement is constrained to a corridor around the itinerary. It does not simulate unrestricted collision across private lots. The overview shows the wider settlement from above.

In Chromium with software WebGL the bridge is visible from Pánska. The bus stop leads to a curving residential lane. Hlavná has a staggered junction and a marked crossing to the west pavement. The tower is hidden near the corner, then visible above the left frontage. At the gate the entrance and south extension are distinct. The model uses a sign and generic rails. The gate and boundary are approximate. Current pedestrian access and the 2026 street condition remain unverified.

The plan includes all 1,030 selected building ways including the church. Of the 1,029 L1 buildings, 48 use detailed shared house and service templates. The remainder use a reduced parametric envelope. The survey rectangle can include outlying structures. Oriented envelopes simplify irregular plans, adjacent sheds can overlap, and the template assignment can misidentify a building’s use. Distinct pavilion details and complete garden connections remain open. The aerial informed construction. No independent aerial residual, photo calibration or full property-by-property audit was performed. The A2/R2/C2 goal remains open.

## Tree placement recheck

The 2025 aerial colour samples suggest canopy locations. The 13,459 retained candidates are an interpretation. The five species, specimen sizes, orientations and exact stem positions are unverified. Each placement has a stable coordinate ID and a library specimen. Its root follows the rendered terrain through the change in grid spacing. The shared street renderer selects branches and leaves, clusters or a projection of that specimen according to the camera.

At Pánska the nearest trunks now split into branches and show separate leaves against the sky. More distant crowns across the bridge still look flatter. The approach and retreat test in `tests/dlha-luka.test.js` checks a route neighbour and an outer hillside tree against the terrain and verifies that each returns to the same specimen. This focused check leaves the original whole-visit scores unchanged.
