# Working on Zborov

Several agents share `main`. Unless the user asks for a different workflow, finish each task that changes the repo as follows.

1. Fetch `origin/main` and merge the latest work into `main`. Preserve other agents’ changes when resolving conflicts.
2. Review the diff, run the relevant checks and commit only the files for your task. Push to `origin/main`. If the branch advances, fetch and merge again, then retest and retry the push. Never force-push shared work.
3. Redeploy the existing [Zborov Lab](https://zborov-lab.bodikp.chatgpt.site/) from the latest pushed revision. Follow the [Lab deployment guide](README.md#deploying-the-asset-lab-through-chatgpt) and [release media checklist](docs/architecture.md#full-release-inputs). Preserve the gallery, daylight maps and G7 and G8 comparisons. Keep the Site checkout and hosting configuration separate from this repository.
4. Recheck GitHub and the current Site version before publishing. Check the [live revision](https://zborov-lab.bodikp.chatgpt.site/revision.json) against GitHub and share a link to the affected Lab view. If another agent has already published a newer revision containing your work, keep that deployment.
