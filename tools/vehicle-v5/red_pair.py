"""March 14 Fabia pair. Calibration uses wheels and road plates."""

import ctypes, json, sys
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares
import review
from fit import camera, project, poses

sizes = [(2433, 1749), (2526, 1752)]
heights = [661, 638]
hub = [[[606, 514], [842, 357]], [[867, 343], [550, 498]]]
rims = [[[590, 442, 645, 586], [832, 309, 857, 404]], [[855, 294, 890, 391], [522, 429, 593, 572]]]
plate = [
    [[273, 486], [273, 529], [104, 460], [104, 500]],
    [[268, 312], [264, 354], [127, 295], [123, 333]],
]
test = [
    [
        [773, 249],
        [840, 208],
        [686, 403],
        [788, 326],
        [836, 291],
        [665, 324],
        [718, 203],
        [377, 394],
        [547, 354],
        [351, 452],
        [529, 409],
        [331, 396],
        [295, 457],
        [108, 428],
        [101, 369],
    ],
    [
        [752, 242],
        [607, 265],
        [836, 308],
        [736, 336],
        [625, 368],
        [854, 235],
        [841, 166],
        [438, 242],
        [503, 252],
        [357, 375],
        [467, 346],
    ],
]


def fit(data):
    sweep = np.arange(180) * np.pi / 90
    ring = np.array([np.cos(sweep), 0 * sweep, np.sin(sweep)]).T

    def residual(t):
        depth, radius, focal = t[-3:]
        errors = [(t[-3:] - [0.032, 0.188, 6000]) / [0.018, 0.004, 360]]
        for i in range(2):
            p = t[i * 8 : i * 8 + 8]
            P = camera(p, heights[i], i)
            axles = np.array([[1.18, 0.718, 0.293], [-1.28, 0.713, 0.293]])
            q = project(P, axles[:, None, :] + [0, 0.081, 0] + radius * ring)
            errors.extend(
                [
                    ((project(P, axles + [0, depth, 0]) - hub[i]) / 3).ravel(),
                    ((np.c_[q.min(1), q.max(1)] - rims[i]) / 4).ravel(),
                    ((project(P, data[["front", "rear"][i]][-4:]) - plate[i]) / 5).ravel(),
                    [
                        (heights[i] / 2 / np.tan(np.radians(p[5] / 2)) * sizes[i][0] / 920 - focal)
                        / 90,
                        p[6] / 0.06,
                        p[7] / 2,
                        (p[1] - 1.4) / 0.5,
                    ],
                ]
            )
        return np.concatenate(errors)

    solution = least_squares(residual, np.r_[poses[0], poses[1], 0.032, 0.188, 6000])
    assert solution.success, solution.message
    return solution.x


def run(src, out):
    data = np.load(src / "revision.npz")
    t = fit(data)
    print(t)
    review.draw = ctypes.CDLL(str(src / "draw.so")).draw
    geo = review.load(src / "fabia-finish.glb", dimensions=False)
    report = []
    for i, key in enumerate(["front", "rear"]):
        P = camera(t[i * 8 : i * 8 + 8], heights[i], i)
        x = np.vstack([data["side"], data[key][:-4]])
        pred = project(P, x)
        err = np.linalg.norm(pred - test[i], axis=1)
        print(key, err.mean(), err.round(1))
        print((pred - test[i]).round(1).T)
        report.append(
            dict(
                P=P.tolist(),
                observed=test[i],
                mean=err.mean(),
                errors=err.tolist(),
                predicted=pred.tolist(),
            )
        )
        buf = review.render(P, heights[i], geo)
        im = review.shade(buf, "parts").convert("RGB")
        im.save(out / (key + ".png"))
    (out / "report.json").write_text(
        json.dumps(dict(parameters=t.tolist(), views=report), indent=1) + "\n"
    )


if __name__ == "__main__":
    run(*map(Path, sys.argv[1:]))
