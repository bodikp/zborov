"""Convert the two MIT Rocketbox hen skins and armatures with Blender 4.3."""
import sys
from pathlib import Path

import bpy
import numpy as np

source, output = map(Path, sys.argv[sys.argv.index('--') + 1:])
output.mkdir(parents=True, exist_ok=True)
(output / 'LICENSE.txt').write_bytes((source / 'LICENSE.md').read_bytes())


def bake(colour):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    name = 'Bird_Chicken_' + colour + '_01'
    folder = source / 'Assets/Animals' / name
    bpy.ops.import_scene.fbx(filepath=str(folder / 'Export' / (name + '.fbx')), use_image_search=False)
    bird = next(o for o in bpy.context.scene.objects if o.type == 'MESH')
    mat = bird.data.materials[0]
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()
    shader = nodes.new('ShaderNodeBsdfPrincipled')
    shader.inputs['Roughness'].default_value = .78
    links.new(shader.outputs[0], nodes.new('ShaderNodeOutputMaterial').inputs[0])
    prefix = folder / 'Textures' / ('chicken_' + colour.lower())
    diff = nodes.new('ShaderNodeTexImage')
    diff.image = bpy.data.images.load(str(prefix) + '_color.tga')
    links.new(diff.outputs[0], shader.inputs['Base Color'])
    # Convert the feather relief into an OpenGL tangent-space normal map.
    bump = bpy.data.images.load(str(prefix) + '_bump.tga')
    bump.colorspace_settings.name = 'Non-Color'
    w, h = bump.size
    height = np.asarray(bump.pixels[:], dtype=np.float32).reshape(h, w, 4)[:, :, 0]
    dy, dx = np.gradient(height)
    normals = np.stack((-dx, -dy, np.ones_like(dx)), axis=2)
    normals /= np.linalg.norm(normals, axis=2, keepdims=True)
    normal = nodes.new('ShaderNodeTexImage')
    normal.image = bpy.data.images.new('plumage', w, h, is_data=True)
    normal.image.pixels.foreach_set(np.dstack((.5 * normals + .5, np.ones_like(dx))).ravel())
    normal.image.update()
    tangent = nodes.new('ShaderNodeNormalMap')
    links.new(normal.outputs[0], tangent.inputs['Color'])
    links.new(tangent.outputs[0], shader.inputs['Normal'])
    bpy.ops.export_scene.gltf(filepath=str(output / ('hen-' + colour.lower() + '.glb')),
                              export_tangents=True, export_animations=False, export_format='GLB',
                              export_image_format='JPEG', export_jpeg_quality=93)


for colour in ['Brown', 'White']:
    bake(colour)
