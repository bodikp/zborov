"""Build a portable Cycles scene, reopen it and render from a second pose."""
import hashlib, json, os, runpy, sys
from pathlib import Path
import bpy
import _cycles

root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'packages/renderer'))
from cycles_common import use_view
out=root/'exports/pilots'
spec=json.loads((out/'camera.json').read_text())
kind=spec['kind']
name=spec['id']
if kind=='house':
    os.environ['CYCLES_DIR']=str(out/'house')
    adapter=runpy.run_path(str(root/'tools/household-cycles.py'))
    scene=adapter['render'](spec['key'],assemble_only=True)
elif kind=='street':
    # The street adapter builds every instance before filtering its view loop.
    # An unlisted test ID leaves the existing seven renders and signature alone.
    os.environ['G8_TEST']='assemble'
    scene=runpy.run_path(str(root/'tools/g8-cycles.py'))['scene']
else:
    scene=runpy.run_path(str(root/'tools/world-cycles.py'))['scene']

view=spec['view']
w=int(os.getenv('WIDTH','960'))
h=round(w/view['aspect'])
if abs(w/h-view['aspect'])>1e-6:raise ValueError('Choose a width compatible with the camera aspect')
scene.render.resolution_x=w
scene.render.resolution_y=h
scene.cycles.samples=int(os.getenv('SAMPLES','24'))
scene.cycles.use_denoising=bool(getattr(_cycles,'with_openimagedenoise',False))
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=95
original=scene.camera
original.name='Catalogue camera'
use_view(original,spec['original'],spec['original']['aspect'])
cam=original.copy()
cam.data=original.data.copy()
scene.collection.objects.link(cam)
cam.name='Review camera'
use_view(cam,view,w/h)
scene.camera=cam
scene['zborov_view']=json.dumps(view)
scene['zborov_source']=spec['signature']
scene.render.filepath='//'+name+'.jpg'
bpy.ops.file.pack_all()
if any(i.source=='FILE' and not i.packed_file for i in bpy.data.images):
    raise ValueError('Unpacked image in scene')
path=out/(name+'.blend')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(path))
scene=bpy.context.scene
if scene.camera.name!='Review camera' or scene['zborov_source']!=spec['signature']:
    raise ValueError('Wrong camera or scene after reload')
bpy.ops.render.render(write_still=True)
report=dict(spec,width=w,height=h,samples=scene.cycles.samples,engine=scene.render.engine,
            blender=bpy.app.version_string,meshes=len(bpy.data.meshes),
            objects=sum(o.type=='MESH' for o in scene.objects),
            lights=sum(o.type=='LIGHT' for o in scene.objects),
            jpeg=hashlib.sha256((out/(name+'.jpg')).read_bytes()).hexdigest())
(out/(name+'.json')).write_text(json.dumps(report,indent=2)+'\n')
