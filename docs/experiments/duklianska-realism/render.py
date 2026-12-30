"""Use the shared camera, material and OIDN adapter for a paired light test."""
from pathlib import Path
import runpy
import sys
import bpy

folder, output = map(Path, sys.argv[-2:])
output.mkdir(parents=True, exist_ok=True)
sys.argv[-1] = str(output / 'sun.png')
adapter = runpy.run_path('tools/render-transfer.py')
scene = adapter['s']
for sun in bpy.data.lights:
    if sun.type == 'SUN':
        sun.energy = 0
scene.render.filepath = str(output / 'diffuse.png')
bpy.ops.render.render(write_still=True)
if adapter['external']:
    adapter['denoise'](scene, 'passes', folder)

# Two transfer diagnostics. Preserve geometry and the original alpha test.
scene.use_nodes = False
scene.cycles.samples = 2
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 0
scene.cycles.use_light_tree = False
scene.view_settings.view_transform = 'Standard'
scene.view_settings.look = 'None'
scene.view_settings.exposure = 0
for mode in ['neutral', 'unlit']:
    for mat in adapter['cache'].values():
        mat.cycles.emission_sampling = 'NONE'
        graph = mat.node_tree
        bs = graph.nodes['Principled BSDF']
        base = bs.inputs['Base Color']
        if mode == 'neutral':
            shader = graph.nodes.new('ShaderNodeBsdfDiffuse')
            shader.inputs['Color'].default_value = (.55, .55, .55, 1.)
        else:
            shader = graph.nodes.new('ShaderNodeEmission')
            src = base if base.is_linked else bs.inputs['Emission Color']
            if src.is_linked:
                graph.links.new(src.links[0].from_socket, shader.inputs['Color'])
        alpha = bs.inputs['Alpha']
        mix = graph.nodes.new('ShaderNodeMixShader')
        if alpha.is_linked:
            graph.links.new(alpha.links[0].from_socket, mix.inputs[0])
        else:
            mix.inputs[0].default_value = alpha.default_value
        graph.links.new(graph.nodes.new('ShaderNodeBsdfTransparent').outputs[0], mix.inputs[1])
        graph.links.new(shader.outputs[0], mix.inputs[2])
        graph.links.new(mix.outputs[0], graph.nodes['Material Output'].inputs[0])
    scene.render.filepath = str(output / (mode + '.png'))
    bpy.ops.render.render(write_still=True)
