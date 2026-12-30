"""Register a generated 2x2 guide sheet to a reference mask without local warping.
Usage: python register_guides.py [--single] guide.png reference-mask.png [model-clay.png]
"""
import json
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_erosion, binary_fill_holes, distance_transform_edt, map_coordinates
from scipy.optimize import least_squares

def outline(mask):
    return mask & ~binary_erosion(mask)

def boundary(mask):
    return np.argwhere(outline(mask))[:,::-1].astype(float)

def field(mask):
    return distance_transform_edt(~outline(mask))*np.where(mask,-1,1)

def matrix(p):
    x,y,scale,angle=p
    c,s=np.cos(angle)*scale,np.sin(angle)*scale
    return np.array([[c,-s,x],[s,c,y],[0,0,1.]])

def sample(src,xy):
    return map_coordinates(src,xy[:,::-1].T,order=1,mode='nearest')

def apply(xy,mat):
    return xy@mat[:2,:2].T+mat[:2,2]

def register(moving,fixed):
    a,b=boundary(moving),boundary(fixed)
    da,db=field(moving),field(fixed)
    def residual(p):
        m=matrix(p)
        return np.r_[sample(db,apply(a,m)),sample(da,apply(b,np.linalg.inv(m)))*p[2]]
    scale=np.ptp(b[:,0])/np.ptp(a[:,0])
    offset=(b.min(0)+b.max(0)-scale*(a.min(0)+a.max(0)))/2
    fit=least_squares(residual,[*offset,scale,0],loss='soft_l1',f_scale=3,x_scale='jac')
    return matrix(fit.x)

def stats(moving,fixed,mat):
    # Sample back into the mask grid. Statistics use that grid's pixel units.
    coords=np.indices(fixed.shape).reshape(2,-1)[::-1].T
    xy=apply(coords,np.linalg.inv(mat))
    mapped=map_coordinates(moving.astype(float),xy[:,::-1].T,order=1,mode='constant').reshape(fixed.shape)>.5
    d=np.r_[distance_transform_edt(~outline(fixed))[outline(mapped)],
            distance_transform_edt(~outline(mapped))[outline(fixed)]]
    return dict(iou=round(float((mapped&fixed).sum()/(mapped|fixed).sum()),5),
                median=float(np.median(d)),p95=round(float(np.percentile(d,95)),2))

if __name__=='__main__':
    single='--single' in sys.argv
    if single:
        sys.argv.remove('--single')
    sheet=np.asarray(Image.open(sys.argv[1]).convert('RGB'))
    h,w=sheet.shape[0]//2,sheet.shape[1]//2
    fixed=np.asarray(Image.open(sys.argv[2]).getchannel('A'))>=128
    masks={key:binary_fill_holes(tile.max(2)>10) for key,tile in
           [('clay',sheet[:h,:w]),('depth',sheet[:h,w:]),('normals',sheet[h:,:w])]}
    if single:
        h,w=sheet.shape[:2]
        masks={'clay':binary_fill_holes(sheet.max(2)>10)}
    naive=np.diag([fixed.shape[1]/w,fixed.shape[0]/h,1])
    fit=register(masks['clay'],fixed)
    report=dict(matrix=fit.tolist(),raw=stats(masks['clay'],fixed,naive))
    for key,mask in masks.items():
        report[key]=stats(mask,fixed,fit)
    if len(sys.argv)>3:
        model=np.asarray(Image.open(sys.argv[3]).getchannel('A'))>=128
        assert model.shape==fixed.shape
        report['model']=stats(model,fixed,np.eye(3))
    print(json.dumps(report,indent=2))
