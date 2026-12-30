"""Compare near and far Fabia lenses, grille, and a separate camera sensitivity trial."""

import ctypes, json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.optimize import least_squares
import review
from edge_pose import Pose
from fit import project
import red_pair

badges = [[80, 336], [116, 367], [149, 348], [193, 387]]
scans = [[323, 341, 355], [331, 349, 365], [309, 333, 348], [355, 379, 397]]
labels = ["Silver", "Yellow", "Grey", "Red"]


def adjust(P, badge):
    pose = Pose(P)
    # Penalize movement of the baseline's wheel projections. One additional badge click,
    # no lamp or grille observations. The roll and focal priors remain active.
    hubs = np.array([[1.18, 0.798, 0.293], [-1.28, 0.793, 0.293]])

    def loss(q):
        M = pose(q)
        return np.r_[
            q,
            ((project(M, hubs) - project(P, hubs)) / 3).ravel(),
            (project(M, np.array([[1.983, 0, 0.747]]))[0] - badge) / 3,
        ]

    return pose(least_squares(loss, np.zeros(7), bounds=(-2.0, 2.0)).x)


def compare(out, dirs):
    src = dirs[0]
    reference = np.load(src / "revision.npz")
    rows = json.loads((src / "fabia.json").read_text())[::2]
    rows.append(
        dict(
            P=red_pair.camera(red_pair.fit(reference)[:8], 661, 0).tolist(), marks=red_pair.test[0]
        )
    )
    board = Image.new("RGB", (580 * len(dirs), 4 * 310 + 30), "#202225")
    ink = ImageDraw.Draw(board)
    font = ImageFont.truetype("DejaVuSans.ttf", 17)
    report = {}
    assert len(dirs) == 4
    for j, d in enumerate(dirs):
        variant = ["Original", "Ray", "Forward", "Wrap"][j]
        review.draw = ctypes.CDLL(str(d / "draw.so")).draw
        geo = review.load(d / "fabia-finish.glb", dimensions=False)
        data = np.load(d / "revision.npz")
        X = np.vstack([data["side"], data["front"][:8]])
        report[variant] = {}
        ink.text((j * 580 + 10, 5), variant, font=font)
        for i, row in enumerate(rows):
            P = np.array(row["P"])
            target = np.asarray(row["marks"][:15])
            result = {}
            for k, M in [("fixed", P), ("badge", adjust(P, badges[i]))]:
                delta = project(M, X) - target
                err = np.linalg.norm(delta, axis=1)
                result[k] = dict(
                    mean=err.mean(),
                    lamp=err[7:11].mean(),
                    grille=err[11:].mean(),
                    offsets=delta.round(2).tolist(),
                )
            buf = review.render(P, 580, geo)
            widths = [int(np.sum(buf[y, :135, 4] == 7)) for y in scans[i]]
            result["far_lens_widths"] = widths
            report[variant][labels[i]] = result
            print(
                variant,
                labels[i],
                np.round(
                    [
                        result[k][part]
                        for k in ["fixed", "badge"]
                        for part in ["mean", "lamp", "grille"]
                    ],
                    2,
                ),
                widths,
            )
            im = review.shade(buf, "parts")
            top = [241, 269, 258, 275][i]
            if top + 305 > 580:
                raise ValueError(top)
            board.paste(im.crop((0, top, 580, top + 305)), (580 * j, 30 + i * 310))
    out.mkdir(exist_ok=True)
    board.save(out / "noses.jpg", quality=94)
    (out / "nose.json").write_text(json.dumps(report, indent=1) + "\n")


if __name__ == "__main__":
    compare(Path(sys.argv[1]), list(map(Path, sys.argv[2:])))
