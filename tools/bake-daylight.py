"""Bake diffuse sky transfer from the staged static mesh. No sun, moving
foliage or camera. Chart IDs are positions in the original quad streams."""
from pathlib import Path
import sys, json, gzip
import bpy
import numpy as np

folder = Path(sys.argv[-1])
meta = json.loads((folder/'daylight.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 12
scene.cycles.max_bounces = 2
scene.cycles.diffuse_bounces = 2
scene.cycles.use_denoising = scene.cycles.use_adaptive_sampling = False
scene.world = bpy.data.worlds.new('Unit sky')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1)


def surface(name, points, faces, tint):
    geometry = bpy.data.meshes.new(name)
    vertices = np.ascontiguousarray(points[:, [0, 2, 1]] * np.array([1, -1, 1], 'f'))
    geometry.vertices.add(len(vertices))
    geometry.vertices.foreach_set('co', vertices.ravel())
    geometry.loops.add(faces.size)
    geometry.loops.foreach_set('vertex_index', faces.ravel())
    geometry.polygons.add(len(faces))
    geometry.polygons.foreach_set('loop_start', np.arange(len(faces), dtype='i') * faces.shape[1])
    geometry.update()
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    diffuse = nodes.new('ShaderNodeBsdfDiffuse')
    link = material.node_tree.links.new
    link(diffuse.outputs[0], nodes['Material Output'].inputs[0])
    if tint.ndim == 1:
        diffuse.inputs[0].default_value = (*tint, 1.)
    else:
        colors = np.ones((len(vertices), 4), 'f')
        colors[:, :3] = np.clip(tint, .025, .8)
        geometry.color_attributes.new(name='Tint', type='FLOAT_COLOR', domain='POINT').data.foreach_set('color', colors.ravel())
        color = nodes.new('ShaderNodeVertexColor')
        color.layer_name = 'Tint'
        link(color.outputs[0], diffuse.inputs[0])
    geometry.materials.append(material)
    obj = bpy.data.objects.new(name, geometry)
    scene.collection.objects.link(obj)
    return obj, nodes


def charts(lengths):
    # Two unused pixels between rectangles. Sample only within the inset
    # rectangle in the visitor. Use the same texel density across the site.
    size = 2048
    for density in (3., 2., 1.5, 1., .75, .5):
        dims = np.ceil(lengths * density).clip(2, 80).astype('i')
        xy = np.empty_like(dims)
        x = y = row = 0
        for i in dims[:, 1].argsort(kind='stable'):
            w, h = map(int, dims[i])
            if x + w + 2 > size:
                x, y, row = 0, y + row, 0
            xy[i] = x+1, y+1
            x += w+2
            row = max(row, h+2)
        if y + row <= size:
            return size, xy, dims
    raise ValueError('Daylight atlas is full')


patches, pigments, indices = [], [], []
offset = 0
with (folder/'daylight.bin').open('rb') as stream:
    for mesh in meta['meshes']:
        n = mesh['count']
        pos = np.fromfile(stream, '<f4', n*12).reshape(n, 4, 3)
        active = np.fromfile(stream, 'u1', n)
        tint = np.fromfile(stream, 'u1' if mesh['normalized'] else '<f4', n*12).reshape(n, 4, 3)
        if mesh['name'].split(' · ')[-1] not in ('glazing', 'leaf', 'lumen', 'glass'):
            # The live index skips old shells and reserved construction faces.
            area = np.linalg.norm(np.cross(pos[:, 1]-pos[:, 0], pos[:, 3]-pos[:, 0]), axis=1)
            ids = np.flatnonzero(active & (area > .032))
            patches.append(pos[ids])
            pigments.append(tint[ids].astype('f') / (255 if mesh['normalized'] else 1))
            indices.append(ids+offset)
        offset += n
    n, k = meta['ground']
    ground = np.fromfile(stream, '<f4', n*3).reshape(n, 3)
    triangles = np.fromfile(stream, '<i4', k).reshape(-1, 3)
    assert not stream.read(1)
surface('Ground', ground, triangles, np.array([.18, .2, .12]))
pos, tint, slots = map(np.concatenate, (patches, pigments, indices))
u, v = pos[:, 1]-pos[:, 0], pos[:, 3]-pos[:, 0]
lengths = np.linalg.norm(np.stack([u, v], axis=1), axis=2)
take = (np.linalg.norm(np.cross(u, v), axis=1) > .86) & (lengths.min(axis=1) > .18)
size, xy, dims = charts(lengths[take])
print('Daylight', size, 'charts', take.sum(), 'occluders', (~take).sum(), flush=True)
for mask, name in [(~take, 'Trim'), (take, 'Receivers')]:
    points = pos[mask].reshape(-1, 3)
    obj, nodes = surface(name, points, np.arange(len(points), dtype='i').reshape(-1, 4), tint[mask].reshape(-1, 3))
uv = (xy[:, None, :] + dims[:, None, :] * np.array([[0, 0], [1, 0], [1, 1], [0, 1]])) / size
obj.data.uv_layers.new(name='Light').data.foreach_set('uv', uv.astype('f').ravel())
image = bpy.data.images.new('Sky', width=size, height=size, float_buffer=True, alpha=False)
image.colorspace_settings.name = 'Non-Color'
target = nodes.new('ShaderNodeTexImage')
target.image = image
nodes.active = target
obj.select_set(True)
bpy.context.view_layer.objects.active = obj
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=0, uv_layer='Light')
pixels = np.empty(size*size*4, 'f')
image.pixels.foreach_get(pixels)
raw = pixels.reshape(size, size, 4)[:, :, :3]
# Masked 3x3 filter stays inside each chart even at shared shelf edges.
mask = np.zeros((size, size), 'f')
for (x, y), (w, h) in zip(xy, dims):
    mask[y:y+h, x:x+w] = 1
def blur(a):
    for axis in (0, 1):
        a = (np.roll(a, 1, axis) + a*2 + np.roll(a, -1, axis))*.25
    return a
light = blur(raw * mask[:, :, None]) / np.maximum(blur(mask), .1)[:, :, None]
levels = np.percentile(light[mask > 0], [10, 50, 90, 99])
print('Transfer percentiles', levels, flush=True)
if not np.isfinite(light).all() or levels[2] <= .1:
    raise ValueError('No usable diffuse sky transfer')
page = np.zeros((size, size, 4), 'u1')
page[:, :, :3] = np.rint(np.clip(light, 0, 1.479)*(255/1.479))
page[:, :, 3] = 255
with (folder/'valley-gi.lut').open('wb') as file, gzip.GzipFile(fileobj=file, mode='wb', mtime=0) as out:
    out.write(np.array([0x5a424f32, size, int(take.sum()), offset, meta['layout']], '<u4').tobytes())
    out.write(np.column_stack([slots[take], xy, dims]).astype('<u4').tobytes())
    out.write(pos[take].astype('<f4').tobytes())
    out.write(page.tobytes())
