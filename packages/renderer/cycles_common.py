"""Geometry, projection and color transforms for the Zborov Blender jobs."""
from math import radians, tan
import numpy as np
from mathutils import Vector

def world(p):
    return Vector((p[0],-p[2],p[1]))

def orient(a):
    return np.ascontiguousarray(a[..., [0,2,1]] * np.array([1,-1,1], dtype='f'), dtype='f')

def read_mesh(f, n, mode, indices=None):
    def read(count, channels, dtype='<f4'):
        a=np.fromfile(f,dtype=dtype,count=count*channels)
        if a.size!=count*channels: raise EOFError('Incomplete mesh stream')
        return a.reshape(count,channels)
    if mode=='quad':
        return (read(4*n,3).reshape(n,4,3),read(4*n,2).reshape(n,4,2),read(4*n,3).reshape(n,4,3))
    if mode!='indexed' or not indices or indices%3: raise ValueError('Invalid mesh layout')
    p,t,u=read(n,3),read(n,3),read(n,2)
    i=read(indices,1,'<u4').ravel()
    if i.max()>=n:raise ValueError('Mesh index out of range')
    return orient(p),orient(t),u,i

def use_view(cam, spec, aspect):
    if spec.get('pipeline','zborov/1')!='zborov/1':raise ValueError('Unknown view format')
    eye=world(spec['eye'])
    cam.location=eye
    camera=cam.data
    camera.sensor_fit='HORIZONTAL'
    camera.shift_y=spec.get('shift',0)/aspect
    if spec.get('span',0):
        camera.type='ORTHO'
        camera.ortho_scale=spec['span']
        cam.rotation_euler=(0,0,spec['yaw'])
    else:
        camera.type='PERSP'
        camera.lens=camera.sensor_width/(2*tan(radians(spec['fov'])/2)*aspect)
        cam.rotation_euler=(world(spec['target'])-eye).to_track_quat('-Z','Y').to_euler()
    if spec.get('roll'):cam.rotation_euler.rotate_axis('Z',radians(spec['roll']))

def setup(scene, exposure):
    scene.render.engine='CYCLES'
    scene.render.resolution_percentage=100
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.view_settings.exposure=exposure

def surface_inputs(bs, rough, metal=0, color=None, emission=None):
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=metal
    if color is not None:bs.inputs['Base Color'].default_value=(*color,1.)
    if emission and any(emission):
        bs.inputs['Emission Color'].default_value=(*emission,1.)
        bs.inputs['Emission Strength'].default_value=2

