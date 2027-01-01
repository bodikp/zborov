# How much does one control change the camera?

[Registration and error limits](registration.md) · [Measurements](../../../cameras.json) · [Refit script](../../../camera-stability.mjs) · [North section](north-section.md)

Across the current set, 18 of the 41 fitted views meet both the fit and separate check targets. For three of those 18 the inferred eye moves by over a metre when a single fitting point is removed. Use these views to test the arrangement of features. Get additional dimensions before using the eye as a measured position.

## Where to measure next

- **The western approach needs depth control.** In [KE-WM-93843435](registration.md#testing-the-full-street-depth--round-52) the new foreground exposes an 8.04% miss if the sole roof point on the south side is left out. In KE-WM-11314642 the largest movement now follows removal of mark 8 at the tip of the crossing, a shift of 5.09 m. In KE-WM-11395408 the [mapped street](registration.md#the-alžbetina-camera-and-kerb--round-47) rules out a station against a shop. Tightening the new station prior cuts the largest movement from 8.85 m to 0.22 m when dropping mark 10 at Hlavná 32. That mark still misses by 3.34% of width. Round 41 gave 19.30 m and 22.19 m. Survey an intermediate street corner and check the [spire profile](../../../research/cathedral-survey.md#tip-and-louvres-from-the-street).
- **The close portal needs a section.** In KE-WM-11083245, leaving out mark 6 at the head of the stepped relief moves the eye 1.43 m and misses the discarded mark by 7.64% of image width. In KE-WM-53024365 and KE-WM-41185511 the largest shifts are 0.13 m and 0.16 m. Prefer these two when using the elevation to constrain proportions. Test projected depths separately.
- **The other two sensitive fits within limits are KE-DSA-34 and KE-WM-73485574.** Verify the exposed south head behind the choir. Removing the new tip in KE-WM-73485574 changes the eye by 6.90 m and misses the tip by 14.65% of width. A small mean residual can coexist with uncertainty at the very top of a frame.
- **Check the northwest tower against the original.** The omission error is 16.82% at mark 1 in KE-WM-192136. Its y = 55.60 m is below the model finial at 59 m. The [northwest tower check](#northwest-tower-check) identifies the cropped shaft and tests additional marks on this wall.

## Northwest tower check

In [KE-WM-192136](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-192136) inspect the 1920 × 2566 original. The crop includes the shaft over the small gilded ball. The arms of the 59 m cross lie above it. Mark 1 at (932, 20) therefore cannot test the full tower height. The full fit projects this mark only 11 px below the observation. Mark 2 on the cap band projects 217 px too high and mark 8 on the other tower projects 154 px too low. In that same fit the centre of the newly modelled low dial lies 97 px too low. A single vertical image shift cannot reconcile these directions.

To test whether the lack of marks on the north wall explains the discrepancy, append the following four exploratory controls to the existing nine and refit with the same seed and prior. The slit positions use the midpoint of the pair. Values are metres in the current model and pixels in the source. Neither the original nine controls nor the held-back west lintel changed.

| Feature | East | Up | South | x | y |
| --- | ---: | ---: | ---: | ---: | ---: |
| Low dial centre | 20 | 13.786 | −27.682 | 650 | 1693 |
| Door lintel | 20.976 | 2.624 | −27.551 | 600 | 2368 |
| Paired slit sills | 20 | 6.352 | −27.558 | 638 | 2114 |
| Paired slit heads | 20 | 9.761 | −27.471 | 638 | 1949 |

The largest eye movement under deletion falls from 2.27 to 0.87 m. The mean fit goes from 3.243% to 2.975%, with the cap band now 242 px too high. The single lintel check grows from 0.709% to 0.754%. The two extra slit marks share a wall and constrain little depth. Keep this trial outside the register. Recheck the band corner and the short tower tip from a second station before changing the tower or lens.

## Method

Run `node places/sk/localities/kosice/camera-stability.mjs` to reproduce the table. For each row remove one fit point, reset the solver to its original pose and prior, refit the remaining points and project the omitted one. Repeat for every point. Values show the mean and maximum prediction error divided by full oriented width, then the greatest three-dimensional eye movement from the complete fit. Each mark number uses one-based order in the points array and belongs to the maximum immediately to its left.

This gives 393 refits in 40 photographs. KE-WM-10959273 has exactly six controls, the solver minimum. Its dashes mean the test is unavailable. Check points and reserved photos never enter this calculation. The registered sources, points and cameras are unchanged. These figures measure sensitivity to individual observations under the existing model. They give no statistical confidence interval and cannot detect a bias shared by all marks.

| Photo | Fit marks | Mean omitted % | Largest % | Mark | Largest eye shift, m | Mark |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| KE-WM-192132 | 9 | 0.66 | 1.46 | 3 | 0.19 | 3 |
| KE-WM-11372359 | 16 | 1.88 | 3.91 | 3 | 2.75 | 3 |
| KE-WM-8189793 | 10 | 1.56 | 4.72 | 3 | 2.52 | 3 |
| KE-WM-11119443 | 7 | 3.85 | 6.78 | 6 | 0.56 | 5 |
| KE-WM-11314642 | 11 | 2.50 | 5.41 | 3 | 5.09 | 8 |
| KE-WM-11395408 | 10 | 1.93 | 3.34 | 10 | 0.22 | 10 |
| KE-WM-192136 | 9 | 6.17 | 16.82 | 1 | 2.27 | 8 |
| KE-WM-11083245 | 8 | 1.76 | 7.64 | 6 | 1.43 | 6 |
| KE-FM-335231 | 8 | 1.39 | 2.19 | 5 | 2.10 | 1 |
| KE-FM-335233 | 8 | 0.76 | 1.91 | 1 | 0.23 | 3 |
| KE-WM-62898223 | 8 | 1.71 | 3.35 | 2 | 0.67 | 1 |
| KE-WM-43599052 | 8 | 1.27 | 2.26 | 1 | 0.22 | 2 |
| KE-WM-43591043 | 8 | 2.94 | 4.88 | 8 | 1.44 | 8 |
| KE-WM-81303443 | 9 | 0.88 | 2.77 | 9 | 0.07 | 8 |
| KE-WM-11243155 | 9 | 0.57 | 1.01 | 1 | 0.14 | 1 |
| KE-WM-57758781 | 8 | 2.56 | 4.61 | 1 | 0.15 | 1 |
| KE-FM-335215 | 8 | 1.54 | 2.40 | 1 | 0.18 | 6 |
| KE-WM-41185465 | 21 | 1.10 | 2.42 | 19 | 0.24 | 19 |
| KE-FM-335234 | 10 | 1.86 | 3.01 | 9 | 0.59 | 7 |
| KE-WM-131361300 | 10 | 1.24 | 2.56 | 7 | 0.13 | 7 |
| KE-DSA-07 | 8 | 1.15 | 1.91 | 2 | 0.00 | 7 |
| KE-DSA-09 | 19 | 3.16 | 9.03 | 18 | 0.11 | 14 |
| KE-WM-11119311 | 15 | 1.11 | 2.79 | 2 | 0.99 | 4 |
| KE-WM-43587403 | 8 | 1.49 | 2.41 | 8 | 0.95 | 8 |
| KE-WM-43674207 | 7 | 1.70 | 2.99 | 1 | 0.54 | 1 |
| KE-FM-335227 | 10 | 0.99 | 1.89 | 7 | 0.04 | 1 |
| KE-WM-41185472 | 11 | 1.97 | 3.46 | 7 | 1.68 | 9 |
| KE-DSA-34 | 17 | 1.32 | 5.82 | 2 | 1.54 | 2 |
| KE-WM-3915086 | 8 | 2.17 | 6.05 | 7 | 0.40 | 7 |
| KE-WM-8540696 | 11 | 2.09 | 4.14 | 8 | 1.55 | 2 |
| KE-WM-10959273 | 6 | — | — | — | — | — |
| KE-WM-25282218 | 7 | 0.87 | 1.39 | 6 | 0.31 | 6 |
| KE-WM-41185511 | 8 | 1.16 | 2.19 | 5 | 0.16 | 5 |
| KE-WM-53024365 | 8 | 1.10 | 1.42 | 8 | 0.13 | 8 |
| KE-WM-53530624 | 8 | 2.22 | 6.16 | 8 | 1.28 | 8 |
| KE-WM-54777435 | 9 | 2.72 | 8.09 | 8 | 0.81 | 7 |
| KE-WM-73485574 | 7 | 4.50 | 14.65 | 1 | 6.90 | 1 |
| KE-WM-80649081 | 8 | 1.49 | 2.22 | 5 | 0.19 | 6 |
| KE-WM-93843435 | 14 | 1.96 | 8.04 | 11 | 1.43 | 11 |
| KE-WM-139698967 | 8 | 1.15 | 2.16 | 2 | 0.23 | 2 |
| KE-WM-43743100 | 7 | 1.54 | 3.32 | 1 | 0.98 | 1 |
