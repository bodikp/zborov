"""Score a fixed 1950 x 720 crop, include only the original car mask."""
from PIL import Image
import numpy as np
from pathlib import Path
import sys

photo,mask,*candidates = sys.argv[1:]
box = (2070,1260,4020,1980)
source = np.asarray(Image.open(photo).crop(box).convert('RGB'))
inside = np.asarray(Image.open(mask).crop(box).getchannel('A'))>=128
bands = [(2156,1488,890,463),(3046,1550,705,380),(3754,1307,251,503)]
for path in candidates:
    im = Image.open(path)
    if im.size==(4272,2856):
        im = im.crop(box)
    assert im.size==(1950,720)
    frame = np.asarray(im.convert('RGB'))
    error = np.abs(source.astype(float)-frame).mean(2)
    values = [error[inside].mean()]
    for x,y,w,h in bands:
        a,b = x-box[0],y-box[1]
        part = np.s_[b:b+h,a:a+w]
        values.append(error[part][inside[part]].mean())
    print(path,'crop / near / grille / far',np.round(values,3))
    diff = np.repeat(np.where(inside,error,0)[:,:,None],3,axis=2)
    board = Image.fromarray(np.concatenate([source,frame,diff]).astype('uint8'))
    board.resize((990,1097),Image.Resampling.LANCZOS).save(Path(path).with_suffix('.compare.jpg'),quality=95)
