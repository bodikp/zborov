---
revision: null
achieved:
  accuracy: null
  realism: null
  coverage: null
---

# Bardejov · Summer 2026 · First assembly

[Target](target.md) · [World](world.json) · [Survey](../../../../places/sk/localities/bardejov/README.md) · [Asset needs](asset-needs.md)

Builder checks only. Open bardejov-visit.html#egidia in the visitor build. Compare #square with #radnica, then #rhodyho, #gate, #bridge, #crossing and #houses. Return via #gardens, #puskinova and #return. Use the overview to check the turn west before Jiráskova.

The [route test](../../../../tests/bardejov.test.js) checks all eleven stopping points, drives the shared pedestrian both ways and tests the deck separately from the ditch. Initial overhead ray checks found roof intersections on the return. The scene path now bends away from those footprints along Sv. Jakuba and at the Františkánov approach. The route is an interpretation of the survey. Ground support is restricted to the square and a narrow corridor. Test wayfinding separately without markers and confirm public passage at the bridge and crossing before relying on this alignment.

At street height the tower and hall separate in the north view. The square reads as an open paved space between two merchant rows. The view at Rhodyho led to adding the short return arch, steps and window reveals. The bridge view exposed a blank flank at No. 12. The house run has a visible change of scale, with gates, verge, paving and overhead wires. Repeated shop openings, generic roofs, sparse distant blocks and smooth hills are conspicuous. The wall heights, junction surfaces and adjoining plots need another pass.

The L2 list defines intent. Address fits still use regional components and interpolated dimensions. Compare both sides of each street with dated local views, verify rear wings, measure the ditch and the two civic silhouettes and review independent reference matches before assigning levels.

## Southern comparison pass

Builder inspection, building on e7e6ec8. Reproduce from the [world camera register](cameras.json) with `node tools/photo-match.mjs sk.bardejov@2026 --fit`. After a Lab build use `node tools/compare-assembly.mjs exports/inspection bardejov Rhodyho-01 --webgl --full --width=408` and repeat with Most-01 at width 680. Both use the complete image reduced to 510 pixels tall. No masks or lens profiles. World axes and inferred heights follow the locality survey. These are perspective fits to the proposed geometry. The photographs informed construction. The check points were omitted from the solver and are not blind validation of the model.

| View and way | Controls and mean error | Separate checks and mean error |
| --- | --- | --- |
| [Rhodyho-01](https://commons.wikimedia.org/?curid=205186175) · 113553360 | 14 pier, cornice, corner and return marks · 7.19 px (1.76% of width) | 5 windows and arch crown · 14.70 px (3.60%) |
| [Most-01](https://commons.wikimedia.org/?curid=198089260) · 543108449 | 11 crown, spring and parapet marks · 6.12 px (0.90%) | 1 spring and 3 parapet heights · 3.27 px (0.48%) |

At Rhodyho the original model had a single opening facing the camera. The three arches belong along the short east wall, with the return on the north. The corrected view shows the entrance behind the arcade and a high hipped roof. The upper windows still project left of the corresponding openings by up to 17 pixels. Check the side elevation and eave height from a second angle. October 2026 establishes the arrangement but cannot date summer paint or signs.

At the bridge a trial north-bank pose was ambiguous because the five openings repeat. The August 2026 camera metadata projects to (8.32, 263.28) in plan, on the former amphitheatre side. The retained south-bank fit is about 5.9 m from that point. The geometry uses a provisional 6.35 m pitch and solid end sections. The south view exposed a retaining wall crossing the eastern opening. The deck parapet now continues to the curved abutment without extending a wall through the vault. The temporary metal frame obscures parts of the spring lines. A second view or a measured section is needed to constrain spacing, the landings and height above the grass.

The initial `--frontages` report found 14 connected paths, 20 obstructions, three missing doors, three short setbacks and two distant connections among 42 attempts. Inspect these against plot boundaries before accepting residential coverage. The public circuit test does not establish those connections or legal access.

In the full Lab WebGL renders (Chromium, SwiftShader, registered dimensions above) the arcade still has conspicuously even plaster, oversized window surrounds and simplified pier bases. The August bridge has rough irregular stones, low contrast at the arch rings and grass banked against the right opening. The render has regular courses, bright red rings, a straight band below the parapet and excessive height at the right wall. The metal goal frame is absent. All five arch mouths are now visible. Retest the right spring, masonry and wall junction from another viewpoint before accepting the site. The camera measurements alone do not establish the bridge section.
