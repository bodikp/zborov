"""Offline Cycles pass for the Asset Lab. Invoke from the project root.
blender -b -t 8 --factory-startup --python-exit-code 1 -P tools/household-cycles.py -- H1A 01C room
"""
import bpy, _cycles
from mathutils import Vector
from pathlib import Path
from math import radians, tan, sqrt
import numpy as np
import sys, json, os, time
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'packages'/'renderer'))
from cycles_common import setup,world,use_view,read_mesh,surface_inputs

base = Path(os.environ.get("CYCLES_DIR", "exports/cycles")).resolve()
dest = base / "plates"
dest.mkdir(parents=True, exist_ok=True)
queue = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
light_only="--light" in queue or os.getenv("LIGHT_ONLY")=="1"
queue=[k for k in queue if k!="--light"]
if not queue:
    queue = json.loads((base / "queue.json").read_text())
width = int(os.environ.get("WIDTH", "960"))
height = width * 3 // 4
samples = int(os.environ.get("SAMPLES", "24"))
external = os.environ.get("OIDN_LIBRARY")
builtin = bool(getattr(_cycles, "with_openimagedenoise", False))
use_external = not builtin and bool(external)
if not (builtin or use_external or light_only):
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

def put(name, data, position=None, target=None):
    obj = bpy.data.objects.new(name,data)
    bpy.context.scene.collection.objects.link(obj)
    if position is not None:
        obj.location = position
    if target is not None:
        obj.rotation_euler = (target-obj.location).to_track_quat('-Z','Y').to_euler()
    return obj

def surface(g, room):
    def color(c):return (*c,1.)
    name = g["material"]
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    tree = mat.node_tree
    nodes, link = tree.nodes, tree.links.new
    bsdf = nodes.get('Principled BSDF')
    surface_inputs(bsdf,g['rough'],g['metal'],g['color'],g.get('emission'))
    if name == "glass":
        # Clear panes transmit daylight and stay transparent to shadow rays.
        trans = nodes.new("ShaderNodeBsdfTransparent")
        trans.inputs[0].default_value = (.975,.99,.983,1)
        mix = nodes.new("ShaderNodeMixShader")
        mix.inputs[0].default_value = .03 if room else .17
        if room and g.get("pane"):
            # Preserve the view outside and let daylight dominate exposure.
            glow=nodes.new("ShaderNodeEmission")
            glow.inputs[0].default_value=(.87,.947,1,1)
            glow.inputs[1].default_value=35
            path=nodes.new("ShaderNodeLightPath")
            sky=nodes.new("ShaderNodeMixShader")
            link(path.outputs["Is Camera Ray"],sky.inputs[0])
            link(bsdf.outputs[0],sky.inputs[1])
            link(glow.outputs[0],sky.inputs[2])
        link(trans.outputs[0],mix.inputs[1])
        link(sky.outputs[0] if room and g.get("pane") else bsdf.outputs[0],mix.inputs[2])
        link(mix.outputs[0],nodes.get("Material Output").inputs[0])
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
        noise.inputs["Detail"].default_value=4
        if tile:
            # Porous early wood, pitted metal and crazed gloss have distinct
            # specular responses. Small-scale finish follows the texture UV.
            rough=nodes.new("ShaderNodeMapRange")
            span=.14 if tile in ("metal.png","boards.png") else .085
            rough.inputs[1].default_value=.36
            rough.inputs[2].default_value=.97
            rough.inputs[3].default_value=min(.99,g['rough']+span)
            rough.inputs[4].default_value=max(.1,g['rough']-span*.6)
            link(tex.outputs[0],rough.inputs[0])
            link(rough.outputs[0],bsdf.inputs['Roughness'])
            if tile in ('boards.png','grain.png','reed.png'):
                weather=nodes.new("ShaderNodeTexNoise")
                weather.inputs['Scale'].default_value=2.3
                weather.inputs['Detail'].default_value=6
                link(coord.outputs['Object'],weather.inputs[0])
                wash=nodes.new("ShaderNodeMixRGB")
                wash.blend_type='MULTIPLY'
                wash.inputs[0].default_value=.46
                link(mult.outputs[0],wash.inputs[1])
                link(weather.outputs[0],wash.inputs[2])
                link(wash.outputs[0],bsdf.inputs['Base Color'])
        bump=nodes.new("ShaderNodeBump")
        bump.inputs['Strength'].default_value=.44
        bump.inputs['Distance'].default_value=.012 if name=="ground" else (
            .00016 if tile=='glazed.png' else .0026 if tile=='boards.png' else .0007 if tile=='cloth.png' else .003)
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
        if tile in ("cloth.png","homespun.png"):
            bsdf.inputs["Sheen Weight"].default_value=.22
    return mat

