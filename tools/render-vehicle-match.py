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
parser.add_argument("--clay",action="store_true",help="Inspect geometry with one opaque matte material")
parser.add_argument("--stripes",type=float,metavar="ANGLE",
                    help="Inspection only. Show reflected bands on enamel, rotated in degrees")
parser.add_argument("--inspection", nargs="*", metavar="ID",
                    help="Render synthetic orbit cameras in one session, beginning with --camera")
parser.add_argument("--native",action="store_true",help="Use the original image pixel grid")
parser.add_argument("--region", type=int, nargs=4, metavar=("LEFT", "TOP", "WIDTH", "HEIGHT"),
                    help="Render just this rectangle on the selected pixel grid without moving the camera")
parser.add_argument("--cutout", action="store_true", help="Transparent background with road lighting retained")
parser.add_argument("--paint",help="Six-digit sRGB enamel colour for this camera")
parser.add_argument("--samples", type=int, default=48)
parser.add_argument("--reflector-probes", action="store_true",
                    help="Write four numbered Golf lens response crops for vehicle-optics.py")
parser.add_argument("--oidn", type=Path, help="Path to oidnDenoise for a guided linear HDR render")
parser.add_argument("--light", type=Path,
                    default=Path(__file__).resolve().parents[1]/"assets/lighting/urban-street-02.hdr")
parser.add_argument("--asphalt", type=Path)
args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
data = json.loads(args.pose.read_text())
if args.inspection is not None and (not args.camera or args.native or args.region or args.reflector_probes):
    parser.error("Inspection requires a full synthetic camera frame")

def camera_parameters(v):
    status = "inspection" if args.inspection is not None else "fitted"
    if v["frame"] != "asset" or v["status"] != status:
        parser.error(f"Expected asset-local camera with status {status}")
    width, height = v["width"], v["height"]
    x, y, z, yaw, pitch, fov, shift, roll = v["pose"]
    origin = (x, -z, y)  # glTF to Blender
    a, b, r = map(math.radians, [yaw, pitch, roll])
    sa, ca, sb, cb = math.sin(a), math.cos(a), math.sin(b), math.cos(b)
    axes = Matrix([[ca, -sa, 0], [-sa*sb, -ca*sb, cb], [sa*cb, ca*cb, sb]])
    rows = Matrix.Rotation(-r, 3, "Z") @ axes
    focal = height / (2 * math.tan(math.radians(fov)/2))
    cx, cy = width*(.5+v.get("shiftX", 0)), height*(.5+shift)
    return width, height, origin, rows, focal, cx, cy

if args.camera:
    v = data[args.camera]
    width, height, origin, rows, focal, cx, cy = camera_parameters(v)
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
scene.view_settings.exposure = v.get("exposure", .6) if args.camera else .6
world = scene.world = bpy.data.worlds.new("Street")
world.use_nodes = True
world.cycles.sampling_method = "MANUAL"
world.cycles.sample_map_resolution = 256
tree = world.node_tree
env = tree.nodes.new("ShaderNodeTexEnvironment")
env.image = bpy.data.images.load(str(args.light.resolve()))
if args.camera and v.get('environmentYaw'):
    coords = tree.nodes.new("ShaderNodeTexCoord")
    mapping = tree.nodes.new("ShaderNodeMapping")
    mapping.inputs["Rotation"].default_value[2] = math.radians(v["environmentYaw"])
    tree.links.new(coords.outputs["Generated"], mapping.inputs["Vector"])
    tree.links.new(mapping.outputs["Vector"], env.inputs[0])
tree.links.new(env.outputs[0], tree.nodes["Background"].inputs[0])
tree.nodes["Background"].inputs[1].default_value = .731

bpy.ops.import_scene.gltf(filepath=str(args.model.resolve()))
if args.clay:
    if args.paint or args.stripes is not None or args.reflector_probes:
        parser.error("Clay requires a plain material override")
    clay=bpy.data.materials.new("Inspection clay")
    clay.use_nodes=True
    shader=clay.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value=(.35,.35,.35,1)
    shader.inputs["Roughness"].default_value=.95
    shader.inputs["Specular IOR Level"].default_value=.08
    for obj in scene.objects:
        if obj.type=="MESH":
            for slot in obj.material_slots:
                slot.material=clay
