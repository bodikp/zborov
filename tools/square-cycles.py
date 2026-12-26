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
    for i,x in enumerate([20,27,34,41,48,55,62,69]):
        lamp = bpy.data.lights.new('Reflected daylight', 'POINT')
        lamp.energy = 1480
        lamp.color = (1.0,.88,.71)
        lamp.shadow_soft_size = 2.4
        obj = bpy.data.objects.new('Clerestory '+str(i), lamp)
        scene.collection.objects.link(obj)
        obj.location = (x, 9.5 + (-1 if i % 2 else 1)*2, 11.2)
    scene.render.image_settings.quality = 94

bpy.app.handlers.render_init.append(light_nave)
runpy.run_path(str(Path(__file__).with_name('survey-cycles.py')),run_name='__main__')
