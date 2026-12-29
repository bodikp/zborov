"""Fit a symmetric displacement cage. Depth maps stay local. See vehicle-depth.md."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import minimum_filter, maximum_filter, distance_transform_edt
from scipy.optimize import least_squares, lsq_linear

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('folder',type=Path)
parser.add_argument('car')
parser.add_argument('views',nargs='+')
parser.add_argument('--depth-weight',type=float,default=1)
parser.add_argument('--output',type=Path)
parser.add_argument('--depth-views',nargs='+')
args=parser.parse_args()
views=json.loads(Path(f'assets/object/vehicle/{args.car}/cameras.json').read_text())
traces=json.loads(Path('evidence/collections/living-streets/vehicle-traces.json').read_text())
spec=json.loads((args.folder/'spec.json').read_text())[args.car]
l,h,w=spec['L']/2,spec['H'],spec['W']/2
f=l-spec['O']
b=f-spec['B']

def basis(p):
    x,y,z=p.T
    # Cubic hat functions, with flat derivatives at the knots.
    def weights(v,n):
        t=np.maximum(0,1-abs(v[:,None].clip(0,1)*(n-1)-np.arange(n)))
        return t*t*(3-2*t)
    grid=np.einsum('ij,ik,il->ijkl',weights(.5+x/(2*l),5),weights(y/h,4),
                   weights(abs(z)/w,2)).reshape(len(x),40)
    # Wheel lips, keel, crown and extremal dimensions remain constrained.
    a=np.hypot(np.minimum(abs(x-b),abs(x-f)),np.maximum(y-spec['r'],0))
    pin=np.clip((a-spec['r']-.07)/.22,0,1)*np.clip((y-.16)/.27,0,1)
    scale=np.array([np.clip((l-abs(x))/.24,0,1),np.clip((h-y)/.081,0,1),
                    np.clip(z/.32,-1,1)*np.clip((w-abs(z))/.093,0,1)]).T
    return (grid*pin[:,None])[:,:,None]*scale[:,None,:]

def rows(name):
    v=views[name]
    stem=str(args.folder/f'{args.car}-{name}')
    W,H=v['width'],v['height']
    raw=np.fromfile(stem+'.f32','f').reshape(H*2,W*2)[::2,::2].astype(float)
    mask=np.asarray(Image.open(stem+'.png'))[::2,::2]
    valid=np.isfinite(raw)
    raw[~valid]=0
    paint=(mask[:,:,0]==40)
    wheels=(mask[:,:,0]==27)
    eye=np.array(v['pose'][:3])
    a,t,angle,roll=np.radians(np.array(v['pose'])[[3,4,5,7]])
    c,s=np.cos,np.sin
    right=np.array([c(a),0,s(a)])
    down=np.array([s(a)*s(t),-c(t),-c(a)*s(t)])
    forward=np.cross(right,down)
    R=np.array([right*c(roll)-down*s(roll),down*c(roll)+right*s(roll),forward])
    focal=H*.5/np.tan(angle/2)
    yy,xx=np.indices(raw.shape)
    u=(xx+.25-W*(.5+v.get('shiftX',0)))/focal
    j=(yy+.25-H*(.5+v['pose'][6]))/focal
    rays=np.stack([u,j,np.ones_like(j)],axis=2)@R
    z=1/np.maximum(raw,.01)
    xyz=eye+rays*z[:,:,None]
    # Anchor the affine inverse-depth scale on tyres and stable mesh areas.
    # Separate regressions for original and horizontally flipped inference.
    core=minimum_filter(valid,15)
    stable=core & (paint | wheels) & ((maximum_filter(z,7)-minimum_filter(z,7))<.25)
    anchor=stable & (wheels | ((xx%5==0)&(yy%5==0)))
    if anchor.sum()<100: raise ValueError('insufficient depth anchors')
    def align(pred):
        p=pred[anchor].astype(float)
        target=raw[anchor]
        fit=least_squares(lambda x:(p*x[0]+x[1]-target)/target**2,
                          np.polyfit(p,target,1),loss='soft_l1',f_scale=.045)
        if fit.x[0]<=0: raise ValueError('invalid depth polarity')
        return 1/np.maximum(pred*fit.x[0]+fit.x[1],.01)
    A,B=map(align,np.load(stem+'.npy'))
    err=(A+B)/2-z
    dy,dx=np.gradient(xyz,axis=(0,1))
    normal=np.cross(dx,dy)
    length=np.linalg.norm(normal,axis=2)
    normal/=np.maximum(1e-8,length)[:,:,None]
    cos=np.sum(normal*rays,axis=2)
    good=stable & paint & (abs(A-B)<.11) & (abs(err)<.24) & (abs(cos)>.32)
    sample=good & (xx%6==0) & (yy%6==0)
    print(name,'tyre median |dz| mm',round(np.median(abs(err[wheels&core]))*1000),
          'solid median |dz| mm',round(np.median(abs(err[stable&paint]))*1000),
          'selected',sample.sum())
    if sample.sum()<30:raise ValueError('insufficient reliable depth')
    mat=(basis(xyz[sample])*normal[sample,None,:]).reshape(-1,120)
    target=(err*cos)[sample]
    weight=args.depth_weight*5/np.sqrt(len(mat))
    if args.depth_views and name not in args.depth_views: weight=0
    yield mat*weight,target*weight
    # Projected outline discrepancies perpendicular to the visible contour.
    boundary=valid & ~minimum_filter(valid,3)
    _,near=distance_transform_edt(~boundary,return_indices=True)
    values=[]
    for row in traces:
        if row['key']!=args.car or row['camera']!=name:continue
        for label,axis,marks in row['edges']:
            if axis not in ('top','left','right','bottom') or label in row.get('intervals',{}):continue
            for x,y in marks:
                Y,X=near[:,y,x]
                if np.hypot(X-x,Y-y)>48:continue
                direction=((x-X)*(R[0]-u[Y,X]*forward)+(y-Y)*(R[1]-j[Y,X]*forward))
                dist=np.linalg.norm(direction)
                if dist<.01:continue
                values.append((xyz[Y,X],direction/dist,dist*z[Y,X]/focal))
    if values:
        P,N,D=map(np.array,zip(*values))
        yield (basis(P)*N[:,None,:]).reshape(-1,120),D

blocks=[pair for name in args.views for pair in rows(name)]
I=np.eye(120).reshape(5,4,2,3,120)
regularize=np.vstack([np.eye(120)*1.1]+[np.diff(I,axis=i).reshape(-1,120)*.65 for i in range(3)])
A=np.vstack([a for a,_ in blocks]+[regularize])
B=np.concatenate([b for _,b in blocks]+[np.zeros(len(regularize))])
result=lsq_linear(A,B,bounds=(-.043,.043))
if not result.success:raise RuntimeError(result.message)
if args.output:
    args.output.write_text(json.dumps(np.round(result.x.reshape(-1,3)*1000,1).tolist())+'\n')
