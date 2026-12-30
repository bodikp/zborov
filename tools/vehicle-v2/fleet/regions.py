"""Projected surface diagnostics using manual front-view annotations in photo pixels."""
from pathlib import Path
import json,sys
import numpy as np
from PIL import Image,ImageDraw
root=Path(sys.argv[1])
poses=json.loads((root/'poses.json').read_text())
# Only central glass, to avoid counting transparent overlap at the A pillars.
regions={
 'fabia':([140,90,179,54,212,32,315,32,271,112,196,105],[97,212,109,186,134,172,172,166,199,168,188,192,164,207,139,212],(118,10,300,132),(81,132,218,226)),
 'kodiaq':([89,55,128,24,162,21,218,27,199,66,145,58],[101,96,110,86,159,81,150,93,139,96],(76,8,201,80),(91,64,174,115)),
 'sprinter':([76,118,119,55,254,55,210,133,149,126],[109,230,122,207,137,203,183,200,175,220,159,231],(58,31,222,158),(85,158,204,253)),
 't5':([189,35,243,37,312,48,374,111,220,113],[250,192,252,162,286,168,334,171,341,194,331,200,278,198],(207,16,409,143),(230,134,373,211))
}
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
