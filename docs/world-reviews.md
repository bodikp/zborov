# 2026 visitor review sheets

[Zborov](../places/sk/localities/zborov/worlds/2026/review.md) · [Dlhá Lúka](../places/sk/localities/dlha-luka/worlds/2026/review.md)

Run `npm ci` and `npm run review:worlds` from the repository root with the usual Lab build dependencies, Blender, curl and Chromium. Set `CHROMIUM` to the browser executable if it is outside `/usr/bin/chromium`. The first run needs network access to fetch the licensed reference photographs. Subsequent runs reuse them in `exports/review/`. The visitor itself runs offline.

The first entry of each `review-views.json` is the airplane camera. The next three to five entries are numbered block views. Use world coordinates, vertical field of view in degrees, and the same shot fields as the visitor. The numbers on the aerial point to the block targets. Keep cameras fixed between revisions unless the coverage changes.

The tool builds the Lab and mounts its World Photos adapters, which use the Zborov visitor engine and Dlhá Lúka street viewer. Each world stays loaded during capture. The default environment is Chromium with SwiftShader and the visitor's automatic quality selection. Software rendering can reduce shadows, surface detail and still refinement. Set `REVIEW_GPU=1` on a GPU runner to let Chromium select hardware. Set `REVIEW_FULL=1` to force the engine's full profile. On a CPU this can require substantial time and memory.

The camera inventory comes from `tools/world-cameras.mjs`. Only registered views and placements are included. Estimated Street View headings have no paired image. The first comparison sheet pairs licensed originals with rendered frames. Additional pages collect the other renders with links in `comparisons.md` to the originals and interactive matches. All photo credits and licences are there. The WebPs are compressed review copies. The temporary PNGs are the browser captures.

Run `npm run check:world-previews` to check both inputs and outputs without rendering. The check conservatively includes shared code, assets and world records across places. The World reviews workflow checks pull requests and regenerates stale sheets after changes to main. Automated commits require Actions write access and a branch that accepts bot pushes. If branch rules require pull requests, run the generator and commit the resulting sheets and hash records with the changes.