if args.stripes is not None:
    if args.inspection is None or args.paint:
        parser.error("Stripes require synthetic inspection cameras and no paint override")
    # Analytic zebra inspection. The world-space reflection vector changes
    # with the orbit camera. Camera-only emission keeps other lighting intact.
    mat = bpy.data.materials["enamel"]
    nt = mat.node_tree
    def node(kind):
        return nt.nodes.new("ShaderNode"+kind)
    theta = math.radians(args.stripes)
    dot = node("VectorMath")
    dot.operation = 'DOT_PRODUCT'
    dot.inputs[1].default_value = (0,math.sin(theta),math.cos(theta))
    nt.links.new(node("TexCoord").outputs["Reflection"],dot.inputs[0])
    previous = dot.outputs["Value"]
    for operation,value in [('MULTIPLY',31.416),('SINE',0),('GREATER_THAN',.12),('MULTIPLY_ADD',.32)]:
        op = node("Math")
        op.operation = operation
        op.inputs[1].default_value = value
        if operation == 'MULTIPLY_ADD':
            op.inputs[2].default_value = .008
        nt.links.new(previous,op.inputs[0])
        previous = op.outputs[0]
    emission = node("Emission")
    nt.links.new(previous,emission.inputs[0])
    mix = node("MixShader")
    output = next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL' and n.is_active_output)
    surface = output.inputs["Surface"]
    nt.links.new(node("LightPath").outputs["Is Camera Ray"],mix.inputs[0])
    nt.links.new(surface.links[0].from_socket,mix.inputs[1])
    nt.links.new(emission.outputs[0],mix.inputs[2])
    nt.links.new(mix.outputs[0],surface)
if args.paint:
    color=bytes.fromhex(args.paint.lstrip('#'))
    if len(color)!=3: parser.error('Expected six hex digits')
    def linear(channel):
        a=channel/255
        return a/12.92 if a<=.04045 else ((a+.055)/1.055)**2.4
    # The glTF importer may multiply vertex colours by a constant node.
    for m in bpy.data.materials:
        if m.name.split('.')[0]!='enamel':continue
        shader=m.node_tree.nodes.get('Principled BSDF')
        socket=shader.inputs['Base Color']
        if socket.is_linked:
            multiply=socket.links[0].from_node
            socket=next(i for i in multiply.inputs if i.type=='RGBA' and not i.is_linked and i.enabled)
        socket.default_value=(*map(linear,color),1)
