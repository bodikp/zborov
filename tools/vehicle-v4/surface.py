"""Two editable cage experiments, starting at the same evaluated V3 shell."""
from pathlib import Path
import bpy,sys,numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'vehicle-v3'))
import body
folder=Path(sys.argv[-1]).resolve()
def basis(t,n):
    knots=np.r_[np.zeros(3),np.linspace(0,1,n-2),np.ones(3)]
    t=np.clip(t[:,None],0,1-1e-10)
    a=((t>=knots[:-1])&(t<knots[1:])).astype(float)
    for d in (1,2,3):
        den=np.maximum(1e-10,knots[d:]-knots[:-d])
        a=((t-knots[:len(den)])/den*a)[:,:-1]+((knots[d:]-t)/den*a)[:,1:]
    return a
def solve(v,name):
    if name=='retopo':
        ctrl=np.load(folder/'hybrid.npy')
        p=v.reshape(-1,3)
        x,y,z=p.T
        M=np.einsum('ia,ib,ic->iabc',basis((x+2)/4,9),basis(abs(y)/.85,5),basis(z/1.52,5)).reshape(len(x),-1)
        motion=M@ctrl
        motion[:,1]*=np.tanh(12*y)
        return v+motion.reshape(v.shape)
    out=v.copy()
    # Fit longitudinal bonnet curves by penalising variation of curvature.
    # Last three points across the fold at the shoulder stay fixed.
    for j in range(-5,6):
        x,y,z=v[1:11,j].T
        D=np.eye(len(x))
        for k in (1,2,3):
            D=np.diff(D,axis=0)*k/(x[k:]-x[:-k])[:,None]
        weight=np.diag([1e7,1e5,1,1,1,1,1,1,1e5,1e7])
        out[1:11,j,2]=np.linalg.solve(weight+1e-6*D.T@D,weight@z)
    return out
for name in ['shell','curvature','retopo']:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    o=body.master('shell')
    v=np.array([tuple(q.co) for q in o.data.vertices]).reshape(len(body.stations),-1,3)
    xyz=solve(v,name) if name!='shell' else v
    for q,p in zip(o.data.vertices,xyz.reshape(-1,3)):q.co=p
    o.data.update()
    bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get()
    tree=BVHTree.FromObject(o,dg)
    # Geometric check on the evaluated surface, away from the grille and scuttle.
    rates=[]
    for y in np.linspace(0,.36,7):
        x=np.linspace(1.05,1.79,18)
        z=np.array([tree.ray_cast(Vector((xx,y,2)),Vector((0,0,-1)))[0].z for xx in x])
        rates.extend(np.diff(z,n=3)/np.diff(x)[0]**3)
    m=o.evaluated_get(dg).data
    cross=sum(1 for i,j in tree.overlap(tree) if i<j and set(m.polygons[i].vertices).isdisjoint(m.polygons[j].vertices))
    print('SURFACE',name,round(np.sqrt(np.mean(np.square(rates))),3),round(np.linalg.norm(xyz-v,axis=2).max()*1000,2),cross)
    if name!='shell':
        m.calc_loop_triangles()
        np.savez(folder/(name+'.npz'),v=[q.co[:] for q in m.vertices],f=[p.vertices[:] for p in m.loop_triangles])
        bpy.ops.wm.save_as_mainfile(filepath=str(folder/(name+'.blend')))
