"""Make a static inspection board from a Lab-size raster and Cycles frame."""
from pathlib import Path
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

folder, view, photo, title = sys.argv[1:]
base = str(Path(folder)/view)
outline = Image.open(base+'-error.png').convert('RGBA')
w,h = outline.size
pixels = np.asarray(outline)
ref = np.asarray(Image.open(base+'-mask.png'))[:,:,3]>=128
hit = (pixels[:,:,0]==47)&(pixels[:,:,3]>0)
model = hit | (pixels[:,:,0]==255)
source = np.asarray(Image.open(photo).convert('RGB').resize((w,h),Image.Resampling.LANCZOS))
frame = np.asarray(Image.open(base+'.png').convert('RGB'))
err = np.abs(source.astype(float)-frame).mean(2)
print(view,hit.sum(),round(err[hit].mean(),3),np.count_nonzero((err>80)&hit))
canvas = Image.new('RGB',(2*w+36,2*h+148),'#12161b')
draw = ImageDraw.Draw(canvas)


def label(x,y,s,size):
    draw.text((x,y),s,font=ImageFont.truetype('DejaVuSans.ttf',size),fill='#eef1f4')


label(14,7,title,29)
label(14,50,'Original photo',22)
label(w+24,50,'Cycles   /   '+view,22)
label(14,h+88,'Outline     cyan missing    ·    orange extra',22)
label(w+24,h+88,'Absolute RGB error     black = match    ·    white = 255',22)
for x,im,mask in [(12,source,ref),(w+24,frame,model)]:
    canvas.paste(Image.fromarray(np.where(mask[:,:,None],im,108).astype('uint8')),(x,80))
canvas.paste(outline,(12,h+124),outline)
canvas.paste(Image.fromarray(np.where(hit,err,0).astype('uint8')),(w+24,h+124))
canvas.save(base+'-board.jpg',quality=96,subsampling=0)
