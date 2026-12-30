"""Kodiaq Scout 4SJ 3774. Joint reconstruction from one winter shoot."""

from pathlib import Path
import sys
import numpy as np
from scipy.optimize import least_squares
from fit import project

# Unreflected image coordinates. Front/rear hub centres and rim LTRB,
# front/rear handle, near headlight corners, plate, tail corners and plate.
# A dash in the trace means the part is hidden. 16 and 19 are opposite profiles.
TRAIN = (11, 16, 17, 20)
CHECK = (18, 19)
FLIP = (11, 16, 17)
# Camera azimuth, approximate distance, rim measurements and body anchors.
frames = {
    11: (
        28,
        12,
        [(348, 453, 324, 388, 372, 519), (121, 408, 104, 352, 139, 465)],
        {
            0: (218, 282),
            1: (143, 265),
            2: (504, 308),
            3: (387, 292),
            4: (519, 343),
            5: (407, 324),
            6: (665, 396),
        },
    ),
    16: (
        87,
        17,
        [(729, 435, 685, 392, 773, 479), (238, 426, 195, 384, 282, 470)],
        {
            0: (486, 327),
            1: (304, 317),
            2: (846, 337),
            3: (786, 331),
            4: (856, 356),
            5: (805, 350),
            8: (165, 298),
            10: (141, 325),
        },
    ),
    17: (
        42,
        12,
        [(472, 467, 439, 413, 506, 523), (150, 416, 125, 369, 174, 462)],
        {
            0: (295, 318),
            1: (185, 298),
            2: (635, 351),
            3: (523, 336),
            4: (650, 379),
            5: (546, 364),
            6: (756, 424),
            8: (119, 274),
        },
    ),
    18: (
        42,
        12,
        [(455, 441, 418, 384, 491, 499), (802, 390, 777, 342, 828, 438)],
        {
            0: (645, 287),
            1: (765, 269),
            2: (285, 319),
            3: (400, 304),
            4: (269, 346),
            5: (376, 332),
            6: (161, 394),
            8: (836, 243),
        },
    ),
    19: (
        91,
        17,
        [(225, 440, 181, 397, 269, 483), (708, 440, 665, 397, 751, 482)],
        {
            0: (466, 337),
            1: (646, 329),
            2: (106, 342),
            3: (172, 337),
            4: (96, 364),
            5: (146, 356),
            8: (781, 311),
            10: (802, 338),
        },
    ),
    20: (
        142,
        11,
        [(102, 417, 75, 369, 129, 468), (460, 463, 423, 405, 497, 523)],
        {
            0: (262, 309),
            1: (406, 309),
            7: (696, 306),
            8: (539, 292),
            9: (642, 329),
            10: (559, 336),
            11: (768, 327),
        },
    ),
}
# Backprojecting only one side leaves the depth of a headlamp weakly determined.
# Add opposite inner corners at matching panel boundaries, and both plate ends.
far = {11: {2: (799, 288), 4: (777, 332)}, 17: {2: (814, 343), 4: (818, 372)}, 20: {7: (832, 301)}}
plate = {11: [(731, 393), (598, 398)], 17: [(799, 421), (713, 427)], 20: [(812, 325), (724, 328)]}


def orient(i, x):
    p = np.array(x, float)
    if i in FLIP:
        p[..., 0] = 920 - p[..., 0]
    return p


def matrix(i, t):
    yaw, elev, roll = np.radians(t[:3])
    distance, scale, a, b = t[3:]
    f = distance * scale
    side = np.array([-np.sin(yaw), np.cos(yaw), 0])
    ray = np.array([-np.cos(yaw) * np.cos(elev), -np.sin(yaw) * np.cos(elev), -np.sin(elev)])
    down = np.cross(ray, side)
    east = side * np.cos(roll) + down * np.sin(roll)
    south = down * np.cos(roll) - side * np.sin(roll)
    u, v = (820, 206.5) if i == 11 else (460, 306.5)
    M = np.stack([f * east + u * ray, f * south + v * ray, ray])
    return np.column_stack([M, np.array([a, b, 1]) * distance - M[:, 2] * 0.8])


