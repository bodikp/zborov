"""Render a static Lab GLB with a stored camera. Pass arguments after -- in Blender."""
import argparse
import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Matrix

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("model", type=Path)
parser.add_argument("pose", type=Path)
parser.add_argument("output", type=Path)
choice = parser.add_mutually_exclusive_group(required=True)
choice.add_argument("--camera", help="Asset-local camera ID from cameras.json")
choice.add_argument("--frame", choices=["ro", "victoria", "side", "rear", "front", "rejha"], help="Legacy single-pose file")
parser.add_argument("--samples", type=int, default=12)
parser.add_argument("--light", type=Path,
                    default=Path(__file__).resolve().parents[1]/"assets/lighting/urban-street-02.hdr")
parser.add_argument("--asphalt", type=Path)
args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
data = json.loads(args.pose.read_text())
if args.camera:
    v = data[args.camera]
    if v["frame"] != "asset" or v["status"] != "fitted":
        parser.error("Expected a fitted asset-local camera")
    width, height = v["width"], v["height"]
    x, y, z, yaw, pitch, fov, shift, roll = v["pose"]
    origin = (x, -z, y)  # glTF to Blender
    a, b, r = map(math.radians, [yaw, pitch, roll])
    sa, ca, sb, cb = math.sin(a), math.cos(a), math.sin(b), math.cos(b)
    axes = Matrix([[ca, -sa, 0], [-sa*sb, -ca*sb, cb], [sa*cb, ca*cb, sb]])
    rows = Matrix.Rotation(-r, 3, "Z") @ axes
    focal = height / (2 * math.tan(math.radians(fov)/2))
    cx, cy = width*(.5+v.get("shiftX", 0)), height*(.5+shift)
else:
    width, height = {"rejha": (1032, 580), "front": (778, 432), "ro": (980, 406), "victoria": (968, 648),
                     "side": (920, 518), "rear": (1300, 635)}[args.frame]
    p, origin, rows = data
    focal, cx, cy = p[4:7]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = args.samples
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 6
scene.view_settings.exposure = .6
world = scene.world = bpy.data.worlds.new("Street")
world.use_nodes = True
world.cycles.sampling_method = "MANUAL"
world.cycles.sample_map_resolution = 256
tree = world.node_tree
env = tree.nodes.new("ShaderNodeTexEnvironment")
env.image = bpy.data.images.load(str(args.light.resolve()))
tree.links.new(env.outputs[0], tree.nodes["Background"].inputs[0])
tree.nodes["Background"].inputs[1].default_value = .731

bpy.ops.import_scene.gltf(filepath=str(args.model.resolve()))
bpy.ops.mesh.primitive_plane_add(size=140)
road = bpy.data.materials.new("Road")
road.diffuse_color = (.143, .145, .142, 1)
if args.asphalt:
    road.use_nodes = True
    tree = road.node_tree
    shader = tree.nodes.get("Principled BSDF")
    tex = tree.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(str(args.asphalt.resolve()))
    coords = tree.nodes.new("ShaderNodeTexCoord")
    scale = tree.nodes.new("ShaderNodeVectorMath")
    scale.operation = "SCALE"
    scale.inputs[3].default_value = .286
    tree.links.new(coords.outputs["Object"], scale.inputs[0])
    tree.links.new(scale.outputs[0], tex.inputs[0])
    tree.links.new(tex.outputs[0], shader.inputs["Base Color"])
    shader.inputs["Roughness"].default_value = .762
    bump = tree.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = .34
    bump.inputs["Distance"].default_value = .024
    tree.links.new(tex.outputs[0], bump.inputs["Height"])
    tree.links.new(bump.outputs[0], shader.inputs["Normal"])
bpy.context.object.data.materials.append(road)

bpy.ops.object.camera_add()
cam = scene.camera = bpy.context.object
cam.location = origin
cam.rotation_euler = Matrix([rows[0], rows[1], [-v for v in rows[2]]]).transposed().to_euler()
cam.data.sensor_fit = "HORIZONTAL"
cam.data.sensor_width = 36
cam.data.lens = 36*focal/width
cam.data.shift_x = (width/2-cx)/width
cam.data.shift_y = (cy-height/2)/width
# Rear diagnostics use an 80% copy of the original 1300 × 635 frame.
scene.render.resolution_x, scene.render.resolution_y = ((1040, 508) if args.frame == "rear"
                                                       else (width, height))
scene.render.resolution_percentage = 100
scene.render.filepath = str(args.output.resolve())
bpy.ops.render.render(write_still=True)
