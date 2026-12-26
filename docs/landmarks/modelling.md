# Modelling a landmark

[World building](../world-building.md) · [Landmarks and periods](README.md) · [Worked review of St Margaret and St Anne](parish-judgment.md)

Use this workflow for a new landmark, a different period or one changed detail. The deliverable is a model for a particular physical state, a record of the evidence behind it and an honest account of how it looks from several viewpoints.

[Evidence and scope](#evidence-and-scope) → [Cameras](#fit-the-cameras) → [Construction](#build-the-model) → [Materials](#use-and-create-shared-materials) → [Renders](#render-and-compare) → [Independent review](#independent-review) → [Release](#record-and-release)

**Before editing** save the current revision, read the period files and capture the existing views. **After each change** rerender the same views and a second angle. **Before claiming parity** check photographic realism and resemblance independently. Record a failure even when the change improves the model.

## Evidence and scope

Start with a place, an era and a question. Confirm the site's identity and mapped footprint. Establish what was standing, repaired, missing or hidden in that period. Use separate period files when the fabric, layout or use changes. A photo date, a model year and a release date can all differ.

**Modern briefs.** Use **2000+** when the target spans visits from 2000 onward. Name the state chosen for each feature. A dated image can directly establish what is visible in that state. A different finish or alteration needs its own limits even within the era. Keep undated material labelled as such. Never assume the selected features coexisted in one particular year. Retain the registered model key in the filename and camera data, and state the review era in the brief.

1. Search the [research register](../../research/README.md), town image inventory, surveys and existing studies. Look for plans and measured sections, both ends of the building, oblique street views, roof views, interiors in both directions and close-ups of joints and fittings. Look for missing angles and evidence against the preferred interpretation.
2. Open each image at useful resolution. Check date, photographer, source, rights, crop, orientation and which room or elevation it shows. Follow a gallery to the actual frame. Record an inaccessible source as Pending. Multiple crops from one capture count once. Reserve another visit or angle for an independent check.
3. Register images in the [town inventory](../../evidence/images/README.md) and document observations in the [bilingual research register](../../research/README.md#add-a-source) before citing them. Keep third-party photos and private material outside Git and site builds. Keep the ID, credit, link, parent frame, crop and observation. Use permitted local copies for close inspection.

Add the site to the [landmark index](README.md) using one stable ID across periods, components, views and both renderers. Prefix new IDs by town. The checker discovers every landmark directory and reads the bilingual register and canonical Košice image IDs. A new landmark needs an inventory and at least one version, even before it has a model.

Open the [inventory and every affected period file](README.md) before changing geometry, materials, furnishings or placement. Add new observations to the inventory as `| ID | Observation and limits |`. Run `npm run check:evidence -- --write` to refresh links, dates and camera labels. It preserves the observation and reports incomplete selections until all versions account for the ID. A dash means there is no camera record for this landmark. **Unplaced** means the study carries the record but lacks a pose.

Agree on a short **Parity brief** in each period file before modelling or reviewing it. Both the builder and the independent reviewer read the same brief. Give the reviewer the [versioned judge prompt](#judge-prompt-v1) and the run inputs. Record photographic realism and resemblance separately. Keep its scope fixed across passes. Mark uncertain or obscured features as unknown. Record any change in scope before the next review. See [St Margaret 2000+](margaret/versions/2026.md#parity-brief).

For a complete review, build the candidate list from inventory tags, titles, study sets and cited IDs. Include doubtful identifications and contrary views. Review every candidate at available resolution. Keep one observation or access gap per ID in a [coverage register](../../kosice/evidence/cathedral-review.tsv). Link it from the period file. Grouping copies into one exposure for measurement still requires inspecting each copy. The visual reviewer needs the full comparison images, including unused angles. Keep source coverage distinct from the per-render results.

In **Source selection**, classify every inventory ID for every affected state, including unavailable and contrary sources. Group space-separated IDs only when their limits agree. A source may support several features. Split them when the checks differ.

| Use | Meaning for this feature and period |
| --- | --- |
| Compare | Check the named stable features at a fitted camera for this state. Photo Lab fits belong to the specific geometry used for registration. A [local study fit](README.md#checking-a-camera) belongs to the year of that study. |
| Partial | Check only the visible part of a fitted view. Write “Ignore …” or “Exclude …” in Limits and mask those areas before measuring errors. |
| Support | Specify a constraint from a plan, date, detail or analogy without claiming an overlay match. |
| Context | Explain surroundings or changes. No independent justification for a model choice. |
| Exclude | State why the evidence does not apply, such as a replacement roof. |
| Pending | Identify the missing step, such as retrieval, dating, rights or room identification. Leave the claim open. |

For video, keep one parent ID and a row per useful shot. For supporting uses include a positive time range such as `00:01:12–00:01:18` in Feature or Limits. Describe motion, cuts, visibility and the selected frame. A matched still needs its own crop and calibration.

Before modelling, enter the proposed choice in **Decisions**. Cite only Compare, Partial or Support sources. Separate what is visible, inferred and artistic. Explain confidence, contrary evidence and what would change the decision. For example, R36 allows a partial check around scaffolding. The likely pre-fire roof in S01 can support the 1955 study despite its fitted camera belonging to a different state.

**Example scope.** At St Margaret in the 2000+ study, the wall crucifix, tower crosses and the separate chapel exterior count. The roadside crucifix and fence are context. Flash in a 2011 photo tells us little about daylight in the vestibule. That photo can still establish which side of a figure holds a child. Judge the photographed furnishings directly. The hidden side of the gallery remains provisional.

## Fit the cameras

1. Establish an approximate shell from the plan, terrain, eaves and known dimensions. Keep a consistent local frame and scale. Open the actual uncropped image in [Photo Lab](https://zborov-lab.bodikp.chatgpt.site/landmarks.html#M02) or use **Load local photo**. Record image width, aspect, borders, door state and which neighbouring structures are visible. A replacement crop needs a new check even when its aspect agrees.
2. Use **Place** and **Aim** on the plan. Start with a plausible eye height and direction. Refine field of view, pitch, vertical shift and roll. Match the horizon and converging edges before changing the model. Use **Points** and **Add point** to pair model and photo positions. Use at least six permanent features spread across the frame, at several depths and heights. Prefer jambs, ledges, arch springings and roof breaks. Leave some identifiable points out of the fit.
3. Run **Fit camera**. Check the station in plan and section, then overlay the unused points. Report counts and mean pixel distance divided by full image width separately for fitted and reserved points. Record the reserved coordinates in the period review when the register stores controls only. Test another angle with geometry fixed. Recheck a suspect crop or camera before moving a mapped feature. Reject a solution that puts the photographer underground or inside a wall.
4. **Export cameras**. Browser saves stay local. Copy accepted pose, width, aspect, points and any door override into the [view register](../../assets/scenes/landmark-views.json). Pair each ID with the [catalogue](../landmarks-2026.md). The pose is `[x, height, z, yaw, pitch, verticalFov, shift, roll]`. Angles use degrees and shift is a fraction of height. A control is `[x, y, z, photoX, photoY]` from the image's top left. See [axes and export](../photo-lab.md#maintain-the-register).
5. Keep estimates free of control points. Use a null pose when placement is unknown. A fit against today's shell applies to that shell. For the separate Rákóczi, belfry and St John studies use [their local frames and reserved marks](README.md#checking-a-camera), `python3 tools/fit-heritage.py` and `node tools/render-heritage.mjs`. Keep unevidenced periods unverified.

**Diagnostic example.** M02 fits the tower at 1.14% mean error. The chapel still hides a wing that should be visible. Keep both buildings on screen, compare M01 and report the unresolved placement. A camera score alone says nothing about plaster, light or the relationship between buildings.

## Build the model

- Start with the footprint, ground contacts, storeys, roof slopes and attached volumes. Check the silhouette in several directions and the plan from above. Keep detached structures in their own frames. Preserve entrances, sight lines, thresholds, collisions and the walking route.
- Work inward through opening depths, reveals, buttresses, cornices and flashing. Build geometry wherever a part changes a silhouette, occludes another part, casts a distinct shadow or produces parallax. Use close views to determine section, thickness and spacing. Use a wider view to check the rhythm.
- Inside, reconcile section heights, windows and door positions with the outside. Compare the aisle, vault and chancel from opposite ends. Check the underside of fittings, how objects rest on shelves, and the contact of furniture with the floor. Record unresolved artwork and carvings as provisional.
- Share assemblies and [architectural components](../../assets/architecture) across sites. Keep measured exceptions with the building. See the [world generator](../../packages/world/heritage.js), [parish details](../../packages/world/parishFinish.js) and [interior](../../packages/world/parishInterior.js). Isolate period changes and test other years when they share a generator.

## Use and create shared materials

Inspect the [Materials Lab](https://zborov-lab.bodikp.chatgpt.site/materials.html), [catalogue](../../assets/materials/catalog.js), [architectural recipes](../../assets/materials/architecture.js) and the component's current binding before adding a texture. Check a broad area, a return and a close detail under ordinary and diffuse light. Decide whether the defect follows the mesh, UVs, light or material.

| Observation | Action | Check |
| --- | --- | --- |
| Wall outlines change with the silhouette | Build the return, reveal, drip edge or projecting sill. Use a small shader roll for fine highlights. | Verify depth at an oblique angle and inspect the cast shadow. |
| Existing finish has the right structure | Reuse `skim` or `limewash` for plaster, `standing` for sheet roofs, `joinery` for timber and `ashlar` for masonry where supported. | Count units across a known width. Check grain direction and seams across adjoining faces. |
| Existing finish has the wrong response | Adjust physical scale, pigment, normal strength, roughness and wear independently. Keep the building's tint and evidence local. | Compare a fixed camera with the original recipe and another angle in softer light. |
| A repeatable construction needs distinct properties | Add a named parameterised recipe or component material and share it across render paths. Brass fittings need their own response, separate from roof sheet seams. | Check highlights, texture scale and fallback on a second object. |
| No existing tile can represent the process | Add a shared surface family with documented evidence, physical units and defaults. | Inspect a swatch, two applications, near and distant views and a repeated tile boundary. |

**For a new shared surface**

1. Give it a stable ID, English and Slovak names, material process, dry colour, feature sizes and reference IDs. Define millimetre dimensions at the [catalogue](../../assets/materials/catalog.js) scale of 1,200 mm per tile. Use a deterministic seed and bounded controls. Keep building names, camera IDs, stains and period colour choices out of the recipe.
2. Extend the [tile generator](../../assets/materials/tile.js) and [map adapter](../../assets/materials/mesh.js) as needed. Generate colour without baked shadows, relief, normals and packed occlusion and roughness. Keep colour in sRGB and data maps linear. Check real joint widths and avoid obvious repetition. Use separately authored materials for non-tiled features such as a woven border.
3. Set defaults in [architecture.js](../../assets/materials/architecture.js). Bind by component in `applyLandmarkFinish` or the corresponding shared assembly. Reuse one `finishLibrary` per scene and dispose it with the scene. Changing `seed`, `wear`, `wet`, `contrast` or `roughnessFloor` can allocate another map set. Prefer `bump`, `gain`, `ao`, `roughness` and `metalness` for response changes that can share maps.
4. Check the live, offline and applicable village bindings, including any simplified fallback. Verify scale, shading across subdivisions, map reuse, filtering and the cost of new textures. Add a regression test in [materials](../../tests/materials.test.js) or [mineral finishes](../../tests/mineral.test.js). Test another consumer and an unchanged period. Record which uses remain untested.

**For plaster and wear** set one coat origin per building, period and grade. Keep it continuous across panels. Expose only weather-facing surfaces. Attach runoff to a real sill and splash to the local ground. Give each persistent mark a source, location, extent and confidence. Avoid painting shadows, general grime or one period's damage into the base tile. See [the painter example and tests](surface-review.md#use-on-another-building).

## Render and compare

Keep a baseline and a new set in separate folders outside the published build. Use the same camera, aspect, crop, output width, door state, context, normal exposure and daylight settings. Record any deliberate differences. Inspect both the live view with baked diffuse light and a full path trace when available.

1. Run `npm run build:photo-lab` and open `exports/photo-lab.html` at the view ID. Check **Cycles lighting** is available and that the label shows the WebGL model. Rebuild stale maps with `npm run bake:landmarks` using Blender 4.3.2. Verify lighting after edits to geometry, materials, lights or chart order. The bake uses open portals even when the visible doors close.
2. Capture the model alone at native resolution. Keep the source separate. In **Side by side**, compare the full frame first. Use **Wipe** or **Overlay** for placement, then inspect matching crops at full resolution. Inspect every Compare view and the applicable parts of every Partial view manually. Check a separate angle and the walking view. Mark unseen evidence unreviewed.
3. For St Margaret and St Anne, `npm run render:landmark -- LM-153 M02` creates matched Cycles views. Omit IDs for all nine. [Render settings](../photo-lab.md#render-matched-views) include a diffuse-light test and separate lighting passes. Record unsupported outputs on other sites. Use the same settings across iterations. Never bake in photographic flash.
4. Log the largest discrepancy, an explanation to test and a second view that could disprove it. Change one cause at a time where possible. Repeat the comparison at the saved poses. Keep regressions visible and record failed attempts. Stop a speculative change when sources disagree and name the missing measurement or photograph.

## Independent review

Give a separate reviewer the exact text between the prompt markers below, followed by the run inputs. Supply original references and unannotated renders. Withhold the builder's preferred verdict. Ask a fresh reviewer for a blind assessment when one is needed. Record prior exposure. Keep the prompt version in the review and increment it when the instructions change.

**Run inputs**

- Landmark, era, period file paths and model revision or working tree description
- Source IDs, local image locations, view status, crop and door state
- Live and offline render paths, resolution and ordinary lighting conditions
- Previous renders, independent angles and any missing inputs

Use the [parish run](parish-judgment.md) as an example of the handoff and results.

## Judge prompt v1

<!-- judge-v1-start -->

You are the independent visual reviewer. Decide two things separately for each view. **Could the in-scope subject pass for a photograph? Does it depict the specified place in the specified era?** A model can succeed at one and fail the other.

1. Read the **Parity brief** in every named period file first. Restate what counts, what is context, what to ignore and what remains provisional. Use the same scope for every pass. If the brief is missing or contradictory, identify the gap before giving a parity verdict.
2. **Judge photographic realism first.** Open the actual render at viewing size, then inspect native-resolution details. Describe the first visual clue that gives away a render, where it occurs and why. Inspect one large surface, one joint or edge, and one fine detail where available. Check material scale, roughness and reflection, repeated texture or ornaments, edge thickness, physically plausible wear, contact shadows, bounce light and depth. Check workmanship, sculpture and fabric when present. Distinguish stylisation from rendering defects. Exclude camera flash, colour casts, lens effects and other incidental conditions in the reference. Evaluate whether the rendered light itself is physically credible.
3. **Judge resemblance second.** Open the actual source and the render together at the registered aspect and door state. Compare visible shapes, placement, depth, colour relationships, construction and characteristic details. Follow the period file’s Compare and Partial limits. Use Support sources only for the stated features. Separate camera errors from modelling errors, and hidden regions from missing features. Check an independent angle where possible. Never infer a match from a small projection error.
4. Review each supplied output separately. A good offline frame cannot pass the live build. Compare previous and current renders last. State what got better, what regressed and which apparent changes come from framing or light. Flag prior exposure to the images. Never describe a review as blind if you have already seen the sources or earlier work.
5. **Return a row per view and output.** Give an image ID, a realism verdict, the strongest giveaway or supporting detail with its location, a resemblance verdict, and the most important mismatch or uncertainty. Report unseen or missing inputs as unreviewed. Name up to three fixes in priority order, each with a visual test in a second view where possible. Do not edit the model or change the brief.

| Verdict | Photographic realism | Resemblance to the stated era |
| --- | --- | --- |
| Pass | Credible at viewing size and on inspection of visible detail | In-scope visible features agree with the applicable evidence |
| Partial | Convincing at viewing size with identifiable synthetic details on inspection | Some features agree, with specific visible differences |
| Fail | Clearly synthetic at viewing size, including a toy-like or graphic appearance | A defining feature, placement or physical state contradicts the evidence |
| Unverified | Resolution or missing output prevents judgment | Missing, ambiguous or unsuitable evidence prevents judgment |

Keep the two verdicts separate. Do not average them across categories, cameras, buildings or eras. A visible synthetic giveaway precludes a realism pass even with excellent alignment. Do not suggest matching flash, applying photographic grain, projecting a reference image onto the mesh or hiding a mismatch behind context.

<!-- judge-v1-end -->

## Record and release

Update **Decisions** and **Review** in every affected period file in the same change. Save the revision or working base, scope, settings, control and check errors, judge version, one result per view and output, what improved, what regressed and the next test. A shared review can be linked from both period files. Keep earlier findings. Unavailable views remain unverified. A passing test suite establishes technical readiness only.

Run the applicable checks from the repository root with Node.js 22 or later and dependencies installed with `npm ci`.

```sh
node research/find.mjs --check
npm run check:evidence
node --test tests/landmarks.test.js tests/landmark-light.test.js tests/mineral.test.js tests/materials.test.js
npm run check:world
npm test
npm run check:privacy
```

If a roof outline changed, repeat the [aerial comparison](parish-survey.md) and review the changed measurements. Verify the [walking route and release checks](../world-building.md#5-verify-and-record-the-result). Follow [Shared releases](../world-building.md#shared-releases) to integrate main, publish the full Lab and verify its revision. The visitor build has a separate release procedure.

## Period template

Use Git history for revisions within a state. For a different physical state, add `docs/landmarks/<site>/versions/<state>.md` and link it from both the inventory and landmark index. Replace the example rows and classify every inventory ID.

```md
## Parity brief

- **Target** — Name the era, physical state, interior or exterior and normal viewing conditions.
- **Judge** — List features that count toward parity, including which attached objects belong.
- **Context only** — Name adjacent objects and boundaries, and where they will be reviewed.
- **Ignore** — Exclude camera effects, temporary changes and concealed areas.
- **Evidence limits** — Name the comparison views, dates and chosen features. Separate incompatible states and unverified details.

## Source selection

| Sources | Use | Feature | Limits |
| --- | --- | --- | --- |
| ID | Support | Visible feature or figure | Date basis and uncertainty |

## Decisions

| Feature | Sources | Model choice | Confidence and reason | Verification or gap |
| --- | --- | --- | --- | --- |
| Component | ID | Proposed or existing action | Evidence for and against | Independent check or missing view |

## Review

Record revision, brief changes, judge version, source limits and lighting. Include each checked camera and output. Preserve failures and say which evidence or test is needed next.

| View and output | Fit and withheld checks | Realism and first clue | Resemblance and mismatch | Change since last pass and next check |
| --- | --- | --- | --- | --- |
| ID · Live | Controls, check points or estimate | Verdict and location | Verdict and evidence | Improvement, regression or open question |
```
