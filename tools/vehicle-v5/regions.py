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
    5: [
        ("Grille", 1, 0, [49, 296, 225, 351]),
        ("Display plate", 1, 0, [62, 364, 147, 395]),
        ("Badge rim", 1, 0, [116, 279, 137, 300]),
        ("Auxiliary lamp surround", 1, 1, [219, 327, 330, 354]),
        ("Mirror shell", 1, 1, [527, 205, 594, 244]),
        ("Intake", 1, 0, [40, 381, 315, 430]),
        ("Skid plate", 1, 0, [33, 422, 313, 466]),
    ],
}


liftback = {
    1: [
        ("Grille", 1, 0, [59, 307, 247, 387]),
        ("Badge rim", 1, 0, [126, 308, 151, 339]),
        ("Display plate", 1, 0, [63, 391, 177, 441]),
        ("Auxiliary lamp surround", 1, 1, [259, 442, 333, 479]),
        ("Mirror shell", 1, 1, [594, 178, 665, 214]),
        ("Clear shell", 1, 1, [234, 328, 412, 382]),
    ],
    2: [
        ("Display plate", -1, 0, [93, 230, 200, 280]),
        ("Badge rim", -1, 0, [135, 194, 154, 220]),
        ("Tail housing", -1, 1, [257, 212, 362, 309]),
        ("Mirror shell", 1, 1, [786, 184, 822, 213]),
    ],
    3: [
        ("Grille", 1, 0, [42, 309, 214, 478]),
        ("Badge rim", 1, 0, [88, 345, 112, 379]),
        ("Display plate", 1, 0, [37, 418, 132, 535]),
        ("Auxiliary lamp surround", 1, 1, [226, 557, 322, 605]),
        ("Mirror shell", 1, 1, [685, 182, 764, 227]),
        ("Clear shell", 1, 1, [198, 409, 438, 493]),
    ],
    4: [
        ("Display plate", -1, 0, [79, 322, 190, 409]),
        ("Badge rim", -1, 0, [101, 276, 120, 311]),
        ("Tail housing", -1, 1, [273, 311, 436, 463]),
        ("Mirror shell", 1, 1, [837, 150, 882, 182]),
    ],
    5: [
        ("Grille", 1, 0, [113, 421, 336, 497]),
        ("Badge rim", 1, 0, [198, 423, 225, 450]),
        ("Auxiliary lamp surround", 1, 1, [353, 551, 431, 591]),
        ("Mirror shell", 1, 1, [645, 319, 716, 357]),
        ("Clear shell", 1, 1, [326, 440, 504, 492]),
    ],
}


golf = {
    1: [
        ("Grille", 1, 0, [78, 335, 281, 411]),
        ("Badge rim", 1, 0, [135, 347, 177, 402]),
        ("Display plate", 1, 0, [103, 415, 184, 462]),
        ("Intake", 1, 0, [65, 435, 393, 531]),
        ("Clear shell", 1, 1, [266, 326, 452, 416]),
        ("Mirror shell", 1, 1, [641, 197, 720, 244]),
    ],
    2: [
        ("Display plate", -1, 0, [110, 376, 195, 425]),
        ("Badge rim", -1, 0, [151, 246, 179, 287]),
        ("Rear reflector", -1, 1, [325, 478, 425, 494]),
        ("Gate light", -1, 1, [266, 253, 348, 322]),
        ("Corner light", -1, 1, [332, 250, 472, 327]),
        ("Mirror shell", 1, 1, [801, 174, 844, 213]),
    ],
    3: [
        ("Display plate", -1, 0, [126, 294, 216, 323]),
        ("Badge rim", -1, 0, [165, 177, 196, 213]),
        ("Rear reflector", -1, 1, [335, 341, 414, 353]),
        ("Gate light", -1, 1, [279, 165, 347, 220]),
        ("Corner light", -1, 1, [339, 162, 446, 218]),
        ("Mirror shell", 1, 1, [770, 157, 814, 194]),
    ],
}


