# Working on Zborov

Start with [How we build a world](docs/world-building.md#how-to-pick-up-a-task). Find the place and the [owner of each artifact](places/sk/README.md). Read the brief, last decision and any subsequent changes to the scene. [Choose the goal](docs/world-building.md#choose-a-goal) for the affected feature. A [current visit](docs/worlds.md) can use simple surroundings while one detail receives a close review.

Inspect the actual evidence and the current result before editing. Compare at the intended distance or playback speed, then check another view. Record what you saw, what you kept or rejected, where it is enabled and what would change that decision. Leave the [handoff](docs/world-building.md#write-the-handoff-once) with the subject. Keep missing views and unresolved claims visible. Update a shared guide when a method changes.

## Integrated worlds and shared parts

Preserve stable IDs, period overrides, anchors and working routes as parts improve. Follow the [material procedure](docs/materials.md) for shared finishes. Test an additional consumer of a shared change. [Review the assembled visit](docs/world-building.md#review-the-assembled-visit). Use the [engineering checks](docs/architecture.md#visit-checks) for regressions.

## Landmark models

Follow the [landmark modelling guide](docs/landmarks/modelling.md) before editing a landmark. Read its [inventory and period files](docs/landmarks/README.md), update the decisions and review in the same change, and run `npm run check:evidence`. Keep third-party media and private material out of Git.

## Building templates

Follow the [building template workflow](docs/templates/modelling.md) for shared house studies. Keep regional evidence, physical states, independent tests and the decision to promote or hold with the family. Run `npm run check:templates`.

## People and animals

For Village life follow the [pilot briefs and review procedure](docs/life.md). Keep reviews on the existing asset view. Record the independent review with the asset and run `npm run check:life` on a full build after changing the study.

## Shared releases

Several agents share `main`. Unless the user requests another workflow, follow [Shared releases](docs/world-building.md#shared-releases) for every repository change. Fetch, merge, test, commit only your work, push, build the pushed revision, run `npm run check:lab` and redeploy the existing Lab. Preserve other agents’ changes and newer deployments. Never force-push.
