"""E06 · Direct the same D packet with photographic cameras and light.
Run from the repo root. All three-dimensional coordinates here are Three's.
"""
import json
import os
from pathlib import Path
import runpy
import sys

import bpy
from mathutils import Vector

folder, output = (Path(p).resolve() for p in sys.argv[-2:])
output.mkdir(parents=True, exist_ok=True)
# Import once through the existing adapter. It also renders a small framing
# proof and verifies the projection before any camera or light changes.
sys.argv[-1] = str(output / 'proof.png')
os.environ['SAMPLES'] = '6'
transfer = runpy.run_path('tools/render-transfer.py')
scene, camera = transfer['s'], transfer['camera']
world = transfer['world']
env = scene.world.node_tree.nodes['Background']
sun, = [s for s in scene.objects if s.type == 'LIGHT' and s.data.type == 'SUN']
sun0 = (sun.rotation_euler.copy(), sun.data.energy, tuple(sun.data.color), sun.data.angle)
view = transfer['view']
exposure = scene.view_settings.exposure
size = int(os.environ.get('SHOT_WIDTH', '1920'))
samples = int(os.environ.get('SHOT_SAMPLES', '96'))
scene.cycles.adaptive_threshold = .021
scene.cycles.max_bounces = 8
scene.cycles.diffuse_bounces = 4
scene.cycles.sample_clamp_indirect = 8
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.render.image_settings.color_depth = '16'

# Keep the same sun object, sky, UVs, BSDFs and geometry. All adjustments
# below are photographic. The warm key is motivated light, not a solar survey.
lights = {
    'day': None,
    'orchard': ((.96, .37, .08), 7., (1., .65, .36), .012, .76, .05),
    'amber': ((-.62, .35, .78), 5.5, (1., .67, .39), .012, .85, .05),
}
# Location, aim point, lens (mm on 36 mm), aperture, focus point, light.
front = (1015.0, -144.9, -1601.45)
shots = {
    'daylight': (None, None, None, 8., front, 'day'),
    'evening': ((1024.50, -146.92, -1584.23), (1015.7, -144.83, -1601.65), 32, 4., front, 'amber'),
    'street': ((1029.9, -146.74, -1589.94), (1017.78, -144.15, -1602.30), 34, 4., front, 'orchard'),
    'iron': ((1020.08, -146.86, -1593.07), (1014.2, -146.36, -1601.38), 38, 1.8, (1011.7, -146.2, -1601.4), 'amber'),
}

def take(name, preview=False):
    width = 768 if preview else size
    scene.cycles.samples = 8 if preview else samples
    scene.cycles.adaptive_min_samples = min(12, scene.cycles.samples)
    label = name + '-preview' if preview else name
    eye, target, focal, aperture, point, light = shots[name]
    scene.render.resolution_x = width
    scene.render.resolution_y = round(width * (5/8 if eye is None else 9/16))
    if eye is None:
        transfer['use_view'](camera, view, 1.6)
    else:
        camera.location = world(eye)
        camera.rotation_euler = (world(target) - world(eye)).to_track_quat('-Z', 'Y').to_euler()
        camera.data.lens = focal
        camera.data.shift_y = camera.data.shift_x = 0
    dof = camera.data.dof
    dof.use_dof = True
    dof.aperture_fstop = aperture
    dof.aperture_blades = 9
    axis = camera.rotation_euler.to_matrix() @ Vector((0, 0, -1))
    dof.focus_distance = (world(point) - camera.location).dot(axis)
    assert dof.focus_distance > 0
    sun.rotation_euler, sun.data.energy, sun.data.color, sun.data.angle = sun0
    strength, ev = 1., 0.
    if lights[light]:
        direction, sun.data.energy, sun.data.color, sun.data.angle, strength, ev = lights[light]
        sun.rotation_euler = (-world(direction)).to_track_quat('-Z', 'Y').to_euler()
    env.inputs['Strength'].default_value = strength
    scene.view_settings.exposure = exposure + ev
    scene.render.filepath = str(output / (label+'.png'))
    details = dict(shot=label, light=light, width=width, height=scene.render.resolution_y,
                   samples=scene.cycles.samples, lens=camera.data.lens, aperture=aperture, focus=dof.focus_distance,
                   exposure=scene.view_settings.exposure, triangles=transfer['count'])
    print('Plate', details, flush=True)
    bpy.ops.render.render(write_still=True)
    if transfer['external']:
        transfer['denoise'](scene, 'passes', folder)
    (output / (label+'.json')).write_text(json.dumps(details, indent=2))

for selected in filter(None, os.environ.get('PREVIEW', '').split(',')):
    take(selected, True)

for selected in os.environ.get('SHOTS', ','.join(shots)).split(','):
    take(selected)
