"""Geometry review via raycast normal shading and depth cavity."""
import numpy as np,sys
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import gaussian_filter as blur
from pathlib import Path
def shade(a,i,stripe=False):
    n=a[:,:,:3].copy()
    z=a[:,:,3]
    valid=z>0
    n[:,:,1]*=1 if i in (0,2) else -1
    if stripe:
        c=60+155*(np.sin(33*(n[:,:,2]+.3*n[:,:,0]))>0)
    else:
        c=148+71*n[:,:,2]+28*n[:,:,0]-12*n[:,:,1]
        for size,k in [(1,55),(4,50)]:
            local=blur(z,size)/np.maximum(blur(valid.astype(float),size),.0001)
            c=c-np.clip((z-local)*1700/size,-12,k)
    return Image.fromarray(np.where(valid,c,37).clip(0,255).astype('uint8'))
if __name__=='__main__':
    folder=Path(sys.argv[1])
    items=sys.argv[3:]
    indices=list(map(int,sys.argv[2]))
    canvas=Image.new('L',(460*len(indices),len(items)*350),28)
    draw=ImageDraw.Draw(canvas)
    for j,name in enumerate(items):
        draw.text((12,5+j*350),name,fill=236,font=ImageFont.truetype('DejaVuSans.ttf',17))
        for k,i in enumerate(indices):
            a=np.load(folder/f'{name}-{i}.npy')
            canvas.paste(shade(a,i),(460*k,j*350+30))
    canvas.save(folder/(items[-1]+'-sheet.png'))
