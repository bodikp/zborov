"""Geometry, projection and color transforms for the Zborov Blender jobs."""
from math import radians, tan
import numpy as np
from mathutils import Vector

def world(p):
    return Vector((p[0],-p[2],p[1]))

def window_lights(add, lights, hide_reflections=False):
    import bpy
    for i, light in enumerate(lights):
        pane = add(f'Daylight {i}', bpy.data.lights.new('Window', 'AREA'))
        pane.location = world(light['at'])
        pane.rotation_euler = (world(light['target']) - pane.location).to_track_quat('-Z', 'Y').to_euler()
        pane.data.energy = light['power']
        pane.data.color = light['rgb']
        pane.data.size = light['size']
        if hide_reflections:
            # Keep the proxy window lights out of the reflection in the vestibule.
            pane.visible_glossy = False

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


import os, bpy
from pathlib import Path
def output_guides(s, name, base):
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

def denoise(s, name, base):
    width, height = s.render.resolution_x, s.render.resolution_y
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
    subprocess.run([os.environ.get("PYTHON","python3"), "-I", str(Path(__file__).resolve().parents[2]/"tools"/"cycles-oidn.py"),
                    prefix, str(width), str(height)],check=True)
    raw = np.fromfile(prefix+"-output.raw",dtype=np.float32)
    im = bpy.data.images.new(name, width, height, float_buffer=True)
    im.pixels.foreach_set(raw)
    im.save_render(s.render.filepath,scene=s)
    bpy.data.images.remove(im)
    for k in ("color","normal","albedo","output"):
        Path(prefix+"-"+k+".raw").unlink()
