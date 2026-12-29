"""Refine registered pinhole cameras against the complete foreground contour.
Run after vehicle-pixels.mjs with scale 2. Re-rasterize after each update.
"""
import argparse,json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import binary_erosion, distance_transform_edt, map_coordinates, gaussian_filter
from scipy.optimize import least_squares

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('folder',type=Path)
parser.add_argument('initial',type=Path)
parser.add_argument('current',type=Path)
parser.add_argument('out',type=Path)
parser.add_argument('--contour-weight',type=float,default=2.5,
                    help='Balance outline distances against surveyed control points')
args=parser.parse_args()
if not np.isfinite(args.contour_weight) or args.contour_weight <= 0:
    parser.error('Expected a positive finite contour weight')
initial=json.loads(args.initial.read_text())
views=json.loads(args.current.read_text())

def camera(p,w,h):
    x,y,z,yaw,pitch,fov,shift,roll,sx=p
    a,t,r=np.radians([yaw,pitch,roll])
    c,s=np.cos,np.sin
    right=np.array([c(a),0,s(a)])
    down=np.array([s(a)*s(t),-c(t),-c(a)*s(t)])
    return (np.array([x,y,z]), np.array([right*c(r)-down*s(r),down*c(r)+right*s(r),np.cross(right,down)]),
            np.array([w*(.5+sx),h*(.5+shift)]),.5*h/np.tan(np.radians(fov/2)))

def project(p,xyz):
    origin,R,center,f=camera(p,w,h)
    uvz=(xyz-origin)@R.T
    return uvz[:,:2]*f/uvz[:,2:]+center

for key,v in views.items():
    prefix=str(args.folder/key)
    if not Path(prefix+'.f32').exists():continue
    w,h=v['width'],v['height']
    target=np.array(Image.open(prefix+'-mask.png'))[:,:,3]>=128
    depth=np.fromfile(prefix+'.f32',dtype='f').reshape(2*h,2*w)
    body=np.isfinite(depth)
    # Recover a set of visible 3D contour points from the current z buffer.
    y,x=np.nonzero(body & ~binary_erosion(body))
    x,y=x[::3],y[::3]
    start=np.r_[v['pose'],v.get('shiftX',0)]
    base=np.r_[initial[key]['pose'],initial[key].get('shiftX',0)]
    origin,R,center,f=camera(start,w,h)
    pixels=(np.stack([x,y],axis=1)+.5)/2
    world=origin+np.c_[(pixels-center)/f,np.ones(len(x))]@R/depth[y,x,None]
    field=gaussian_filter(distance_transform_edt(~target)-distance_transform_edt(target),1.5)/2
    points=np.array(v['points'],dtype=float)
    def residual(p):
        q=project(p,world)
        error=map_coordinates(field,(2*q-.5).T[::-1],order=1,mode='nearest')
        fit=project(p,points[:,:3])-points[:,3:5]
        # Prevent an easier silhouette match from sliding the wheels on the car.
        weights=np.where(np.isfinite(points[:,3:5]).all(axis=1),.65,1.65)
        return np.r_[error/np.sqrt(len(error))*args.contour_weight,
                     np.nan_to_num(fit/weights[:,None]).ravel(),
                     (p-base)/[.27,.22,.27,3,2,1.5,.03,1,.03]]
    bounds=np.array([.55,.29,.55,6,4,3,.046,1.3,.046])
    opt=least_squares(residual,np.clip(start,base-bounds,base+bounds),bounds=(base-bounds,base+bounds),x_scale='jac',loss='soft_l1',f_scale=3.5,max_nfev=80)
    if not opt.success:raise RuntimeError(opt.message)
    v['pose']=list(opt.x[:8].round(9))
    v['shiftX']=round(float(opt.x[8]),10)
    print(key,np.round(opt.x,3))
args.out.write_text(json.dumps(views,indent=2)+'\n')
