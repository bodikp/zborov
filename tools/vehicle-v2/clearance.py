"""Run on a saved Golf cage in Blender. Sample lens-to-paint radial clearance."""
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

graph = bpy.context.evaluated_depsgraph_get()
trees = [BVHTree.FromObject(bpy.data.objects[name],graph) for name in ['Tailgate','Wing and side skin']]
for name in ['Stop lamp','Clear strip']:
    obj = bpy.data.objects[name].evaluated_get(graph)
    values = []
    holes = 0
    for vertex in obj.data.vertices:
        point = obj.matrix_world @ vertex.co
        if point.y > 0:
            continue
        direction = (point-Vector((-1.525,-.4,point.z))).normalized()
        distances = [tree.ray_cast(point+direction*.15,-direction,.4)[3] for tree in trees]
        hits = [d for d in distances if d is not None]
        if hits:
            values.append((min(hits)-.15)*1000)
        else:
            holes += 1
    print(name,'vertices',len(values),'unbacked',holes,'behind paint',sum(d<0 for d in values),
          'range mm',round(min(values),2),round(max(values),2))
