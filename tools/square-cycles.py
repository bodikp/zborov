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
    # Afternoon sun along Alžbetina. The visible sky keeps its
    # photographic exposure while the diffuse hemisphere fills recesses.
    if not bpy.data.objects.get('Clerestory 0'):
        from mathutils import Vector
        sun = bpy.data.objects['Late morning']
        sun.rotation_euler = Vector((.84, .44, -.86)).to_track_quat('-Z', 'Y').to_euler()
        sun.data.energy = 4.25
        sun.data.angle = .029
        graph = scene.world.node_tree
        light = graph.nodes.new('ShaderNodeLightPath')
        strength = graph.nodes.new('ShaderNodeMapRange')
        strength.inputs['To Min'].default_value = 2.05
        strength.inputs['To Max'].default_value = 1.04
        graph.links.new(light.outputs['Is Camera Ray'], strength.inputs[0])
        graph.links.new(strength.outputs[0], graph.nodes['Background'].inputs['Strength'])
    if bpy.data.objects.get('Clerestory 0'):
        return
    # The coloured panes have an opaque exterior. Supply approximate
    # inward radiance and local fill without opening the roof to the sky.
    for finish, strength in [('leadedLight', 1.1), ('paintedLight', 2.95), ('heraldicLight', 1.6)]:
        glass = bpy.data.materials.get(finish)
        if not glass:
            continue
        tree = glass.node_tree
        bs = tree.nodes.get('Principled BSDF')
        tree.links.new(bs.inputs['Base Color'].links[0].from_socket, bs.inputs.get('Emission Color') or bs.inputs['Emission'])
        bs.inputs['Emission Strength'].default_value = strength
    daylight, warm = (.91, .96, 1.), (1., .74, .47)
    # Keep the fill sphere inside the tapering east end, behind the glass.
    lights = [(x, 9.5 + (-1 if i % 2 else 1)*3.8, 12.7, 554, daylight, .52 if x == 69 else 2.2)
              for i, x in enumerate([21, 28, 34, 42, 48, 55, 62, 69])]
    # Soft pools above and below the two tiers. Keep the fill off the
    # suspended oval and on the side from which the window light enters.
    lights += [(38.95, 9.5, 6.96, 277, warm, 1.25), (38.95, 9.5, 3.89, 58, warm, .89),
               (52.3, 6.3, 9.6, 263, warm, 1.25), (61.5, 9.5, 6.9, 335, warm, 1.25)]
    lights += [(48.2, 19.4, -2.54, 85, warm, .85),
               (50.6, 16.8, -2.82, 32, daylight, .64), (50.6, 21.6, -2.82, 32, daylight, .64), (38.6, -3.15, 5.83, 62, daylight, .36), (18, 22, 37.5, 400, daylight, .82),
               (22, 23.8, 37.2, 340, warm, .72), (22.36, 9.5, 3.915, 46, warm, .32)]
    for i, (x, depth, height, energy, tint, radius) in enumerate(lights):
        lamp = bpy.data.lights.new('Reflected daylight', 'POINT')
        lamp.energy = energy
        lamp.color = tint
        lamp.shadow_soft_size = radius
        obj = bpy.data.objects.new('Clerestory '+str(i), lamp)
        scene.collection.objects.link(obj)
        obj.location = (x, depth, height)
    # The shell is still opaque. Approximate broad inward daylight from
    # the lit clerestory bays. Keep the three blind north panels dark.
    from mathutils import Vector
    openings = [(x, 5.04, 16.8, 318, 2.13, 4.31) for x in (26.3, 30.9, 47.067, 52.8, 58.533)]
    openings += [(x, 13.96, 16.8, 245, 2.13, 4.31) for x in (26.3, 30.9)]
    # A tilted eight-metre rectangle projects its bottom corners through
    # the polygonal choir. Follow each facet's inward normal in plan.
    choir = {(71.28, 11.79): (-.69, -.724), (72.22, 9.5): (-1, 0),
             (71.28, 7.21): (-.69, .724), (68.42, 5.81): (-.339, .941),
             (65.45, 5.1): (0, 1)}
    openings += [(x, y, 13.6, 209, 1.38, 8.72) for x, y in choir]
    for i, (x, y, z, power, width, height) in enumerate(openings):
        lamp = bpy.data.lights.new('High window', 'AREA')
        lamp.shape = 'RECTANGLE'
        lamp.size, lamp.size_y = width, height
        lamp.energy, lamp.color = power, daylight
        obj = bpy.data.objects.new('Window '+str(i), lamp)
        scene.collection.objects.link(obj)
        obj.location = (x, y, z)
        if (x, y) in choir:
            dx, dy = choir[x, y]
            target = Vector((x + dx, y + dy, z))
        else:
            target = Vector((x, 9.5, z - 1.6))
        obj.rotation_euler = (target - obj.location).to_track_quat('-Z', 'Y').to_euler()
    scene.render.image_settings.quality = 94

bpy.app.handlers.render_init.append(light_nave)
runpy.run_path(str(Path(__file__).with_name('survey-cycles.py')),run_name='__main__')