# A bright facade behind the parked car contributes light through the
# windows. No photo texture is projected onto the glass or bodywork.
backdrop = v.get('backdrop') if args.camera else None
two_tone = backdrop == 'two-tone-facade'
if two_tone or backdrop == 'pale-wall':
    bpy.ops.mesh.primitive_plane_add(size=16, location=(0,4,3), rotation=(math.pi/2,0,0))
    wall=bpy.data.materials.new("Sunlit stucco")
    wall.use_nodes=True
    nodes=wall.node_tree.nodes
    emitter=nodes.new("ShaderNodeEmission")
    emitter.inputs['Color'].default_value=(.87,.96,1,1) if two_tone else (1,.87,.66,1)
    emitter.inputs['Strength'].default_value=0.7425 if two_tone else 1.35
    wall.node_tree.links.new(emitter.outputs[0],nodes["Material Output"].inputs[0])
    bpy.context.object.data.materials.append(wall)
    bpy.ops.mesh.primitive_plane_add(size=9, location=(0,-.4,4.5), rotation=(math.pi,0,0))
    sky=wall.copy()
    emitter=sky.node_tree.nodes.get('Emission')
    emitter.inputs['Color'].default_value=(.94,.97,1,1)
    emitter.inputs['Strength'].default_value=2.223 if two_tone else 6.5
    bpy.context.object.data.materials.append(sky)
    # Opposite pavement reflected in the beltline and upper door glass.
    bpy.ops.mesh.primitive_plane_add(size=2, location=(0,-3.8,3.05), rotation=(math.pi/2,0,0))
    bounce=bpy.context.object
    bounce.scale=(6,.24,1)
    bounce.visible_camera=False
    bounce.visible_shadow=False
    bounce.visible_diffuse=False
    if two_tone:
        # The brighter strip reflects along the shoulder. The shaded base
        # of the opposite building is visible through the lower glazing.
        strip=wall.copy()
        strip.node_tree.nodes.get('Emission').inputs['Strength'].default_value=1.7
        bounce.location.z=1.8
        bounce.scale.y=0.32
        bounce.data.materials.append(strip)
        # Upper storey reflected in the sloped side glass, above the
        # pavement strip. Both cards affect reflections only.
        upper=bounce.copy()
        upper.data=bounce.data.copy()
        bpy.context.collection.objects.link(upper)
        upper.location=(-.38,-2.5,3.97)
        upper.scale=(1.15,1.32,1)
        facade=wall.copy()
        facade.node_tree.nodes.get('Emission').inputs['Strength'].default_value=12
        upper.data.materials[0]=facade
        ledge=1.35
        bpy.ops.mesh.primitive_plane_add(size=2,location=(0,3.94,ledge/2),rotation=(math.pi/2,0,0))
        low=bpy.context.object
        low.scale=(8,ledge/2,1)
        shade=wall.copy()
        shade.node_tree.nodes.get('Emission').inputs['Strength'].default_value=.03
        low.data.materials.append(shade)
    else:
        bounce.data.materials.append(wall)
bpy.ops.mesh.primitive_plane_add(size=140)
road = bpy.data.materials.new("Road")
road.diffuse_color = (.143, .145, .142, 1)
if two_tone or backdrop == 'pale-wall':
    road.diffuse_color = (.035,.036,.041,1)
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
if args.cutout:
    bpy.context.object.visible_camera = False
    scene.render.film_transparent = True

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
if args.native:
    if not args.camera or v.get('crop'):parser.error('Expected a full-frame camera')
    ow,oh=v['original']
    scene.render.resolution_x,scene.render.resolution_y=ow,oh
    scene.render.pixel_aspect_x=1.
    scene.render.pixel_aspect_y=(height/width)*(ow/oh)
    # Blender requires pixel aspects >= 1 on both axes.
    if (height/width)*(ow/oh)<1:
        scene.render.pixel_aspect_x=(width/height)*(oh/ow)
        scene.render.pixel_aspect_y=1.
scene.render.resolution_percentage = 100
scene.render.filepath = str(args.output.resolve())
w, h = scene.render.resolution_x, scene.render.resolution_y
if args.region:
    x, y, rw, rh = args.region
    if min(x, y) < 0 or min(rw, rh) <= 0 or x + rw > w or y + rh > h:
        parser.error("Region outside the selected frame")
    # Cycles truncates normalized borders to integer pixels. Stay inside
    # each pixel to avoid rounding down at the bottom and right edges.
    scene.render.use_border = True
    scene.render.use_crop_to_border = True
    scene.render.border_min_x = (x + .25) / w
    scene.render.border_max_x = min(1, (x + rw + .25) / w)
    scene.render.border_min_y = (h - y - rh + .25) / h
    scene.render.border_max_y = min(1, (h - y + .25) / h)
    w, h = rw, rh
