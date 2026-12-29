"""Cycles incident light basis. Run in Blender with render-vehicle-match arguments,
a fitted camera, --cutout and no denoiser. No photo or geometry dependencies at runtime.
"""
from pathlib import Path
import runpy
import json
import sys

import bpy
import numpy as np


def basis(h,w):
    # Unit partition on the northern hemisphere plus a single ground control.
    # Blender pixel rows start at the bottom. Longitude wraps at the seam.
    x = (np.arange(w,dtype=np.float32)+.5)*8/w
    y = np.clip(((np.arange(h,dtype=np.float32)+.5)/h-.5)*4+.65,0,2)
    yield np.broadcast_to(np.maximum(1-y[:,None],0),(h,w))
    for level in [1,2]:
        vertical = np.maximum(1-np.abs(y-level),0)
        for k in range(8):
            horizontal = np.maximum(1-np.abs((x-k+4)%8-4),0)
            yield vertical[:,None]*horizontal


def pixels(im):
    w,h = im.size
    rgba=np.empty((h,w,4),np.float32)
    im.pixels.foreach_get(rgba.ravel())
    return rgba


def bake(source,weights,dest):
    im=bpy.data.images.load(source)
    rgba=pixels(im)
    gains=np.array(json.loads(Path(weights).read_text()),np.float32)
    assert gains.shape==(17,3) and np.all((gains>=.19)&(gains<=4.01))
    light=np.zeros_like(rgba[:,:,:3])
    for m,g in zip(basis(*rgba.shape[:2]),gains):
        light+=m[...,None]*g
    rgba[:,:,:3]*=light
    im.pixels.foreach_set(rgba.ravel())
    im.filepath_raw=str(Path(dest).resolve())
    im.file_format='HDR'
    im.save()


def probe():
    renderer=Path(__file__).resolve().parents[1]/'render-vehicle-match.py'
    state=runpy.run_path(str(renderer))
    args,scene=state['args'],state['scene']
    assert args.cutout and not args.oidn and not args.region
    folder=args.output.parent
    env=next(n for n in scene.world.node_tree.nodes if n.type=='TEX_ENVIRONMENT')
    scene.render.use_persistent_data=True
    scene.render.resolution_percentage=30
    im=env.image
    im.scale(512,256)
    original=pixels(im)
    work=original.copy()
    # Record the actual display transform for inversion on neutral surfaces.
    ramp=bpy.data.images.new('Ramp',width=1024,height=4,float_buffer=True)
    grey=np.broadcast_to(np.exp2(np.linspace(-15,5,1024,dtype=np.float32))[None,:,None],(4,1024,4)).copy()
    grey[:,:,3]=1
    ramp.pixels.foreach_set(grey.ravel())
    ramp.save_render(str(folder/(args.camera+'-ramp.png')),scene=scene)
    scene.render.image_settings.file_format='OPEN_EXR'
    scene.render.image_settings.color_depth='32'
    for i,mask in enumerate(basis(256,512)):
        work[:,:,:3]=original[:,:,:3]*mask[:,:,None]
        im=bpy.data.images.new(f"Sector{i}",width=512,height=256,float_buffer=True)
        env.image=im
        im.pixels.foreach_set(work.ravel())
        im.update()
        im.update_tag()
        scene.render.filepath=str((folder/f'{args.camera}-{i}.exr').resolve())
        bpy.ops.render.render(write_still=True)
        result=bpy.data.images.load(scene.render.filepath)
        np.save(folder/f'{args.camera}-{i}.npy',pixels(result)[::-1,:,:3])
        bpy.data.images.remove(result)

if '--bake' in sys.argv:
    bake(*sys.argv[sys.argv.index('--bake')+1:])
else:
    probe()
