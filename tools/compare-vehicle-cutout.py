"""Compare a cleaned RGBA target with an unwarped Cycles cutout at the camera grid."""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("target", type=Path)
parser.add_argument("render", type=Path)
parser.add_argument("board", type=Path)
parser.add_argument("--region", nargs=5, action="append", default=[],
                    metavar=("NAME", "X", "Y", "WIDTH", "HEIGHT"),
                    help="Measure a fixed rectangle in render pixels, repeatable")
args = parser.parse_args()
target, render = (Image.open(path) for path in (args.target, args.render))
if any(image.mode != "RGBA" for image in (target, render)):
    parser.error("Both images must have an alpha channel")
if abs((target.width / target.height) / (render.width / render.height) - 1) > .005:
    parser.error("Expected matching full-frame proportions")
target = target.resize(render.size, Image.Resampling.LANCZOS)
photo, model = (np.asarray(image).astype(np.int16) for image in (target, render))
a, b = (image[:, :, 3] >= 128 for image in (photo, model))
common = a & b
if not common.any():
    parser.error("No overlapping opaque pixels")
error = np.abs(photo[:, :, :3] - model[:, :, :3]).mean(axis=2)
print(f'IoU {common.sum() / (a | b).sum():.4%}  missing {(a & ~b).sum()}  excess {(b & ~a).sum()}')
print(f'Mean absolute RGB error {error[common].mean():.3f}/255')
for name, *rectangle in args.region:
    x, y, w, h = map(int, rectangle)
    if min(x, y) < 0 or min(w, h) <= 0 or x+w > render.width or y+h > render.height:
        parser.error(f"Invalid region {name}")
    region = np.s_[y:y+h, x:x+w]
    values = error[region][common[region]]
    mean = f"{values.mean():.2f}" if values.size else "n/a"
    print(f"{name}: mean {mean}, {values.size} common, {(a ^ b)[region].sum()} unmatched")
# Rank fixed tiles by cumulative brightness, retaining narrow but severe misses.
tiles = []
for y in range(0, render.height, 64):
    for x in range(0, render.width, 64):
        region = np.s_[y:y+64, x:x+64]
        values = error[region][common[region]]
        if values.size:
            tiles.append((values.sum(), x, y, values.mean()))
for _, x, y, mean in sorted(tiles, reverse=True)[:10]:
    print(f'64 px tile at ({x}, {y})  mean {mean:.2f}')
diff = np.zeros_like(photo[:, :, :3])
diff[common] = np.rint(error[common, None])
diff[a & ~b] = (0, 225, 255)
diff[b & ~a] = (255, 87, 49)
for image, mask in ((photo, a), (model, b)):
    image[~mask] = 200
board = np.vstack([photo[:, :, :3], model[:, :, :3], diff])
Image.fromarray(board.astype(np.uint8)).save(args.board)
