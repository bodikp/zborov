"""Bake soft diffuse light in the isolated buildings, using the household receiver method."""
from pathlib import Path
from math import sin, cos
import sys, json, os, bpy
import numpy as np

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root/'packages/renderer'))
from cycles_common import setup, orient, world


def bake(job):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    setup(scene, 0)
    scene.cycles.samples = int(os.getenv('BAKE_SAMPLES', '64'))
    scene.cycles.use_denoising = False
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.max_bounces = scene.cycles.diffuse_bounces = 4
    scene.cycles.sample_clamp_indirect = 3
    scene.cycles.seed = 118
    size = job['resolution']
    church = job['id'] == 'sophia'

    def add(name, data):
        obj = bpy.data.objects.new(name, data)
        scene.collection.objects.link(obj)
        return obj

    # Uniform overcast vault. The runtime adds a separate directional key.
    scene.world = bpy.data.worlds.new('Overcast')
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get('Background')
    bg.inputs[0].default_value = (.88, .94, 1, 1)
    bg.inputs[1].default_value = 1.35
    bpy.ops.mesh.primitive_plane_add(size=180, location=(0, 0, -.022))
    grass = bpy.data.materials.new('Ground bounce')
    grass.diffuse_color = (.14, .16, .074, 1)
    bpy.context.object.data.materials.append(grass)

    # Ceiling and sconce positions are in each hall's interior frame.
    a, scale = job['angle'], job['scale']
    def lamp(x, y, z, watts, radius, color):
        if job['id'] == 'manor':
            x, z = -z, x+5.23
        lamp = add('Practical', bpy.data.lights.new('Light', 'POINT'))
        lamp.location = world([(x*cos(a)+z*sin(a))/scale, y, (z*cos(a)-x*sin(a))/scale])
        lamp.data.color = color
        lamp.data.energy = watts
        lamp.data.shadow_soft_size = radius

    for sign in (-1, 1):
        if church:
            for z in (5.85, 1.02, -3.81):
                lamp(3.12*sign, 4.34, z, 21, .27, (1, .64, .29))
            lamp(1.9*sign, 7.4, -12.3, 110, 1.1, (.5, .75, 1))
        elif job['id'] == 'manor':
            lamp(sign*1.83, 3.45, 4.75, 132, .54, (1, .69, .35))
    if job['id'] == 'manor':
        lamp(0, 2.12, 8.14, 72, .91, (.71, .79, 1))

    elif job['id'] == 'margaret':
        # Indirect daylight from the aisles and high sanctuary openings.
        # The chandelier in LM-154 is unlit. Camera flash stays out of the bake.
        for side in (-1, 1):
            lamp(2.17*side, 5.97, -25.51, 132, 1.17, (.76, .88, 1))
        lamp(-4.05, 4.48, -17.6, 248, 1.11, (.94, .96, 1))
        lamp(4.12, 3.32, -9.2, 425, .74, (1, .79, .48))
        lamp(.6, 3.82, -12.2, 96, 1.09, (1, .87, .71))
    elif job['id'] == 'chapel':
        for side in (-1, 1):
            lamp(2.78*side, 3.23, 0, 21, .44, (.79, .89, 1))

    positions, coords = [], []
    for part in job['meshes']:
        p = orient(np.array(part['position']).reshape(-1, 3) - job['origin'])
        ids = np.array(part['triangles']).reshape(-1, 3)
        uv = np.array(part['uv']).reshape(-1, 2)
        active = uv[ids[:, 0], 0] > 0
        positions.append(p[ids[active]])
        coords.append(uv[ids[active]])
        mesh = bpy.data.meshes.new(part['type'])
        mesh.from_pydata(p.tolist(), [], ids.tolist())
        mesh.update()
        add(part['type'], mesh)
        rgba = np.ones((len(p), 4), dtype='f')
        rgb = np.array(part['color']).reshape(-1, 3)
        luminous = part['type'] == 'lumen'
        if luminous:
            day = rgb[:, 2] > rgb[:, 0]*.82
            rgb[day] = [2.2, 3.65, 5.45]
            rgb[~day] = [6, 3.3, 1.41]
        rgba[:, :3] = rgb if luminous else np.minimum(.83, rgb)
        mesh.color_attributes.new(name='Tint', type='FLOAT_COLOR', domain='POINT').data.foreach_set('color', rgba.ravel())
        mat = bpy.data.materials.new(part['type'])
        mat.use_nodes = True
        tree = mat.node_tree
        tint = tree.nodes.new('ShaderNodeVertexColor')
        tint.layer_name = 'Tint'
        shader = tree.nodes.new('ShaderNodeEmission' if luminous else 'ShaderNodeBsdfDiffuse')
        tree.links.new(tint.outputs[0], shader.inputs[0])
        tree.links.new(shader.outputs[0], tree.nodes.get('Material Output').inputs[0])
        mesh.materials.append(mat)

    # Receiver faces are invisible to all bounced and shadow rays.
    tri = np.concatenate(positions)
    norm = np.cross(tri[:, 1]-tri[:, 0], tri[:, 2]-tri[:, 0])
    norm /= np.linalg.norm(norm, axis=1)[:, None]+1e-20
    tri += .0008*norm[:, None, :]
    receiver = bpy.data.meshes.new('Receiver')
    receiver.from_pydata(tri.reshape(-1, 3).tolist(), [], np.arange(len(tri)*3).reshape(-1, 3).tolist())
    receiver.update()
    # Leave a one-pixel guard around the receivers for filtering below.
    uv = np.concatenate(coords).astype('f')
    receiver.uv_layers.new().data.foreach_set('uv', uv.ravel())
    obj = add('Receiver', receiver)
    for kind in ('diffuse', 'glossy', 'transmission', 'volume_scatter', 'shadow'):
        setattr(obj, 'visible_'+kind, False)
    mat = bpy.data.materials.new('Diffuse transfer')
    mat.use_nodes = True
    tree = mat.node_tree
    bsdf = tree.nodes.new('ShaderNodeBsdfDiffuse')
    bsdf.inputs[0].default_value = (1, 1, 1, 1)
    tree.links.new(bsdf.outputs[0], tree.nodes.get('Material Output').inputs[0])
    im = bpy.data.images.new('Radiance', size, size, float_buffer=True)
    im.colorspace_settings.name = 'Non-Color'
    tex = tree.nodes.new('ShaderNodeTexImage')
    tex.image = im
    tree.nodes.active = tex
    receiver.materials.append(mat)
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    scene.render.bake.target = 'IMAGE_TEXTURES'
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT','INDIRECT'}, margin=0, use_clear=True)
    raw = np.empty((size, size, 4), np.float32)
    im.pixels.foreach_get(raw.ravel())
    rgb = raw[:, :, :3].copy()
    if not np.isfinite(rgb).all() or (rgb > .04).mean() < .04:
        raise RuntimeError('Invalid light bake')
    # Filter inside each chart. Replicate borders, including on narrow timbers.
    for x, y, w, h in job['boxes']:
        region = rgb[y:y+h, x:x+w]
        interior = region[1:-1, 1:-1]
        for axis in (0, 1)*4:
            v = np.pad(interior, [(int(i == axis),)*2 for i in range(3)], mode='edge')
            interior[:] = (2*interior+np.take(v, range(v.shape[axis]-2), axis=axis)
                           +np.take(v, range(2, v.shape[axis]), axis=axis))*.25
        region[:] = np.pad(interior, ((1, 1), (1, 1), (0, 0)), mode='edge')
    print(job['id'], 'irradiance', np.percentile(rgb, [25, 50, 75, 95, 99]), flush=True)
    # Same encoding as household daylight. Store the bottom row first, flipY=false.
    rows = np.round(np.sqrt(np.clip(rgb, 0, 4))*127.5).astype('uint8')
    out = root/'exports/landmarks'/(job['id']+'-'+job['signature']+'.rgb')
    rows.tofile(out)


for name in sys.argv[sys.argv.index('--')+1:] or ['manor', 'sophia', 'margaret', 'chapel']:
    bake(json.loads((root/'exports/landmarks'/(name+'.json')).read_text()))
