"""Compare visible component extents with the full projected boxes. No refitting."""

import ctypes
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_erosion
from snow import TRAIN, CHECK, FLIP
from winter_parts import boxes
import review


def classify(name, X):
    if name == "Glazing":
        if X[:, 0].min() < -1.93 or min(abs(X[:, 1])) < 0.5:
            return 0
        return (X[:, 1] > 0.5).astype(int)
    if name in ("Mirror shell", "Mirror rim", "Mirror glass", "Mirror repeater"):
        return 2 if X[:, 1].mean() > 0 else 0
    return 0


def transitions(codes, scale, i):
    # Manually marked in the oriented, 920-wide photographs. The far window
    # and headrests can darken the last two intervals. Keep uncertain labels
    # as diagnostics and never infer a divider in an unsplit model.
    row, target = {
        16: (260, [455, 489, 587, 592, 613, 658, 704]),
        19: (270, [477, 519, 602, 606, 626, 685, 716]),
    }[i]
    inside = codes[row * scale] == 1
    observed = np.flatnonzero(np.diff(inside.astype(int))) + 1
    observed = observed[observed > 420 * scale] / scale
    return dict(
        y=row,
        target=target,
        projected=observed.round(2).tolist(),
        differences=(observed - target).round(2).tolist() if len(observed) == len(target) else None,
    )


def run(root):
    review.draw = ctypes.CDLL(str(root / "draw.so")).draw
    geo = review.load(root / "kodiaq-finish.glb", dimensions=False, classify=classify)
    reg = np.load(root / "winter.npz")
    report = {}
    scale = 3
    board = Image.new("RGB", (840, 6 * 160), "#1a1c1e")
    for row, i in enumerate(TRAIN + CHECK):
        codes = review.render(reg[str(i)], 613, geo, scale=scale)[:, :, 4]
        image = Image.new("RGB", (920, 613), "#202327")
        ink = ImageDraw.Draw(image)
        report[i] = {}
        for j, name in enumerate(("Glazing", "Mirror shell"), 1):
            mask = codes == j
            y, x = np.nonzero(mask)
            ref = np.array(boxes[i][name])
            if i in FLIP:
                ref[[0, 2]] = 920 - ref[[2, 0]]
            extent = np.array([x.min(), y.min(), x.max() + 1, y.max() + 1]) / scale
            delta = extent - ref
            report[i][name] = delta.round(2).tolist()
            ink.rectangle(tuple(ref), outline="#f4a442")
            y, x = np.nonzero(mask & ~binary_erosion(mask))
            ink.point(list(zip((x // scale).tolist(), (y // scale).tolist())), "#53def9")
        if i in (16, 19):
            report[i]["profile"] = transitions(codes, scale, i)
        print(i, report[i])
        x1, y1, x2, y2 = boxes[i]["Glazing"]
        cx = (x1 + x2) // 2
        if i in FLIP:
            cx = 920 - cx
        cy = (y1 + y2) // 2
        tile = image.crop((cx - 300, cy - 75, cx + 300, cy + 75))
        board.paste(tile, (90, row * 160))
        ImageDraw.Draw(board).text((25, row * 160 + 70), str(i), fill="white", font_size=20)
    board.save(root / "visible.png")
    (root / "visible.json").write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    run(Path(sys.argv[1]))
