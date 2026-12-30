"""Projected surface diagnostics using manual front-view annotations in photo pixels."""
from pathlib import Path
import json,sys
import numpy as np
from PIL import Image,ImageDraw
root=Path(sys.argv[1])
poses=json.loads((root/'poses.json').read_text())
# Only central glass, to avoid counting transparent overlap at the A pillars.
from targets import regions
report={}
for key,(screen,light,screen_box,light_box) in regions.items():
    v=poses[key+'1']
    h,w=v['height'],v['width']
    report[key]={}
    for trial in sys.argv[2:]:
        stem=root/trial/(key+'1')
        labels=json.loads(stem.with_name(key+'1-materials.json').read_text())
        ids=np.fromfile(stem.with_name(key+'1-materials.u16'),'<u2').reshape(h,w)
        result={}
        for name,poly,box in [('safety glass',screen,screen_box),('lamp cover',light,light_box)]:
            mask=Image.new('L',(w,h))
            ImageDraw.Draw(mask).polygon(poly,fill=255)
            a,b,c,d=box
            target=np.asarray(mask)[b:d,a:c]>0
            predicted=np.isin(ids[b:d,a:c],[i for i,t in enumerate(labels) if t.startswith(name+' ')])
            result[name]=round(float(100*(target&predicted).sum()/(target|predicted).sum()),2)
        report[key][trial]=result
print(json.dumps(report,indent=2))
