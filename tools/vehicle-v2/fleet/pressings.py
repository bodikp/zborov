"""Fixed photo crops targeting cargo panels, door tracks and the plate mount."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter

root = Path(sys.argv[1])
trials = sys.argv[2:]
regions = {
    'sprinter1-side': [296, 56, 382, 68, 388, 143, 296, 168],
    'sprinter2-side': [56, 77, 225, 52, 212, 215, 47, 174],
    'sprinter2-doors': [247, 55, 367, 65, 371, 166, 242, 163],
    't51-guide': [22, 96, 69, 104, 68, 133, 21, 118],
    't52-guide': [231, 129, 334, 123, 334, 164, 231, 178],
    'fabia2-plate': [41, 135, 124, 148, 118, 186, 39, 171],
}

def gradients(rgb):
    gray = gaussian_filter(rgb.mean(axis=2), 1)
    return np.stack(np.gradient(gray), axis=-1)

print('region pixels', *[t+'-rgb '+t+'-gradient' for t in trials])
for name, poly in regions.items():
    key = name.split('-')[0]
    photo = np.asarray(Image.open(root/(key+'.jpg')).convert('RGB'), float)
    mask = Image.new('L', photo.shape[1::-1])
    ImageDraw.Draw(mask).polygon(poly, fill=255)
    renders = [np.asarray(Image.open(root/t/(key+'-colour.png')).convert('RGBA'), float) for t in trials]
    common = (np.asarray(mask)>0) & np.logical_and.reduce([r[:,:,3]>=128 for r in renders])
    assert common.any()
    values = []
    for render in renders:
        rgb = render[:,:,:3]
        mae = np.abs(photo-rgb)[common].mean()
        grad = np.linalg.norm(gradients(photo)-gradients(rgb),axis=2)[common].mean()
        values.extend([round(float(mae),2),round(float(grad),2)])
    print(name, common.sum(), *values)
