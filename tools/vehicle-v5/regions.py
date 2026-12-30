"""Supplement the sparse landmarks with per-part extent diagnostics in pixels."""

import sys, json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
import review
from fit import project

# Frame, object, longitudinal end and optional lateral half, observed LTRB.
# End sign uses Blender X. Use only pieces whose extrema are visible.
regions = {
    1: [
        ("Grille", 1, 0, [66, 221, 299, 301]),
        ("Badge rim", 1, 0, [153, 212, 178, 235]),
        ("Display plate", 1, 0, [87, 300, 198, 347]),
        ("Auxiliary lamp surround", 1, 1, [287, 277, 409, 305]),
        ("Mirror shell", 1, 1, [593, 135, 661, 177]),
        ("Intake", 1, 0, [41, 309, 390, 385]),
        ("Skid plate", 1, 0, [41, 365, 385, 426]),
    ],
    2: [
        ("Display plate", -1, 0, [109, 218, 225, 255]),
        ("Badge rim", -1, 0, [148, 176, 171, 205]),
        ("Rear reflector", -1, 1, [303, 313, 399, 329]),
        ("Skid plate", -1, 0, [45, 359, 404, 428]),
        ("Corner light", -1, 1, [325, 198, 445, 251]),
    ],
    3: [
        ("Grille", 1, 0, [216, 349, 736, 457]),
        ("Display plate", 1, 0, [348, 485, 605, 540]),
        ("Badge rim", 1, 0, [452, 322, 501, 361]),
        ("Auxiliary lamp surround", 1, 1, [741, 399, 873, 466]),
        ("Mirror shell", 1, 1, [826, 178, 913, 246]),
        ("Intake", 1, 0, [81, 500, 871, 601]),
        ("Skid plate", 1, 0, [89, 601, 858, 653]),
    ],
    4: [
        ("Display plate", -1, 0, [344, 327, 597, 378]),
        ("Badge rim", -1, 0, [446, 249, 493, 297]),
        ("Rear reflector", -1, 1, [758, 459, 855, 482]),
        ("Skid plate", -1, 0, [106, 581, 835, 650]),
        ("Corner light", -1, 1, [777, 278, 862, 365]),
    ],
}


def check(root):
    views = json.loads((root / "kodiaq.json").read_text())
    parts = {}
    review.load(root / "kodiaq-finish.glb", parts=parts)
    out = {}
    for i, items in regions.items():
        row = views[i - 1]
        out[i] = {}
        image = Image.open(root / f"kodiaq-{i-1}.png").convert("RGB")
        ink = ImageDraw.Draw(image)
        for label, end, side, observed in items:
            points = np.vstack(
                [
                    x
                    for x in parts[label]
                    if np.mean(x[:, 0]) * end > 0 and (not side or np.mean(x[:, 1]) * side > 0)
                ]
            )
            xy = project(np.array(row["P"]), points)
            box = np.r_[xy.min(axis=0), xy.max(axis=0)]
            delta = box - observed
            out[i][label] = dict(
                edge_delta=delta.round(1).tolist(), worst_px=round(float(abs(delta).max()), 1)
            )
            ink.rectangle(observed, outline="#ffb43e", width=2)
            ink.rectangle(tuple(box), outline="#39daff", width=1)
        image.save(root / f"kodiaq-regions-{i}.png")
    (root / "regions.json").write_text(json.dumps(out, indent=2) + "\n")
    for i, row in out.items():
        print(i, {k: v["worst_px"] for k, v in row.items()})


if __name__ == "__main__":
    check(Path(sys.argv[1]))
