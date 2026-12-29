"""Use the visible silhouette to propose small changes. Rerasterize after each proposal."""
from pathlib import Path
import sys
import json

import numpy as np
from PIL import Image
from scipy.ndimage import binary_fill_holes, binary_erosion, distance_transform_edt, map_coordinates
from scipy.optimize import least_squares
from calibration import cameras, View
from sections import basis

camera_path, folder, output = sys.argv[1:]
cameras.update(json.loads(Path(camera_path).read_text()))
samples = []
for name,cam in cameras.items():
    view = View(name,cam['width'])
    path = str(Path(folder)/name)
    depth = np.fromfile(path+'.f32','<f4').reshape(cam['height'],cam['width'])
    mask = binary_fill_holes(np.isfinite(depth))
    ref = np.asarray(Image.open(path+'-mask.png').getchannel('A'))>=128
    d = distance_transform_edt(~ref)-distance_transform_edt(ref)
    d -= np.sign(d)*.5
    y,x = np.where(mask & ~binary_erosion(mask) & np.isfinite(depth))
    xyz = view.eye+(np.c_[(np.c_[x,y]+.5-view.center)/view.f,np.ones(len(y))]@view.rotation)/depth[y,x,None]
    a,b,c = xyz.T
    fields = basis(xyz,(a>.45)&(a<.75)&(b>.92)&(np.abs(c)>.839))
    samples.append((view,d,xyz,np.stack(list(fields.values()),axis=-1)))


def loss(delta):
    values = dict(zip(fields,delta))
    continuity = [(values['upper_wrap_'+i]-values['lower_wrap_'+i])/.006 for i in 'xz']
    errors = [delta/.0012, np.tile(continuity,45)]
    for view,d,xyz,j in samples:
        uv = view.uv(xyz+j@delta)
        errors.append(map_coordinates(d,(uv[:,::-1]-.5).T,order=1,mode='nearest')+.5)
    return np.concatenate(errors)


limits = np.array([.018 if k in ['eave_y','lip_y','header_z','cowl_y'] else .04 for k in fields])
fit = least_squares(loss,np.zeros(len(fields)),bounds=(-limits,limits),loss='soft_l1',f_scale=3)
changes = dict(zip(fields,fit.x.round(5).tolist()))
print(changes)
Path(output).write_text(json.dumps(changes,indent=2)+'\n')
