"""Compare two surfaced trials on identical photo pixels. No background included."""
from pathlib import Path
from PIL import Image,ImageDraw
import sys,json
from targets import regions,rear,traces,intakes
import numpy as np
root=Path(sys.argv[1])
obs=json.loads(Path(__file__).with_name('observations.json').read_text())
trials=[name for name in sys.argv[2:] if name!='--parts']
def region_mask(poly):
    mask=Image.new('L',(w,h))
    ImageDraw.Draw(mask).polygon(poly,fill=255)
    return np.asarray(mask)>0

for k in obs:
    for i in range(2):
        name=k+str(i+1)
        w,h,*_,outline=obs[k][i]
        photo=np.asarray(Image.open(root/(name+'.jpg')).convert('RGB'),float)
        assert photo.shape==(h,w,3)
        common=region_mask(outline)
        errors=[]
        for trial in trials:
            rgba=np.asarray(Image.open(root/trial/(name+'-colour.png')).convert('RGBA'))
            common &= rgba[:,:,3]>=128
            errors.append(abs(rgba[:,:,:3]-photo).mean(2))
        areas={name:common}
        if '--parts' in sys.argv:
            screen,lens=rear[k][::-1] if i else regions[k][:2]
            areas[name+'-lamp']=common&region_mask(lens)
            if screen:areas[name+'-glass']=common&region_mask(screen)
            if not i:areas[name+'-grille']=common&region_mask(traces[k])
            if not i:areas[name+"-intake"]=common&np.logical_or.reduce([region_mask(poly) for poly in intakes[k]])
        for label,mask in areas.items():
            assert mask.any(),label
            print(label,mask.sum(),*[round(float(e[mask].mean()),2) for e in errors])
        for trial,e in zip(trials,errors):
            Image.fromarray(np.where(common,e,0).astype('uint8')).save(root/trial/(name+'-rgb.png'))
