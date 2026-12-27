---
name: publish-world
description: Use for every Zborov repository change on shared main, including documentation or skill updates, Git integration, release verification and Lab redeployment. Also use for an explicitly requested visitor-site release.
---

# Integrate and publish Zborov

[World building](../world-building/SKILL.md) · [Shared work and releases](../world-building/SKILL.md#resume-or-share-work) · [Site layout](../world-building/references/site-layout.md#adding-content-and-reviewing-it)

Unless the user requests a different workflow, finish repository changes on shared `main` and redeploy the existing [public Asset Lab](https://zborov-lab.bodikp.chatgpt.site/). A discussion, read-only review or proposal alone needs no commit. The [visitor site](https://zborov.bodikp.chatgpt.site/) is a separate restricted deployment.

Publish at the task handoff. Keep working samples, focused review rounds and diagnostic renders local during development. Preserve the complete verified galleries at release.

## Shared releases

- Fetch `origin/main` and merge it into `main`. Preserve other contributors’ work. Check changes since the reviewed baseline. Run [applicable checks](references/checks.md), review the staged diff, commit only this task and push to `origin/main`. If main advances, merge, recheck affected work and retry. Never force-push.
- Prepare matching [full media inputs](references/checks.md#full-lab-media). From the pushed checkout run `npm run build -- "$(git rev-parse HEAD)"` then `npm run check:lab`. Verify `dist/revision.json`, gallery completeness, deep links and changed study actions. A quick local build can omit media. Restore the complete sets before publishing.
- Compare GitHub main, the latest existing Site version and [live revision](https://zborov-lab.bodikp.chatgpt.site/revision.json) immediately before publishing. A newer deployment containing the change should stand. Integrate and rebuild if the source has advanced. Update only the verified `dist/` in the existing Lab checkout. Preserve its identity, hosting configuration and audience. Keep credentials, Site metadata, private sources and archives outside the repository.
- Verify the live revision after publication. Report the Git commit, actual published URL, verification, scope and remaining uncertainty. Distinguish a saved version from a live deployment. For a requested rollback rebuild the selected revision with its matching media.

## Separate visitor release

Only on request, use the existing restricted Site in a separate checkout. Read [archive boundaries and regression checks](../assemble-world/references/integration.md#full-release-inputs). Point `ZBOROV_ARCHIVE` at its authorized source and `REVISION` at the shared GitHub commit. Run `npm run build:zborov` and `node tools/check-immersive.mjs`. Keep `sync:world` out of deployment.

Verify revision and `archive: true` in `exports/site-zborov/revision.json`. Compare the media with the previous visitor release. Preserve the rest of the Site checkout, authorized inputs and restricted audience. Recheck the remote source and current Site version, publish the visitor output to that Site’s `dist/` and confirm the live revision. Never copy visitor archive inputs into the Lab.
