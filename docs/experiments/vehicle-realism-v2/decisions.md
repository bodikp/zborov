# Decisions

| ID | Status | Decision | Reason and when to revisit |
| --- | --- | --- | --- |
| D01 | Accepted | Start the exterior from scratch. Preserve v1 as a runnable comparison. | Shared deformation repeatedly traded one corner for the other. Reconsider component reuse only after independent shape checks. |
| D02 | Accepted | Reuse the standard Lab, camera records, scene interfaces and suitable tooling. | Comparisons must stay accessible across assets. Keep per-trial diagnostics in the experiment folder. |
| D03 | Proposed | Use the Golf as the first study and the Octavia estate as the second. | The estate tests whether the process generalizes to different proportions. Revisit if a better documented vehicle is available. |
| D04 | Proposed | Start with editable subdivision surfaces and compare with one evidence-derived alternative. | Establish a CPU-capable baseline. Spend GPU time only on a measured bottleneck. |

For new decisions cite the experiment ID, rejected alternative, tradeoff, evidence and condition for reversal. Supersede earlier entries explicitly.
