"""Fit the T5 sliding guide endpoints to both fixed E13 cameras."""
import json
from pathlib import Path
import sys
import numpy as np
from scipy.optimize import least_squares
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from calibration import axes

cameras = json.loads((Path(sys.argv[1])/'poses.json').read_text())
# Outer ends of the dark channel in each photo, ordered rear to front.
marks = {'t51': [[25,106],[59,115]], 't52': [[239,152],[327,145]]}

def project(params, key):
    camera = cameras[key]
    pose = np.r_[camera['pose'], 0]
    rotation, focal, centre = axes(pose, camera['width'], camera['height'])
    start, end, height = params
    # Approximate outer skin using the nominal half-width plus 10 mm.
    side = np.sign(pose[2])*.962
    xyz = np.array([[start,height,side], [end,height,side]])
    uv = (xyz-pose[:3])@rotation.T
    return centre+focal*uv[:,:2]/uv[:,2:]

def residual(params):
    return np.concatenate([(project(params,key)-target).ravel() for key,target in marks.items()])

initial = [-2.236,-1.038,1.233]
solution = least_squares(residual,initial)
assert solution.success
for params in [initial,solution.x]:
    print('Channel endpoints and height in metres', np.round(params,4))
    for key in marks:
        print(key, project(params,key).round(2).tolist())
    errors = residual(params).reshape(-1,2)
    print('Mean endpoint error in px', round(float(np.linalg.norm(errors,axis=1).mean()),2))

# Verify actual hardware positions after mounting on the deformed panels.
# The local parked GLB already contains vehicle-space vertex coordinates.
glb = (Path(sys.argv[1])/'final/t5-finish.glb').read_bytes()
model = json.loads(glb[20:20+int.from_bytes(glb[12:16],'little')])
channels = {}
for node in model['nodes']:
    if 'mesh' not in node:
        continue
    primitive = model['meshes'][node['mesh']]['primitives'][0]
    if model['materials'][primitive['material']]['name']!='guide channel':
        continue
    assert not any(k in node for k in ('matrix','translation','rotation','scale'))
    pos = model['accessors'][primitive['attributes']['POSITION']]
    lo,hi = np.array(pos['min']),np.array(pos['max'])
    assert hi[0]-lo[0]>1
    channels[np.sign(lo[2])] = np.array([lo[0],hi[0]]), (lo+hi)/2

errors = []
for key in marks:
    camera = cameras[key]
    pose = np.r_[camera['pose'],0]
    rotation,focal,centre = axes(pose,camera['width'],camera['height'])
    ends,mid = channels[np.sign(pose[2])]
    xyz = np.tile(mid,(2,1))
    xyz[:,0] = ends
    uv = (xyz-pose[:3])@rotation.T
    xy = centre+focal*uv[:,:2]/uv[:,2:]
    errors.extend(np.linalg.norm(xy-marks[key],axis=1))
    print(key,'export',xy.round(2).tolist())
print('Export mean endpoint error in px',round(float(np.mean(errors)),2))
