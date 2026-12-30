"""Build a non-destructive geometry-only revision from the frozen V3 source."""
from pathlib import Path
import sys,bpy,numpy as np
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'vehicle-v3'))
import body,panels,fixtures,trim,interior
folder=Path(sys.argv[-1]).resolve()

def relief(faces,depth,joint):
    # Return the entire perimeter to the original skin. Faces here are
    # polygons with interpolated normals from the same master.
    edges={}
    def sink(q):return tuple(x-depth*n for x,n in zip(q,q[3:]))+q[3:]
    for face in faces:
        for a,b in zip(face,face[1:]+face[:1]):
            ka,kb=(tuple(round(x,6) for x in q[:3]) for q in (a,b))
            if (kb,ka) in edges:del edges[kb,ka]
            elif ka!=kb:edges[ka,kb]=(a,b)
    vertices=[];polys=[]
    for a,b in edges.values():
        i=len(vertices)
        vertices.extend([a[:3],b[:3],sink(b)[:3],sink(a)[:3]])
        polys.append([i,i+1,i+2,i+3])
    panels.tag(body.mesh('Opening return',vertices,polys),'seals',joint)
    return [[sink(q) for q in face] for face in faces]

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    t=np.load(folder/'controls.npy')
    for i,(x,z) in enumerate(panels.handles):
        panels.handles[i]=(x+t[i],z+t[i+6])
    o=body.master('shell')
    panels.materials()
    panels.separate(o,relief)
    fixtures.fittings(o,t)
    trim.accessories(o,t)
    # Reduce interference at the upper edge of the centre pillar.
    for part in bpy.context.scene.objects:
        if part.name.startswith(('Fixed centre pillar','Pillar return')):
            for vert in part.data.vertices:vert.co.y*=.974
    panels.wheels()
    interior.cabin(o)
    interior.structure(o)
    for part in bpy.context.scene.objects:part.select_set(not part.hide_render)
    bpy.context.view_layer.objects.active=o
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(folder/'review.blend'))
    bpy.ops.export_scene.gltf(filepath=str(folder/'review.glb'),use_selection=True,export_apply=True,export_extras=True)
if __name__=="__main__":build()
