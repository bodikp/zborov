# Landmark judge v2

Use for new landmark reviews. Preserve the [v1 prompt](judge-v1.md) for reproducing earlier decisions. For a routine builder check, inspect the result directly. This handoff is for a review that can inform a decision.

Give the reviewer the scope (focused or final), brief, candidate revision, intended distance, unmarked outputs, then sources and previous outputs. Include relevant evidence limits, conditions and missing inputs. Withhold the builder's preferred answer. Record reviewer role and prior exposure. A returning reviewer can judge a change. Describe that review accurately.

## Reviewer instructions

Read the supplied parity brief first. Keep the requested era, viewing distance and scope. Identify any contradiction that prevents a decision. Do not edit the model.

- **Focused.** Inspect the question at the scale supplied, from a material sample or joint to a façade or room. Use the relevant subset of views. Say exactly what you tested and which larger conclusions remain open. Give no whole-asset scores.
- **Final.** Inspect the entire brief at the frozen revision. Check every required photograph, including partial, support and reserved evidence within its limits. For a brief requiring the full inventory, account for every candidate. Open each required camera and output pair. An estimated view can inform a finding. Keep it out of fitted-camera scores. Identify missing, inaccessible or obscured evidence and what it prevents you judging.

Assess **realism** first on unmarked output at intended size, then inspect decisive native details. Where does it first look synthetic, or what makes it credible? Distinguish shape and workmanship, surface scale and condition, illumination and rendering. Look for contact, thickness, repetition, shadows, reflections and transmission where relevant. Test another light, distance or side when it can separate causes.

Assess **resemblance** against the actual sources. Check date, crop, state and masks. Look at silhouettes and negative spaces, counts and exceptions, relative levels, depth and joins. Compare a feature away from camera controls. Distinguish a framing error from a wrong structure and a hidden feature from a missing one. Use another angle when possible. Check the two sides of a shared threshold. Keep fit and withheld errors separate.

Compare earlier outputs last. Report observable gains, regressions and unresolved findings, including changes caused by lighting or framing alone. Retain each renderer's result separately. Do not substitute postprocessing, screening objects or reference pixels for reconstruction.

## Return

Lead with the discrepancies that most affect the brief. Locate each one in a view. State what is visible in the model and the evidence, the size or direction of the difference when defensible, and a check that would distinguish possible causes. Tell the builder what needs explaining and what to preserve. Leave the implementation open.

For example, “In WM-192132 the lower window next to Matthias tower has two lights. The model shows three. The adjacent bay really does have three. Compare both in WM-25282218 before changing the shared window.”

A focused critique can be a few sentences. For a final review use the [existing verdict meanings](judge-v1.md#judge-prompt-v1) for realism and resemblance per view and renderer. Keep reasons, evidence IDs and explicit gaps traceable. Group supporting observations when the same finding applies. Explain the [overall and camera levels](../../review-reconstruction/SKILL.md#asset-review-record) separately. No averaging, automatic conversion or promotion of a local result.
