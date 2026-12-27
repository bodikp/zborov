# One asset, two placements and a world

These example records illustrate the [file definitions](deliverables.md). The fictional gate, site and values are for authoring practice. They make no claim about an actual property. They do not create a working visit by themselves.

## Asset

A reusable gate has a base state. In `assets/components/gate/versions/base/asset.json` the generator belongs to the parent subject. Its origin is the hinge at grade.

```json
{
  "id": "gate",
  "version": "base",
  "kind": "component",
  "entry": {"path": "../../src/gate.js", "export": "buildGate"},
  "parameters": {
    "width": {"type": "number", "unit": "m", "min": 0.8, "max": 1.6, "default": 1.1},
    "hinge": {"type": "string", "choices": ["left", "right"], "default": "left"}
  },
  "anchors": ["hinge", "latch"],
  "dependencies": [{"id": "joinery", "version": "base"}]
}
```

The gate’s `evidence.json` can cite construction analogies. Each placement needs its own reason. In a purely synthetic trial the scene can use `{"sources":[],"gap":"Testing gate clearance on a fictional street."}`. For actual views see the [parish selection](../../research-evidence/SKILL.md#selection-for-a-version).

## Scene

In `scenes/studies/gate-pair/base/scene.json` the second instance overrides one property. Both inherit the same gate width. Transforms use metres and yaw in degrees.

```json
{
  "id": "gate-pair",
  "version": "base",
  "frame": {"origin": "west hinge", "units": "m", "up": "Y", "forward": "-Z", "datum": "test ground"},
  "instances": [
    {"id": "west", "asset": "gate", "version": "base", "position": [0,0,0], "yaw": 0},
    {"id": "east", "asset": "gate", "version": "base", "position": [4,0,0], "yaw": 0, "overrides": {"hinge": "right"}}
  ],
  "environment": {"light": "overcast", "ground": "level", "seed": 37},
  "views": [{"id": "approach", "eye": [2,1.65,8], "target": [2,1,0], "verticalFov": 45}]
}
```

## World

In a hypothetical `worlds/sk/example/1955/world.json` the scene is an explicitly optional demonstration. A real historical placement would need its own local evidence. Changing a gate finish can improve all compatible placements. Closing one gate in another era belongs to that dated placement.

```json
{
  "id": "sk.example.1955",
  "place": "sk.example",
  "era": "1955",
  "extent": {"name": "demonstration strip", "xz": [-2,-2,6,10]},
  "frame": {"origin": "west hinge", "units": "m", "up": "Y", "forward": "-Z", "datum": "test ground"},
  "terrain": {"source": "synthetic plane", "datum": "test ground"},
  "scenes": [{"id": "gate-pair", "version": "base", "position": [0,0,0], "yaw": 0}],
  "routes": [{"id": "walk", "entry": "approach", "stops": ["west", "east", "approach"], "actions": ["walk"], "limits": "Stay outside the gates"}],
  "defaults": {"showDemonstration": false}
}
```

A street brief could target A1/R2/C1. The visit review would say whether the return is legible, hinges make physical sense and repeated surfaces hold up in motion. No historical accuracy or actual outcome follows from these example files.
