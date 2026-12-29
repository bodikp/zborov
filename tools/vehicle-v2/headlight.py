"""Inspect a fixed 940x470 native front lamp area, including the adjacent paint."""
from PIL import Image,ImageDraw,ImageFont
import sys
import numpy as np

ref,out,*runs=sys.argv[1:]
source=np.asarray(Image.open(ref).crop((2130,1480,3070,1950)).convert('RGB'))
# Local inspection boxes, deliberately overlapping. They are diagnostics,
# not a substitute for the common car mask or the complete corner score.
regions={'outer':(0,10,175,370),'bowl':(168,90,388,350),
         'indicator':(378,140,555,284),'inner':(558,196,743,395),
         'brow':(89,12,440,93),'joint':(0,271,192,413)}
board=Image.new('RGB',(1276,381*(len(runs)+1)+10),'#14181e')
draw=ImageDraw.Draw(board)
font=ImageFont.truetype('DejaVuSans.ttf',22)
def panel(origin,img,label):
    x,y=origin
    draw.text((x,y+6),label,font=font,fill='#edf0f3')
    board.paste(Image.fromarray(img).resize((620,310),Image.Resampling.LANCZOS),(x,y+42))

panel((13,10),source,'Original   /   Golf VI 77TSI')
draw.multiline_text((662,88),'Native pixels   ·   YCC 207\n\n940 × 470 detail at (2130, 1480)\n\nMean absolute RGB difference\nBlack = 0    ·    White = 255',font=font,spacing=8)
for i,run in enumerate(runs,1):
    label,path=run.split('=',1)
    image=Image.open(path)
    if image.size==(4272,2856):
        image=image.crop((2070,1260,4020,1980))
    assert image.size==(1950,720)
    pixels=np.asarray(image.crop((60,220,1000,690)).convert('RGB'))
    err=np.abs(source.astype(float)-pixels).mean(2)
    print(label,'detail',round(err.mean(),2),{k:round(float(err[b:d,a:c].mean()),2)
                                            for k,(a,b,c,d) in regions.items()})
    panel((13,10+381*i),pixels,label)
    panel((644,10+381*i),err.round().astype('uint8'),f'Detail error    {err.mean():.2f} / 255')
board.save(out,quality=95,subsampling=0)
