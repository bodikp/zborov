"""Render the fully refined street and original per-leaf instances at all camera stops."""
import os, sys, json, bpy, _cycles
from pathlib import Path
from mathutils import Vector
import numpy as np

root = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'packages/renderer'))
from cycles_common import setup, use_view, orient
out = root/'exports/g8'
maps = root/'dist/g8'
job = json.loads((out/'scene.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
setup(scene, .12)
scene.cycles.samples = int(os.getenv('SAMPLES', '24'))
scene.cycles.use_denoising = bool(getattr(_cycles,'with_openimagedenoise',False))
scene.cycles.max_bounces = 3
scene.cycles.transparent_max_bounces = 16
scene.cycles.sample_clamp_indirect = 3
scene.cycles.seed = 128
scene.render.use_persistent_data = True
scene.render.resolution_x = int(os.getenv('WIDTH','1200'))
scene.render.resolution_y = round(scene.render.resolution_x/1.6)
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=95

def add(name,data):
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    return obj

cam=add('Duklianska',bpy.data.cameras.new('SV'))
cam.data.clip_end=600
scene.camera=cam
sun=add('Late morning',bpy.data.lights.new('Day','SUN'))
sun.data.energy=5.2
sun.data.angle=.045
sun.data.color=(1,.915,.78)
sun.rotation_euler=Vector((-.72,.31,-.84)).to_track_quat('-Z','Y').to_euler()
scene.world=bpy.data.worlds.new('Sky')
scene.world.use_nodes=True
graph=scene.world.node_tree
sky=graph.nodes.new('ShaderNodeTexEnvironment')
sky.image=bpy.data.images.load(str(maps/'sky.jpg'))
bg=graph.nodes.get('Background')
bg.inputs['Strength'].default_value=1.18
graph.links.new(sky.outputs[0],bg.inputs['Color'])

cache={}
def material(key, form):
    if form and key in ('leaf','wood'):
        ident=form+key
        if ident in cache:return cache[ident]
        m=material(key,None).copy()
        graph=m.node_tree
        bs=graph.nodes.get('Principled BSDF')
        t=graph.nodes.new('ShaderNodeTexImage')
        t.image=bpy.data.images.load(str(maps.parent/'orchard'/(form+('-blade.webp' if key=='leaf' else '-bark.webp'))))
        blend=graph.nodes.new('ShaderNodeMixRGB')
        blend.blend_type='MULTIPLY'
        blend.inputs[0].default_value=1
        graph.links.new(next(z for z in graph.nodes if z.type=='VERTEX_COLOR').outputs[0],blend.inputs[1])
        graph.links.new(t.outputs[0],blend.inputs[2])
        graph.links.new(blend.outputs[0],bs.inputs['Base Color'])
        if key=='leaf':graph.links.new(blend.outputs[0],bs.inputs['Emission Color'])
        cache[ident]=m
        return m
    if key in cache:return cache[key]
    mat=bpy.data.materials.new(key)
    mat.use_nodes=True
    graph=mat.node_tree
    node,link=graph.nodes.new,graph.links.new
    bs=graph.nodes.get('Principled BSDF')
    meta=job['meta'][key]
    bs.inputs['Metallic'].default_value=meta.get('metalness',0)
    bs.inputs['Roughness'].default_value=.78
    paint=node('ShaderNodeVertexColor')
    paint.layer_name='Tint'
    color=paint.outputs[0]
    def texture(file,data=False):
        t=node('ShaderNodeTexImage')
        t.image=bpy.data.images.load(str(maps/file),check_existing=True)
        if data:t.image.colorspace_settings.name='Non-Color'
        return t
    if meta.get('mapped') or meta.get('cutout'):
        tile=texture(key+'-rgb.webp' if meta.get('mapped') else 'spray.png')
        blend=node('ShaderNodeMixRGB')
        blend.blend_type='MULTIPLY'
        blend.inputs[0].default_value=1
        link(color,blend.inputs[1])
        link(tile.outputs[0],blend.inputs[2])
        color=blend.outputs[0]
        if meta.get('mapped'):
            normal=node('ShaderNodeNormalMap')
            link(texture(key+'-normal.webp',True).outputs[0],normal.inputs['Color'])
            link(normal.outputs[0],bs.inputs['Normal'])
            split=node('ShaderNodeSeparateXYZ')
            link(texture(key+'-ormh.webp',True).outputs[0],split.inputs[0])
            link(split.outputs[1],bs.inputs['Roughness'])
        else:
            alpha=node('ShaderNodeMath')
            alpha.operation='GREATER_THAN'
            alpha.inputs[1].default_value=.4
            link(tile.outputs[1],alpha.inputs[0])
            link(alpha.outputs[0],bs.inputs['Alpha'])
    link(color,bs.inputs['Base Color'])
    if key in ('spray','leaf'):
        link(color,bs.inputs['Emission Color'])
        bs.inputs['Emission Strength'].default_value=.2
    cache[key]=mat
    return mat

def read(f,g):
    key,n,k=g['key'],g['count'],g['indices']
    a=np.fromfile(f,'<f4',n*8).reshape(n,8)
    ids=np.fromfile(f,'<i4',k)
    assert np.isfinite(a).all() and ids.max()<n
    mesh=bpy.data.meshes.new(key)
    mesh.vertices.add(n)
    mesh.vertices.foreach_set('co',orient(a[:,:3]).ravel())
    mesh.loops.add(k)
    mesh.loops.foreach_set('vertex_index',ids)
    mesh.polygons.add(k//3)
    mesh.polygons.foreach_set('loop_start',np.arange(0,k,3,dtype=np.int32))
    mesh.update()
    rgba=np.ones((n,4),dtype='f')
    rgba[:,:3]=a[:,5:8]
    mesh.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='POINT').data.foreach_set('color',rgba.ravel())
    if job['meta'][key] or g['form']:
        mesh.uv_layers.new().data.foreach_set('uv',a[ids,3:5].ravel())
    mesh.materials.append(material(key,g['form']))
    if not g['form']:
        add(key,mesh)
    else:
        for t in job['entries']:
            if g['form']==t['kind']:
                obj=add(g['form'],mesh)
                obj.location=(t['x'],-t['z'],t['y'])
                obj.scale=(t['scale'],)*3
                obj.rotation_euler.z=t['turn']

with (out/'scene.bin').open('rb') as f:
    for group in job['groups']:read(f,group)
    assert not f.read(1)
sample=os.getenv('G8_TEST')
for view in job['views']:
    if sample and str(view['id'])!=sample:continue
    use_view(cam,view,1.6)
    scene.render.filepath=str(out/('test.jpg' if sample else 'sv%d.jpg'%view['id']))
    bpy.ops.render.render(write_still=True)
if not sample:
    (out/'signature').write_text(job['signature'])
