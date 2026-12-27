# Landmark judge v1

For a new version supply `brief.md` as the parity brief and `evidence.json` as the period selection. A comparison with visibility limits is a Partial view. Keep the held-out evidence distinct from fit points. For existing studies the period file carries both parts.

Give a separate reviewer the exact text between the prompt markers below, followed by the run inputs. Supply original references and unannotated renders. Withhold the builder's preferred verdict. Ask a fresh reviewer for a blind assessment when one is needed. Record prior exposure. Keep the prompt version in the review and increment it when the instructions change.

**Run inputs**

- Landmark, era, period file paths and model revision or working tree description
- Source IDs, local image locations, view status, crop and door state
- Live and offline render paths, resolution and ordinary lighting conditions
- Previous renders, independent angles and any missing inputs

Use the [parish run](../../../../places/sk/localities/zborov/landmarks/margaret/versions/2026/reviews/parish-judgment.md) for the original handoff. The [later parish rounds](../../../../places/sk/localities/zborov/landmarks/margaret/versions/2026/reviews/parish-rounds-6-15.md) show a rejected roof change. The [cathedral rounds](../../../../places/sk/localities/kosice/landmarks/ke-elisabeth/versions/2026/reviews/rounds-2026.md) show how to divide a large comparison between interior and exterior reviewers. Revisit the shared threshold and one frame showing the surrounding block. Link the current decision from each affected state and flag changes made since the last independent review.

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
