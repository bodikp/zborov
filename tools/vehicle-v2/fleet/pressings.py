"""Fixed photo crops targeting cargo panels, door tracks and the plate mount."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter

root = Path(sys.argv[1])
trials = sys.argv[2:]
regions = {
    'fabia1-bumper': [15,206,91,221,194,228,195,275,89,281,14,253],
    'fabia1-lamp': [94,216,105,177,171,157,203,166,182,205,145,217],
    'fabia1-grille': [21,154,98,178,81,217,15,203],
    'kodiaq1-bumper': [16,105,152,109,143,154,74,157,13,141],
    'kodiaq1-lamp': [97,99,103,83,162,78,147,98],
    't51-bumper': [254,193,341,201,449,190,443,261,323,288,260,276],
    't51-lamp': [248,157,338,167,352,201,247,194],
    'sprinter1-grille': [24,188,121,207,97,239,21,213],
    'kodiaq2-plate': [229, 75, 311, 73, 317, 108, 230, 114],
    'kodiaq2-bumper': [166, 119, 316, 105, 313, 148, 203, 165],
    'sprinter1-bumper': [14, 212, 95, 236, 208, 229, 190, 282, 53, 269, 13, 246],
    'sprinter1-lamp': [103, 235, 120, 202, 189, 197, 176, 231],
    't52-liftgate': [49, 108, 197, 118, 187, 241, 39, 213],
    't52-window': [48, 24, 216, 19, 218, 131, 43, 116],
    't52-bumper': [39, 215, 204, 242, 257, 230, 244, 275, 174, 269, 34, 238],
    'fabia1-glazing': [290,116,316,23,434,23,450,78],
    'fabia2-glazing': [244,32,376,22,438,96,275,114],
    'fabia2-door': [245,98,343,96,364,205,312,230,241,111],
    'kodiaq1-glazing': [203,66,218,21,280,22,308,59],
    'kodiaq2-glazing': [45,66,83,18,175,20,186,67],
    'sprinter1-glazing': [216,146,261,49,298,58,298,156],
    'sprinter2-glazing': [14,143,39,80,61,79,58,149],
    't51-glazing': [25,99,32,28,173,27,211,133],
    't52-glazing': [221,20,411,46,448,125,221,131],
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
