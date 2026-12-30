"""Fit Fabia dealer display mounts, strip, handles and grille from two fixed views. Units in metres."""

from fit import project
from scipy.optimize import least_squares
import numpy as np, json, sys
from pathlib import Path

p = Path(sys.argv[1])
d = np.load(p / "revision.npz")
X = np.vstack([d[k] for k in ["side", "front", "rear"]])
views = json.loads((p / "fabia.json").read_text())


def move(t):
    # t[0:12] are longitudinal and vertical offsets for the six side fixtures.
    # Mirror XYZ, two symmetric grille corners, two plate mounts (centre X/Z,
    # half width/height and tilt offset) and two handle depths follow.
    q = X.copy()
    q[:6, 0] += t[:6]
    q[:6, 2] += t[6:12]
    q[:2, 1] += t[31:33]
    q[6] += t[12:15]
    for j in range(2):
        for i in [11 + j, 14 - j]:
            q[i] += t[15 + 3 * j : 18 + 3 * j] * [1, np.sign(X[i, 1]), 1]
        a = 15 + j * 8
        dx, dz, w, h, slope = t[21 + 5 * j : 26 + 5 * j]
        for k in range(4):
            up = (-1) ** k
            q[a + k] += [dx + slope * up, w * (1 if k < 2 else -1), dz + h * up]
    return q


def err(t, i):
    v = views[i]
    return (
        project(np.array(v["P"]), move(t)[np.r_[0:7, 19:27] if i % 2 else np.r_[0:19]]) - v["marks"]
    )


limits = np.array(
    [
        0.024,
        0.040,
        0.026,
        0.003,
        0.032,
        0.018,
        0.018,
        0.017,
        0.015,
        0.01,
        0.015,
        0.014,
        0.025,
        0.023,
        0.016,
    ]
    + [0.023, 0.024, 0.018] * 2
    + [0.01, 0.014, 0.020, 0.010, 0.007, 0.01, 0.011, 0.020, 0.010, 0.007, 0.012, 0.014]
)


def loss(t):
    return np.r_[t / limits * 1.0, *(err(t, i).ravel() / 2 for i in range(2))]


assert [v["fit"] for v in views] == [True, True, False, False, False, False]
solution = least_squares(loss, np.zeros(33), bounds=(-limits, limits))
if not solution.success:
    raise RuntimeError(solution.message)
t = solution.x
print((t * 1000).round(1))
for i in range(6):
    e = np.linalg.norm(err(t, i), axis=1)
    print(i, e.mean().round(3), e.round(1))
Path(sys.argv[2]).write_text(json.dumps(t.tolist(), indent=2) + "\n")
