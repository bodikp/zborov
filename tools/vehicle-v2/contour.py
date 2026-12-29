"""One contour registration trial with fixed camera landmarks, measured at Lab size."""
from pathlib import Path
import json
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import binary_fill_holes, binary_erosion, distance_transform_edt, map_coordinates
from scipy.optimize import least_squares
from calibration import axes
from solve import marks


def fit(view, prefix, landmarks, idx):
    w,h = view['width'],view['height']
    p0 = np.array([*view['pose'],view.get('shiftX',0)])
    depth = np.fromfile(prefix+'.f32','<f4').reshape(h,w)
    ref = np.asarray(Image.open(prefix+'-mask.png').getchannel('A'))>=128
    mask = binary_fill_holes(np.isfinite(depth))
    y,x = np.where(mask & ~binary_erosion(mask) & np.isfinite(depth))
    d = distance_transform_edt(~ref)-distance_transform_edt(ref)
    d -= np.sign(d)*.5
    r,f,c = axes(p0,w,h)
    pts = p0[:3]+(np.c_[(np.c_[x,y]+.5-c)/f,np.ones(len(x))]@r)/depth[y,x,None]
    pins = []
    for key,row in marks.items():
        xyz = landmarks[key]
        if row[idx+1]:
            pins.append([*xyz,*np.multiply(row[idx+1],w/900)])
        if idx==0 and row[4]:
            pins.append([*np.multiply(xyz,[1,1,-1]),*np.multiply(row[4],w/900)])
    pins = np.array(view['points'][:10]+pins,float)

    def loss(p):
        r,f,c = axes(p,w,h)

        def project(a):
            q = (a-p[:3])@r.T
            return c+f*q[:,:2]/q[:,2:]

        diff = project(pins[:,:3])-pins[:,3:]
        uv = project(pts)
        contour = map_coordinates(d,(uv[:,::-1]-.5).T,order=1,mode='nearest')+.5
        # Area imbalance must not wash out the internal landmarks.
        return np.r_[contour, np.tile(diff[np.isfinite(diff)],30),
                     (p-p0)*40/[.16,.1,.16,2,2,2,.04,1,.04]]
    p = least_squares(loss,p0,loss='soft_l1',f_scale=3,x_scale='jac').x
    view.update(pose=p[:8].tolist(),shiftX=p[8])
    print(prefix,(p-p0).round(4))


if __name__ == '__main__':
    src,folder,dest = sys.argv[1:]
    views = json.loads(Path(src).read_text())
    landmarks = json.loads(Path(src+'.points').read_text())
    for idx,(name,view) in enumerate(views.items()):
        fit(view,str(Path(folder)/name),landmarks,idx)
    Path(dest).write_text(json.dumps(views,indent=2))
