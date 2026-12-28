---
revision: 66ef66a
achieved:
  accuracy: null
  realism: null
  coverage: null
---

# Zborov · 2026 · Review

The [route record](../../../../places/sk/localities/zborov/periods.md#manor-to-footbridge) reports collision traversal in each direction at 66ef66a. Visual continuity and wayfinding remain unverified. Walk the return from the bank first.

No verdict on the whole village follows from a single walk.

[Brief](brief.md) · [Evidence](evidence.json)

## Four-street check · G37–G40

The [production viewer](https://zborov-lab.bodikp.chatgpt.site/production.html#centre) opens the village renderer. Choose an address and switch between the approach and an elevated view. The elevated perspective helps inspect the layout. Use the registered orthophoto comparison below for alignment.

| Street | Mapped records | Regional templates | Other fitted fronts | Road approaches |
| --- | ---: | ---: | ---: | ---: |
| Námestie Čsl. Arm. | 24 | 17 | 7 | 26 |
| SNP | 53 | 44 | 6 | 55 |
| Šarišská | 36 | 34 | 1 | 39 |
| Osloboditeľov | 14 | 14 | 0 | 15 |
| Total | 127 | 109 | 14 | 135 |

The other four records are the church, chapel, Šarišská 9 and the attached round volume at SNP 55. The first three have individual models. The last has no suitable independent entrance wall. Its cladding and glazing are inferred. The 135 approaches include 12 vehicle openings. An approach can share a courtyard with another. This count measures neither households nor legal rights of way.

The [survey](../../../../places/sk/localities/zborov/survey.md) provides the footprint and terrain context. The original modern register has height estimates for 117 records. The 2025 roof sample table covers 124. The model also uses existing shell fits and local building annotations, so sampled colour does not prove a roof material and estimated heights can differ from model ridges. Street-facing details, inferred paths and garden boundaries need ground photography for verification.

The independent check at `7870198` found broad agreement on many detached roofs. Secondary volumes at Šarišská 36 and Osloboditeľov 10 merit inspection. Occlusion at Šarišská 8 and shared roof lines limit interpretation. The ground views showed paving beyond raised kerbs and four inaccessible gable balconies. The changes in `71c3c8c` address these findings. Repetition in doors, glazing and clipped shrubs, sparse yards and the uncertain shape of secondary roofs still limit realism. This is a local check, with no change to the village score.

### Reproduce the check

Run `npm run check:world` for the archived survey comparison, through-routes, sidewalk, camera placement, approach traversal and paving checks. The route check stops at the threshold clearance and does not test entering a house or manoeuvring a vehicle. The frozen TIFF scores describe the reference geometry.

With the Lab built, Playwright and Chromium available, and the licensed visitor survey tiles locally installed, generate the comparison outside the Lab.

```sh
mkdir -p exports/centre
(cd packages/world && node geo/project.mjs ../../exports/centre)
node tools/render-street-live.mjs --centre --highlights
node tools/review-centre.mjs exports/centre exports/site-zborov/media/survey exports/centre.html exports/centre-live
```
