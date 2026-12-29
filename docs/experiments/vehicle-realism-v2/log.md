# Working log

## E00 · V1 handoff and reproducibility audit

**Question.** Can the tools be recovered from tracked files without the previous session's temporary directories?

**Inputs.** Local main at `e822534f`, including the last retained Golf at `7992684a` and camera experiment at `30328ac5`. See [tool inventory and commands](tooling.md).

**Observed.** A partial source export omitted the renderer package required by Photo Lab. Repeated with a Git archive of the full tree, using existing installed dependencies. The Golf static photo export produced a 15,531,080-byte GLB with zero validator warnings. Five Node test files and nine Python tests passed. This tested the existing toolchain, without a fresh dependency installation or a full native rerender.

**Decision.** Keep the pipeline as a benchmark. The source JPEGs, model weights, trial drivers and uncompressed native renders require separate handling. [Results](results.md) distinguish v1 measurements from future v2 trials.

**Next.** E01 records specimen identity, rights, view coverage and the holdout split. E02 can check scale, axes and projection while evidence is collected.

## Entry template

Copy for every trial, including failures.

- ID, date, owner, parent revision and hypothesis
- Evidence IDs, split, fixed controls, one variable changed and rejection condition
- Exact command or editing steps, seed, tool versions, hardware and elapsed time
- Output locations, source revision, [results](results.md) and [board](comparisons/README.md)
- What changed visually, what regressed, independent reviewer observations
- Keep, reject or inconclusive, reason and [decision](decisions.md)
- Next test and how to resume
