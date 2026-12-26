# Working on Zborov

Read [How we build Zborov](docs/world-building.md) first. It holds the shared design, G14–G20 roadmap, provenance rules, checks and release procedure. Update that guide when a common procedure changes.

## Landmark models

Follow the [landmark evidence procedure](docs/world-building.md#landmark-evidence) before editing a landmark. Read its [inventory and period files](docs/landmarks/README.md), update the decisions and review in the same change, and run `npm run check:evidence`. Keep third-party media and private material out of Git.

## Shared releases

Several agents share `main`. Unless the user requests another workflow, follow [Shared releases](docs/world-building.md#shared-releases) for every repository change. Fetch, merge, test, commit only your work, push and redeploy the existing Lab. Preserve other agents’ changes and newer deployments. Never force-push.
