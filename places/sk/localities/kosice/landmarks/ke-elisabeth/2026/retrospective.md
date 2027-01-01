# St Elisabeth Cathedral, Košice · Lessons from 70 rounds

I spent too long expecting finer geometry to make the cathedral look real. Reviewers compared the same 40 photographs at [baseline](reviews/baseline-40.md) and in [round 70](reviews/checkpoint-70.md). After I revised the model and camera fits, 13 views improved from failed to partial resemblance. All 40 still failed photographic realism in both WebGL and Cycles.

## How I built it

I placed the cathedral and its neighbours on one plan, checked roof slopes against LiDAR-derived grids and built the vaults and fittings in code. Reusable arches, ribs and mouldings let me adjust whole bays. Stable part IDs preserved camera links when I rebuilt the west gallery.

Opposing views of the [nave](nave-floor.md) gave median floor tile widths of 305 and 311 mm. I revised my estimate from 424 to 308 mm. The [south stair](../../../research/cathedral-survey.md#stair-edges-in-the-photographs) taught me to check several depths and heights. Two cameras passed both error limits, yet one placed the top step over 90 pixels too low. It had no ground-level controls.

## Where the time went

I kept returning to camera fits, openings and sightlines. Reviewers assessed [144 renders](reviews/nave-rounds.md) of the pews, floor and west gallery in rounds 58–69. Round 70 took about 20 minutes to render, with reviews and tests running alongside. The independent decision followed four minutes later. I spent too much time restating familiar defects across reports.

## What I would change

I modelled [68 organ pipe mouths](west-gallery.md) while Cycles still used artificial lights to simulate daylight through an opaque shell. Reviewers kept seeing flat figures, uniform wear and highlights that hid the floor joints.

Next time I’d test daylight, carved figures and worn stone together in one bay from two angles. If the same defect persisted, I’d change the technique before repeating it across the building. I’d record what each experiment settled and save full comparisons for milestones.
