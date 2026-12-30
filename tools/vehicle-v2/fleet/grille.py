"""Compare the projected radiator backing to its visible opening in each front view."""
from pathlib import Path
import sys,json
from PIL import Image,ImageDraw
from scipy.spatial import ConvexHull
import numpy as np

# Exclude the chrome lip, plate and lower intake.
traces={
    'fabia':[23,163,41,169,49,177,89,184,76,211,55,210,32,201,23,193],
    'kodiaq':[26,79,53,85,102,88,92,103,86,106,31,101,24,97],
    'sprinter':[25,191,64,201,116,209,102,230,62,224,29,214],
    't5':[336,173,394,170,433,163,439,185,398,194,335,201,343,192],
}
root=Path(sys.argv[1])
folder=root/sys.argv[2]
report={}
for key,trace in traces.items():
    prefix=folder/(key+'1-materials')
    cam=json.loads((root/'poses.json').read_text())[key+'1']
    w,h=cam['width'],cam['height']
    labels=json.loads(prefix.with_suffix('.json').read_text())
    ids=np.fromfile(prefix.with_suffix('.u16'),'<u2').reshape(h,w)
    # Only the black inset carries this material. Bridge the obscuring slats
    # and centre badge with its convex hull, and score the opening envelope.
    index=next(i for i,name in enumerate(labels) if name.startswith('radiator inset '))
    points=np.argwhere(ids==index)[:,::-1]
    hull=points[ConvexHull(points).vertices]
    def mask(vertices):
        im=Image.new('L',(w,h))
        ImageDraw.Draw(im).polygon(vertices,fill=1)
        return np.asarray(im)>0
    a,b=mask(trace),mask(hull.ravel().tolist())
    colors=np.array([[20,24,28],[0,222,245],[255,97,42],[55,79,88]],np.uint8)
    left,top=np.minimum(points.min(0),np.array(trace).reshape(-1,2).min(0))-6
    right,bottom=np.maximum(points.max(0),np.array(trace).reshape(-1,2).max(0))+7
    error=colors[a.astype(int)+2*b.astype(int)]
    Image.fromarray(error[top:bottom,left:right]).save(folder/(key+"-grille.png"))
    report[key]=dict(iou=round(100*float((a&b).sum())/(a|b).sum().item(),2),
         target=np.array(trace).reshape(-1,2).min(0).tolist()+np.array(trace).reshape(-1,2).max(0).tolist(),
         measured=points.min(0).tolist()+points.max(0).tolist())
    print(key,report[key])
(folder/'grilles.json').write_text(json.dumps(report,indent=1)+'\n')
