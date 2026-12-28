---
revision: 1561af3
achieved:
  accuracy: 2
  realism: 1
  coverage: 2
comparisons:
  - {camera: G05, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: G05, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: BEL-01, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: BEL-01, renderer: cycles, accuracy: 2, realism: 2}
  - {camera: BEL-02, renderer: webgl, accuracy: 2, realism: 1}
  - {camera: BEL-02, renderer: cycles, accuracy: 2, realism: 2}
---

# Timber belfry · Drevená zvonica · 2026

**Photo coverage** · 13 assigned · 3 camera-matched · 3 WebGL and 3 Cycles pairs inspected. Count each image or panorama ID once across support, independent checks and direct comparisons. Context, exclusions and pending items are separate.

WebGL judgments (Pass / Partial / Fail) · photo realism 0 / 0 / 3 · resemblance 1 / 2 / 0.

## Reinspection · 1561af3

Landmark judge v1. I returned as the independent Codex reviewer with prior findings known. I reopened all three photos and both outputs per view. For the archived 6b62017 Cycles frames I regenerated the study inputs. Mesh, camera and material exports matched after normalizing paths, and decoded texture pixels matched. This checks reuse of those daylight renders only.

The three directions support A2 and C2. The hidden joints and the earlier use of BEL-02 limit verification. The WebGL study still looks schematic at the feet and roof returns, keeping the whole at R1 despite convincing Cycles views.

| View | Accuracy in both outputs | WebGL | Cycles |
| --- | --- | --- | --- |
| G05 | A2. Post spread and both open bands hold. The cross faces us more squarely and the shingles look broader. | R1. Smooth slab and weak brace joints. | R2. Wood grain and shade at the post heads give the braces depth. |
| BEL-01 | A2. The roof break holds at road distance. The opening looks taller and the cross shows more of its arms. | R1. Even light on the pad weakens contact. | R2. Shadows seat the feet on the pad and separate the two roofs. |
| BEL-02 | A2. The reverse eaves and cross agree. Five separate blocks read more distinctly than the stepped dark base in the source. | R1. Flat underside and smooth knee braces. | R2. The overlapping eaves cast credible shade on the boards despite regular edges. |

## Visual decision · 1561af3

