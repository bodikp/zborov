"""Render the live scene export with physical material inputs in Cycles."""
import bpy
import sys
import os
import json
from pathlib import Path
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'packages/renderer'))
from cycles_common import use_view, orient, world, setup, surface_inputs, output_guides, denoise

folder, destination = map(Path, sys.argv[-2:])
job = json.loads((folder/'scene.json').read_text())
view = job['view']
width, height = job['size']
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
setup(s, float(np.log2(job['exposure'])))
s.render.resolution_x, s.render.resolution_y = width, height
s.cycles.samples = int(os.environ.get('SAMPLES', 16))
s.cycles.max_bounces, s.cycles.diffuse_bounces, s.cycles.transparent_max_bounces = 5, 3, 64 if any(g.get("atlas") for g in job["groups"]) else 12
s.cycles.use_adaptive_sampling = True
s.cycles.adaptive_threshold = .025
external = bool(os.getenv('OIDN_LIBRARY'))
s.cycles.use_denoising = not external


def add(name, data):
    obj = bpy.data.objects.new(name, data)
    s.collection.objects.link(obj)
    return obj


camera = s.camera = add('Camera', bpy.data.cameras.new('View'))
use_view(camera, view, width/height)
camera.data.shift_x = -view.get('shiftX', 0.)
camera.data.clip_end, camera.data.clip_start = 18000, .048
bpy.context.view_layer.update()
inverse = np.array(view['inverse']).reshape(4, 4).T
projection = np.array(view['projection']).reshape(4, 4).T
errors = []
for dist in (5, 20, 200):
    for x in (-.8, 0, .8):
        for y in (-.8, 0, .8):
            p = np.linalg.inv(inverse) @ [(x+projection[0, 2])*dist/projection[0, 0],
                                          (y+projection[1, 2])*dist/projection[1, 1], -dist, 1.]
            u, v, _ = world_to_camera_view(s, camera, world(p))
            errors.append(np.hypot((u-(x+1)/2)*width, (v-(y+1)/2)*height))
assert max(errors) < .1, max(errors)
s.world = bpy.data.worlds.new('Daylight')
s.world.use_nodes = True
tree = s.world.node_tree
if job['sky']:
    env = tree.nodes.new('ShaderNodeTexEnvironment')
    env.image = bpy.data.images.load(str(folder/(str(job['sky']['id'])+'.png')))
    coord = tree.nodes.new('ShaderNodeTexCoord')
    rotate = tree.nodes.new('ShaderNodeVectorRotate')
    rotate.rotation_type = 'Z_AXIS'
    rotate.inputs['Angle'].default_value = -job['rotation']
    tree.links.new(coord.outputs['Generated'], rotate.inputs[0])
    tree.links.new(rotate.outputs[0], env.inputs[0])
    tree.links.new(env.outputs[0], tree.nodes['Background'].inputs[0])
else:
    # A procedural Three sky has no HDR file. Use a diffuse daylight dome
    # instead of Blender's empty-world dark grey. Keep the transferred sun.
    tree.nodes['Background'].inputs[0].default_value = (.47, .65, .91, 1.)
for light in job['lights']:
    sun = add('Sun', bpy.data.lights.new('Sun', 'SUN'))
    sun.data.energy, sun.data.color, sun.data.angle = light['strength'], light['rgb'], .03
    sun.rotation_euler = (-world(light['direction'])).to_track_quat('-Z', 'Y').to_euler()

cache = {}