def geometry(doc, room):
    with (base/(doc["name"]+".bin")).open("rb") as file:
        for g in doc["groups"]:
            n,count=g["count"],g["indices"]
            v,normals,uv,idx=read_mesh(file,n,'indexed',count)
            m=bpy.data.meshes.new(g["material"])
            m.from_pydata(v.tolist(), [], idx.reshape(-1,3).tolist())
            m.update()
            m.uv_layers.new().data.foreach_set("uv",uv[idx].ravel())
            m.polygons.foreach_set('use_smooth',np.ones(count//3,dtype=bool))
            m.normals_split_custom_set_from_vertices(normals.tolist())
            m.materials.append(surface(g,room))
            put(g["material"],m)
        assert not file.read(1)

def sunlight(doc,s):
    """Indirect and direct diffuse light, uncoupled from the receiver albedo.

    Rays see all original batches. Only the unwrapped receiving faces are
    duplicated, invisible to illumination rays so that surfaces never double.
    """
    name=doc['name']
    info=doc['daylight']
    width,height=info['width'],info['height']
    if not (width and height and info['coverage']>.75):
        raise ValueError("Incomplete daylight charts: "+name)
    p=np.fromfile(base/(name+'.receivers'),dtype='<f4').reshape(-1,5)
    m=bpy.data.meshes.new("Receiver")
    xyz=np.stack([p[:,0],-p[:,2],p[:,1]],axis=1)
    # Lift each sample 0.8 mm off the matching source triangle. That avoids
    # coincident self-shadowing without peeking through thin boards.
    tri=xyz.reshape(-1,3,3)
    ns=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
    ns/=(np.linalg.norm(ns,axis=1)[:,None]+1e-20)
    tri[:]+=.0008*ns[:,None,:]
    m.from_pydata(xyz.tolist(),[],np.arange(len(p)).reshape(-1,3).tolist())
    m.update()
    m.uv_layers.new().data.foreach_set("uv",np.ascontiguousarray(p[:,3:]).ravel())
    obj=put("Daylight",m)
    for kind in ("diffuse","glossy","transmission","volume_scatter","shadow"):
        setattr(obj,"visible_"+kind,False)
    mat=bpy.data.materials.new("Receiver")
    mat.use_nodes=True
    tree=mat.node_tree
    bsdf=tree.nodes.new("ShaderNodeBsdfDiffuse")
    bsdf.inputs[0].default_value=(1,1,1,1)
    tree.links.new(bsdf.outputs[0],tree.nodes.get("Material Output").inputs[0])
    tex=tree.nodes.new("ShaderNodeTexImage")
    im=bpy.data.images.new("Radiance",width,height,float_buffer=True)
    im.colorspace_settings.name="Non-Color"
    tex.image=im
    tree.nodes.active=tex
    m.materials.append(mat)
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active=obj
    s.cycles.samples=int(os.getenv("BAKE_SAMPLES","12"))
    s.cycles.use_denoising=False
    s.cycles.use_adaptive_sampling=False
    s.render.bake.target='IMAGE_TEXTURES'
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=1,
                        margin_type='EXTEND',use_clear=True)
    raw=np.empty((height,width,4),np.float32)
    im.pixels.foreach_get(raw.ravel())
    rgb=raw[:,:,:3]
    if not np.isfinite(rgb).all() or (rgb>.04).mean()<.02:
        raise RuntimeError("Invalid bake "+name)
    print("Light",name,info,"percentiles",np.percentile(rgb,[25,50,75,95,99]),flush=True)
    # Store sqrt(linear / 4) losslessly. In-memory order starts with V=0.
    import zlib,struct
    def chunk(kind,data):
        return struct.pack(">I",len(data))+kind+data+struct.pack(">I",zlib.crc32(kind+data))
    # A one-pixel edge-aware filter stays inside the extended chart borders.
    # Keep hard edges between window light and the surrounding wall.
    for axis in (0,1):
        weighted=2*rgb
        total=2
        for delta in (-1,1):
            near=np.roll(rgb,delta,axis=axis)
            weight=1/(1+np.square((near-rgb)/(.08+.45*rgb)))
            weighted+=near*weight
            total=total+weight
        rgb=weighted/total
    rows=np.round(np.sqrt(np.clip(rgb,0,4))*127.5).astype('uint8')
    header=struct.pack(">IIBBBBB",width,height,8,2,0,0,0)
    body=b"".join(bytes([0])+r.tobytes() for r in rows)
    out=base/'light'
    out.mkdir(exist_ok=True)
    (out/(name+'.png')).write_bytes(bytes.fromhex("89504e470d0a1a0a")+chunk(b'IHDR',header)+
        chunk(b'IDAT',zlib.compress(body,5))+chunk(b'IEND',b''))
    (out/(name+'.json')).write_text(json.dumps(dict(**info,name=name,recipe=doc["recipe"],
        samples=s.cycles.samples,engine="BLENDER_CYCLES",version=bpy.app.version_string)))

def outlook():
    # Distant geometry for a sense of depth through the glazing. This is a
    # lighting study, independent of the georeferenced village.
    from math import sin, cos, tau
    from random import Random
    rand=Random(107)
    for i in range(4):
        verts,faces=[],[]
        n=400
        for j in range(n):
            a=j*tau/n
            r=22+i*17+2*sin(a*6)
            h=1.6+i*3.4+(1+i)*(.64*sin(4*a+i)+.28*sin(13*a)+.17*sin(41*a))
            verts.extend([(r*cos(a),r*sin(a),z) for z in [-2,h+rand.uniform(-.43,.43)]])
            k=2*j
            faces.append((k,k+1,(k+3)%(2*n),(k+2)%(2*n)))
        mesh=bpy.data.meshes.new("Slope")
        mesh.from_pydata(verts,[],faces)
        m=bpy.data.materials.new("Haze")
        m.diffuse_color=(.11+i*.07,.19+.06*i,.052+i*.1,1.)
        mesh.materials.append(m)
        put("Tree line",mesh)
    bpy.ops.mesh.primitive_plane_add(size=230,location=(0,0,-.04))
    turf=bpy.data.materials.new("Meadow")
    turf.diffuse_color=(.265,.31,.087,1)
    bpy.context.object.data.materials.append(turf)

def render(name):
    start=time.time()
    doc=json.loads((base/(name+'.json')).read_text())
    house=doc["house"]
    room=doc["shot"] in ("room","hearth")
    if light_only and (not house or not doc.get("daylight")):
        return
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene
    setup(s,.32 if not room else 1)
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
    s.world=bpy.data.worlds.new("Skylight")
    s.world.color=(.63,.74,.93) if house else (.42,.46,.52)
    if use_external and not light_only:output_guides(s,name)
    geometry(doc,room)
    if room:outlook()
    target=world(doc["target"])
    cam=put("Matched view",bpy.data.cameras.new("Lab lens"),world(doc["eye"]),target)
    s.camera=cam
    cam.data.clip_start=.001
    cam.data.clip_end=500
    use_view(cam,doc,width/height)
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
            centre=target.lerp(cam.location,.34)
            top=doc["roomCenter"][1]+2.28
            lamp('Window bounce',Vector((centre.x-.54,centre.y-.53,top)),target,17,2.28,(1,.95,.87))
            lamp('Ceiling bounce',cam.location+Vector((0,0,.56)),target,8,1.5,warm)
            # Diffuse sky incident through the window aperture. Place each
            # light just inside its glass, behind the interior frame.
            for x,y,z,axis,area in doc.get("windows",[]):
                p=world((x,y,z))
                inward=Vector()
                inward[axis]=1 if centre[axis]>p[axis] else -1
                lamp("Sky aperture",p+.04*inward,p+inward,area*92,
                     .77*sqrt(area),(.93,.953,1))
    else:
        for key,xyz,strength,size,col in [
                ("North window",(-1.8,-2.15,2.95),178,2.25,(1,.92,.796)),
                ("Bounce",(2.4,-.8,1.6),64,2.6,cool),
                ("Rim",(.35,2,1.74),143,1.44,(1,.845,.7))]:
            lamp(key,target+Vector(xyz)*radius,target,strength*radius**2,size*radius,col)
    if light_only and not room:
        origin=world(doc["roomCenter"])
        lamp("Ambient bounce",origin+Vector((0,0,2.06)),origin,58,2.3,(1,.94,.85))
    if light_only:
        sunlight(doc,s)
        print("Baked",name,round(time.time()-start,1),"seconds",flush=True)
        return
    bpy.ops.render.render(write_still=not use_external)
    if use_external:denoise(s,name)
    for k in ("groups","table"):
        doc.pop(k,None)
    doc.update(width=width,height=height,samples=samples,denoise=bool(use_external or builtin))
    (dest/(name+".json")).write_text(json.dumps(doc,ensure_ascii=False))
    print("Completed",name,round(time.time()-start,1),"seconds",flush=True)

for name in queue:
    render(name)
