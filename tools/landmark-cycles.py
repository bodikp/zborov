"""Render a parish study job. Use the same world coordinates, lens and roll as Photo Lab."""
import json, os, sys
from pathlib import Path
from math import cos, sin
import bpy, _cycles
import numpy as np

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'packages/renderer'))
from cycles_common import window_lights, setup, orient, world, use_view, denoise, output_guides

out = Path(sys.argv[sys.argv.index('--') + 1])
job = json.loads((out / 'study.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
setup(scene, 0)
scene.cycles.samples = int(os.getenv('SAMPLES', '32'))
scene.cycles.max_bounces = 6
scene.cycles.diffuse_bounces = 4
scene.cycles.sample_clamp_indirect = 6
scene.cycles.seed = 118
scene.cycles.use_denoising = bool(getattr(_cycles, 'with_openimagedenoise', False))
external = not scene.cycles.use_denoising and os.getenv('OIDN_LIBRARY')
scene.render.resolution_x = int(os.getenv('WIDTH', '960'))
scene.render.image_settings.file_format = 'PNG'
scene.render.use_persistent_data = True
neutral = os.getenv('NEUTRAL') == '1'
passes = os.getenv('PASSES') == '1'
layer = scene.view_layers[0]
if passes:
    for name in ('normal', 'z', 'diffuse_direct', 'diffuse_indirect', 'diffuse_color', 'glossy_direct'):
        setattr(layer, 'use_pass_' + name, True)
    layer.aovs.add().name = 'Roughness'


def add(name, data):
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    return obj


def shader(part):
    key = part['key']
    mat = bpy.data.materials.new(key)
    mat.use_nodes = True
    tree = mat.node_tree
    node, link = tree.nodes.new, tree.links.new
    bs = tree.nodes.get('Principled BSDF')
    bs.inputs['Metallic'].default_value = part['metal']
    bs.inputs['Roughness'].default_value = part['rough']
    tint = node('ShaderNodeVertexColor')
    tint.layer_name = 'Tint'
    color = tint.outputs[0]

    def tex(field):
        t = node('ShaderNodeTexImage')
        t.image = bpy.data.images.load(str(out / part[field]), check_existing=True)
        if field != 'map':
            t.image.colorspace_settings.name = 'Non-Color'
        return t.outputs[0]

    if part.get('map'):
        blend = node('ShaderNodeMixRGB')
        blend.blend_type = 'MULTIPLY'
        blend.inputs[0].default_value = 1
        link(color, blend.inputs[1])
        link(tex('map'), blend.inputs[2])
        color = blend.outputs[0]
    if part.get('marks'):
        # A local deposit follows the mapped wall in every view. Use the
        # actual exterior flags so this cannot migrate to the nave wall.
        mask = node('ShaderNodeAttribute')
        mask.attribute_name = 'Exposed'
        position = node('ShaderNodeNewGeometry').outputs['Position']

        def math_node(op, a, b):
            n = node('ShaderNodeMath')
            n.operation = op
            for socket, value in zip(n.inputs, (a, b)):
                if isinstance(value, (int, float)):
                    socket.default_value = value
                else:
                    link(value, socket)
            return n.outputs[0]

        fleck = node('ShaderNodeTexNoise')
        fleck.inputs['Scale'].default_value = 4.8
        fleck.inputs['Detail'].default_value = 5
        fleck.inputs['Roughness'].default_value = .72
        link(position, fleck.inputs['Vector'])
        broad = node('ShaderNodeTexNoise')
        broad.inputs['Scale'].default_value = 1.23
        broad.inputs['Detail'].default_value = 2.5
        link(position, broad.inputs['Vector'])
        noise = math_node('SUBTRACT', math_node('ADD', fleck.outputs['Fac'], broad.outputs['Fac']), .98)
        deposit = 0
        for mark in part['marks']:
            delta = node('ShaderNodeVectorMath')
            delta.operation = 'SUBTRACT'
            delta.inputs[1].default_value = world(mark['point'])
            link(position, delta.inputs[0])
            scale = node('ShaderNodeVectorMath')
            scale.operation = 'DIVIDE'
            scale.inputs[1].default_value = (mark['radius'], mark['radius'], mark['height'])
            link(delta.outputs[0], scale.inputs[0])
            length = node('ShaderNodeVectorMath')
            length.operation = 'LENGTH'
            link(scale.outputs[0], length.inputs[0])
            edge = math_node('SUBTRACT', 1, length.outputs['Value'])
            weight = math_node('MULTIPLY', math_node('MAXIMUM', edge, 0), mark['amount'])
            deposit = math_node('MAXIMUM', deposit, weight)
        # Constrain the modulation before mixing, including where the two
        # observed deposits meet. A negative multiplier can invert the lime.
        flecks = math_node('ADD', .48, math_node('MULTIPLY', 1.6, noise))
        strength = math_node('MAXIMUM', .08, math_node('MINIMUM', flecks, 1))
        amount = math_node('MINIMUM', .92, math_node('MULTIPLY', deposit, strength))
        mix = node('ShaderNodeMixRGB')
        mix.blend_type = 'MULTIPLY'
        mix.inputs[2].default_value = (.51, .49, .45, 1)
        link(math_node('MULTIPLY', amount, mask.outputs['Fac']), mix.inputs[0])
        link(color, mix.inputs[1])
        color = mix.outputs[0]
    if key == 'marble':
        # Match the live floor joint spacing in world metres.
        uv = node('ShaderNodeVectorRotate')
        uv.rotation_type = 'Z_AXIS'
        uv.inputs['Angle'].default_value = -.479
        link(node('ShaderNodeNewGeometry').outputs['Position'], uv.inputs['Vector'])
        tile = node('ShaderNodeTexBrick')
        tile.offset = 0
        tile.inputs['Scale'].default_value = 1
        tile.inputs['Brick Width'].default_value = 1/2.1
        tile.inputs['Row Height'].default_value = 1/2.1
        tile.inputs['Mortar Size'].default_value = .006
        tile.inputs['Mortar Smooth'].default_value = .8
        for socket, value in [('Color1', .89), ('Color2', 1), ('Mortar', .44)]:
            tile.inputs[socket].default_value = (value, value, value, 1)
        link(uv.outputs[0], tile.inputs[0])
        blend = node('ShaderNodeMixRGB')
        blend.blend_type = 'MULTIPLY'
        blend.inputs[0].default_value = 1
        link(color, blend.inputs[1])
        link(tile.outputs[0], blend.inputs[2])
        color = blend.outputs[0]
    if part.get('normal'):
        normal = node('ShaderNodeNormalMap')
        normal.inputs['Strength'].default_value = part['bump']
        link(tex('normal'), normal.inputs['Color'])
        link(normal.outputs[0], bs.inputs['Normal'])
    if part.get('orm'):
        split = node('ShaderNodeSeparateXYZ')
        link(tex('orm'), split.inputs[0])
        rough = node('ShaderNodeMath')
        rough.operation = 'MULTIPLY'
        rough.inputs[0].default_value = part['rough']
        link(split.outputs[1], rough.inputs[1])
        link(rough.outputs[0], bs.inputs['Roughness'])
    if passes:
        aov = node('ShaderNodeOutputAOV')
        aov.aov_name = 'Roughness'
        value = bs.inputs['Roughness']
        if value.is_linked:
            link(value.links[0].from_socket, aov.inputs['Color'])
        else:
            aov.inputs['Color'].default_value = (value.default_value,) * 3 + (1,)
    link(color, bs.inputs['Base Color'])
    if key == 'lumen':
        link(color, bs.inputs['Emission Color'])
        bs.inputs['Emission Strength'].default_value = 8
    elif key == 'glass' and part.get('opacity', 1) < 1:
        # Thin glass over the actual outer door, with no fictitious solid volume.
        mix = node('ShaderNodeMixShader')
        # Uncoated sheet, two interfaces. Sum the internal reflections
        # as 2F/(1+F) and transmit straight through the thin pane.
        fresnel = node('ShaderNodeFresnel')
        fresnel.inputs['IOR'].default_value = 1.51
        denom = node('ShaderNodeMath')
        denom.operation = 'ADD'
        denom.inputs[0].default_value = 1
        link(fresnel.outputs[0], denom.inputs[1])
        factor = node('ShaderNodeMath')
        factor.operation = 'MULTIPLY'
        factor.inputs[1].default_value = 2
        link(fresnel.outputs[0], factor.inputs[0])
        reflect = node('ShaderNodeMath')
        reflect.operation = 'DIVIDE'
        link(factor.outputs[0], reflect.inputs[0])
        link(denom.outputs[0], reflect.inputs[1])
        link(reflect.outputs[0], mix.inputs[0])
        through = node('ShaderNodeBsdfTransparent')
        through.inputs[0].default_value = (.942, .961, .953, 1)
        mirror = node('ShaderNodeBsdfAnisotropic')
        mirror.inputs['Roughness'].default_value = part['rough']
        link(through.outputs[0], mix.inputs[1])
        link(mirror.outputs[0], mix.inputs[2])
        link(mix.outputs[0], tree.nodes.get('Material Output').inputs['Surface'])
    return mat


movable = []
for part in job['meshes']:
    key = part['key']
    p = orient(np.array(part['position']).reshape(-1, 3))
    ids = np.array(part['triangles']).reshape(-1, 3)
    mesh = bpy.data.meshes.new(key)
    mesh.from_pydata(p.tolist(), [], ids.tolist())
    mesh.update()
    # Preserve the shared normals along swept metalwork and curved plaster.
    # The painter already splits vertices at every hard joint.
    if 'normals' in part:
        normals = orient(np.asarray(part['normals'], dtype='f').reshape(-1, 3))
        mesh.polygons.foreach_set('use_smooth', np.ones(len(ids), dtype=bool))
        mesh.normals_split_custom_set_from_vertices(normals.tolist())
    rgba = np.ones((len(p), 4), dtype='f')
    rgba[:, :3] = np.array(part['tint']).reshape(-1, 3)
    mesh.color_attributes.new(name='Tint', type='FLOAT_COLOR', domain='POINT').data.foreach_set('color', rgba.ravel())
    uv = np.array(part['uv'], dtype='f').reshape(-1, 2)
    mesh.uv_layers.new().data.foreach_set('uv', uv[ids].ravel())
    if 'exposed' in part:
        outside = mesh.attributes.new(name='Exposed', type='FLOAT', domain='POINT')
        outside.data.foreach_set('value', np.asarray(part['exposed'], dtype='f'))
    mesh.materials.append(shader(part))
    obj = add(key, mesh)
    movable.append((obj, part['role']))

cam = add('Registered camera', bpy.data.cameras.new('Parish'))
scene.camera = cam
scene.world = bpy.data.worlds.new('Sky')
scene.world.use_nodes = True
tree = scene.world.node_tree
bg = tree.nodes.get('Background')
if neutral:
    bg.inputs[0].default_value = (.85, .91, 1, 1)
    bg.inputs[1].default_value = 1.35
else:
    sky = tree.nodes.new('ShaderNodeTexEnvironment')
    sky.image = bpy.data.images.load(str(out / 'sky.png'))
    tree.links.new(sky.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = 1.24
ground = bpy.data.meshes.new('Parish grade')
ground.from_pydata(orient(np.array(job['grade']['points'])).tolist(), [],
                   np.array(job['grade']['indices']).reshape(-1, 3).tolist())
ground.update()
add('Ground', ground)
grass = bpy.data.materials.new('Ground bounce')
grass.diffuse_color = (.13, .162, .076, 1)
ground.materials.append(grass)
sun = add('Sun', bpy.data.lights.new('Day', 'SUN'))
a = job['rotation']
direction = world((22*cos(a)+42*sin(a), 40, 42*cos(a)-22*sin(a)))
sun.rotation_euler = (-direction).to_track_quat('-Z', 'Y').to_euler()
sun.data.energy = 0 if neutral else 5.32
sun.data.angle = .021
sun.data.color = (1, .961, .904)
if not neutral:
    window_lights(add, job['lights'], hide_reflections=True)
for view in job['views']:
    name, camera = view['id'], view['camera']
    use_view(cam, camera, camera['aspect'])
    for obj, role in movable:
        obj.hide_render = not view[role]
    scene.render.resolution_y = round(scene.render.resolution_x / camera['aspect'])
    scene.view_settings.exposure = 1.19 if view['interior'] else .37
    scene.render.filepath = str(out / (name + '.png'))
    if external:
        output_guides(scene, name, out)
    bpy.ops.render.render(write_still=True)
    if passes:
        scene.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'
        bpy.data.images['Render Result'].save_render(str(out / (name + '.exr')), scene=scene)
        scene.render.image_settings.file_format = 'PNG'
    if external:
        denoise(scene, name, out)
