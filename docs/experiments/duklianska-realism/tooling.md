# Tools and reproduction

Run from the repository root with Node 24 and the root lockfile dependencies. Record the revision, media and parameters of each capture in the [log](log.md).

## E00 gate check

Reproduce the [measurements](results.md) at `e292a95c`. The [original strips](https://github.com/bodikp/zborov/blob/2d9340f34d2e6909cd0746c13afffb91311d1ea5/packages/world/streetCraft.js) ran from a road station to a fixed yard point. The road guide and gate endpoints agree across these revisions. Intersect each old centreline with the gate line and measure along the fence from the gate midpoint. For the [current plan](../../../packages/world/streetAccess.js), use the midpoint of the paving section at the gate. Both distances are in survey metres.

```sh
node --test tests/street-render.test.js tests/privacy.test.js
node --input-type=module <<'JS'
import {station} from './packages/world/roads.js'
import {gates, accessPlan} from './packages/world/streetAccess.js'
const plan = accessPlan(true)
const sub = (a,b) => [a[0]-b[0],a[1]-b[1]]
const cross = (a,b) => a[0]*b[1]-a[1]*b[0]
for (const [name,edge,end] of [
  ['walk28',-3.48,[346.3,2.18]],
  ['drive28',-3.45,[347.2,4.29]]
]) {
  const gate = gates[name], [lo,hi,d] = gate
  const a = station(lo,d), b = station(hi,d), axis = sub(b,a)
  const start = station((lo+hi)/2,edge), line = sub(end,start)
  const fraction = cross(sub(start,a),line)/cross(axis,line)
  const old = Math.abs(fraction-.5)*Math.hypot(...axis)
  const [l,r] = plan.find(run => run.gate===gate && !run.link).sections[1]
  const current = Math.hypot(...a.map((v,i) => (l[i]+r[i]-v-b[i])/2))
  console.log(name,old.toFixed(3),current.toFixed(3))
}
JS
```

## Reuse for the visual trials

| Question | Starting point | Limit |
| --- | --- | --- |
| Which world and camera? | [Whole street](https://zborov-lab.bodikp.chatgpt.site/production.html#duklianska), [street cameras](../../../scenes/locations/zborov/duklianska/2026/cameras.json), [panorama and walking poses](../../../packages/world/streetRoute.js) | Use Houses (`g36`) for the current approaches. The [five-house compiler](../../../tools/g8-street.mjs) deliberately preserves the original lots. The elevated entrance view is an inspection pose. |
| Does the geometry connect? | [Street tests](../../../tests/street-render.test.js) and, after a matching Lab build, `node tools/audit-street.mjs` | Check the rendered edges and walk both ways even if the plan and clearance checks pass. |
| Can we repeat a shot? | [Visitor capture](../../../tools/render-street-live.mjs) with `--physical --daylight` for the built-in street checks when the matching atlas is available | Verify the revision, active daylight charts and populated textures. Preserve the exact camera separately for any additional shot. |
| Can we compare the renderers? | [Shared Cycles adapter](../../../packages/renderer/cycles-scene.js) and [earlier validation](../../../research/rendering/validation.md) | Confirm the export contains the current street and all relevant passes. The saved five-house Cycles frame cannot serve as E or F. |
| Can we sustain the quality? | [Street benchmark](../../../packages/world/streetTour.js) and [12 m route reference](../../../assets/scenes/g8-path.js) | The built-in world benchmark spans a longer route. Replay the short segment in the current world and label the two measurements separately. |
