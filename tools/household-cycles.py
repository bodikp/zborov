"""Offline Cycles pass for the Asset Lab. Invoke from the project root.
blender -b -t 8 --factory-startup --python-exit-code 1 -P tools/household-cycles.py -- H1A 01C room
"""
import bpy, _cycles
from mathutils import Vector
from pathlib import Path
from math import radians, tan, sqrt
import numpy as np
import sys, json, os, time

base = Path(os.environ.get("CYCLES_DIR", "exports/cycles")).resolve()
dest = base / "plates"
dest.mkdir(parents=True, exist_ok=True)
queue = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
if not queue:
    queue = json.loads((base / "queue.json").read_text())
width = int(os.environ.get("WIDTH", "960"))
height = width * 3 // 4
samples = int(os.environ.get("SAMPLES", "24"))
external = os.environ.get("OIDN_LIBRARY")
builtin = bool(getattr(_cycles, "with_openimagedenoise", False))
use_external = not builtin and bool(external)
if not (builtin or use_external):
    print("Using raw Cycles. For denoising use a Blender build with Open Image Denoise or set OIDN_LIBRARY.")
def output_guides(s, name):
    s.view_layers[0].cycles.denoising_store_passes = True
    s.use_nodes = True
    tree = s.node_tree
    tree.nodes.clear()
    src = tree.nodes.new("CompositorNodeRLayers")
    for k, sock in [("albedo","Denoising Albedo"), ("normal","Denoising Normal"), ("color","Image")]:
        out = tree.nodes.new("CompositorNodeOutputFile")
        out.base_path = str(base)
        out.file_slots[0].path = name+"-"+k
        out.format.file_format = 'OPEN_EXR'
        out.format.color_depth = '32'
        out.format.color_mode = 'RGB'
        tree.links.new(src.outputs[sock], out.inputs[0])

def denoise(s, name):
    import subprocess
    prefix = str(base / name)
    for k in ("color","normal","albedo"):
        path = base / (name+"-"+k+"0001.exr")
        im = bpy.data.images.load(str(path), check_existing=False)
        im.colorspace_settings.name = "Non-Color"
        raw = np.empty((width*height,4),dtype=np.float32)
        im.pixels.foreach_get(raw.ravel())
        bpy.data.images.remove(im)
        raw.tofile(prefix+"-"+k+".raw")
        path.unlink()
    # Isolate Intel's CPU runtime from Blender's version of TBB.
    subprocess.run([os.environ.get("PYTHON","python3"), "-I", str(Path(__file__).with_name("cycles-oidn.py")),
                    prefix, str(width), str(height)],check=True)
    raw = np.fromfile(prefix+"-output.raw",dtype=np.float32)
    im = bpy.data.images.new(name, width, height, float_buffer=True)
    im.pixels.foreach_set(raw)
    im.save_render(s.render.filepath,scene=s)
    bpy.data.images.remove(im)
    for k in ("color","normal","albedo","output"):
        Path(prefix+"-"+k+".raw").unlink()

def world(p):
    return Vector((p[0],-p[2],p[1]))

def put(name, data, position=None, target=None):
    obj = bpy.data.objects.new(name,data)
    bpy.context.scene.collection.objects.link(obj)
    if position is not None:
        obj.location = position
    if target is not None:
        obj.rotation_euler = (target-obj.location).to_track_quat('-Z','Y').to_euler()
    return obj

def surface(g, room):
    name = g["material"]
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    tree = mat.node_tree
    nodes, link = tree.nodes, tree.links.new
    bsdf = nodes.get('Principled BSDF')
    def color(c):return (*c,1)
    bsdf.inputs['Base Color'].default_value = color(g["color"])
    bsdf.inputs['Metallic'].default_value = g["metal"]
    bsdf.inputs['Roughness'].default_value = g["rough"]
    if name == "glass":
        # Clear panes transmit daylight and stay transparent to shadow rays.
        trans = nodes.new("ShaderNodeBsdfTransparent")
        trans.inputs[0].default_value = (.975,.99,.983,1)
        mix = nodes.new("ShaderNodeMixShader")
        mix.inputs[0].default_value = .03 if room else .17
        link(trans.outputs[0],mix.inputs[1])
        link(bsdf.outputs[0],mix.inputs[2])
        link(mix.outputs[0],nodes.get("Material Output").inputs[0])
    if any(g.get("emission",[])):
        bsdf.inputs["Emission Color"].default_value=color(g["emission"])
        bsdf.inputs["Emission Strength"].default_value=2
    tile = g.get("tile")
    if tile:
        tex = nodes.new('ShaderNodeTexImage')
        tex.image = bpy.data.images.load(str(base/tile),check_existing=True)
        mult = nodes.new('ShaderNodeMixRGB')
        mult.blend_type = 'MULTIPLY'
        mult.inputs[0].default_value = .88
        mult.inputs[1].default_value = color(g["color"])
        link(tex.outputs['Color'],mult.inputs[2])
        link(mult.outputs[0],bsdf.inputs['Base Color'])
    if tile or name=="ground":
        # Metric irregularities. The texture UVs and board origins are shared
        # with the web model. Fine relief is a property of the offline shader.
        coord=nodes.new("ShaderNodeTexCoord")
        noise=nodes.new("ShaderNodeTexNoise")
        link(coord.outputs["Object"],noise.inputs["Vector"])
        noise.inputs["Scale"].default_value=25 if name=="ground" else 115
        noise.inputs["Detail"].default_value=3
        bump=nodes.new("ShaderNodeBump")
        bump.inputs['Strength'].default_value=.44
        bump.inputs['Distance'].default_value=.012 if name=="ground" else (
            .00016 if tile=='glazed.png' else .0011 if tile=='boards.png' else .002)
        field=noise.outputs['Fac']
        if tile:
            both=nodes.new("ShaderNodeMath")
            both.operation="ADD"
            link(field,both.inputs[0])
            link(tex.outputs[0],both.inputs[1])
            field=both.outputs[0]
        else:
            mix=nodes.new('ShaderNodeMixRGB')
            mix.inputs[1].default_value=(.06,.048,.032,1)
            mix.inputs[2].default_value=(.32,.259,.159,1)
            link(field,mix.inputs[0])
            link(mix.outputs[0],bsdf.inputs["Base Color"])
        link(field,bump.inputs["Height"])
        link(bump.outputs[0],bsdf.inputs["Normal"])
        if tile=="cloth.png":
            bsdf.inputs["Sheen Weight"].default_value=.22
    return mat

