"""Joint fit of the two Montélimar photos. Wheel controls only.

python tools/check-octavia-pair.py > /tmp/pair.json
Both sources were resized to 960 pixels wide without changing the crop.
Matching wheels and phone metadata suggest a common rim radius and focal length.
"""
import json
import sys
import numpy as np
from scipy.optimize import least_squares
from vehicle_projection import local_camera, project, extrema

# Near-side hub, left/right/top/bottom alloy edges. The stand in 01
# obscures the leading wheel's left rim. No inferred observation there.
views = [
    (570, -1, [(104,290,84,124,247,333), (477,422,None,524,356,489)]),
    (572, 1, [(858,280,842,875,237,322), (548,435,507,589,365,504)])
]
angles = np.arange(360)*np.pi/180

def wheels(side, radius):
    for x, offset in [(-1.2465,.870),(1.4395,.876)]:
        hub = [x,side*offset,.316]
        rim = np.column_stack((radius*np.cos(angles), np.zeros(360),
                               radius*np.sin(angles))) + hub
        yield hub, rim

def controls(params, i):
    return np.r_[params[6*i:6*i+4], params[-2], params[6*i+4:6*i+6]]

def residual(params):
    errors = []
    for i,(h,side,measurements) in enumerate(views):
        camera = controls(params,i)
        for (hub,rim),picks in zip(wheels(side,params[-1]),measurements):
            uv=project(camera, np.vstack((hub,rim)), .73)[0]
            u,v=uv.T
            fit=[*uv[0],u.min(),u.max(),v.min(),v.max()]
            errors.extend((a-b)/weight for a,b,weight in zip(fit,picks,[2,2,3,3,3,3]) if b is not None)
        errors.extend([camera[2]/.03,(camera[5]-480)/40,(camera[6]-h/2)/32])
    # EXIF gives 4.48 mm, without a reliable final sensor crop.
    return np.r_[errors,(params[-2]-765)/130,(params[-1]-.215)/.012]

def main():
    start = [2.60,.14,0,4.9,480,285,-2.60,.14,0,4.9,480,286,765,.215]
    result=least_squares(residual,start)
    if not result.success:
        raise RuntimeError(result.message)
    params=result.x
    out={}
    for i,(h,side,measurements) in enumerate(views):
        camera=controls(params,i)
        marks=[]
        for (hub,rim),picks in zip(wheels(side,params[-1]),measurements):
            marks.append((hub,picks[:2]))
            marks.extend(extrema(camera,.73,rim,[picks[k] for k in (2,4,3,5)]))
        v=local_camera(camera,.73,(960,h),marks)
        v.update(asset='object.vehicle.octavia',status='fitted',original=[1300,772+3*i],
                 source=f'LS-OCTAVIA-MONTELIMAR-0{i+1}')
        out['mont-'+str(i+1)]=v
        print(i+1, np.round(camera,3),file=sys.stderr)
    print('Rim radius',params[-1],file=sys.stderr)
    print(json.dumps(out,indent=2))

if __name__=='__main__':
    main()
