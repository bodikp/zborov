"""Render the same church.bin, maps, lights and camera records as church-view.js."""
import hashlib
import json
import os
from pathlib import Path
import sys

import bpy
import _cycles
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'packages/renderer'))
from cycles_common import denoise, orient, output_guides, setup, use_view, world

directory, *ids = sys.argv[sys.argv.index('--') + 1:]
out = Path(directory)
job = json.loads((out / 'scene.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
setup(scene, 0)
scene.cycles.samples = int(os.getenv('SAMPLES', '16'))
scene.cycles.max_bounces = 5
scene.cycles.diffuse_bounces = 3
scene.cycles.sample_clamp_indirect = 5
scene.cycles.seed = 118
scene.cycles.use_denoising = bool(getattr(_cycles, 'with_openimagedenoise', False))
external = not scene.cycles.use_denoising and os.getenv('OIDN_LIBRARY')
scene.render.use_persistent_data = True
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'


def add(name, data):
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    return obj


def material(part):
    mat = bpy.data.materials.new(part['name'])
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    connect = mat.node_tree.links.new
    bs = nodes.get('Principled BSDF').inputs
    bs['Metallic'].default_value = part['metal']
    bs['Roughness'].default_value = part['rough']
    bs['Alpha'].default_value = part['opacity']
    pigment = nodes.new('ShaderNodeAttribute')
    pigment.attribute_name = 'Pigment'
    base = pigment.outputs['Color']

    def texture(key, srgb=False):
        n = nodes.new('ShaderNodeTexImage')
        n.image = bpy.data.images.load(str(out / part[key]), check_existing=True)
        if not srgb:
            n.image.colorspace_settings.name = 'Non-Color'
        return n.outputs['Color']

    def multiply(a, b, amount=1.0):
        mix = nodes.new('ShaderNodeMixRGB')
        mix.blend_type = 'MULTIPLY'
        mix.inputs[0].default_value = amount
        connect(a, mix.inputs[1])
        connect(b, mix.inputs[2])
        return mix.outputs[0]

    # The Cycles image node in this Blender build aliases sub-pixel courses.
    # Fade the small-scale maps toward their mean linear reflectance as
    # the physical repeat becomes unresolved. Keep the painted vertex field.
    mean = {'patinatedSheet': (.078, .224, .197), 'clay': (.202, .043, .024),
            'graniteSetts': (.427, .406, .375)}.get(part['key']) if job['site'] == 'presov' else None
    if mean:
        far = nodes.new('ShaderNodeMapRange')
        far.inputs['From Min'].default_value = 8 if part['key'] == 'graniteSetts' else 14
        far.inputs['From Max'].default_value = 39 if part['key'] == 'graniteSetts' else 31
        far.inputs['To Max'].default_value = .55 if part['key'] == 'clay' else .88
        far.clamp = True
        connect(nodes.new('ShaderNodeCameraData').outputs['View Distance'], far.inputs[0])

    def filtered(source, average):
        if not mean:
            return source
        blend = nodes.new('ShaderNodeMixRGB')
        connect(far.outputs[0], blend.inputs[0])
        connect(source, blend.inputs[1])
        blend.inputs[2].default_value = (*average, 1)
        return blend.outputs[0]

    if part['map']:
        albedo = filtered(texture('map', True), mean)
        base = multiply(base, albedo)
    if part['packed']:
        split = nodes.new('ShaderNodeSeparateColor')
        connect(filtered(texture('packed'), (.97, .88, .5)), split.inputs[0])
        base = multiply(base, split.outputs[0], part['ao'])
        rough = nodes.new('ShaderNodeMath')
        rough.operation = 'MULTIPLY'
        rough.inputs[1].default_value = part['rough']
        connect(split.outputs[1], rough.inputs[0])
        if 'inner leaves · glass' not in part['name']:
            connect(rough.outputs[0], bs['Roughness'])
    if part['normal'] and 'inner leaves · glass' not in part['name']:
        n = nodes.new('ShaderNodeNormalMap')
        n.inputs['Strength'].default_value = part['bump']
        connect(filtered(texture('normal'), (.5, .5, 1)), n.inputs['Color'])
        connect(n.outputs[0], bs['Normal'])
    if 'inner leaves · glass' in part['name']:
        # Thin glazed leaves. Mix the reflected nave with the view beyond.
        bs['Base Color'].default_value = (.49, .47, .45, 1)
        bs['Metallic'].default_value = 1
        bs['Roughness'].default_value = .005
    else:
        connect(base, bs['Base Color'])
    if any(part['glow']):
        bs['Emission Color'].default_value = (*part['glow'], 1)
        if part['glowMap']:
            tint = nodes.new('ShaderNodeRGB').outputs[0]
            tint.default_value = (*part['glow'], 1)
            connect(multiply(albedo, tint), bs['Emission Color'])
            bs['Emission Strength'].default_value = 1
        else:
            bs['Emission Strength'].default_value = 1
    return mat


def mesh(stream, part):
    count = part['vertices']
    def read(channels):
        return np.fromfile(stream, '<f4', count * channels).reshape(count, channels)
    xyz = orient(read(3))
    read(3)  # Cycles uses face normals. WebGL smooths selected carvings.
    uv = read(2)
    rgba = np.ones((count, 4), dtype='f')
    rgba[:, :3] = read(3)
    idx = np.fromfile(stream, '<i4', part['indices'])
    data = bpy.data.meshes.new(part['name'])
    data.vertices.add(count)
    data.vertices.foreach_set('co', xyz.ravel())
    data.loops.add(len(idx))
    data.loops.foreach_set('vertex_index', idx)
    data.polygons.add(len(idx)//3)
    data.polygons.foreach_set('loop_start', np.arange(0, len(idx), 3, dtype=np.int32))
    data.update(calc_edges=True)
    data.uv_layers.new().data.foreach_set('uv', uv[idx].ravel())
    colours = data.color_attributes.new(name='Pigment', type='FLOAT_COLOR', domain='POINT')
    colours.data.foreach_set('color', rgba.ravel())
    data.materials.append(material(part))
    obj = add(part['name'], data)
    obj['role'] = part['role']


with open(out / 'church.bin', 'rb') as f:
    if hashlib.file_digest(f, 'sha256').hexdigest() != job['geometry']:
        raise ValueError('Changed scene data')
    f.seek(0)
    for part in job['parts']:
        mesh(f, part)
    if f.read(1):
        raise ValueError('Unconsumed mesh data')

scene.world = bpy.data.worlds.new('Daylight')
scene.world.use_nodes = True
tree = scene.world.node_tree
sky = tree.nodes.new('ShaderNodeTexEnvironment')
sky.image = bpy.data.images.load(str(out / 'sky.png'))
bg = tree.nodes.get('Background')
tree.links.new(sky.outputs[0], bg.inputs[0])
bg.inputs[1].default_value = 1.78
sun = add('Daylight', bpy.data.lights.new('Sun', 'SUN'))
sun.data.energy = 4.15
sun.data.angle = .035
sun.data.color = (1, .893, .739)
for i, light in enumerate(job['lights']):
    pane = add(f'Daylight {i}', bpy.data.lights.new('Window', 'AREA'))
    pane.location = world(light['at'])
    pane.rotation_euler = (world(light['target']) - pane.location).to_track_quat('-Z', 'Y').to_euler()
    pane.data.energy = light['power']
    pane.data.color = light['rgb']
    pane.data.size = light['size']
    if job['site'] == 'zborov':
        # Keep the proxy window lights out of the reflection in the vestibule.
        pane.visible_glossy = False
camera = add('Visitor', bpy.data.cameras.new('Visitor'))
scene.camera = camera
camera.data.clip_start = .025
camera.data.clip_end = 480
for name in ids or job['views']:
    key = name.removesuffix('-late')
    view = job['views'][key]
    direction = job['sun'] if key == name else [-.84, .36, -.61]
    sun.rotation_euler = (-world(direction)).to_track_quat('-Z', 'Y').to_euler()
    for obj in scene.objects:
        if 'role' in obj:
            obj.hide_render = obj['role'] not in view['roles']
    spec = view['camera']
    use_view(camera, spec, spec['aspect'])
    camera.data.shift_x = spec.get('shiftX', 0)
    scene.render.resolution_x = view['width']
    scene.render.resolution_y = view['height']
    scene.view_settings.exposure = 1.19 if view['inside'] else (.83 if job['site'] == 'kosice' else .35)
    scene.render.filepath = str(out / (name + '-cycles.png'))
    if external:
        output_guides(scene, name, out)
    bpy.ops.render.render(write_still=True)
    if external:
        denoise(scene, name, out)
