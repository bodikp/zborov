"""Compare two surfaced trials on identical photo pixels. No background included."""
from pathlib import Path
from PIL import Image,ImageDraw
import sys,json
import numpy as np
root=Path(sys.argv[1])
obs=json.loads(Path(__file__).with_name('observations.json').read_text())
for k in obs:
    for i in range(2):
        name=k+str(i+1)
        w,h,*_,outline=obs[k][i]
        photo=np.asarray(Image.open(root/(name+'.jpg')).convert('RGB'),float)
        assert photo.shape==(h,w,3)
        mask=Image.new('L',(w,h))
        ImageDraw.Draw(mask).polygon(outline,fill=255)
        common=np.asarray(mask)>0
        errors=[]
        for trial in sys.argv[2:]:
            rgba=np.asarray(Image.open(root/trial/(name+'-colour.png')).convert('RGBA'))
            common &= rgba[:,:,3]>=128
            errors.append(abs(rgba[:,:,:3]-photo).mean(2))
        print(name,common.sum(),*[round(float(e[common].mean()),2) for e in errors])
        for trial,e in zip(sys.argv[2:],errors):
            Image.fromarray(np.where(common,e,0).astype('uint8')).save(root/trial/(name+'-rgb.png'))
