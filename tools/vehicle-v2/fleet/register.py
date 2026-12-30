"""Estimate a camera correction on frozen geometry. Never move the validation camera."""
import json,sys
from pathlib import Path
import numpy as np
from scipy import ndimage as nd
from scipy.optimize import least_squares
from PIL import Image,ImageDraw
from targets import regions,rear
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from calibration import axes

root,trial,out=Path(sys.argv[1]),sys.argv[2],Path(sys.argv[3])
out.mkdir(exist_ok=True)
read=lambda p:json.loads(p.read_text())
obs=read(Path(__file__).with_name('observations.json'))
poses=read(root/'poses.json')
types=read(root/'types.json')

def solve(key,i):
    view=key+str(i+1)
    cam=poses[view]
    w,h,side,front,back,poly=obs[key][i]
    q=np.r_[cam['pose'],0.]
    R,f,c=axes(q,w,h)
    depth=np.fromfile(root/trial/(view+'.f32'),'<f4').reshape(h,w)
    labels=read(root/trial/(view+'-materials.json'))
    mat=np.fromfile(root/trial/(view+'-materials.u16'),'<u2').reshape(h,w)
    def layer(*names):
        return np.isin(mat,[j for j,t in enumerate(labels) if any(t.startswith(n+' ') for n in names)])
    rows=[]
    def collect(mask,shape,weight,part=True):
        ref=Image.new('L',(w,h))
        ImageDraw.Draw(ref).polygon(shape,fill=1)
        ref=np.asarray(ref)>0
        if part:
            ids,n=nd.label(nd.binary_closing(mask,iterations=2))
            lab=1+np.argmax(np.bincount(ids[ref],minlength=n+1)[1:])
            mask=mask&(ids==lab)
        boundary=nd.binary_fill_holes(nd.binary_closing(mask,iterations=2))
        y,x=np.where(mask&~nd.binary_erosion(boundary))
        dist=nd.distance_transform_edt(~ref)-nd.distance_transform_edt(ref)
        xyz=q[:3]+np.c_[(np.c_[x,y]+.5-c)/f,np.ones(len(x))]@R/depth[y,x,None]
        rows.append((xyz,nd.gaussian_filter(dist-.5*np.sign(dist),.9),weight))
    collect(np.isfinite(depth),poly,1,False)
    screen,lens=regions[key][:2] if not i else rear[key][::-1]
    if screen:collect(layer('safety glass'),screen,1.15)
    lamps=layer('lamp cover') if not i else layer('stop light','ribbed acrylic','clear optic')
    collect(lamps,lens,1.2)
    t=types[key]
    hubs=np.array([[t['L']/2-t['O']-j*t['B'],t['r'],side*(t['W']/2-.025)] for j in [0,1]])
    def pose(p):
        r=q.copy()
        r[:3]+=p[:3]@R
        r[[3,4,5,7]]+=p[3:]
        return r
    def residual(p):
        r=pose(p)
        rot,F,C=axes(r,w,h)
        def project(pts):
            z=(pts-r[:3])@rot.T
            return C+F*z[:,:2]/z[:,2:]
        errors=[nd.map_coordinates(dist,(project(xyz)[:,::-1]-.5).T,order=1,mode='nearest')*weight
                for xyz,dist,weight in rows]
        wheel=project(hubs)-np.array([front[:2],back[:2]])
        return np.concatenate(errors+[np.tile(wheel.ravel(),16),p/bounds*9])
    bounds=np.array([.45,.43,.65,4,4,q[5]*.16,1.7])
    fit=least_squares(residual,np.zeros(7),bounds=(-bounds,bounds),loss='soft_l1',f_scale=3,x_scale='jac')
    cam['pose']=pose(fit.x)[:8].tolist()
    print(view,fit.x.round(3))
for key in obs:
    for i in range(2):solve(key,i)
(out/'poses.json').write_text(json.dumps(poses,indent=1)+'\n')
