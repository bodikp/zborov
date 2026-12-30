"""Front-view perspective recovery. Inputs: cameras.json raster_dir E08_dir output_dir."""
from pathlib import Path
import sys,json
import numpy as np
from scipy.ndimage import binary_erosion
from scipy.sparse import coo_matrix,eye
from scipy.sparse.linalg import spsolve
from PIL import Image
from calibration import View,cameras

cam,base,ref,out=map(Path,sys.argv[1:])
out.mkdir(exist_ok=True,parents=True)
cameras.update(json.loads(cam.read_text()))
w,h=cameras['front']['width'],cameras['front']['height']
view=View('front',w)
y,x=np.indices((h,w))
rays=np.stack([(x+.5-view.center[0])/view.f,(y+.5-view.center[1])/view.f,np.ones_like(x)],-1)
inv=np.fromfile(base/'front.f32','<f4').reshape(h,w)
model=np.isfinite(inv)&(inv>0)
z=np.divide(1.,inv,out=np.zeros_like(inv),where=model)
def unit(a):
    return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def normal(d):
    dy,dx=np.gradient(d[...,None]*rays,axis=(0,1))
    return unit(np.cross(dy,dx))
def dot(a,b):
    return (a*b).sum(-1)
def angle(a,b):
    return np.degrees(np.arccos(dot(a,b).clip(-1,1)))
def load(name):
    return np.asarray(Image.open(ref/(name+'.png')).convert('RGB').resize((w,h),Image.Resampling.BILINEAR),float)
def save(name,a):
    Image.fromarray(np.clip(a,0,255).astype('uint8')).save(out/(name+'.png'))
def report(label,a):
    print(label,np.round(np.percentile(a,[50,90]),2).tolist())
# Rays use right, down, forward. Image colours use right, up, toward viewer.
flip=np.array([1,-1,-1])
n=normal(z)
raw=load('normal')
g=unit(raw/127.5-1)*flip
grey=load('depth').mean(-1)/255
valid=binary_erosion((grey>.04)&(raw.max(-1)>80),iterations=3)
common=valid&binary_erosion(model,iterations=3)&(np.hypot(*np.gradient(z))<.035)
delta=angle(n,g)
save('model-normal',np.where(model[...,None],127.5*(1+n*flip),0))
save('angular-error',np.where(common,delta*255/90,0))
report('normal degrees',delta[common])
for region,(l,t,r,b) in dict(door=(158,257,241,342),bonnet=(486,237,665,288),
        windscreen=(315,112,468,185),lamp=(455,326,550,361),bumper=(469,392,630,441)).items():
    report(region,delta[common&(x>=l)&(y>=t)&(x<r)&(y<b)])
# Estimate only a global scale and intercept on spatially sparse samples.
train=common&(x%27==9)&(y%27==9)
test=common&~train
slope,bias=np.polyfit(grey[train],z[train],1)
print('calibration',train.sum(),slope,bias)
depth=grey*slope+bias
report('depth vs generated normal degrees',angle(normal(depth),g)[common])
report('requested range mm',abs(7.4-3.8*grey-z)[test]*1000)
# Sparse integration in log Z. On a locally planar patch n dot (Zj*rj-Zi*ri)=0.
# Use the mean normal of each pair and exclude depth and orientation jumps.
def integrate(d,a,mask,strength):
    idx=np.full(mask.shape,-1,int)
    size=mask.sum()
    idx[mask]=np.arange(size)
    i,j=np.hstack([np.array([u.ravel(),v.ravel()]) for u,v in
        [(idx[1:],idx[:-1]),(idx[:,1:],idx[:,:-1])]])
    ok=(i>=0)&(j>=0)
    i,j=i[ok],j[ok]
    p,r,b=d[mask],rays[mask],a[mask]
    avg=unit(b[i]+b[j])
    ci,cj=-dot(avg,r[i]),-dot(avg,r[j])
    ok=(ci>.12)&(cj>.12)&(abs(p[i]-p[j])<.085)&(dot(b[i],b[j])>.8)
    target=np.log(ci[ok]/cj[ok])
    e=np.arange(ok.sum())
    A=coo_matrix((np.tile([-1.,1.],len(e)),(e.repeat(2),np.c_[i[ok],j[ok]].ravel())),shape=(len(e),size)).tocsr()
    result=d.copy()
    result[mask]=np.exp(spsolve(eye(size,format='csr')+strength*(A.T@A),np.log(p)+strength*(A.T@target)))
    return result

def mesh(label,d,mask):
    ids=np.full(mask.shape,-1,int)
    ids[mask]=np.arange(mask.sum())
    a,b,c,e=[t.ravel() for t in (ids[:-1,:-1],ids[:-1,1:],ids[1:,:-1],ids[1:,1:])]
    tri=np.vstack([np.c_[a,c,b],np.c_[b,c,e]])
    tri=tri[(tri>=0).all(1)]
    tri=tri[np.ptp(d[mask][tri],axis=1)<.105]
    pos=view.eye+(rays[mask]*d[mask,None])@view.rotation
    print(label,len(pos),len(tri),'reprojection px',abs(view.uv(pos)-np.c_[x[mask]+.5,y[mask]+.5]).max())
    with (out/(label+'.obj')).open('w') as f:
        np.savetxt(f,pos,fmt='v %.7f %.7f %.7f')
        np.savetxt(f,tri+1,fmt='f %d %d %d')
    save(label+'-error',np.where(test,abs(d-z)*255/.5,0))
    report(label+' mm',abs(d-z)[test]*1000)
    report(label+' orientation vs model',angle(normal(d),n)[test])

mesh('control',z,model)
mesh('depth-only',depth,valid)
mesh('fused',integrate(depth,g,valid,225),valid)
quantized=np.round(z*255/4)*4/255
report('quantized control mm',abs(quantized-z)[test]*1000)
corrected=integrate(quantized,n,binary_erosion(model),225)
report('control with normals mm',abs(corrected-z)[test]*1000)
