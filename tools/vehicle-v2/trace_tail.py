"""In Blender, cast rear reference contour rays onto the current painted shell.
Pass the solved camera file after --. Print radial controls for review in metres.
"""
import json
import math
from pathlib import Path
import sys
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

# x,y in the 4x enlarged 214x88 crop at 236,222 in E02a.
rails = [
    [(42,202),(54,150),(80,103),(126,77),(215,65),(340,54),(475,43),(621,36),
     (670,49),(725,90),(757,141),(790,218)],
    [(42,202),(92,211),(190,220),(299,233),(435,241),(555,245),(681,238),(790,218)],
    [(42,202),(59,235),(105,270),(171,282),(283,296),(432,311),(570,315),(691,309),
     (773,293),(796,272),(800,249),(790,218)]]
cam = json.loads(Path(sys.argv[-1]).read_text())['rear']
x,y,z,a,b,fov,shift,r=cam['pose']
a,b,r=map(math.radians,(a,b,r))
c,s=math.cos,math.sin
u=Vector((c(a),-s(a),0))
t=Vector((s(a)*s(b),c(a)*s(b),-c(b)))
n=Vector((s(a)*c(b),c(a)*c(b),s(b)))
f=284/math.tan(math.radians(fov)/2)
eye=Vector((x,-z,y))
graph=bpy.context.evaluated_depsgraph_get()
trees=[BVHTree.FromObject(bpy.data.objects[name],graph) for name in ['Tailgate','Wing and side skin']]
for rail in rails:
    samples=[]
    for a,b in rail:
        dx=236+a/4-850*(.5+cam.get('shiftX',0))
        dy=222+b/4-568*(.5+shift)
        ray=(n*f+u*(dx*c(r)+dy*s(r))+t*(dy*c(r)-dx*s(r))).normalized()
        hits=[tree.ray_cast(eye,ray) for tree in trees]
        p=min((hit for hit in hits if hit[0] is not None),key=lambda v:v[3])[0]
        # Project back to the expected lens depth, approximately 9 mm.
        normal=Vector((p.x+1.525,p.y+.4,0)).normalized()
        p -= ray*(.009/abs(normal.dot(ray)))
        samples.append((round(math.atan2(-p.y-.4,-p.x-1.525),4),round(p.z,4)))
    print(samples)