def setup(i):
    yaw, d, w, _ = frames[i]
    obs = orient(i, np.array(w)[:, :2])
    box = np.array(w)[:, 2:]
    if i in FLIP:
        box[:, [0, 2]] = 920 - box[:, [2, 0]]
    start = np.array([yaw, 3.0, 0.0, d, 180, 460, 322])
    # Hub and rim stand-off are estimated separately from the tyre centre.
    hubs = np.array([[1.4485, 0.872, 0.365], [-1.3425, 0.867, 0.365]])
    a = np.linspace(0, 2 * np.pi, 96, endpoint=False)
    ring = hubs[:, None, :] + np.stack(
        [0.25 * np.cos(a), np.full_like(a, 0.023), 0.25 * np.sin(a)], axis=1
    )

    def loss(t):
        M = matrix(i, t)
        uv = project(M, ring)
        return np.r_[
            (t - start) / [13, 4, 1.35, 7, 60, 145, 155],
            (project(M, hubs) - obs).ravel() / 1.6,
            (np.c_[uv.min(1), uv.max(1)] - box).ravel() / 2.4,
        ]

    limits = ([5, -9, -6, 5, 75, 30, 50], [175, 18, 6, 60, 440, 890, 555])
    return least_squares(loss, start, bounds=limits).x, loss, limits


def residual(i, M, X):
    ids = list(frames[i][3])
    return project(M, X[ids]) - orient(i, list(frames[i][3].values()))


def solve(X):
    configs = [setup(i) for i in TRAIN]
    # Use one set of hardpoints for both flanks, keeping each plate centred.
    bounds = np.array(
        [[0.11, 0.023, 0.1]] * 2
        + [[0.165, 0.09, 0.1]] * 4
        + [[0.03, 1e-8, 0.12]]
        + [[0.165, 0.09, 0.1]] * 4
        + [[0.06, 1e-8, 0.12]]
    )
    start = np.r_[np.zeros(X.size), *(c[0] for c in configs)]
    lo = np.r_[-bounds.ravel(), *(c[2][0] for c in configs)]
    hi = np.r_[bounds.ravel(), *(c[2][1] for c in configs)]

    def energy(t):
        Y = X + t[: X.size].reshape(X.shape)
        out = [((Y - X) / (0.50 * bounds)).ravel()]
        for i, c, p in zip(TRAIN, configs, t[X.size :].reshape(-1, 7)):
            M = matrix(i, p)
            out.extend([c[1](p), residual(i, M, Y).ravel() / 2.3])
            if i in far:
                j = list(far[i])
                out.append(
                    (project(M, Y[j] * [1, -1, 1]) - orient(i, list(far[i].values()))).ravel() / 4
                )
            if i in plate:
                ends = Y[11 if i == 20 else 6] + np.array([[0, -0.26, 0], [0, 0.26, 0]])
                out.append((project(M, ends) - orient(i, plate[i])).ravel() / 3)
        return np.concatenate(out)

    t = least_squares(energy, start, bounds=(lo, hi), x_scale="jac").x
    return X + t[: X.size].reshape(X.shape), dict(zip(TRAIN, t[X.size :].reshape(-1, 7)))


def run(root):
    X = np.load(root / "kodiaq-points.npy")
    Y, poses = solve(X)
    print("Original / estimated / delta mm", np.round(np.c_[X, Y, Y - X] * 1000, 1))
    for i in TRAIN + CHECK:
        p = poses[i] if i in TRAIN else setup(i)[0]
        M = matrix(i, p)
        print(i, p.round(2))
        for Z in (X, Y):
            e = np.linalg.norm(residual(i, M, Z), axis=1)
            print(e.mean().round(2), e.round(1))
    np.savez(
        root / "winter.npz",
        X=X,
        Y=Y,
        **{str(i): matrix(i, poses[i] if i in TRAIN else setup(i)[0]) for i in TRAIN + CHECK},
    )
    return Y, poses


if __name__ == "__main__":
    run(Path(sys.argv[1]))