# Boxes in normalized photographs. The mirrored silver rear parks the
# blade in the opposite direction, so it has no same-side blade target.
fabia = {
    1: [
        ("Radiator", 1, 0, [38, 307, 170, 407]),
        ("Clear shell", 1, 1, [183, 318, 382, 409]),
        ("Mirror housing", 1, 1, [593, 154, 674, 201]),
        ("Display plate", 1, 0, [31, 391, 121, 467]),
        ("Lower radiator", 1, 0, [35, 435, 152, 512]),
    ],
    2: [
        ("Tail housing", -1, 1, [294, 228, 447, 360]),
        ("Mirror housing", 1, 1, [795, 133, 841, 173]),
        ("Display plate", -1, 0, [96, 272, 219, 338]),
        ("Hatch blade", -1, 0, [182, 174, 299, 192]),
    ],
    3: [
        ("Radiator", 1, 0, [52, 336, 233, 446]),
        ("Clear shell", 1, 1, [250, 340, 463, 442]),
        ("Mirror housing", 1, 1, [645, 163, 728, 212]),
        ("Display plate", 1, 0, [45, 431, 179, 522]),
        ("Lower radiator", 1, 0, [50, 473, 212, 558]),
    ],
    4: [
        ("Tail housing", -1, 1, [276, 230, 437, 367]),
        ("Mirror housing", 1, 1, [805, 131, 851, 169]),
        ("Display plate", -1, 0, [89, 274, 202, 341]),
    ],
    5: [
        ("Radiator", 1, 0, [73, 318, 272, 421]),
        ("Clear shell", 1, 1, [286, 320, 493, 418]),
        ("Mirror housing", 1, 1, [658, 162, 736, 210]),
        ("Display plate", 1, 0, [72, 412, 215, 487]),
        ("Lower radiator", 1, 0, [72, 449, 247, 531]),
    ],
    6: [
        ("Tail housing", -1, 1, [419, 249, 566, 390]),
        ("Mirror housing", 1, 1, [804, 165, 849, 203]),
        ("Display plate", -1, 0, [156, 302, 321, 366]),
        ("Hatch blade", -1, 0, [260, 194, 407, 211]),
    ],
}


def check(root, key="kodiaq", observations=regions, *, save=True):
    views = json.loads((root / f"{key}.json").read_text())
    parts = {}
    review.load(root / f"{key}-finish.glb", parts=parts, dimensions=save)
    out = {}
    for i, items in observations.items():
        row = views[i - 1]
        out[i] = {}
        image = Image.open(root / f"{key}-{i-1}.png").convert("RGB")
        ink = ImageDraw.Draw(image)
        for label, end, side, observed in items:
            points = np.vstack(
                [
                    x
                    for x in parts[label]
                    if np.mean(x[:, 0]) * end > 0 and (not side or np.mean(x[:, 1]) * side > 0)
                ]
            )
            P = np.array(row["P"])
            # The single moving blade needs the actual flank. Paired boxes
            # already select a canonical side via the observations above.
            if key == "fabia" and label == "Hatch blade" and i in (2, 6):
                P[:, 1] *= -1
            xy = project(P, points)
            box = np.r_[xy.min(axis=0), xy.max(axis=0)]
            delta = box - observed
            out[i][label] = dict(
                edge_delta=delta.round(1).tolist(), worst_px=round(float(abs(delta).max()), 1)
            )
            ink.rectangle(observed, outline="#ffb43e", width=2)
            ink.rectangle(tuple(box), outline="#39daff", width=1)
        if save:
            image.save(root / f"{key}-regions-{i}.png")
    if not save:
        return out
    (root / ("regions.json" if key == "kodiaq" else f"{key}-regions.json")).write_text(
        json.dumps(out, indent=2) + "\n"
    )
    for i, row in out.items():
        print(i, {k: v["worst_px"] for k, v in row.items()})


if __name__ == "__main__":
    check(Path(sys.argv[1]))
    check(Path(sys.argv[1]), "octavia", liftback)
    check(Path(sys.argv[1]), "golf", golf)
    check(Path(sys.argv[1]), "fabia", fabia)
