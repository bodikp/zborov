"""Depth Anything V2 Small (ONNX). Local inputs, no network or browser dependency."""
import argparse
import json
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('model', type=Path)
parser.add_argument('folder', type=Path)
parser.add_argument('car')
parser.add_argument('images', nargs='+', help='camera=original.jpg')
args = parser.parse_args()
args.folder.mkdir(parents=True, exist_ok=True)
cameras = json.loads(Path(f'assets/object/vehicle/{args.car}/cameras.json').read_text())
options = ort.SessionOptions()
options.intra_op_num_threads = 4
net = ort.InferenceSession(str(args.model), options, providers=['CPUExecutionProvider'])

for item in args.images:
    name, filename = item.split('=', 1)
    view = cameras[name]
    image = Image.open(filename).convert('RGB')
    if list(image.size) != view['original']:
        raise ValueError(f'{item}: expected {view["original"]}, got {image.size}')
    if 'crop' in view:
        x, y, w, h = view['crop']
        image = image.crop((x, y, x+w, y+h))
    shape = tuple(round(d*37/min(image.size))*14 for d in image.size)
    pixels = np.asarray(image.resize(shape, Image.Resampling.BICUBIC))/255.
    data = ((pixels-[.485,.456,.406])/[.229,.224,.225]).astype('f').transpose(2,0,1)
    def run(x):
        return net.run(None, {net.get_inputs()[0].name:x[None].copy()})[0][0]
    # Flip agreement is a heuristic for rejecting unstable image patches.
    maps = [run(data), run(data[:,:,::-1])[:,::-1]]
    size = (view['width'], view['height'])
    maps = np.stack([np.asarray(Image.fromarray(m).resize(size,Image.Resampling.BICUBIC))
                     for m in maps])
    stem = args.folder / f'{args.car}-{name}'
    np.save(str(stem)+'.npy',maps)
    print(stem, maps.shape, flush=True)
