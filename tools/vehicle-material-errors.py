"""Rank visible materials by their contribution to the registered RGB error."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image


def report(folder, view, photo, render, cutout):
    prefix = folder/view
    labels = json.loads(Path(f'{prefix}-materials.json').read_text())
    with Image.open(f'{prefix}-mask.png') as mask:
        size = mask.size
        alpha = np.asarray(mask.getchannel('A'))
    ids = np.fromfile(f'{prefix}-materials.u16', '<u2').reshape(size[::-1])
    with Image.open(photo) as image:
        if cutout and 'A' not in image.getbands():
            raise ValueError('Expected an alpha channel for a cleaned cutout')
        target = image.resize(size, Image.Resampling.LANCZOS)
        if cutout:
            alpha = np.asarray(target.getchannel('A'))
        rgb = np.asarray(target.convert('RGB'), dtype=np.int16)
    with Image.open(render) as image:
        if image.size != size:
            raise ValueError('Render and raster dimensions must match')
        delta = np.asarray(image.convert('RGB'), dtype=np.int16) - rgb
    rows = []
    for index, label in enumerate(labels[1:], 1):
        errors = delta[(alpha >= 128) & (ids == index)]
        if len(errors):
            bias = np.median(errors, axis=0)
            rows.append(dict(material=label, pixels=len(errors), mae=round(float(abs(errors).mean()), 2),
                             median_render_minus_target=bias.tolist(),
                             total_error=int(abs(errors).sum())))
    return sorted(rows, key=lambda row: -row['total_error'])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('view')
    parser.add_argument('photo')
    parser.add_argument('render')
    parser.add_argument('--cutout', action='store_true', help='Use photo alpha instead of the source trace')
    args = parser.parse_args()
    print(json.dumps(report(**vars(args)), indent=2))
