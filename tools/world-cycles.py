"""Render a public survey model from the shared Three scene and camera."""
import os, sys, json
from pathlib import Path
import bpy
import numpy as np
from mathutils import Vector

root=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(root/'packages/renderer'))
from cycles_common import read_mesh, setup, use_view, surface_inputs
folder=root/'exports/world'
job=json.loads((folder/'world.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
setup(scene,.35)
scene.cycles.samples=int(os.environ.get('SAMPLES','12'))
scene.cycles.max_bounces=4
scene.cycles.use_denoising=False
scene.render.resolution_x=int(os.environ.get('WIDTH','1000'))
scene.render.resolution_y=round(scene.render.resolution_x/job['view']['aspect'])
scene.world=bpy.data.worlds.new('Sky')
scene.world.color=(.48,.55,.68)

def add(name,data):
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    return obj

cam=add('View',bpy.data.cameras.new('Camera'))
cam.data.clip_end=18000
cam.data.clip_start=.21
use_view(cam,job['view'],scene.render.resolution_x/scene.render.resolution_y)
scene.camera=cam
sun=add('Sun',bpy.data.lights.new('Sun','SUN'))
sun.data.energy=3.2
sun.data.angle=.046
sun.data.color=(1,.89,.73)
sun.rotation_euler=Vector((-320,200,-540)).to_track_quat('-Z','Y').to_euler()
change=np.array([[1,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1]],dtype='f')
cache={}
def material(g):
    key=(g['rough'],g['metal'],g['hill'])
    if key in cache:return cache[key]
    mat=bpy.data.materials.new('Survey')
    mat.use_nodes=True
    graph=mat.node_tree
    node=graph.nodes.new
    connect=graph.links.new
    bs=graph.nodes.get('Principled BSDF')
    surface_inputs(bs,*key[:2])
    paint=node('ShaderNodeVertexColor')
    paint.layer_name='Paint'
    result=paint.outputs['Color']
    if g['hill']:
        w,h=job['width'],job['height']
        mask=np.fromfile(folder/'road.bin',np.uint8).reshape(-1,1)/255.
        image=bpy.data.images.new('Roads',width=w,height=h,alpha=False,is_data=True)
        values=np.ones((w*h,4),dtype=np.float32)
        values[:,:3]=np.clip((mask-.1)/.66,0,1)
        image.pixels.foreach_set(values.ravel())
        image.update()
        texture=node('ShaderNodeTexImage')
        texture.image=image
        texture.extension='CLIP'
        mix=node('ShaderNodeMixRGB')
        connect(texture.outputs['Color'],mix.inputs[0])
        connect(result,mix.inputs[1])
        mix.inputs[2].default_value=(.32,.30,.28,1)
        result=mix.outputs[0]
    connect(result,bs.inputs['Base Color'])
    cache[key]=mat
    return mat

def add_group(g,f):
    n,k,m=g['n'],g['indices'],g['instances']
    positions,normal,uv,idx=read_mesh(f,n,'indexed',k)
    colors=np.fromfile(f,'<f4',n*3).reshape(n,3)
    instances=np.fromfile(f,'<f4',m*19).reshape(m,19)
    if not m:return
    matrices=change@instances[:,:16].reshape(m,4,4).transpose(0,2,1)@change.T
    coords=positions@matrices[:,:3,:3].transpose(0,2,1)+matrices[:,None,:3,3]
    index=(idx[None,:]+n*np.arange(m,dtype=np.int32)[:,None]).astype(np.int32).ravel()
    mesh=bpy.data.meshes.new('Faces')
    mesh.vertices.add(n*m)
    mesh.vertices.foreach_set('co',np.ascontiguousarray(coords,dtype='f').ravel())
    mesh.loops.add(k*m)
    mesh.loops.foreach_set('vertex_index',index)
    mesh.polygons.add(k*m//3)
    mesh.polygons.foreach_set('loop_start',np.arange(0,k*m,3,dtype=np.int32))
    mesh.update()
    rgba=np.ones((m,n,4),dtype='f')
    rgba[:,:,:3]=instances[:,None,16:19]*colors
    mesh.color_attributes.new(name='Paint',type='FLOAT_COLOR',domain='POINT').data.foreach_set('color',rgba.ravel())
    if g['hill']:mesh.uv_layers.new().data.foreach_set('uv',uv[index].ravel())
    mesh.materials.append(material(g))
    add('Survey mesh',mesh)

with (folder/'world.bin').open('rb') as f:
    for group in job['groups']:add_group(group,f)
    assert not f.read(1)
scene.render.image_settings.file_format='PNG'
scene.render.filepath=str(folder/('view-'+str(job['id'])+'.png'))
bpy.ops.render.render(write_still=True)

