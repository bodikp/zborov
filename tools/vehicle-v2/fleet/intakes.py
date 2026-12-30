"""Score the front intake and plate projections in fixed photo coordinates."""
import sys,json
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
from targets import intakes,plates
root=Path(sys.argv[1])
folder=root/'final'
poses=json.loads((root/'poses.json').read_text())
out={}
for k,polys in intakes.items():
    name=k+'1'
    cam=poses[name]
    w,h=cam['width'],cam['height']
    prefix=folder/(name+'-materials')
    labels=json.loads(prefix.with_suffix('.json').read_text())
    ids=np.fromfile(prefix.with_suffix('.u16'),'<u2').reshape(h,w)
    y,x=np.where(ids==next(i for i,m in enumerate(labels) if m.startswith('plate ')))
    error=np.linalg.norm(np.array([x.mean(),y.mean()])-plates[name])
    result=out[k]=dict(plate_pixels=len(x),plate_centre_error=round(float(error),2))
    if not any(a.startswith('lower intake ') for a in labels):continue
    mask=Image.new('L',(w,h))
    for poly in polys:ImageDraw.Draw(mask).polygon(poly,fill=1)
    ref=np.asarray(mask)>0
    mesh=np.isin(ids,[j for j,a in enumerate(labels) if a.startswith(('lower intake ','intake vane ','intake rim '))])
    # Restrict to the opening under review, excluding fog lamps and other slots.
    x,y=np.array([v for poly in polys for v in poly]).reshape(-1,2).T
    box=(max(0,int(x.min())-16),max(0,int(y.min())-7),min(w,int(x.max())+17),min(h,int(y.max())+9))
    roi=np.zeros_like(ref)
    roi[box[1]:box[3],box[0]:box[2]]=True
    mesh &= roi
    result.update(iou=round(float(100*(mesh&ref).sum()/(mesh|ref).sum()),2),crop=box)
    colors=np.array([[20,24,28],[0,222,245],[255,97,42],[55,79,88]],np.uint8)
    Image.fromarray(colors[ref.astype(int)+2*mesh]).crop(box).save(folder/(k+'-intake.png'))
print(json.dumps(out,indent=1))
