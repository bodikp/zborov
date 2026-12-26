# Working on Zborov

Read [How we build Zborov](docs/world-building.md) first. [Choose the goal](docs/world-building.md#choose-a-goal) for each affected part and identify the [visit](docs/worlds.md) it must support. Use the existing record for scope, evidence, checks and what is still open. A working route and a close-up realism judgment are separate results. Update the shared guide when a common procedure changes.

## Integrated worlds and shared parts

Preserve stable IDs, period overrides, anchors and working routes as parts improve. Follow the [material procedure](docs/materials.md) for shared finishes. Test an additional consumer of a shared change. For world or engine work use the [visit checks](docs/worlds.md#run-the-checks) and the [module boundaries](docs/architecture.md).

## Landmark models

Follow the [landmark modelling guide](docs/landmarks/modelling.md) before editing a landmark. Read its [inventory and period files](docs/landmarks/README.md), update the decisions and review in the same change, and run `npm run check:evidence`. Keep third-party media and private material out of Git.

## Building templates

Follow the [building template workflow](docs/templates/modelling.md) for shared house studies. Keep regional evidence, physical states, independent tests and the decision to promote or hold with the family. Run `npm run check:templates`.

## People and animals

For Village life follow the [pilot briefs and review procedure](docs/life.md). Keep reviews on the existing asset view. Record the independent review with the asset and run `npm run check:life` on a full build after changing the study.

## Shared releases

Several agents share `main`. Unless the user requests another workflow, follow [Shared releases](docs/world-building.md#shared-releases) for every repository change. Fetch, merge, test, commit only your work, push, build the pushed revision, run `npm run check:lab` and redeploy the existing Lab. Preserve other agents’ changes and newer deployments. Never force-push.
