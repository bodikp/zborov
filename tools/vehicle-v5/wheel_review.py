"""Wheel comparison from complete GLBs, fixed poses and crop windows."""

import ctypes, sys, json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates
from scipy.spatial import cKDTree
import review

# Visible casting intervals traced on the unwrapped rear wheel of Scout 16.
# 1200 angular samples from the leftmost point through the top, radius 152
# on the 4500-wide oriented image. Include the visible spoke sidewalls.
intervals = [
    (50, 69),
    (121, 161),
    (201, 236),
    (288, 307),
    (359, 392),
    (439, 475),
    (531, 549),
    (601, 641),
    (679, 719),
    (769, 789),
    (841, 879),
    (920, 956),
    (1005, 1025),
    (1080, 1121),
    (1160, 1198),
]


def polar(buf):
    a = np.arange(1200) * np.pi / 600
    x = 372 - 152 * np.cos(a)
    y = 430 - 152 * 0.976 * np.sin(a)
    mask = map_coordinates(buf[:, :, 4], (y - 0.5, x - 0.5), order=0) == 1
    ref = np.zeros(len(a), bool)
    for i, j in intervals:
        ref[i:j] = True

    def edges(m):
        return np.flatnonzero(m != np.roll(m, 1))

    p = np.c_[x, y] * 920 / 4500
    e, f = edges(mask), edges(ref)
    distances = np.r_[cKDTree(p[e]).query(p[f])[0], cKDTree(p[f]).query(p[e])[0]]
    return dict(
        spokes=len(e) // 2,
        edge_samples=e.tolist(),
        mean_px=float(distances.mean()),
        worst_px=float(distances.max()),
        disagreement_fraction=float((ref != mask).mean()),
    )


def compare(old, new):
    board = Image.new("RGB", (990, 1060), "#1d2126")
    ink = ImageDraw.Draw(board)
    report = {}
    for row, name in enumerate(("kodiaq", "golf", "octavia")):
        for col, d in enumerate((old[row], new)):
            review.draw = ctypes.CDLL(str(d / "draw.so")).draw
            geo = review.load(
                d / (name + "-finish.glb"),
                dimensions=False,
                classify=lambda n, v: int(n in ("Forged face", "Spoke wall", "Wheel casting")),
            )
            label = ("Earlier", "Revised")[col]
            if not row:
                P = np.load(d / "winter.npz")["16"]
                assert np.array_equal(P, np.load(new / "winter.npz")["16"])
                scale = 4500 / 920
                M = np.array([[scale, 0, -2960], [0, scale, -1660], [0, 0, 1]]) @ P
                b = review.render(M, 740, geo)
                report[label] = polar(b)
                im = review.shade(b).crop((0, 0, 740, 740)).resize((484, 484))
            else:
                P = np.array(json.loads((d / (name + ".json")).read_text())[0]["P"])
                assert np.array_equal(
                    P, np.array(json.loads((new / (name + ".json")).read_text())[0]["P"])
                )
                x, y = [(0, 0), (555, 465), (515, 436)][row]
                M = np.array([[2.5, 0, 460 - 2.5 * x], [0, 2.5, 260 - 2.5 * y], [0, 0, 1]]) @ P
                im = (
                    review.shade(review.render(M, 520, geo))
                    .crop((218, 0, 702, 520))
                    .resize((242, 260))
                )
            x, y = (9 + 490 * col, 27) if not row else (9 + 490 * col + 122, 540 + (row - 1) * 260)
            board.paste(im, (x, y))
            ink.text(
                (9 + 490 * col, y - 22 if not row else y + 10),
                name.title() + "  " + label,
                font_size=15,
            )
    board.save(new / "wheels.jpg", quality=96)
    (new / "wheel-profile.json").write_text(json.dumps(report, indent=1) + "\n")
    print(report)


if __name__ == "__main__":
    *old, new = map(Path, sys.argv[1:])
    compare(old, new)
