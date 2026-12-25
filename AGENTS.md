# Finishing a Zborov task

Several agents share `main`. Unless the user requests a different workflow,
finish each change by updating the existing [public Asset Lab](https://zborov-lab.bodikp.chatgpt.site/).

1. Fetch `origin` and merge the latest `origin/main` with the task's work.
   Preserve other agents' changes and leave unrelated local edits alone.
2. Test the integrated change, commit it and push to `main`. If the branch
   advanced, fetch, merge and retest before retrying. Never force-push.
3. Build and redeploy the Lab from the pushed commit. Follow the
   [release steps](README.md#deploying-the-asset-lab-through-chatgpt) and
   [media checks](docs/architecture.md#full-release-inputs). Keep the Cycles
   gallery, baked light maps and G7 and G8 comparisons intact.
4. Check the remote branch and current Site version again before publishing.
   If another agent shipped changes, integrate them before redeploying.
   Verify the live [revision](https://zborov-lab.bodikp.chatgpt.site/revision.json)
   and the changed views, then share a direct Lab link and the commit.

Keep hosting credentials and settings outside this repository. The separate
immersive village Site has its own release process and audience.