if args.reflector_probes:
    if (args.camera != "front" or not args.native or args.region != [2156, 1488, 890, 463]
            or args.oidn or args.cutout):
        parser.error("Use --camera front --native --region 2156 1488 890 463 without denoising or cutout")
    sockets = {}
    for material in bpy.data.materials:
        name = material.name.split(".")[0]
        if name not in ("headlamp lens", "indicator"):
            continue
        tree = material.node_tree
        shader = tree.nodes["Principled BSDF"]
        shader.inputs["Metallic"].default_value = .71
        shader.inputs["Roughness"].default_value = .49
        # Replace only the texture input, preserving tint and illumination.
        link, = [link for node in tree.nodes if node.type == "TEX_IMAGE"
                 for link in node.outputs["Color"].links]
        sockets[name] = link.to_socket
        tree.links.remove(link)
    if len(sockets) != 2:
        parser.error("Expected both textured Golf reflector materials")
    scene.render.use_persistent_data = True
    for i, power in enumerate([0., .04, .20, 1.]):
        for socket in sockets.values():
            socket.default_value = (power, power, power, 1.)
        scene.render.filepath = str(args.output.resolve().with_name(f"{args.output.stem}{i}.png"))
        bpy.ops.render.render(write_still=True)

def render_view():
    if not args.oidn:
        bpy.ops.render.render(write_still=True)
        return
    # Keep the lighting linear through denoising. Blender distributions
    # without built-in OIDN can still export the normal and albedo guides.
    import subprocess
    import tempfile
    import numpy as np

    with tempfile.TemporaryDirectory() as temp:
        folder = Path(temp)
        scene.use_nodes = True
        scene.view_layers[0].cycles.denoising_store_passes = True
        nodes = scene.node_tree.nodes
        layer = next(node for node in nodes if node.type == "R_LAYERS")
        files = nodes.new("CompositorNodeOutputFile")
        files.base_path = temp
        files.format.file_format = "OPEN_EXR"
        files.format.color_depth = "32"
        files.file_slots.clear()
        for name, socket in [("color", "Image"), ("albedo", "Denoising Albedo"),
                             ("normal", "Denoising Normal")]:
            scene.node_tree.links.new(layer.outputs[socket], files.file_slots.new(name))
        bpy.ops.render.render()
        rgba = np.empty((h, w, 4), dtype=np.float32)
        for name in ["normal", "albedo", "color"]:
            image = bpy.data.images.load(str(folder / (name + "0001.exr")))
            image.pixels.foreach_get(rgba.ravel())
            with (folder / (name + ".pfm")).open("wb") as f:
                f.write(f"PF\n{w} {h}\n-1.0\n".encode())
                rgba[:, :, :3].astype("<f4").tofile(f)
            if name != "color":
                bpy.data.images.remove(image)
        subprocess.run([args.oidn.resolve(), "--hdr", "color.pfm", "--alb", "albedo.pfm",
                        "--nrm", "normal.pfm", "-q", "high", "--threads", "3",
                        "-o", "result.pfm"], cwd=folder, check=True)
        with (folder / "result.pfm").open("rb") as f:
            if f.readline().strip() != b"PF" or f.readline().split() != [str(w).encode(), str(h).encode()]:
                raise ValueError("OIDN returned an unexpected frame")
            scale = float(f.readline())
            rgba[:, :, :3] = np.fromfile(f, "<f4" if scale < 0 else ">f4").reshape(h, w, 3)
        image.pixels.foreach_set(rgba.ravel())
        image.save_render(scene.render.filepath, scene=scene)

        bpy.data.images.remove(image)
        nodes.remove(files)

if not args.reflector_probes:
    if args.inspection:
        scene.render.use_persistent_data = True
    render_view()
    for key in args.inspection or []:
        other = data[key]
        if any(other.get(k) != v.get(k) for k in ("width","height","environmentYaw","exposure","backdrop")):
            parser.error("Inspection sequence requires identical size and lighting")
        width,height,origin,rows,focal,cx,cy = camera_parameters(other)
        cam.location = origin
        cam.rotation_euler = Matrix([rows[0],rows[1],[-v for v in rows[2]]]).transposed().to_euler()
        cam.data.lens = 36*focal/width
        cam.data.shift_x = (width/2-cx)/width
        cam.data.shift_y = (cy-height/2)/width
        scene.render.filepath = str(args.output.resolve().with_name(key+".png"))
        render_view()
