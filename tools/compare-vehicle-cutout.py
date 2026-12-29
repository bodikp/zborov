"""Compare a cleaned RGBA target or traced photo with an unwarped Cycles cutout at the camera grid."""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("target", type=Path)
parser.add_argument("render", type=Path)
parser.add_argument("board", type=Path)
parser.add_argument("--outline", type=Path,
                    help="Same-size vehicle-pixels error PNG, for an opaque background render")
parser.add_argument("--crop-origin", type=int, nargs=2, metavar=("LEFT", "TOP"),
                    help="Offset of a native render region in the full target and outline. Measurements are local.")
parser.add_argument("--region", nargs=5, action="append", default=[],
                    metavar=("NAME", "X", "Y", "WIDTH", "HEIGHT"),
                    help="Measure a fixed rectangle in render pixels, repeatable")
args = parser.parse_args()
target, render = (Image.open(path) for path in (args.target, args.render))
outline = Image.open(args.outline) if args.outline else None
if args.crop_origin:
    x, y = args.crop_origin
    if min(x, y) < 0 or x + render.width > target.width or y + render.height > target.height:
        parser.error("Render region outside the target")
    box = (x, y, x + render.width, y + render.height)
    if outline is not None:
        if outline.size != target.size:
            parser.error("Use a full-size outline with the native target")
        outline = outline.crop(box)
    target = target.crop(box)
if outline is not None:
    if outline.mode != "RGBA" or outline.size != render.size:
        parser.error("Use a vehicle-pixels outline on the render's pixel grid")
    # Red channels 47 and 255 denote common and mesh-only pixels.
    # Both transparent pixels and cyan pixels lie outside the model.
    rgba = np.asarray(outline)
    if target.mode != "RGBA":
        if target.size != render.size:
            parser.error("A traced photo must match the outline resolution")
        traced = (rgba[:, :, 3] == 255) & np.isin(rgba[:, :, 0], [0, 47])
        target = target.convert("RGBA")
        target.putalpha(Image.fromarray(traced.astype(np.uint8) * 255))
    visible = (rgba[:, :, 3] == 255) & np.isin(rgba[:, :, 0], [47, 255])
    render = render.convert("RGBA")
    render.putalpha(Image.fromarray(visible.astype(np.uint8) * 255))
elif render.mode != "RGBA":
    parser.error("Pass a cutout with alpha or supply --outline")
if target.mode != "RGBA":
    parser.error("Use a cleaned target with alpha or supply a traced --outline")
if abs((target.width / target.height) / (render.width / render.height) - 1) > .005:
    parser.error("Expected matching full-frame proportions")
target = target.resize(render.size, Image.Resampling.LANCZOS)
photo, model = (np.asarray(image).astype(np.int16) for image in (target, render))
a, b = (image[:, :, 3] >= 128 for image in (photo, model))
common = a & b
if not common.any():
    parser.error("No overlapping opaque pixels")
delta = model[:, :, :3] - photo[:, :, :3]
error = np.abs(delta).mean(axis=2)
print(f'IoU {common.sum() / (a | b).sum():.4%}  missing {(a & ~b).sum()}  excess {(b & ~a).sum()}')
print(f'Mean absolute RGB error {error[common].mean():.3f}/255')
for name, *rectangle in args.region:
    x, y, w, h = map(int, rectangle)
    if min(x, y) < 0 or min(w, h) <= 0 or x+w > render.width or y+h > render.height:
        parser.error(f"Invalid region {name}")
    region = np.s_[y:y+h, x:x+w]
    values = error[region][common[region]]
    mean = f"{values.mean():.2f}" if values.size else "n/a"
    bias = ", ".join(f"{value:+.1f}" for value in
                     delta[region][common[region]].mean(axis=0)) if values.size else "n/a"
    missing = (a[region] & ~b[region]).sum()
    extra = (b[region] & ~a[region]).sum()
    print(f"{name}: mean {mean}, {values.size} common, {missing + extra} unmatched "
          f"({missing} missing, {extra} extra), {(values > 80).sum()} above 80, RGB bias {bias}")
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
