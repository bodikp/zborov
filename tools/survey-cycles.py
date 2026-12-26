"""Render the same G24 and G25 meshes and cameras used by the Lab."""
import os, sys, json, bpy, _cycles
from pathlib import Path
from mathutils import Vector
import numpy as np

root = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'packages/renderer'))
from cycles_common import setup, use_view, orient, output_guides, denoise
out = root/os.getenv('SURVEY_OUTPUT','exports/survey')
job = json.loads((out/'job.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
setup(scene, .36)
detail=job["site"]=="snp"
scene.cycles.samples=int(os.getenv("SAMPLES",18 if detail else 9))
scene.cycles.use_denoising = bool(getattr(_cycles,'with_openimagedenoise',False))
scene.cycles.max_bounces = 3
scene.cycles.transparent_max_bounces = 16
scene.cycles.sample_clamp_indirect = 3
scene.cycles.seed = 128
scene.render.use_persistent_data = True
scene.render.resolution_x = int(os.getenv('WIDTH','1200' if detail else '840'))
scene.render.resolution_y = round(scene.render.resolution_x*.75)
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=95

def add(name,data):
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    return obj

cam=add('Study',bpy.data.cameras.new('SV'))
cam.data.clip_end=600
scene.camera=cam
sun=add('Late morning',bpy.data.lights.new('Day','SUN'))
sun.data.energy=5.2
sun.data.angle=.045
sun.data.color=(1,.915,.78)
sun.rotation_euler=Vector((-.26,-.81,-.94) if detail else (-.78,.72,-.92)).to_track_quat('-Z','Y').to_euler()
scene.world=bpy.data.worlds.new('Sky')
scene.world.use_nodes=True
graph=scene.world.node_tree
sky=graph.nodes.new('ShaderNodeTexEnvironment')
sky.image=bpy.data.images.load(str(out/'sky.jpg'))
bg=graph.nodes.get('Background')
bg.inputs['Strength'].default_value=1.58 if detail else 1.18
graph.links.new(sky.outputs[0],bg.inputs['Color'])

def material(g):
    mat=bpy.data.materials.new(g['key'])
    mat.use_nodes=True
    tree=mat.node_tree
    node,link=tree.nodes.new,tree.links.new
    bs=tree.nodes.get('Principled BSDF')
    bs.inputs['Metallic'].default_value=g['metalness']
    bs.inputs['Roughness'].default_value=g['roughness']
    bs.inputs['Alpha'].default_value=g.get('opacity',1)
    paint=node('ShaderNodeVertexColor')
    paint.layer_name='Tint'
    color=paint.outputs[0]
    def texture(name):
        t=node('ShaderNodeTexImage')
        t.image=bpy.data.images.load(str(out/g[name]),check_existing=True)
        if name!='color':t.image.colorspace_settings.name='Non-Color'
        return t.outputs[0]
    if g.get('color'):
        blend=node('ShaderNodeMixRGB')
        blend.blend_type='MULTIPLY'
        blend.inputs[0].default_value=1
        link(color,blend.inputs[1])
        link(texture('color'),blend.inputs[2])
        color=blend.outputs[0]
        normal=node('ShaderNodeNormalMap')
        normal.inputs['Strength'].default_value=g['bump']
        link(texture('normal'),normal.inputs['Color'])
        link(normal.outputs[0],bs.inputs['Normal'])
        split=node('ShaderNodeSeparateXYZ')
        link(texture('orm'),split.inputs[0])
        rough=node('ShaderNodeMath')
        rough.operation='MULTIPLY'
        rough.inputs[0].default_value=g['roughness']
        link(split.outputs[1],rough.inputs[1])
        link(rough.outputs[0],bs.inputs['Roughness'])
    link(color,bs.inputs['Base Color'])
    if g['key']=='Leaves':
        link(color,bs.inputs['Emission Color'])
        bs.inputs['Emission Strength'].default_value=.13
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
    if g.get('color'):
        mesh.uv_layers.new().data.foreach_set('uv',a[ids,3:5].ravel())
    mesh.materials.append(material(g))
    add(key,mesh)

with (out/'geometry.bin').open('rb') as f:
    for group in job['groups']:read(f,group)
    assert not f.read(1)

external=not scene.cycles.use_denoising and os.getenv('OIDN_LIBRARY')
for name,view in job['views']:
    use_view(cam,view,4/3)
    scene.view_settings.exposure=2.42 if name=='porch' else .38
    scene.render.filepath=str(out/(name+'.jpg'))
    if external:output_guides(scene,name,out)
    bpy.ops.render.render(write_still=True)
    if external:denoise(scene,name,out)
