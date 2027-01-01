---
revision: 1561af3
achieved:
  accuracy: 1
  realism: 1
  coverage: 2
comparisons: []
---

# Bridge spans · Mosty · Review

**Photo coverage** · 0 assigned · 0 camera-matched · 0 matched pairs inspected. No photographic assignment for this version.

## Reinspection · General judge v1

Codex, independent reviewer with prior exposure to these views and findings. I checked the unchanged 1561af3 render inputs and revisited the outputs and sources below.

I reopened both approaches and the elevated views for all 17 spans. The narrow 813095848 has almost no spare width beyond the posts. Broad 60335229 has conspicuous pale margins, and the road across 1448137324 ends against featureless terrain in the fixture. That diagnostic limitation and the repeated stripes hold R1. The plausible reaches and unverified bank fabric hold A1. The range earns C2, with water contact obscured in several side views. The centreline tests cannot establish lateral kerb contact.

## Decision

Retain the shared walkable span in Zborov for 1955 and 2026. All four earlier and thirteen modern spans were inspected. The sample covers timber and road widths and several slopes, with bank construction still unresolved. The regular plank bands and repeated posts remain visibly schematic. The map supports only plan context, leaving construction and bank details inferred.

## Findings

Codex, independent review agent, General judge v1. No role in building the model. I saw the implementation and source descriptions before some captures. I reviewed unmarked output before the source comparisons.

I exercised `settlement` from `packages/world/valley.js` using the scene in `packages/world/setup.mjs` for both eras. For each entry in the ford registry I inspected two approaches and a high side view with the Lab software renderer, 720 × 480, 56°, sun and light 1. In deck coordinates look from 2 m beyond each end and 1.62 m above the extended grade toward centre + .22 m. The third eye is broadside at max(7, .63 × length) + half-width and max(5, .38 × length) high. These diagnostic views omit visitor textures and effects.

The four old decks have conspicuous dark stripes at fixed intervals. Old-0 confines the approach between closely spaced rails while old-3 spans a much wider lane with the same rail rhythm. Among 13 modern spans, 277881848 crosses visible water between banks. On 60335229 the white margins and dashed centre distinguish the road and the shorter rails leave both entries clear. On steep 1529391293 the rails track the deck. The low-detail backdrop obscures several bank contacts, including the side view at 1093377050. I cannot verify abutments there.

For all 17 spans, centreline and transverse samples 1 cm inside both ends and edges returned the deck plane. Samples 1 cm beyond returned no deck. `node packages/world/checks/village-walk.mjs` completed 34 traversals with zero failures across both eras. This checks straight passage. The raised modern kerbs and sidewalks in `valley.js` still share one support plane in `ford.js`. The [MP-073 register](../../../../research/maps/README.md) describes a 1955 map at 1∶5,000. No fresh map overlay or construction photograph was available.

## Remaining questions

Check a lateral walk across the kerb and both banks from below against dated sections. Reassess surface response in the textured visitor build. No earlier matched output or regression claim.

## Earlier record

A working collision surface establishes passage. Rail detail and construction dates need site evidence.

[Evidence and earlier work](../../../../places/sk/localities/zborov/evidence/maps/zborov-crossings/README.md)

[Brief](brief.md) · [Evidence](evidence.json)
