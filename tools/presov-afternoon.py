"""Rerender the exported Hlavná geometry in afternoon light without replacing Lab plates."""
from pathlib import Path
import json
import os
import runpy
import shutil
import bpy
from bpy.app.handlers import persistent
from mathutils import Vector

root = Path(__file__).resolve().parents[1]
source = root / 'exports/presov'
dest = root / 'exports/presov-afternoon'
job = json.loads((source / 'job.json').read_text())
if job['site'] != 'presov':
    raise ValueError('Run npm run render:presov first')
dest.mkdir(exist_ok=True)
for name in ['job.json', 'geometry.bin', 'sky.jpg', *{g[k] for g in job['groups']
             for k in ('color', 'normal', 'orm') if g.get(k)}]:
    shutil.copyfile(source / name, dest / name)
os.environ['SURVEY_OUTPUT'] = str(dest)
os.environ.setdefault('WIDTH', '696')
os.environ.setdefault('SAMPLES', '4')


@persistent
def afternoon(scene, *_):
    # Opposite of the WebGL light position [-154,125,103], rotated to Z up.
    light = scene.objects['Late morning']
    light.rotation_euler = Vector((154, 103, -125)).to_track_quat('-Z', 'Y').to_euler()


bpy.app.handlers.render_init.append(afternoon)
runpy.run_path(str(Path(__file__).with_name('survey-cycles.py')), run_name='__main__')
