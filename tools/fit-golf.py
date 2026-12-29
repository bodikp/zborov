"""Seed Golf VI camera poses before silhouette refinement in three public photographs. Run from the repository root."""
import json
import sys
import numpy as np
from scipy.optimize import least_squares
from vehicle_projection import project, local_camera, extrema

# Centres, then outer bounds of the wheel covers. The side car has other
# wheels so use only its centres and tyre bounds. Dimensions in metres.
F, B = 1.2295, -1.3485
shots = [
    ('front', 'LS-GOLF-5K-01', 850, 568, 2.43, 1181, 1,
     [(F,335,430,[301,367,367,494]), (B,59,301,[44,259,73,342])],
     [2.081,0,.708], [705,346]),
    ('rear', 'LS-GOLF-5K-02', 850, 568, .68, 1157, 1,
     [(B,498,436,[462,371,536,502]), (F,785,306,[768,265,801,346])],
     [-2.028,0,.864], [153,247]),
    ('profile', 'LS-GOLF-ROME', 860, 431, 1.49, 550, 1,
     [(B,215,331,[157,None,274,385]), (F,678,313,[625,None,730,366])],
     None,None)
]
views={}
for name,source,w,h,yaw,focal,s,axles,badge,pick in shots:
    side=name=='profile'
    ring_radius=.315 if side else .203
    angle=np.linspace(0,2*np.pi,360,endpoint=False)
    def marks(p):
        for x,u,v,limits in axles:
            yield [x,-s*.884,.315],[u,v],2
            ring=np.stack([x+ring_radius*np.cos(angle),np.full_like(angle,-s*(.82 if side else .878)),
                           .315+ring_radius*np.sin(angle)],axis=1)
            for pt,uv in extrema(p,.74,ring,limits):
                yield pt,uv,5 if side else 3
        if badge:
            yield badge,[pick[0],None],6
    prior=np.array([yaw,.12,0,4 if side else 6,focal,w/2,h/2])
    def residual(p):
        xyz,uv,weights=zip(*marks(p))
        diff=project(p,np.array(xyz),.74)[0]-np.array(uv,dtype=float)
        return np.r_[np.nan_to_num(diff/np.array(weights)[:,None]).ravel(),
                     (p-prior)/[.4,.15,.05,4,60,38,42]]
    fit=least_squares(residual,prior)
    if not fit.success: raise RuntimeError(fit.message)
    p=fit.x
    view=local_camera(p,.74,(w,h),[(x,y) for x,y,_ in marks(p)])
    view.update(asset='object.vehicle.golf',source=source,status='fitted',
                original=[4058,2034] if side else [4272,2856])
    print(name,p.round(3),residual(p)[:-7].round(1),file=sys.stderr)
    if badge: print('badge',project(p,np.array([badge]),.74)[0],file=sys.stderr)
    views[name]=view
print(json.dumps(views,indent=2))
