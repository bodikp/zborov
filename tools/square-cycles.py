"""Add study light through the unresolved nave openings before Cycles starts."""
from pathlib import Path
import bpy
from bpy.app.handlers import persistent
import runpy
import json
import os

job = Path(os.environ['SURVEY_OUTPUT']) / 'job.json'
registered = dict(json.loads(job.read_text())['views']) if os.environ.get('SQUARE_REGISTERED') else {}

@persistent
def light_nave(scene, *args):
    # Each comparison uses the uncropped source aspect, including portraits.
    views = registered
    if views:
        key = Path(scene.render.filepath).stem
        spec = views[key]
        scene.render.resolution_y = round(scene.render.resolution_x / spec['aspect'])
        from cycles_common import use_view
        use_view(scene.camera, spec, spec['aspect'])
    if bpy.data.objects.get('Clerestory 0'):
        return
    # The coloured panes have an opaque exterior. Supply approximate
    # inward radiance and local fill without opening the roof to the sky.
    glass = bpy.data.materials.get('leadedLight')
    if glass:
        tree = glass.node_tree
        bs = tree.nodes.get('Principled BSDF')
        tree.links.new(bs.inputs['Base Color'].links[0].from_socket, bs.inputs.get('Emission Color') or bs.inputs['Emission'])
        bs.inputs['Emission Strength'].default_value = 1.1
    daylight, warm = (.91, .96, 1.), (1., .74, .47)
    lights = [(x, 9.5 + (-1 if i % 2 else 1)*3.8, 12.7, 1120, daylight, 2.2)
              for i, x in enumerate([21, 28, 34, 42, 48, 55, 62, 69])]
    lights += [(x, 9.5, 6.9, 335, warm, 1.25) for x in [38.95, 52.3, 61.5]]
    lights += [(48.2, 19.4, -2.54, 85, warm, .85),
               (50.6, 16.8, -2.82, 32, daylight, .64), (50.6, 21.6, -2.82, 32, daylight, .64), (38.6, -3.15, 5.83, 62, daylight, .36), (18, 22, 37.5, 400, daylight, .82),
               (22, 23.8, 37.2, 340, warm, .72), (20, 9.5, 4, 245, warm, .94)]
    for i, (x, depth, height, energy, tint, radius) in enumerate(lights):
        lamp = bpy.data.lights.new('Reflected daylight', 'POINT')
        lamp.energy = energy
        lamp.color = tint
        lamp.shadow_soft_size = radius
        obj = bpy.data.objects.new('Clerestory '+str(i), lamp)
        scene.collection.objects.link(obj)
        obj.location = (x, depth, height)
    scene.render.image_settings.quality = 94

bpy.app.handlers.render_init.append(light_nave)
runpy.run_path(str(Path(__file__).with_name('survey-cycles.py')),run_name='__main__')
