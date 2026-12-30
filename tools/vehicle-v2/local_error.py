"""Compare fixed Golf detail windows in registered 850 x 568 renders.
Usage: python local_error.py golf1.jpg golf2.jpg baseline/ candidate/ ...
All runs use exactly the same foreground pixels, including missed geometry.
"""
from pathlib import Path
import sys
import numpy as np
from PIL import Image

regions = {
    'front': {'arch': (257,321,406,420), 'light': (420,290,615,389),
              'glass': (235,75,535,211), 'chin': (465,425,802,516)},
    'rear': {'arch': (394,286,569,411), 'light': (242,233,445,311),
             'glass': (58,75,362,195), 'bumper': (43,357,400,472)}
}

if __name__ == '__main__':
    runs = [Path(arg) for arg in sys.argv[3:]]
    for view,source in zip(regions,sys.argv[1:3]):
        ref = np.asarray(Image.open(source).convert('RGB').resize((850,568),Image.Resampling.LANCZOS),float)
        mask = np.asarray(Image.open(runs[0]/(view+'-mask.png')).getchannel('A'))>=128
        for run in runs:
            rgba = np.asarray(Image.open(run/(view+'.png')).convert('RGBA'))
            error = np.abs(ref-rgba[:,:,:3]).mean(axis=2)
            error[rgba[:,:,3]<128] = 255
            print(view,run.name,{key:round(float(error[b:d,a:c][mask[b:d,a:c]].mean()),2)
                                 for key,(a,b,c,d) in regions[view].items()})
