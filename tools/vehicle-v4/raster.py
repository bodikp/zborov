"""Blender raycast of common cameras. Supply mesh npz or exported glb."""
from pathlib import Path
import bpy,sys,json
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
folder,*names=sys.argv[sys.argv.index('--')+1:]
folder=Path(folder)
for name in names:
    if name.endswith('.glb'):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(folder/name))
        vs=[];fs=[];k=0
        for o in bpy.context.scene.objects:
            if o.type!='MESH':continue
            m=o.data
            m.calc_loop_triangles()
            vs.extend([o.matrix_world@v.co for v in m.vertices])
            fs.extend([tuple(k+i for i in t.vertices) for t in m.loop_triangles])
            k+=len(m.vertices)
        tree=BVHTree.FromPolygons(vs,fs,all_triangles=True)
    else:
        data=np.load(folder/(name+'.npz'))
        tree=BVHTree.FromPolygons(data['v'].tolist(),data['f'].tolist(),all_triangles=True)
    for i,P in enumerate(np.load(folder/'views.npy')):
        a=np.linalg.inv(P[:,:3])
        origin=Vector(-a@P[:,3])
        h=[294,306,320,313,294][i]
        out=np.zeros((h,460,4),dtype='f')
        dx=Vector(a[:,0]*2)
        for y in range(h):
            d=Vector(a@np.array([1,y*2+1,1]))
            for x in range(460):
                hit,n,_,dist=tree.ray_cast(origin,d)
                if hit is not None:
                    if d.dot(n)>0:n.negate()
                    out[y,x]=(*n,dist/d.length)
                d+=dx
        np.save(folder/f'{name}-{i}.npy',out)
