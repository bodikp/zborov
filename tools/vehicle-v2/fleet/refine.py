"""Fit a smooth symmetric displacement field to both calibrated views.
Run with root, input trial and output trial. All lengths in metres."""
import sys,json
from pathlib import Path
import numpy as np
from scipy import ndimage as nd
from scipy.sparse import csr_matrix,eye,vstack
from scipy.sparse.linalg import spsolve
from PIL import Image,ImageDraw
from targets import regions,rear
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from calibration import axes

root=Path(sys.argv[1])
folder=root/sys.argv[2]
dest=root/sys.argv[3]
dest.mkdir(parents=True,exist_ok=True)
read=lambda p:json.loads(p.read_text())
poses=read(root/'poses.json')
types=read(root/'types.json')
obs=read(Path(__file__).with_name('observations.json'))
shape=(12,7,4)
size=np.prod(shape)
def spline(v,n):
    t=abs((v*(n-1))[:,None]-np.arange(n))
    b=(np.maximum(0,2-t)**3-4*np.maximum(0,1-t)**3)/6
    return b/b.sum(1,keepdims=True)

def basis(p,s):
    x,y,z=p.T
    w=np.einsum('ni,nj,nk->nijk',spline(.5+x/s['L'],12),spline(y/s['H'],7),
        spline(abs(z)*2/s['W'],4)).reshape(len(x),size)
    f=s['L']/2-s['O']
    dist=np.hypot(np.minimum(abs(x-f),abs(x-f+s['B'])),np.maximum(0,y-s['r']))
    u=((dist-s['r']-.045)/.22).clip(0,1)
    return w*(u*u*(3-2*u))[:,None]

def target(poly):
    a=Image.new('L',(width,height))
    ImageDraw.Draw(a).polygon(poly,fill=255)
    return np.asarray(a)>0

def component(mask,ref):
    labels,n=nd.label(mask)
    counts=np.bincount(labels[ref],minlength=n+1)[1:]
    if not n:return mask
    if counts.max():return labels==1+counts.argmax()
    centre=np.array(nd.center_of_mass(ref))
    centres=np.array(nd.center_of_mass(mask,labels,np.arange(1,n+1)))
    return labels==1+np.linalg.norm(centres-centre,axis=1).argmin()

def add(mask,ref,name,weight):
    # Use foreground edges only. Do not fit hidden surfaces to window wipers.
    surface=nd.binary_fill_holes(nd.binary_closing(mask,iterations=2))&mask
    outer=nd.binary_fill_holes(nd.binary_closing(mask,iterations=2))
    use=surface&~nd.binary_erosion(outer)&np.isfinite(depth)
    y,x=np.where(use)
    if not len(x):return
    report[view][name]=round(float(100*(mask&ref).sum()/(mask|ref).sum()),2)
    if '--measure' in sys.argv:return
    distance=nd.distance_transform_edt(~ref)-nd.distance_transform_edt(ref)
    distance-=np.sign(distance)*.5
    gy,gx=np.gradient(nd.gaussian_filter(distance,1.1))
    n=np.c_[gx[y,x],gy[y,x]]
    uv=np.c_[x+.5,y+.5]-c
    xyz=q[:3]+np.c_[uv/f,np.ones(len(x))]@R/depth[y,x,None]
    grad=np.c_[n,-(n*uv).sum(1)/f]@R*(f*depth[y,x,None])
    z=xyz[:,2]
    t=((abs(z)-.29)/.46).clip(0,1)
    grad[:,2]*=np.sign(z)*t*t*(3-2*t)
    mat=(basis(xyz,types[key])[:,:,None]*grad[:,None,:]).reshape(len(x),-1)
    rows.append(csr_matrix(mat))
    values.append(-distance[y,x]-.5)
    weights.append(np.full(len(x),weight))

# Regularize neighbouring spline knots rather than deforming individual parts.
index=np.arange(size).reshape(shape)
links=np.concatenate([np.c_[np.take(index,range(n-1),axis=i).ravel(),np.take(index,range(1,n),axis=i).ravel()] for i,n in enumerate(shape)])
D=csr_matrix((np.tile([1,-1],len(links)),(np.arange(len(links)).repeat(2),links.ravel())),shape=(len(links),size))
from scipy.sparse import kron
penalty=kron(eye(size)*3600+D.T@D*9700,eye(3),format='csr')
results={}
report={}
for key in obs:
    rows,values,weights=[],[],[]
    for i in [1,2]:
        view=key+str(i)
        report[view]={}
        cam=poses[view]
        width,height=cam['width'],cam['height']
        q=np.r_[cam['pose'],0]
        R,f,c=axes(q,width,height)
        depth=np.fromfile(folder/(view+'.f32'),'<f4').reshape(height,width)
        labels=read(folder/(view+'-materials.json'))
        ids=np.fromfile(folder/(view+'-materials.u16'),'<u2').reshape(height,width)
        def layer(name):return np.isin(ids,[j for j,t in enumerate(labels) if t.startswith(name+' ')])
        add(np.isfinite(depth),target(obs[key][i-1][-1]),'outline',1.)
        screen,light=regions[key][:2] if i==1 else rear[key][::-1]
        if screen:
            ref=target(screen)
            add(component(layer('safety glass'),ref),ref,'glass',1.3)
        ref=target(light)
        if "--bare" not in sys.argv:
            lamps=layer("lamp cover") if i==1 else layer("stop light")|layer("clear optic")|layer("ribbed acrylic")
            add(component(lamps,ref),ref,"lamp",2.8 if i==1 else .42)
    if '--measure' in sys.argv:continue
    A=vstack(rows)
    b=np.concatenate(values)
    w=np.concatenate(weights)
    step=np.zeros(size*3)
    for _ in range(4):
        weight=w/np.hypot(1,(A@step-b)/5.)
        step=spsolve(A.T@A.multiply(weight[:,None])+penalty,A.T@(weight*b))
    results[key]=(step.reshape(-1,3).clip(-.105,.105)*1000).round(1).tolist()
    print(key,report[key+'1'],report[key+'2'])
(folder/'parts.json').write_text(json.dumps(report,indent=1))
if results:(dest/'field.json').write_text(json.dumps(results))
