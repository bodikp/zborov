---
name: publish-world
description: Integrate repository changes on shared main and verify and redeploy the existing Asset Lab. Publish the separate visitor site only on request.
---

# Integrate and publish

## Shared releases

For repository changes, including skills and documentation, fetch and integrate shared main before editing. Preserve other contributors’ work. Keep experiments local. At handoff run the [applicable checks](references/checks.md), review the diff, commit only this task and push to main. Merge and recheck if main advances. Never force-push. Discussion alone needs no release.

Follow the [release procedure](references/release.md) to build and redeploy the existing [Asset Lab](https://zborov-lab.bodikp.chatgpt.site/) once per delivery. Keep complete approved media, identity and audience. Compare GitHub, Site and live revisions before publishing. Verify the deployed revision afterwards. Report the commit, live URL, checks and any gaps.

## Separate visitor release

Publish the restricted [visitor site](https://zborov.bodikp.chatgpt.site/) only on explicit request. Follow [visitor release checks](references/release.md#separate-visitor-release) in its own checkout. Keep credentials, private material and archives out of Git and the Lab.
