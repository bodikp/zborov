"""Compare same-camera lamp crops at the standard 850 × 568 size."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

photo, dest, *runs = sys.argv[1:]
box = (236,222,450,310)
size = (850,568)
ref = np.asarray(Image.open(photo).convert('RGB').resize(size,Image.Resampling.LANCZOS).crop(box))
board = Image.new('RGB',(910,54+218*(1+len(runs))),'#101419')
draw = ImageDraw.Draw(board)
font = ImageFont.truetype('DejaVuSans.ttf',20)
draw.text((16,14),'Golf VI    /    Rear lamp                                       Absolute RGB error   ·   0–255',font=font)
draw.text((16,53),'Reference photo   /   YCC 207',font=font)
board.paste(Image.fromarray(ref).resize((428,176),Image.Resampling.LANCZOS),(16,83))
draw.multiline_text((466,103),'Fixed camera and crop\nBlack indicates a match.\nBrighter pixels differ more.',font=font,spacing=9)
for i,run in enumerate(runs,1):
    title,path = run.split('=',1)
    image = Image.open(path).convert('RGB')
    assert image.size==size
    crop = image.crop(box)
    delta = np.abs(np.asarray(crop,dtype=np.int16)-ref).mean(axis=2)
    y = 53+218*i
    draw.text((16,y),title,font=font)
    draw.text((466,y),f'Mean   {delta.mean():.2f}',font=font)
    board.paste(crop.resize((428,176),Image.Resampling.LANCZOS),(16,y+30))
    diff = Image.fromarray(delta.round().astype('uint8'))
    board.paste(diff.resize((428,176),Image.Resampling.NEAREST),(466,y+30))
    print(title,delta.mean())
board.save(dest,quality=95,subsampling=0)
