"""Choose a common light direction for both tripod positions from light_grid output."""
import json
import sys
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter

source,folder,front,rear = sys.argv[1:]
masks = Path(folder).parent
rank = {}
for name,photo in [('front',front),('rear',rear)]:
    mask = Image.open(masks/(name+'-mask.png')).getchannel('A')
    size = tuple(a//2 for a in mask.size)
    inside = np.asarray(mask.resize(size))>=128
    target = np.asarray(Image.open(photo).convert('RGB').resize(size,Image.Resampling.LANCZOS),float)
    target = gaussian_filter(target,(1.5,1.5,0))
    for path in Path(folder).glob(name+'_*.png'):
        _,yaw,exposure = path.stem.split('_')
        error = np.abs(gaussian_filter(np.asarray(Image.open(path).convert('RGB'),float),(1.5,1.5,0))-target).mean(2)
        value = float(error[inside].mean())
        entry = rank.setdefault(int(yaw),{})
        entry[name] = min(entry.get(name,(float('inf'),0)),(value,float(exposure)))

pairs = sorted((sum(s[0] for s in values.values()),yaw,values) for yaw,values in rank.items() if len(values)==2)
if len(pairs)!=18:
    raise ValueError('Expected 18 complete pairs from light_grid.py')
for _,yaw,values in pairs[:5]:
    print(yaw,values)
_,yaw,values = pairs[0]
cam = json.loads(Path(source).read_text())
for name,(score,ev) in values.items():
    cam[name].update(environmentYaw=yaw,exposure=ev)
(masks/'light.json').write_text(json.dumps(cam,indent=2))
