"""Rigid upright alignment and a single metric scale for neural mesh proposals."""
from pathlib import Path
import sys,trimesh,numpy as np
folder=Path(sys.argv[1])
for name in sys.argv[2:]:
    raw=trimesh.load(folder/(name+'-tsr.ply'),process=False)
    pieces=raw.split(only_watertight=False)
    m=max(pieces,key=lambda p:p.area)
    p=np.asarray(m.vertices)
    def oriented(a):
        c,s=np.cos(a),np.sin(a)
        return p@np.array([[c,-s,0],[s,c,0],[0,0,1]])
    def cost(a):
        x,y,z=np.ptp(oriented(a),axis=0)
        return x*y if x>y else np.inf
    a=min(np.arange(0,np.pi,np.pi/720),key=cost)
    q=oriented(a)
    q-=.5*(q.max(0)+q.min(0))
    if q[q[:,2]>.72*q[:,2].max(),0].mean()>0:q[:,:2]*=-1
    q*=4/np.ptp(q[:,0])
    q[:,2]-=q[:,2].min()
    print(name,len(pieces),len(m.faces),np.ptp(q,axis=0),m.is_watertight)
    np.savez(folder/(name+'TSR.npz'),v=q,f=m.faces)
    corrected=q*([4,1.89,1.498]/np.ptp(q,axis=0))
    np.savez(folder/(name+'Scaled.npz'),v=corrected,f=m.faces)
