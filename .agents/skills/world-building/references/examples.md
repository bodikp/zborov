# One asset, two placements and a world

These example records illustrate the [file definitions](deliverables.md). The fictional gate, site and values are for authoring practice. They make no claim about an actual property. They do not create a working visit by themselves.

## Asset

A reusable gate in `assets/infrastructure/gate/timber/asset.json` shares a finish with other buildings. Its origin is the hinge at grade.

```json
{
  "id": "infrastructure.gate.timber",
  "kind": "infrastructure",
  "entry": {"path": "../../../architecture/gate.js", "export": "buildGate"},
  "parameters": {
    "width": {"type": "number", "unit": "m", "min": 0.8, "max": 1.6, "default": 1.1},
    "finish": {"type": "asset", "choices": ["material.architecture.joinery"], "default": "material.architecture.joinery"},
    "hinge": {"type": "enum", "choices": ["left", "right"], "default": "left"}
  },
  "anchors": ["hinge", "latch"],
  "presets": {"wide": {"width": 1.6}}
}
```

The gate’s `evidence.json` can cite joinery descriptions, detail photographs and a measured drawing. None requires a camera fit. The two hinge settings below contribute to one gate review. For a landmark with direct comparisons see the [parish selection](../../research-evidence/references/records.md#selection-for-an-asset-or-world).

## Scene

In `scenes/studies/gate-pair/base/scene.json` the second instance overrides one property. Both inherit the same gate width. Transforms use metres and yaw in degrees.

```json
{
  "id": "gate-pair",
  "version": "base",
  "entry": "assets/scenes/gates.js#gatePair",
  "frame": {"origin": "west hinge", "units": "m", "up": "Y", "forward": "-Z", "datum": "test ground"},
  "instances": [
    {"id": "west", "asset": "infrastructure.gate.timber", "transform": {"position": [0,0,0], "yaw": 0}},
    {"id": "east", "asset": "infrastructure.gate.timber", "transform": {"position": [4,0,0], "yaw": 0}, "parameters": {"hinge": "right"}}
  ],
  "environment": {"light": "overcast", "ground": "level", "seed": 37},
  "views": [{"id": "approach", "eye": [2,1.65,8], "target": [2,1,0], "verticalFov": 45}]
}
```

## World

In a hypothetical `worlds/sk/example/1955/world.json` the gate pair supplies placements. A real world would assign a dated plan or street photograph to justify them. Changing a gate finish can improve all compatible placements. Closing one gate in another era belongs to that dated placement.

```json
{
  "id": "sk.example",
  "place": "sk.example",
  "era": "1955",
  "extent": {"name": "demonstration strip", "xz": [-2,-2,6,10]},
  "frame": {"origin": "west hinge", "units": "m", "up": "Y", "forward": "-Z", "datum": "test ground"},
  "terrain": {"source": "synthetic plane", "datum": "test ground"},
  "scenes": [{"id": "gate-pair", "version": "base", "transform": "test ground identity"}],
  "routes": [{"id": "walk", "scene": "gate-pair", "entry": "approach", "stops": ["west", "east", "approach"], "actions": ["walk"], "limits": "Stay outside the gates"}],
  "defaults": {"year": 1955, "button": "past", "landing": "approach", "fallback": true}
}
```

The scene needs no verdict. The gate review might report a hinge intersecting its post at the widest setting. The world’s `target.md` could specify A1/R2/C1. A world reviewer might find the western entrance easy to reach and the eastern one blocked by a ditch. They can explain the difference directly in `review.md` without defining two areas or rescoring the hinge.

For a larger example, review one dated Makovica Castle asset as a whole. Use findings from the gate, wards and roofs to explain the decision and any unseen parts. When the castle is placed in a world, compare its skyline against the ridge and walk up to the gate. The world reviewer may discuss the approach and the village separately.