def geometry(doc, room):
    with (base/(doc["name"]+".bin")).open("rb") as file:
        for g in doc["groups"]:
            n,count=g["count"],g["indices"]
            def coords():
                a=np.fromfile(file,dtype="<f4",count=n*3).reshape(-1,3)
                return np.stack([a[:,0],-a[:,2],a[:,1]],axis=1)
            v=coords()
            normals=coords()
            uv=np.fromfile(file,dtype="<f4",count=n*2).reshape(-1,2)
            idx=np.fromfile(file,dtype="<i4",count=count)
            m=bpy.data.meshes.new(g["material"])
            m.from_pydata(v.tolist(), [], idx.reshape(-1,3).tolist())
            m.update()
            m.uv_layers.new().data.foreach_set("uv",uv[idx].ravel())
            m.polygons.foreach_set('use_smooth',np.ones(count//3,dtype=bool))
            m.normals_split_custom_set_from_vertices(normals.tolist())
            m.materials.append(surface(g,room))
            put(g["material"],m)
        assert not file.read(1)

def render(name):
    start=time.time()
    doc=json.loads((base/(name+'.json')).read_text())
    house=doc["house"]
    room=doc["shot"] in ("room","hearth")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene
    s.render.engine='CYCLES'
    s.cycles.samples=samples
    s.cycles.seed=107
    s.cycles.max_bounces=6
    s.cycles.diffuse_bounces=4
    s.cycles.glossy_bounces=3
    s.cycles.sample_clamp_indirect=4
    s.cycles.use_adaptive_sampling=True
    s.cycles.adaptive_threshold=.065
    s.cycles.use_denoising=builtin
    s.render.resolution_x=width
    s.render.resolution_y=height
    s.render.resolution_percentage=100
    s.render.image_settings.file_format="JPEG"
    s.render.image_settings.quality=94
    s.render.filepath=str(dest/(name+".jpg"))
    s.view_settings.view_transform="AgX"
    s.view_settings.look='AgX - Medium High Contrast'
    s.view_settings.exposure=.32 if not room else 1
    s.world=bpy.data.worlds.new("Skylight")
    s.world.color=(.63,.74,.93) if house else (.42,.46,.52)
    if use_external:output_guides(s,name)
    geometry(doc,room)
    target=world(doc["target"])
    cam=put("Matched view",bpy.data.cameras.new("Lab lens"),world(doc["eye"]),target)
    s.camera=cam
    cam.data.clip_start=.001
    cam.data.clip_end=500
    cam.data.lens=cam.data.sensor_width*(height/width)*.5/tan(radians(doc["fov"]*.5))
    radius=Vector(doc["extent"]).length*.5
    def lamp(name, p, t, energy, size, col, kind='AREA'):
        data=bpy.data.lights.new(name,kind)
        data.energy=energy
        data.color=col
        if kind=='SUN':data.angle=size
        else:data.size=size
        put(name,data,p,t)
    warm=(1,.813,.64)
    cool=(.75,.88,1)
    if not room:
        bpy.ops.mesh.primitive_plane_add(size=radius*200,location=(0,0,doc['base']-.0002))
        bpy.context.object.data.materials.append(surface(dict(material="ground" if house else "paper",
            color=[.59,.625,.58],rough=.93,metal=0),False))
    if house:
        lamp("Afternoon",Vector((-5,-4,5)),Vector(),4.6,.105,warm,'SUN')
        if room:
            # A broad bounce card inside the shell supplements light through
            # the real window openings. No changes to the furnishings.
            table=world(doc["table"])
            lamp('Window bounce',table+Vector((-.88,-.8,2.18)),table+Vector((.6,.2,.5)),92,1.7,(1,.934,.85))
            lamp('Ceiling bounce',cam.location+Vector((0,0,.46)),target,30,1.4,warm)
    else:
        for key,xyz,strength,size,col in [
                ("North window",(-1.8,-2.15,2.95),178,2.25,(1,.92,.796)),
                ("Bounce",(2.4,-.8,1.6),64,2.6,cool),
                ("Rim",(.35,2,1.74),143,1.44,(1,.845,.7))]:
            lamp(key,target+Vector(xyz)*radius,target,strength*radius**2,size*radius,col)
    bpy.ops.render.render(write_still=not use_external)
    if use_external:denoise(s,name)
    for k in ("groups","table"):
        doc.pop(k,None)
    doc.update(width=width,height=height,samples=samples,denoise=bool(use_external or builtin))
    (dest/(name+".json")).write_text(json.dumps(doc,ensure_ascii=False))
    print("Completed",name,round(time.time()-start,1),"seconds",flush=True)

for name in queue:
    render(name)
