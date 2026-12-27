"""Render small transparent library thumbnails of the actual models with Blender 4.3."""
import sys
from pathlib import Path

import bpy
from mathutils import Vector

folder = Path(sys.argv[sys.argv.index('--')+1])
looks = {
    'man': ('short04','male_casualsuit05',1.75),
    'woman': ('ponytail01','female_elegantsuit01',1.604),
    'child': ('short02','male_casualsuit01',1.37),
    'dog': ('','',.61), 'cow': ('','',1.45), 'horse': ('','',2.04),
}
for key in sys.argv[sys.argv.index('--')+2:] or looks:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str((folder/(key+'.glb')).resolve()), import_pack_images=True)
    sc=bpy.context.scene
    hair,dress,h=looks[key]
    for o in list(sc.objects):
        if o.name.startswith(('Hair_', 'Outfit_', 'Cuffs_')):
            o.hide_render=o.name.split('_',1)[1] not in (hair,dress)
    sc.frame_set(20 if hair else 1)
    sc.render.engine='CYCLES'
    sc.cycles.use_denoising=False
    sc.cycles.samples=18
    sc.cycles.max_bounces=2
    sc.render.film_transparent=True
    sc.render.resolution_percentage=100
    sc.render.resolution_x=sc.render.resolution_y=192
    sc.world=bpy.data.worlds.new('Daylight')
    sc.world.color=(.65,.7,.75)
    bpy.ops.object.light_add(type='SUN', location=(-1,-2,3))
    light=bpy.context.object
    light.rotation_euler=(-light.location).to_track_quat('-Z','Y').to_euler()
    light.data.energy=2.7
    bpy.ops.object.camera_add()
    cam=sc.camera=bpy.context.object
    target=Vector((0,-.46 if key=='cow' else 0,h*(.812 if hair else .5)))
    cam.data.type='ORTHO'
    cam.data.ortho_scale=h*(.43 if hair else 1.95 if key=='cow' else 1.65)
    cam.location=target+Vector((1 if hair else 4,-4 if hair else -2,.3 if hair else 1))
    cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str((folder/(key+'.png')).resolve())
    bpy.ops.render.render(write_still=True)
