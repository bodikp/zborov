"""Measure hatch shut line and sliding-door cuts on parked study GLBs."""
import json
from pathlib import Path
import sys
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from calibration import axes


def meshes(root, key):
    blob = (root/'final'/(key+'-finish.glb')).read_bytes()
    end = 20 + int.from_bytes(blob[12:16], 'little')
    model = json.loads(blob[20:end])
    for node in model['nodes']:
        if 'mesh' not in node:
            continue
        assert not any(k in node for k in ('matrix','translation','rotation','scale'))
        primitive = model['meshes'][node['mesh']]['primitives'][0]
        name = model['materials'][primitive['material']]['name']
        if name not in ('seals','guide channel'):
            continue
        pos = model['accessors'][primitive['attributes']['POSITION']]
        view = model['bufferViews'][pos['bufferView']]
        assert view.get('byteStride',12)==12 and pos['componentType']==5126
        offset = end+8+view.get('byteOffset',0)+pos.get('byteOffset',0)
        xyz = np.frombuffer(blob,'<f4',pos['count']*3,offset).reshape(-1,3)
        yield name, node.get('extras',{}).get('joint',''), xyz


def gap(root, key):
    guides, doors = {}, {}
    for name, joint, xyz in meshes(root,key):
        side = int(np.sign(xyz[:,2].mean()))
        if name=='guide channel':
            guides[side] = xyz
        if name=='seals' and joint.startswith('Sliding door:'):
            doors[side] = xyz
    assert guides.keys()==doors.keys()=={-1,1}
    # Longitudinal gap at guide height. Negative indicates an overlap.
    offsets = []
    for side, guide in guides.items():
        door = doors[side]
        y = guide[:,1].mean()
        edge = door[abs(door[:,1]-y)<.04,0].min()
        offsets.append(round(float(edge-guide[:,0].max())*1000,1))
    return offsets


def fabia(root):
    cam = json.loads((root/'poses.json').read_text())['fabia2']
    q = np.r_[cam['pose'],0]
    rotation, focal, centre = axes(q,cam['width'],cam['height'])
    seals = next(p for m,j,p in meshes(root,'fabia') if m=='seals' and j.startswith('Hatch:'))
    # The visible horizontal run ends where the line turns up towards the lamp.
    p = seals[(seals[:,0]<-1.82)&(seals[:,1]<.68)&(abs(seals[:,2])<.56)]
    view = (p-q[:3])@rotation.T
    uv = centre+focal*view[:,:2]/view[:,2:]
    # Marked on the original 480 x 319 rear photo. Compare vertical offsets
    # at fixed columns, taking the median over a short neighbourhood.
    points = [[35,178],[50,184],[80,192],[110,199],[135,203]]
    errors = []
    for x,y in points:
        near = uv[abs(uv[:,0]-x)<3,1]
        assert len(near)
        errors.append(round(float(np.median(near)-y),2))
    return errors


for folder in sys.argv[1:]:
    root = Path(folder)
    print(root.name)
    for key in ['sprinter','t5']:
        print(key,'rail to cut mm',gap(root,key))
    errors = fabia(root)
    print('Fabia vertical offsets px',errors,'MAE',round(float(np.mean(np.abs(errors))),2))