def material(q):
    key = json.dumps(q, sort_keys=True)
    if key in cache:
        return cache[key]
    m = bpy.data.materials.new('Transferred surface')
    cache[key] = m
    m.use_nodes = True
    new, link = m.node_tree.nodes.new, m.node_tree.links.new
    bs = m.node_tree.nodes['Principled BSDF']
    surface_inputs(bs, q['rough'], q['metal'])
    if q.get('emission'):
        bs.inputs['Emission Color'].default_value = (*q['emission'], 1.)
    color = new('ShaderNodeVertexColor')
    color.layer_name = 'Paint'
    uv = new('ShaderNodeTexCoord').outputs['UV']
    maps = {}

    def sample(t):
        if t['id'] in maps:
            return maps[t['id']]
        tex = new('ShaderNodeTexImage')
        maps[t['id']] = tex
        tex.image = bpy.data.images.load(str(folder/(str(t['id'])+'.png')), check_existing=True)
        if not t['srgb']:
            tex.image.colorspace_settings.name = 'Non-Color'
        if q['terrain']:
            tex.extension = 'CLIP' if q.get('distant') and t == q['color'] else 'EXTEND'
        a, b, _, c, d, _, x, y, _ = t['matrix']
        # Three uploads many data textures with their first row at v=0.
        if not t['flip']:
            b, d, y = -b, -d, 1-y
        if [a, b, c, d, x, y] != [1, 0, 0, 1, 0, 0]:
            combine = new('ShaderNodeCombineXYZ')
            for i, row in enumerate(((a, c, x), (b, d, y))):
                dot = new('ShaderNodeVectorMath')
                dot.operation = 'DOT_PRODUCT'
                dot.inputs[1].default_value = (*row[:2], 0.)
                link(uv, dot.inputs[0])
                offset = new('ShaderNodeMath')
                offset.operation = 'ADD'
                offset.inputs[1].default_value = row[2]
                link(dot.outputs['Value'], offset.inputs[0])
                link(offset.outputs[0], combine.inputs[i])
            link(combine.outputs[0], tex.inputs[0])
        else:
            link(uv, tex.inputs[0])
        return tex

    base = color.outputs[0]
    if q['color']:
        tex = sample(q['color'])
        mult = new('ShaderNodeMixRGB')
        mult.blend_type = 'MULTIPLY'
        mult.inputs[0].default_value = 1
        link(base, mult.inputs[1])
        albedo = tex.outputs[0]
        if q.get('distant'):
            terrain = new('ShaderNodeMixRGB')
            link(tex.outputs[1], terrain.inputs[0])
            link(sample(q['distant']).outputs[0], terrain.inputs[1])
            link(albedo, terrain.inputs[2])
            albedo = terrain.outputs[0]
        link(albedo, mult.inputs[2])
        base = mult.outputs[0]
        if q['cut']:
            check = new('ShaderNodeMath')
            check.operation = 'GREATER_THAN'
            check.inputs[1].default_value = q['cut']
            link(tex.outputs[1], check.inputs[0])
            link(check.outputs[0], bs.inputs['Alpha'])
    if q.get('unlitAtlas'):
        # These cards are already lit. Applying directional shading again
        # turns a side-on view black. Only the camera sees their baked light.
        link(base, bs.inputs['Emission Color'])
        link(new('ShaderNodeLightPath').outputs['Is Camera Ray'], bs.inputs['Emission Strength'])
        bs.inputs['Base Color'].default_value = (0., 0., 0., 1.)
        bs.inputs['Specular IOR Level'].default_value = 0.
    else:
        link(base, bs.inputs['Base Color'])
    bs.inputs['Alpha'].default_value = q['opacity']
    if q['normal']:
        normal = new('ShaderNodeNormalMap')
        normal.inputs['Strength'].default_value = q['bump'][0]
        link(sample(q['normal']).outputs[0], normal.inputs['Color'])
        link(normal.outputs[0], bs.inputs['Normal'])
    for field, channel, factor, socket in [('roughness', 1, 'rough', 'Roughness'), ('metalness', 2, 'metal', 'Metallic')]:
        if q[field]:
            split = new('ShaderNodeSeparateColor')
            link(sample(q[field]).outputs[0], split.inputs[0])
            scale = new('ShaderNodeMath')
            scale.operation = 'MULTIPLY'
            link(split.outputs[channel], scale.inputs[0])
            scale.inputs[1].default_value = q[factor]
            link(scale.outputs[0], bs.inputs[socket])
    return m


eye = np.array(view['eye'], dtype='f')
proj = projection @ inverse
count = 0
# Keep a smaller off-camera margin in dense botanical studies. Millions of
# grass and leaf instances share a handful of meshes in the live renderer.
margin = job.get('offCameraMargin', 75)


