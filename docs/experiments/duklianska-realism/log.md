# Working log

## E00 · Which layout is in the pictures?

**Question.** Does the paving error visible in the archived Duklianska comparison still exist in the current plan?

**Checked.** At `e292a95c`, traced the [historical frames](comparisons/README.md) to the original strips and compared their gate crossings with `accessPlan(true)`. Ran the [reproduction commands](tooling.md#e00-gate-check) with Node 24.22.3. The street and privacy tests passed. No renderer or site changed.

**Finding.** Both [offsets](results.md#e00--gate-alignment) disappear in the current plan. The existing drawing code substitutes new approaches for the legacy strips. Use the assembled world for E01 and check the visible joins before proposing a correction.

## Next · E01

Capture A and record the evidence, camera split, matching media and actual lighting state. A camera that cannot verify a gate should stay a context view. Record the prediction for the first change and what would disprove it.

For each run append the trial ID, date, revision, commands, input settings, reviewer observations, results and decision. Preserve failures and the next question that could change the decision.
