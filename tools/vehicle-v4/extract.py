"""Extract real V3 landmarks and uncut surfaces in Blender coordinates."""
import sys,bpy,numpy as np
from pathlib import Path
from mathutils.bvhtree import BVHTree
from mathutils import Vector
folder=Path(sys.argv[-1]).resolve()
def coords(o):
    return np.array([tuple(v.co) for v in o.data.vertices])
review=sys.argv[-2]=='review'
for name in (['review'] if review else ['loft','cage','shell','final/car']):
    bpy.ops.wm.open_mainfile(filepath=str(folder/(name+'.blend')))
    objects=bpy.data.objects
    if name.endswith('car') or review:
        def get(label):
            return max((coords(o) for o in objects if o.name.split('.')[0]==label),key=lambda p:p[:,1].mean())
        def ends(label):
            p=get(label)
            return [p[0],p[-1]]
        def corners(label,n):
            p=get(label)
            return [p[0],p[n],p[-n-1],p[-1]]
        def centers(label):
            p=[coords(o).mean(0) for o in objects if o.name.split('.')[0]==label]
            return sorted([v for v in p if v[1]>0],key=lambda v:-v[0])
        sides=centers('Pull handle')
        strips=sorted([coords(o).reshape(9,65,3)[4] for o in objects if o.name.startswith('Protective rubbing strip') and coords(o)[:,1].mean()>0],key=lambda v:-v[:,0].mean())
        sides.extend([strips[0][-1],strips[0][0],strips[1][0]])
        sides.extend(centers('Side repeater'))
        sides.extend(centers('Mirror glass'))
        head=get('Clear shell')
        tail=get('Tail housing')
        grille=get('Radiator')
        front=[head[0],head[44],head[-45],head[-1],grille[-1],grille[80],grille[0],grille[-81]]
        rear=corners('Tail housing',48)
        plates=sorted([coords(o) for o in objects if o.name.split('.')[0]=='Display plate'],key=lambda p:-p[:,0].mean())
        for i,d in enumerate([front,rear]):
            p=plates[i]
            for sign in (1,-1):
                for up in (1,-1):
                    d.append(p[np.argmax(p[:,1]*sign+(p[:,2]*up))])
        np.savez(folder/('revision.npz' if review else 'points.npz'),side=sides,front=front,rear=rear)
        print('points',np.round(sides,3),np.round(front,3),np.round(rear,3))
        break
    obj=next(o for o in objects if o.name.startswith('Fabia'))
    dg=bpy.context.evaluated_depsgraph_get()
    m=obj.evaluated_get(dg).data
    tree=BVHTree.FromObject(obj,dg)
    crosses=[(i,j) for i,j in tree.overlap(tree) if i<j and set(m.polygons[i].vertices).isdisjoint(m.polygons[j].vertices)]
    m.calc_loop_triangles()
    np.savez(folder/(name+'.npz'),v=coords(obj.evaluated_get(dg)),f=[p.vertices[:] for p in m.loop_triangles],crosses=len(crosses))
