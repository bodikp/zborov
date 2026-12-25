"""Render a public survey model from the shared Three scene and camera."""
import os, sys, json
from pathlib import Path
import bpy
import numpy as np
from mathutils import Vector

root=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(root/'packages/renderer'))
from cycles_common import read_mesh, setup, use_view, surface_inputs
study='--g7' in sys.argv
folder=root/('exports/g7' if study else 'exports/world')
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
if study:
    # Low afternoon sun and a single, directional sky for reflected light.
    scene.world.use_nodes=True
    skygraph=scene.world.node_tree
    sky=skygraph.nodes.new('ShaderNodeTexSky')
    sky.sky_type='NISHITA'
    sky.sun_disc=False
    sky.sun_elevation=.71
    sky.sun_rotation=2.4
    sky.air_density=1.17
    sky.dust_density=2.1
    bg=skygraph.nodes.get('Background')
    bg.inputs['Strength'].default_value=.22
    skygraph.links.new(sky.outputs[0],bg.inputs['Color'])
    sun.data.energy=3.65
    sun.data.angle=.091
    sun.rotation_euler=Vector((.7,.61,-.81) if job['id'].startswith('51103544') else (-.83,-.52,-.9)).to_track_quat('-Z','Y').to_euler()

cache={}
def material(g):
    kind=g.get('name','').split(' · ')[-1] if study else ''
    key=(g['rough'],g['metal'],g['hill'],kind)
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
    if study and job['detail']:
        co=node('ShaderNodeTexCoord').outputs['Object']
        def weather(t,scale,low,high):
            noise=node('ShaderNodeTexNoise')
            connect(co,noise.inputs['Vector'])
            noise.inputs['Scale'].default_value=scale
            noise.inputs['Detail'].default_value=4.
            r=node('ShaderNodeMapRange')
            connect(noise.outputs['Fac'],r.inputs['Value'])
            r.inputs['From Min'].default_value=.23
            r.inputs['From Max'].default_value=.77
            r.inputs['To Min'].default_value=low
            r.inputs['To Max'].default_value=high
            mix=node('ShaderNodeMixRGB')
            mix.blend_type='MULTIPLY'
            mix.inputs[0].default_value=1.
            connect(t,mix.inputs[1])
            connect(r.outputs[0],mix.inputs[2])
            return mix.outputs[0],noise.outputs['Fac']
        if kind=='glass':
            bs.inputs['Coat Weight'].default_value=.82
            bs.inputs['Coat Roughness'].default_value=.055
        elif kind not in ('Canopy','Blades','Paint'):
            ground=kind in ('Pavement','Meadow','Plinth and paving')
            result,fac=weather(result,.75 if ground else 1.2,.57 if ground else .76,1.24)
            if kind=='Meadow':result,fac=weather(result,9,.48,1.42)
            if kind=='wall' and job['id'].startswith('51103544'):
                result,fac=weather(result,3,.74,1.17)
                result,fac=weather(result,16,.82,1.21)
            result,fac=weather(result,63 if ground else 112,.46 if ground else .73,1.31)
            bump=node('ShaderNodeBump')
            bump.inputs['Distance'].default_value=.008 if ground else .002
            bump.inputs['Strength'].default_value=.54
            connect(fac,bump.inputs['Height'])
            if kind in ('ceramic','tile','slate','metal'):
                wave=node('ShaderNodeTexWave')
                wave.bands_direction='Z'
                wave.inputs['Scale'].default_value=2.7
                connect(co,wave.inputs[0])
                rows=node('ShaderNodeBump')
                rows.inputs['Strength'].default_value=.64
                rows.inputs['Distance'].default_value=.036
                connect(wave.outputs[0],rows.inputs['Height'])
                connect(rows.outputs[0],bump.inputs['Normal'])
                tiles=node('ShaderNodeMixRGB')
                tiles.blend_type='MULTIPLY'
                tiles.inputs[0].default_value=.35
                connect(result,tiles.inputs[1])
                connect(wave.outputs[0],tiles.inputs[2])
                result=tiles.outputs[0]
            connect(bump.outputs[0],bs.inputs['Normal'])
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
import _cycles
from cycles_common import output_guides,denoise
builtin=study and getattr(_cycles,'with_openimagedenoise',False)
external=study and not builtin and os.getenv('OIDN_LIBRARY')
if builtin:scene.cycles.use_denoising=True
if external:output_guides(scene,'guides',folder)
if __name__=='__main__':
    bpy.ops.render.render(write_still=True)
    if external:denoise(scene,'guides',folder)

