"""Blender inspection of recovered OBJ surfaces from a common elevated camera."""
from pathlib import Path
import sys
import bpy
from mathutils import Vector
folder=Path(sys.argv[-1]).resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=2
s.cycles.use_denoising=False
s.render.resolution_x,s.render.resolution_y=780,460
s.render.resolution_percentage=100
s.world=bpy.data.worlds.new('World')
s.world.color=(.012,.015,.02)
bpy.ops.object.camera_add(location=(2.3,-8.5,5.7))
cam=s.camera=bpy.context.object
cam.rotation_euler=(Vector((0,0,.77))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'
cam.data.ortho_scale=5.15
m=bpy.data.materials.new('Geometric normal shading')
m.use_nodes=True
nodes=m.node_tree.nodes
link=m.node_tree.links.new
geo=nodes.new('ShaderNodeNewGeometry')
dot=nodes.new('ShaderNodeVectorMath')
dot.operation='DOT_PRODUCT'
dot.inputs[1].default_value=(-.3,-.45,.84)
link(geo.outputs['Normal'],dot.inputs[0])
level=nodes.new('ShaderNodeMath')
level.operation='MULTIPLY_ADD'
level.inputs[1].default_value=.68
level.inputs[2].default_value=.28
link(dot.outputs['Value'],level.inputs[0])
emit=nodes.new('ShaderNodeEmission')
link(level.outputs[0],emit.inputs['Color'])
link(emit.outputs[0],nodes['Material Output'].inputs['Surface'])
for label in ['control','depth-only','fused']:
    bpy.ops.wm.obj_import(filepath=str(folder/(label+'.obj')),forward_axis='NEGATIVE_Z',up_axis='Y')
    obj=bpy.context.object
    obj.data.materials.append(m)
    s.render.filepath=str(folder/(label+'.png'))
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(obj,do_unlink=True)