[Brief](brief.md) · [Evidence selection](evidence.json) · [Prior record](#prior-record)

Codex, Landmark judge v1. An independent reviewer assessed the version and checked the initial self-review against the evidence. The reviewer inspected the primary renders and references before the draft. Additional context checks followed. The earlier Cycles observations are supplementary. No model changes.

Keep the modern roadside silhouette and post splay. A2 for proportions supported from front, road and reverse. R1 for an evenly finished skirt, thin shadow under the enclosure and regular joints. C2 covers principal elevations and gaps. Feet, individual fixings and hidden sides remain uncertain. Treat BEL-02 as a previously seen reverse check, not fresh independent evidence. Ignore surroundings and do not infer construction under occlusion.

First test a deeper soffit against BEL-01 and BEL-02. Check the cross length at G05 before revising the ridge. The earlier offline shadows help under the roof but leave the timber regular.

[Camera selection](cameras.json) · Lab WebGL in an 1180 × 828 viewport. The error column separates fitted and check points as percentages of image width. Cycles rows refer to the earlier 6b62017 study and apply only to that output.

| View | Output | Fit | Photo realism | Resemblance | Visible clue and comparison |
| --- | --- | --- | --- | --- | --- |
| [G05](https://zborov-lab.bodikp.chatgpt.site/heritage.html#belfry/G05) | WebGL | .234/.440 | Fail | Partial | Clean skirt edge. Gaps and post spread agree, top cross appears short. |
| [G05](https://zborov-lab.bodikp.chatgpt.site/heritage.html#belfry/G05) | Cycles | — | Fail | Partial | Even timber ends. Main outline holds, cross still short. |
| [BEL-01](https://zborov-lab.bodikp.chatgpt.site/heritage.html#belfry/BEL-01) | WebGL | .400/.601 | Fail | Partial | Weak contact below dark enclosure. Roof courses and opening agree. Cross faces the viewer where the source shows it nearly edge-on. |
| [BEL-01](https://zborov-lab.bodikp.chatgpt.site/heritage.html#belfry/BEL-01) | Cycles | — | Fail | Partial | Deeper shade but identical post edges. Good roof break, uncertain enclosure depth at road distance. |
| [BEL-02](https://zborov-lab.bodikp.chatgpt.site/heritage.html#belfry/BEL-02) | WebGL | .522/.578 | Fail | Pass | Repeated board lengths. Reverse roof and visible leg ends line up within the crop. Obscured feet excluded. |
| [BEL-02](https://zborov-lab.bodikp.chatgpt.site/heritage.html#belfry/BEL-02) | Cycles | — | Fail | Pass | Under-roof shadow adds depth but joints repeat. Roof edge and exposed post positions hold. |

## Prior record

[Brief and decisions](brief.md) · [Evidence](evidence.json)

Working base a3898ea. Compared the Lab software renders to G05 and BEL-01. Raised the upper roof peak by 0.35 m, kept the clear opening beneath it, and added the paved pad and low tablets. The finial still reads shorter against the sky. The independent BEL-02 view confirms the overhang. Its dark underside and the tree obscure joints. The lower eave in the model remains too regular.

The isolated study has 3,266 triangles in seven batches including grass. The two roof tiers use aged shingle relief, individual overlapping courses and timber grain along the braces. BEL-01 has a recorded camera position and direction. The local perspective remains estimated. Check post spacing, angle to the path, roof height and underside before fitting. No 1955 state.

Follow-up on 4922561. The Cycles view showed board ends protruding through the middle roof. Shortened the boards and added a dark backing behind their joints. The [village close view](https://zborov.bodikp.chatgpt.site/#2026/belfry) looks through the open side of the approach. This camera serves navigation only.

### Camera and roof review from de33f7c

Compared Lab renders and Cycles views with the original municipal and Commons frames. G05 and BEL-01 both look towards the field. Their post feet, flared skirt and finial constrain a square frame with approximately 3.3 m between bases at an assumed 7.02 m overall height. The upper eave moved from 5.07 to 4.58 m and the lower roof narrowed from 4.76 to 4.16 m. Fitted eye heights are relative to the pad. They absorb slope, cropping and uncertainty in scale. The BEL-01 bearing does not establish a surveyed pose in this local frame.

| Frame | Fit marks · mean | Reserved marks · mean | Visual comparison |
| --- | --- | --- | --- |
| [G05](https://zborov-lab.bodikp.chatgpt.site/heritage.html#belfry/G05) | 12 · 0.23% | 5 · 0.44% | First roof too shallow, cross too short. The steeper upper roof and narrower skirt leave both post pairs legible. The left eave approaches the edge of the photograph. |
| [BEL-01](https://zborov-lab.bodikp.chatgpt.site/heritage.html#belfry/BEL-01) | 9 · 0.40% | 4 · 0.60% | Two steep bands above five lower courses and a boarded soffit. The model still shows more light on the timber. The rear roof corner is partly in shadow. |
| [BEL-02](https://zborov-lab.bodikp.chatgpt.site/heritage.html#belfry/BEL-02) | 6 · 0.52% | 5 · 0.58% | Fixed the main frame and roof before fitting this reverse angle. Used the visible post just above the tablets, excluding its hidden base. The underside clears the braces. The sloping stones were too close to the posts, so the tablet row was revised separately. |

Errors are [percentages of frame width](../../../../../../../.agents/skills/world-building/discovery.md#camera-calibration). The tablet placement uses all views and has no independent check. Cycles exposed protruding brace ends. Shortened them, recessed the upper posts and staggered the shingle lips. The last render still has more uniform stone and weathering than the photographs. The study has 7,194 triangles in seven batches including ground. The visitor model shares the construction and revised contacts. A taped span and an underside photograph would disambiguate scale and joinery.
