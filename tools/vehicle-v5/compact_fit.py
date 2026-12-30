"""Fit the two Fabia development photographs. Leave validation matrices fixed."""

import json, sys
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares
from fit import project, camera


def solve(views, src, adjust=True):
    X = np.vstack([src[k] for k in ("side", "front", "rear")])
    wheels = np.array([[1.18, 0.798, 0.293], [-1.28, 0.793, 0.293]])
    # Allowed motions are in metres, except plate pitch and camera poses.
    # Keep plate width, handle depth, axle locations, trim gaps and wheel radii.
    bounds = np.array(
        [0.024, 0.018] * 2
        + [0.02, 0.022, 0.015, 0.016, 0.012, 0.015, 0.018]
        + [0.032, 0.019, 0.017] * 2
        + [0.012, 0.013, 0.118, 0.015, 0.014, 0.115]
    )
    camera_scale = np.array([0.16, 0.09, 0.16, 1.6, 1.4, 1.5, 0.007, 0.85])

    def shape(t):
        q = X.copy()
        q[:2, 0] += t[[0, 2]]
        q[:2, 2] += t[[1, 3]]
        q[[2, 4], 0] += t[[4, 5]]
        q[2:5, 2] += t[6:9]
        q[5, 0] += t[9]
        q[5, 2] += t[10]
        q[6, 2] -= 0.011
        for k in range(4):
            j = 11 + 3 * int(k in [1, 2])
            q[11 + k] += t[j : j + 3] * [1, 1 if k < 2 else -1, 1]
        for j, k in [(17, 15), (20, 23)]:
            dx, dz, ang = t[j : j + 3]
            a = q[k : k + 4, 2] - 0.5 * (q[k, 2] + q[k + 1, 2])
            q[k : k + 4, 0] += dx + np.sin(ang) * a
            q[k : k + 4, 2] += dz + (np.cos(ang) - 1) * a
        return q

    def pose(t, i):
        return np.array(views[i]["pose"]) + t[23 + i * 8 : 31 + i * 8]

    def loss(t):
        q = shape(t)
        out = [t[:23] / bounds]
        for i, v in enumerate(views[:2]):
            p = pose(t, i)
            P = camera(p, v["h"], i)
            x = np.vstack([q[:7], q[19:] if i else q[7:19]])
            out.extend(
                [
                    (p - v["pose"]) / camera_scale,
                    ((project(P, wheels) - project(np.array(v["P"]), wheels)) / 4).ravel(),
                    ((project(P, x) - v["marks"]) / 2.8).ravel(),
                ]
            )
        return np.concatenate(out)

    # Keep the grille behind the badge, the front plate behind the overall length
    # limit, and the rear carrier clear of the hatch pressing.
    hi = np.r_[bounds, np.tile(camera_scale * (2 if adjust else 1e-8), 2)]
    lo = -hi.copy()
    hi[17] = 0.002
    hi[20] = 0.001
    lo[11] = 0.01
    lo[14] = -0.002
    t = least_squares(loss, np.maximum(0, lo), bounds=(lo, hi)).x
    return t, shape(t), [pose(t, i) for i in range(2)]


if __name__ == "__main__":
    root = Path(sys.argv[1])
    views = json.loads((root / "fabia.json").read_text())
    src = np.load(root / "revision.npz")
    for adjust in (False, True):
        t, q, ps = solve(views, src, adjust)
        print(adjust, np.round(t[:23] * 1000, 1), t[23:].round(2))
        for i, v in enumerate(views):
            x = np.vstack([q[:7], q[19:] if i % 2 else q[7:19]])
            P = camera(ps[i], v["h"], i) if i < 2 else np.array(v["P"])
            e = np.linalg.norm(project(P, x) - v["marks"], axis=1)
            print(i + 1, e.mean().round(2), e.round(1) if i < 2 else "")
