"""Rebuild the complete Fabia with a new constraint solution and pressed mounts."""

import bpy, sys, numpy as np
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "vehicle-v4"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from hinges import pivot
from specs import cars
import build as base
import panels, fixtures, body, trim, interior

folder = Path(sys.argv[-1]).resolve()
t = np.load(folder / "controls.npy")
delta = np.load(folder.parent / "fabia-delta.npy")
t[12:16] += delta[4:]
from compact import setup, revise, relief_with_lamps, screen_blades

setup(t)
if "--dealer" in sys.argv:
    import dealer, json

    q = np.array(json.loads((folder.parent / "dealer.json").read_text()))
    dealer.prepare(t, q)
bpy.ops.wm.read_factory_settings(use_empty=True)
for i, (x, z) in enumerate(panels.handles):
    panels.handles[i] = (x + t[i], z + t[i + 6])
o = body.master("shell")
if "--nose" in sys.argv:
    import nose

    nose.form(o, sys.argv[sys.argv.index("--nose") + 1])
if "--apron" in sys.argv:
    import bumper

    bumper.form(o)
panels.materials()
panels.separate(o, relief_with_lamps(o, base.relief))
fixtures.fittings(o, t)
trim.accessories(o, t)
from running_gear import alloy

if "--five-spoke" in sys.argv:
    alloy(cars["fabia"], 0.1905, 0.185, bolt_circle=0.100, spokes=5)
else:
    alloy(cars["fabia"], 0.1778, 0.175)
interior.cabin(o)
interior.structure(o)
revise(o)
screen_blades(o)
master_tree = BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get())
for part in list(bpy.context.scene.objects):
    name = part.name.split(".")[0]
    if "--apron" in sys.argv and name in ("Eye mount", "Towing eye"):
        bumper.seat(part, master_tree, name)

    if "joint" in part:
        part["joint"] = pivot(part["joint"], cars["fabia"])
    if name in ["Inner door card", "Door cap", "Folded door edge"] and part["joint"].startswith(
        "Front"
    ):
        for v in part.data.vertices:
            v.co.x += 0.031 * max(0, min(1, (-v.co.x - 0.182) / 0.114))
    # Retract the liner at both optics, preserving depth below the bonnet.
    if name in [
        "Bonnet return",
        "Bonnet end fold",
        "Bonnet side fold",
        "Reinforcement",
        "Acoustic liner",
    ]:
        for v in part.data.vertices:
            x, y, z = v.co
            crop = (
                0.129 * max(0, min(1, (x - 1.41) / 0.26)) * max(0, min(1, (abs(y) - 0.292) / 0.157))
            )
            if crop:

                def height(u):
                    return master_tree.ray_cast(Vector((u, y, 2)), Vector((0, 0, -1)))[0].z

                v.co = Vector((x - crop, y, z + height(x - crop) - height(x)))
    if name == "Front jamb":
        for v in part.data.vertices:
            v.co.x += 0.068
    if name in ["Fixed centre pillar", "Pillar return"]:
        for v in part.data.vertices:
            v.co.y *= 0.861
    if name == "Upper brake light":
        for v in part.data.vertices:
            v.co.x -= 0.012
    if name == "Spoiler":
        for v in part.data.vertices:
            v.co.x = -1.445 + 0.48 * (v.co.x + 1.384) + 0.070 * (v.co.y / 0.605) ** 2
            v.co.y *= 0.921
    if name in ["Storage bin", "Storage welt"] and part.data.vertices[0].co.x < 0:
        for v in part.data.vertices:
            v.co.x += 0.091
    if name == "Door top seal":
        for v in part.data.vertices:
            v.co.x = 0.96 * v.co.x + (-0.032 if part["joint"].startswith("Rear") else 0.007)
    if name in ["Inner door card", "Folded door edge", "Door cap"] and part["joint"].startswith(
        "Rear"
    ):
        for v in part.data.vertices:
            v.co.x += 0.056 * max(0, min(1, (-v.co.x - 0.68) / 0.12))
    if name in ["Protective rubbing strip", "Folded arch flange"]:
        for v in part.data.vertices:
            if abs(v.co.y) > 0.821:
                v.co.y = np.sign(v.co.y) * (0.821 + 0.21 * (abs(v.co.y) - 0.821))
    if name in ["Display plate", "Plate surround", "Keyline", "Model designation"]:
        i = 0 if part.data.vertices[0].co.x > 0 else 2
        for vert in part.data.vertices:
            vert.co += Vector((delta[i], 0, delta[i + 1]))
    # Align each cover's winding with its outboard face. V4 mirrored positions
    # but kept the winding of its opposite number.
    if name in ["Tail housing", "Clear shell", "Clear signal", "Upper reflector"]:
        p = part.data.polygons[len(part.data.polygons) // 2]
        if p.center.dot(p.normal) < 0:
            part.data.flip_normals()
from structure import bracket

for key in [panels.hatch, panels.bonnet]:
    bracket(cars["fabia"], master_tree, pivot(key, cars["fabia"]))
trim.box("Plate backing", "seals", (1.977, 0, 0.488 + delta[1]), (0.035, 0.526, 0.116), 0.008)
if "--dealer" in sys.argv:
    dealer.transfer(o, q, delta)
for part in bpy.context.scene.objects:
    part.select_set(not part.hide_render)
bpy.context.view_layer.objects.active = o
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(folder / "review.blend"))
bpy.ops.export_scene.gltf(
    filepath=str(folder.parent / "fabia-finish.glb"),
    use_selection=True,
    export_apply=True,
    export_extras=True,
)
