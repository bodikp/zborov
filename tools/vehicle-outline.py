"""Compare fixed-camera opaque outline errors for multiple vehicle-shape runs."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("car")
parser.add_argument("folders", type=Path, nargs="+")
args = parser.parse_args()
traces = json.loads(Path("evidence/collections/living-streets/vehicle-traces.json").read_text())
print("camera", *(p.name for p in args.folders))
for row in traces:
    if row["key"] != args.car:
        continue
    files = [folder / f'{args.car}-{row["camera"]}.png' for folder in args.folders]
    if not all(path.exists() for path in files):
        continue
    masks = [np.asarray(Image.open(path))[:, :, 3] > 0 for path in files]
    errors = []
    missing = 0
    for name, axis, marks in row["edges"]:
        if axis not in ("left", "right", "top", "bottom"):
            continue
        vertical = axis in ("top", "bottom")
        for x,y in marks:
            k, target = (x,y) if vertical else (y,x)
            values = []
            for mask in masks:
                scan = mask[:,2*k] if vertical else mask[2*k]
                low, high = row.get("intervals",{}).get(name, [0,len(scan)//2])
                pixels = np.flatnonzero(scan[2*low:2*high])
                if len(pixels):
                    index = pixels[-1 if axis in ("right","bottom") else 0]
                    values.append(abs(round(index/2+low-target)))
            if len(values)==len(masks):
                errors.append(values)
            else:
                missing += 1
    if errors:
        print(row["camera"], *np.mean(errors,axis=0).round(2),
              f"({len(errors)} common marks, {missing} unmatched)")
