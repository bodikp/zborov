"""Integrate perspective normals, anchored by relative depth. Also fit an
editable coarse tensor spline to the recovered cloud with template priors."""
from evidence import *
from pathlib import Path
import sys
from PIL import Image
from scipy.ndimage import binary_erosion
from scipy import sparse
from scipy.sparse.linalg import spsolve
from scipy.interpolate import BSpline
folder=Path(sys.argv[1])
def unit(x):
    return x/np.maximum(np.linalg.norm(x,axis=-1,keepdims=True),1e-9)
def read(name):
    return np.array(Image.open(folder/(name+'.png')).convert('RGB').resize((460,294)),float)
def mesh(z,valid,name):
    points=origin+rays*z[...,None]
    idx=np.arange(z.size).reshape(z.shape)
    v=points.reshape(-1,3)
    q=idx[:-1,:-1].ravel()
    f=np.vstack([np.stack([q,q+460,q+1],1),np.stack([q+1,q+460,q+461],1)])
    ok=valid.ravel()[f].all(1)&(np.ptp(z.ravel()[f],axis=1)<.095)
    used,f=np.unique(f[ok].ravel(),return_inverse=True)
    np.savez(folder/(name+'.npz'),v=v[used],f=f.reshape(-1,3))
    return points
P=cams[0]
A=np.linalg.inv(P[:,:3])
origin=-A@P[:,3]
Y,X=np.mgrid[:294,:460]
rays=np.stack([X*2+1,Y*2+1,0*X+1],-1)@A.T
R=unit(np.array([A[:,0],-A[:,1],P[2,:3]*-1]))
normal=unit((read('normals')/127.5-1)@R)
depth=read('depth').mean(-1)
mask=binary_erosion((depth>15)&(read('normals').max(-1)>48),iterations=2)
shell=np.load(folder/'shell-0.npy')
valid=mask&(shell[:,:,3]>0)
# Fit only scale and offset. V3 agreement is a diagnostic, never ground truth.
z0=shell[:,:,3]
scale,offset=np.linalg.lstsq(np.column_stack([depth[valid],np.ones(valid.sum())]),z0[valid],rcond=None)[0]
raw=depth*scale+offset
mesh(raw,mask,'depth')
angle=np.degrees(np.arccos(np.clip((normal*shell[:,:,:3]).sum(-1),-1,1)))
print('depth coefficients',scale,offset,'normal disagreement p50/90',np.percentile(angle[valid],[50,90]))
# For a perspective ray r and radial scale Z, d log Z = -n.dr / n.r.
g=np.arange(depth.size).reshape(depth.shape)
a=[];b=[];rhs=[]
for d in (1,460):
    i=g[:,:-1] if d==1 else g[:-1,:]
    i=i.ravel();j=i+d
    n=normal.reshape(-1,3)
    ray=rays.reshape(-1,3)
    dot=np.sum(n[i]*ray[i],1)
    ok=mask.ravel()[i]&mask.ravel()[j]&(dot<-.22)&((n[i]*n[j]).sum(1)>.9)&(abs(raw.ravel()[i]-raw.ravel()[j])<.115)
    a.extend(i[ok]);b.extend(j[ok])
    rhs.extend(-np.sum(n[i[ok]]*(ray[j[ok]]-ray[i[ok]]),1)/dot[ok])
D=sparse.coo_matrix((np.tile([-1.,1.],len(a)),(np.arange(len(a)).repeat(2),np.stack([a,b],1).ravel())),shape=(len(a),depth.size)).tocsr()
strength=.0025
z=np.exp(spsolve(D.T@D+strength*sparse.eye(depth.size),D.T@rhs+strength*np.log(raw.ravel()))).reshape(depth.shape)
cloud=mesh(z,mask,'integrated')
for label,h in [('depth',raw),('integrated',z)]:
    print(label,'median/p90 mm to shell',np.percentile(abs(h-z0)[valid]*1000,[50,90]))
# Template retopology. Solve for 9 x 5 x 5 cubic B-spline controls.
# Constrain correspondence to the shell normal and use both sides symmetrically.
def weights(xyz):
    q=np.clip((abs(xyz)*[0,1,1]+xyz*[1,0,0]+[2,0,0])/[4,.85,1.52],0,1)
    B=[]
    for t,n in zip(q.T,[9,5,5]):
        B.append(BSpline.design_matrix(t,np.r_[np.zeros(3),np.linspace(0,1,n-2),np.ones(3)],3).toarray())
    return np.einsum('ia,ib,ic->iabc',*B).reshape(len(q),-1)
ok=valid&(abs(z-z0)<.06)&(angle<25)
src=(origin+rays*z0[...,None])[ok]
n=shell[ok,:3]
d=np.sum((cloud[ok]-src)*n,axis=1)
M=weights(src)
ctrl=np.linalg.solve(M.T@M+7*np.eye(225),M.T@(np.clip(d,-.025,.025)[:,None]*n))
np.save(folder/'hybrid.npy',ctrl)
shellmesh=np.load(folder/'shell.npz')
v=shellmesh['v'];f=shellmesh['f']
delta=weights(v)@ctrl
delta[:,1]*=np.tanh(v[:,1]*12)
v=v+delta
np.savez(folder/'hybrid.npz',v=v,f=f)
print('retopology samples',len(src),'max movement mm',1000*np.linalg.norm(delta,axis=1).max())
