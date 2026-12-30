"""Diagnostic only. Never replace the frozen Scout cameras with the plate-assisted fit."""

from pathlib import Path
import json
import sys
import numpy as np
from fit import project, least_squares
from specs import cars


def check(root):
    c = cars["kodiaq"]
    views = json.loads((root / "kodiaq.json").read_text())
    output = {}
    for i in (0, 1):
        v = views[i + 2]
        x = np.load(root / "kodiaq-points.npy")[2 + 5 * i : 7 + 5 * i]
        s = v["s"]
        cx = [476, 471][i]
        marks = np.array(v["marks"])
        old = np.array(v["P"])
        target = marks.copy()
        if i:
            # Corresponding panel seam, not an intermediate point on the taper.
            target[2] = [777, 349]
        plate = x[-1]
        ground = [(c.A, c.T, 0), (c.D, c.U, 0)][i]
        refs = np.array(
            [
                ground,
                (0, 0, c.H - 0.031),
                *(c.front if i == 0 else c.back),
                plate,
                plate + [0, 0.26, 0],
            ]
        )
        pixels = np.array(
            [
                [(828, 756), (cx, 44), (741, 80), (806, 252), (476, 512), (605, 512)],
                [(826, 764), (cx, 42), (733, 82), (794, 221), (472, 352), (597, 352)],
            ][i]
        )

        def camera(t):
            L, h, f, p = t
            depth = np.array([-s, 0, 0, L])
            y = np.array([0, 0, -1, h])
            D = depth * np.cos(p) + y * np.sin(p)
            V = y * np.cos(p) - depth * np.sin(p)
            return np.stack([cx * D + [0, f, 0, 0], 425 * D + f * V, D])

        def loss(t):
            a = (project(camera(t), refs) - pixels) / np.array(
                [[8, 5], [8, 7], [20, 16], [21, 18], [4, 5], [5, 5]]
            )
            return np.r_[a.ravel(), (t[0] - 13) / 6, (t[1] - 0.8) / 0.55, t[3] / 0.12]

        fit = least_squares(
            loss, [13, 0.8, 5200, 0], bounds=([6, 0.2, 1000, -0.4], [45, 3, 22000, 0.4])
        ).x

        def err(P, y):
            return np.linalg.norm(project(P, x) - y, axis=1).round(2).tolist()

        output[str(i + 3)] = dict(
            original_px=err(old, marks),
            corresponding_px=err(old, target),
            plate_assisted_px=err(camera(fit), target),
            pose_m_m_px_rad=fit.round(5).tolist(),
            anchors_before=(project(old, refs) - pixels).round(2).tolist(),
            anchors_after=(project(camera(fit), refs) - pixels).round(2).tolist(),
        )
    (root / "studio-diagnostic.json").write_text(json.dumps(output, indent=2) + "\n")
    print(output)


if __name__ == "__main__":
    check(Path(sys.argv[1]))