def build(group, stream):
    """Flatten the browser's visible instances with their original UVs and tint."""
    n, k, instances = group['n'], group['k'], group['inst']
    vertices = np.fromfile(stream, '<f4', n*11).reshape(n, 11)
    faces = np.fromfile(stream, '<u4', k)
    data = np.fromfile(stream, '<f4', instances*19).reshape(instances, 19)
    if not len(faces) or k % 3:
        return 0
    transforms = data[:, :16].reshape(-1, 4, 4).transpose(0, 2, 1)[:, :3, :]
    atlas = group.get('atlas')
    if atlas:
        corners = np.asarray(atlas['corners'], dtype='f').reshape(instances, 2)
    if instances > 1:
        active = np.abs(transforms[:, :, :3]).sum((1, 2)) > .000001
        data, transforms = data[active], transforms[active]
        if atlas:
            corners = corners[active]
    if not len(data):
        return 0
    basis = transforms[:, :, :3]
    points = (vertices[:, :3] @ basis.transpose(0, 2, 1) + transforms[:, None, :, 3]).reshape(-1, 3)
    offsets = n * np.arange(len(data), dtype=np.int32)[:, None]
    ids = (faces[None, :] + offsets).astype('i').reshape(-1, 3)
    # Diagnostic export only. Keep nearby off-camera casters in addition
    # to the padded view. A film export needs the full authored composition.
    if len(ids) > 500:
        clip = points @ proj[:3, :3].astype('f').T + proj[:3, 3].astype('f')
        keep = ((abs(clip[:, 0]) < clip[:, 2]*1.2+5) & (abs(clip[:, 1]) < clip[:, 2]*1.2+5))
        keep |= ((points-eye)**2).sum(1) < margin**2
        ids = ids[keep[ids].any(1)]
        if not len(ids):
            return 0
    used = np.flatnonzero(np.bincount(ids.ravel(), minlength=len(points))).astype('i')
    compact = np.empty(len(points), 'i')
    compact[used] = np.arange(len(used))
    loops = compact[ids.ravel()]
    mesh = bpy.data.meshes.new(group['name'] or 'World')
    mesh.vertices.add(len(used))
    mesh.vertices.foreach_set('co', orient(points[used]).ravel())
    mesh.loops.add(len(loops))
    mesh.loops.foreach_set('vertex_index', loops)
    mesh.polygons.add(len(ids))
    mesh.polygons.foreach_set('loop_start', np.arange(0, len(loops), 3, dtype='i'))
    mesh.update()
    colors = np.ones((len(used), 4), 'f')
    colors[:, :3] = vertices[used % n, 3:6] * data[used // n, 16:19]
    paint = mesh.color_attributes.new(name='Paint', type='FLOAT_COLOR', domain='POINT')
    paint.data.foreach_set('color', colors.ravel())
    if any(group['material'].get(k) for k in ('normal','color','roughness','metalness')):
        uv = vertices[used[loops] % n, 6:8].copy()
        if atlas:
            inset = atlas['inset']
            uv = corners[used[loops] // n] + (inset + uv*(1-2*inset)) / np.array(
                [atlas['cols'], atlas['rows']], dtype='f')
        mesh.uv_layers.new().data.foreach_set('uv', uv.ravel())
    if group['smooth']:
        # A hidden or flattened instance may have a singular transform.
        normal_matrix = np.linalg.pinv(basis).transpose(0, 2, 1)
        normals = np.einsum('ijk,ik->ij', normal_matrix[used // n], vertices[used % n, 8:11])
        mesh.polygons.foreach_set('use_smooth', np.ones(len(ids), dtype=bool))
        mesh.normals_split_custom_set_from_vertices(orient(normals))
    mesh.materials.append(material(dict(group['material'], unlitAtlas=bool(atlas))))
    add('Geometry', mesh)
    return len(ids)


with (folder/'scene.bin').open('rb') as stream:
    for group in job['groups']:
        count += build(group, stream)
    assert not stream.read(1)
checks = dict(triangles=count, materials=len(cache), maxErrorPx=max(errors),
              samples=s.cycles.samples, skipped=job['skipped'], exposure=s.view_settings.exposure)
print('Cycles transfer', checks, flush=True)
(folder/'checks.json').write_text(json.dumps(checks))
s.render.filepath = str(destination)
if external:
    output_guides(s, 'passes', folder)
bpy.ops.render.render(write_still=True)
if external:
    denoise(s, 'passes', folder)
