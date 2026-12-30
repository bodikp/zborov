"""Separate LX/TZ camera sensitivity from geometry changes on the five-door 5K."""

import json, sys
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares
from fit import camera, project, data, cars
import review


def diagnose(folder):
    parts = {}
    review.load(folder / "golf-finish.glb", parts=parts)
    view = json.loads((folder / "golf.json").read_text())[2]
    c = cars["golf"]
    hubs = np.array([[c.A, c.T + 0.079, c.R], [c.D, c.U + 0.079, c.R]])
    _, _, w, _, marks = data["golf"][2]
    pts = np.load(folder / "golf-points.npy")[[0, 1, 7, 8, 9, 10, 11]]
    # Alternative hypothesis. TZ10 native 4000 x 3000 capture cropped to 3681 x 1936.
    f0 = 5000 * 158 * 920 / (43.267 * 3681)
    tyres = sorted(parts["Sidewall and tread"], key=lambda q: tuple(q.mean(axis=0)[:2].round(3)))
    rear = max(parts["Reveal"], key=lambda q: -q[:, 0].mean())
    constraints = [
        (tyres[0], [78, None, None, 460], 8),
        (tyres[1], [411, 277, 551, 468], 5),
        (tyres[3], [784, 280, 899, 445], 6),
        (rear, [61, 58, 400, 151], 10),
        (parts["Spoiler"][0], [124, 35, 400, 67], 10),
        (parts["Fixed panels"][0][::10], [17, 33, 903, None], 8),
    ]

    def loss(t):
        P = camera(t, 484, True)
        out = [(484 * 0.5 / np.tan(np.radians(t[5] / 2)) - f0) / 135, t[6] / 0.05, t[7] / 2]
        out.extend(((project(P, hubs) - np.array(w)[:, :2] * 2) / 3).ravel())
        for verts, target, sigma in constraints:
            p = project(P, verts)
            delta = np.r_[p.min(0), p.max(0)] - np.array(target, dtype=float)
            out.extend(delta[np.isfinite(delta)] / sigma)
        return np.array(out)

    def score(t):
        err = project(camera(t, 484, True), pts) - np.array(marks) * 2
        return dict(
            pose=np.round(t, 5).tolist(),
            mean_px=round(float(np.linalg.norm(err, axis=1).mean()), 2),
            delta_px=err.round(1).tolist(),
        )

    base = view["pose"]
    report = dict(primary=score(base), crop_hypothesis=score(least_squares(loss, base).x))
    print(report)
    (folder / "golf-camera.json").write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    diagnose(Path(sys.argv[1]))
