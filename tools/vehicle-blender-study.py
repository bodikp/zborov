"""blender -b -P tools/vehicle-blender-study.py -- models crops output.blend

Use the stationary Lab GLBs plus a boarding pose in models/boarding.glb.
Crops are the same licensed PNGs as the vehicle trace report. Never pack imhd.sk.
"""
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector
from bpy_extras.object_utils import world_to_camera_view

root = Path(__file__).resolve().parents[1]
args = sys.argv[sys.argv.index('--')+1:]
models, crops, output = [Path(x).resolve() for x in args[:3]]
evidence = root / 'evidence/collections'
collection = evidence / 'living-streets'
read = lambda path: json.loads(path.read_text())
sources = {s['id']: s for group in ('living-streets', 'transport')
           for s in read(evidence / group / 'sources.json')['sources']}
bpy.ops.wm.read_factory_settings(use_empty=True)
guide = bpy.data.texts.new('Study guide and credits')
guide.write("""Choose a scene and use camera view (Numpad 0). Hide overlays for a clean view.
Blue curves follow points read on the photograph. Hide the blue collection to
inspect the assembled mesh. Toggle reference images under Camera Data >
Background Images. Geometry is linked across views of the same pose.
The open bus is a separate pose. Three bus scans and the Flickr oblique remain external.
The camera and curves are construction aids. Use Coachwork.blend to edit cages.
Photographs are resized and where necessary cropped. Each is provided under
its indicated licence. Camera backgrounds and curves do not appear in renders.

""")
assets = {}
shots = read(collection / 'vehicle-traces.json')
if args[3:]:
    shots = [row for row in shots if row['key'] in args[3:]]
    if not shots:
        raise ValueError('No matching vehicle cameras')
for index, row in enumerate(shots):
    key, name = row['key'], row['camera']
    camfile = root / 'assets/object/vehicle' / key / 'cameras.json'
    if name.startswith('mont-'):
        camfile = collection / 'octavia-montelimar.json'
    elif name == 'hajik':
        camfile = collection / 'ro-hajik.json'
    elif name == 'palace':
        camfile = collection / 'victoria-palace.json'
    v = read(camfile)[name]
    w, h = row['size']
    assert (w,h,row['source']) == (v['width'],v['height'],v['source'])
    if index:
        bpy.ops.scene.new(type='EMPTY')
    scene = bpy.context.scene
    scene.name = f"{index+1:02}  {row['name']}"
    scene.render.resolution_x, scene.render.resolution_y = w,h
    scene.render.resolution_percentage = 100
    pose = 'boarding' if v.get('actions', {}).get('Doors') else key
    if pose not in assets:
        bpy.ops.import_scene.gltf(filepath=str(models / (pose+'.glb')))
        assets[pose] = list(scene.objects)
    else:
        for obj in assets[pose]:
            scene.collection.objects.link(obj)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.object.camera_add()
    camera = scene.camera = bpy.context.object
    camera.name = name
    x,y,z,yaw,pitch,fov,shift,roll = v['pose']
    a,b,r = map(math.radians, (yaw,pitch,roll))
    sa,ca,sb,cb = math.sin(a),math.cos(a),math.sin(b),math.cos(b)
    axes = Matrix([[ca,-sa,0],[-sa*sb,-ca*sb,cb],[sa*cb,ca*cb,sb]])
    rows = Matrix.Rotation(-r,3,'Z') @ axes
    camera.location = (x,-z,y)
    camera.rotation_euler = Matrix([rows[0],rows[1],-rows[2]]).transposed().to_euler()
    focal = h/(2*math.tan(math.radians(fov)/2))
    cx,cy = w*(.5+v.get('shiftX',0)),h*(.5+shift)
    cam = camera.data
    cam.sensor_fit = 'HORIZONTAL'
    cam.sensor_width = 36
    cam.lens = 36*focal/w
    cam.shift_x,cam.shift_y = .5-cx/w,(cy-h/2)/w
    source = sources[row['source']]
    guide.write(scene.name+'\n'+source['credit']+' · '+source['license']+'\n'+source['source']+'\n')
    if key != 'ro' and name != 'palace':
        image = bpy.data.images.load(str(crops / (key if key=='golf' else '') / (name+'.png')))
        assert tuple(image.size) == (w,h)
        image.pack()
        cam.show_background_images = True
        photo = cam.background_images.new()
        photo.image,photo.display_depth,photo.alpha = image,'FRONT',.43
        if source['license'].startswith('CC BY-SA'):
            version = {'CC BY-SA 3.0':'3.0', 'CC BY-SA 4.0':'4.0'}[source['license']]
            guide.write('https://creativecommons.org/licenses/by-sa/'+version+'/\n')
    guide.write('\n')
    bpy.context.view_layer.update()
    layer = bpy.data.collections.new('Blue photo marks · '+name)
    scene.collection.children.link(layer)
    for label,axis,marks in row['edges']:
        curve = bpy.data.curves.new(label,'CURVE')
        curve.dimensions = '3D'
        curve.bevel_depth = 1.3/focal
        trace = bpy.data.objects.new(label,curve)
        layer.objects.link(trace)
        trace.parent = camera
        trace.hide_render = True
        trace.hide_select = True
        trace.color = (.01,.22,.92,1)
        previous = None
        for u,t in marks:
            if previous is None or any(previous<=lo and u>=hi for lo,hi in row.get('hidden',{}).get(label,[])):
                section = curve.splines.new('POLY')
            else:
                section.points.add(1)
            p = Vector(((u-cx)/focal,(cy-t)/focal,-1))
            section.points[-1].co = (*p,1)
            check = world_to_camera_view(scene,camera,camera.matrix_world @ p)
            assert max(abs(check.x*w-u),abs((1-check.y)*h-t)) < .03
            previous = u
    bpy.ops.object.select_all(action='DESELECT')
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            space = area.spaces.active
            space.region_3d.view_perspective = 'CAMERA'
            space.shading.color_type = 'OBJECT'
            space.overlay.show_overlays = False
bpy.context.window.scene = bpy.data.scenes[0]
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(output),compress=True)
