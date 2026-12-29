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
    # Preserve one sky sample per metre as the village gains pitched
    # soffits. Grow the page in bounded steps before reducing all walls.
    for size, density in [(2048, d) for d in (3., 2., 1.5, 1.)] + [
            (2176, 1.), (2304, 1.), (2048, .75), (2048, .5)]:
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
            print('Daylight texels per metre', density, flush=True)
            return size, xy, dims
    raise ValueError('Daylight atlas is full')


patches, pigments, indices, bins = [], [], [], []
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
            # Retain thin vertical cuts across sills and lintels for UV continuity.
            vertical = (np.abs(pos[:, 0, 1]-pos[:, 1, 1]) < .0005) & (pos[:, 3, 1] > pos[:, 0, 1])
            ids = np.flatnonzero(active & ((area > .032) | (vertical & (area > .0001))))
            patches.append(pos[ids])
            pigments.append(tint[ids].astype('f') / (255 if mesh['normalized'] else 1))
            indices.append(ids+offset)
            bins.append(np.full(len(ids), len(bins)))
        offset += n
    n, k = meta['ground']
    ground = np.fromfile(stream, '<f4', n*3).reshape(n, 3)
    triangles = np.fromfile(stream, '<i4', k).reshape(-1, 3)
    assert not stream.read(1)
surface('Ground', ground, triangles, np.array([.18, .2, .12]))
pos, tint, slots = map(np.concatenate, (patches, pigments, indices))
u, v = pos[:, 1]-pos[:, 0], pos[:, 3]-pos[:, 0]
lengths = np.linalg.norm(np.stack([u, v], axis=1), axis=2)
# Construction often splits one wall into narrow panels for vertex colour
# and window openings. Give contiguous coplanar strips one continuous chart.
# Never bridge an opening, a corner, a material boundary or a skipped slot.
join = (np.diff(slots) == 1) & (np.diff(np.concatenate(bins)) == 0)
join &= (np.abs(pos[:-1, [1, 2]] - pos[1:, [0, 3]]).max(axis=(1, 2)) < .0005)
direction = u / np.maximum(lengths[:, 0, None], 1.e-6)
join &= (np.linalg.norm(np.diff(direction, axis=0), axis=1) < .002)
rect = np.linalg.norm(pos[:, 2]-pos[:, 3]-u, axis=1) < .0005
join &= rect[1:] & rect[:-1]
starts = np.r_[0, np.flatnonzero(~join)+1]
runs = np.cumsum(np.r_[0, ~join].astype('i'))
width = np.add.reduceat(lengths[:, 0].astype('d'), starts)
bounds = np.column_stack([width, lengths[starts, 1]])
areas = np.add.reduceat(np.linalg.norm(np.cross(u, v), axis=1), starts)
# A façade is emitted in horizontal bands from bottom to top. Adjacent
# bands can be different widths at a window. Parameterize them together
# in wall space, leaving the actual apertures empty in the bake.
origin = pos[starts, 0].astype('d')
end = pos[np.r_[starts[1:]-1, len(pos)-1], 1].astype('d')
axis = (end-origin) / np.maximum(width[:, None], 1.e-8)
upright = np.logical_and.reduceat(rect & (np.abs(u[:, 1]) < .0005) &
                                   (v[:, 1] > 0) & (np.abs(v[:, [0, 2]]).max(axis=1) < .0005), starts)
gap = np.diff(origin, axis=0)
rise = gap[:, 1]
same_row = (np.abs(rise) < .0005) & (np.abs(np.diff(bounds[:, 1])) < .0005)
advance = (gap*axis[:-1]).sum(axis=1)-width[:-1]
next_row = np.abs(rise-bounds[:-1, 1]) < .0005
aligned = (np.abs(gap[:, 0]*axis[:-1, 2]-gap[:, 2]*axis[:-1, 0]) < .001)
merge = upright[1:] & upright[:-1] & aligned & (np.diff(slots)[starts[1:]-1] == 1)
merge &= (np.diff(np.concatenate(bins)[starts]) == 0) & (np.linalg.norm(np.diff(axis, axis=0), axis=1) < .002)
merge &= (same_row & (advance >= -.0005) & (advance < 5)) | (next_row & (np.abs(advance) < 60))
first = np.r_[0, np.flatnonzero(~merge)+1]
groups = np.cumsum(np.r_[0, ~merge].astype('i'))
base = first[groups]
offsets = origin-origin[base]
local = np.column_stack([(offsets*axis[base]).sum(axis=1), offsets[:, 1]])
local -= np.minimum.reduceat(local, first)[groups]
extent = np.maximum.reduceat(local+bounds, first)
large = (np.add.reduceat(areas, first) > .86) & (extent.min(axis=1) > .18)
take = large[groups[runs]]
size, xy, dims = charts(extent[large])
run = runs[take]
chart = (np.cumsum(large)-1)[groups[run]]
ends = np.cumsum(lengths[:, 0], dtype='d')
right = ends - np.r_[0., ends[:-1]][starts][runs]
left = np.r_[0., right[:-1]]
left[starts] = 0.
lo = local[run].copy()
hi = local[run].copy()
lo[:, 0] += left[take]
hi[:, 0] += right[take]
hi[:, 1] += bounds[run, 1]
lo = (lo/extent[groups[run]]).clip(0., 1.)
hi = (hi/extent[groups[run]]).clip(0., 1.)
print('Merged bands', merge.sum(), flush=True)
print('Daylight', size, 'surfaces', take.sum(), 'charts', len(xy), 'occluders', (~take).sum(), flush=True)
for mask, name in [(~take, 'Trim'), (take, 'Receivers')]:
    points = pos[mask].reshape(-1, 3)
    obj, nodes = surface(name, points, np.arange(len(points), dtype='i').reshape(-1, 4), tint[mask].reshape(-1, 3))
def coordinates(inset):
    minimum = xy[chart]+inset
    span = dims[chart]-2*inset
    st = np.empty((len(chart), 4, 2), 'd')
    st[:, :, 0] = np.column_stack([lo[:, 0], hi[:, 0], hi[:, 0], lo[:, 0]])
    st[:, :, 1] = np.column_stack([lo[:, 1], lo[:, 1], hi[:, 1], hi[:, 1]])
    return (minimum[:, None, :] + span[:, None, :]*st) / size


uv = coordinates(0)
# Inset only the external boundary of each run. Keep shared seams exact.
rectangles = np.rint(coordinates(.525)[:, [0, 2]] * 65535).astype('u4').reshape(-1, 4)
rectangles[:, 2:] = np.maximum(rectangles[:, 2:], rectangles[:, :2]+1)
obj.data.uv_layers.new(name='Light').data.foreach_set('uv', uv.astype('f').ravel())
image = bpy.data.images.new('Sky', width=size, height=size, float_buffer=True, alpha=True)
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
mask = pixels.reshape(size, size, 4)[:, :, 3]
print('Covered pixels', mask.sum(), flush=True)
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
    out.write(np.array([0x5a424f33, size, int(take.sum()), offset, meta['layout']], '<u4').tobytes())
    out.write(np.column_stack([slots[take], rectangles]).astype('<u4').tobytes())
    out.write(pos[take].astype('<f4').tobytes())
    out.write(page.tobytes())
