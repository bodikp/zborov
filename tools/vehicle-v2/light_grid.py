"""Screen HDR rotations at a fixed camera. Each EV reuses one linear render.
Call through Blender with the render-vehicle-match.py CLI, without --oidn.
"""
from pathlib import Path
import math
import runpy

import bpy

renderer = Path(__file__).resolve().parents[1]/'render-vehicle-match.py'
state = runpy.run_path(str(renderer))
args = state['args']
scene = state['scene']
assert not args.oidn and not args.region
tree = scene.world.node_tree
env = next(node for node in tree.nodes if node.type=='TEX_ENVIRONMENT')
mapping = tree.nodes.new('ShaderNodeMapping')
coords = tree.nodes.new('ShaderNodeTexCoord')
tree.links.new(coords.outputs['Generated'],mapping.inputs[0])
tree.links.new(mapping.outputs[0],env.inputs[0])
scene.render.use_persistent_data = True
scene.render.resolution_percentage = 50
folder = args.output.parent
for angle in range(0,360,20):
    mapping.inputs['Rotation'].default_value[2] = math.radians(angle)
    bpy.ops.render.render()
    result = bpy.data.images['Render Result']
    for ev in [-.5,0,.5,1,1.5,2]:
        scene.view_settings.exposure = ev
        result.save_render(str(folder/f'{args.camera}_{angle}_{ev}.png'),scene=scene)
