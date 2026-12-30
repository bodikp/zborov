"""Fit a raked housing against 4 registered boxes. Positive Y is the near flank."""

from math import pi, sin, cos, copysign

PARAMS = (0.639, 0.948, 1.214, 0.177, 0.073, 0.096, 0.049, 0.039, 0.026)


def point(u, v, s=1, params=PARAMS):
    x, y, z, length, height, radius, rake, sweep, tilt = params
    q = (1 - v**2) ** 0.51

    def signed(t):
        return copysign(abs(t) ** 0.68, t) * q

    a = signed(cos(2 * pi * u))
    h = signed(sin(2 * pi * u))
    return (x + length * v - rake * a, s * (y + radius * a - sweep * v), z + height * h - tilt * a)


# Raked housing fit, followed by foot XYZ and neck XYZ in body space.
FITTINGS = {
    "golf": (
        (0.507, 0.952, 1.005, 0.157, 0.064, 0.104, 0.040, 0.031, 0.029),
        (0.684, 0.867, 0.925),
        (0.567, 0.946, 0.970),
    ),
    "octavia": (
        (0.589, 0.946, 1.019, 0.145, 0.060, 0.099, 0.044, 0.026, -0.001),
        (0.717, 0.862, 0.909),
        (0.648, 0.935, 0.984),
    ),
    "kodiaq": (PARAMS, (0.759, 0.893, 1.077), (0.714, 0.965, 1.166)),
}


def build(s, joint, key="kodiaq"):
    params, (x0, y0, z0), (x1, y1, z1) = FITTINGS[key]
    from fixtures import patch

    def arm(u, v):
        # Broad foot on the door, curved neck tucked under the housing.
        a = 2 * pi * u
        t = v * v * (3 - 2 * v)
        if key != "kodiaq":
            # Flatten the root across the sail panel.
            return (
                x0 + (x1 - x0) * t + (0.033 + 0.028 * (1 - v) ** 2) * cos(a),
                s * (y0 + (y1 - y0) * v),
                z0 + (z1 - z0) * v**1.9 + (0.014 + 0.003 * v) * sin(a),
            )
        return (
            x0 + (x1 - x0) * t + (0.041 + 0.024 * (1 - v) ** 3) * cos(a),
            s * (y0 + (y1 - y0) * v),
            z0 + (z1 - z0) * v**1.55 + (0.026 - 0.009 * v) * sin(a),
        )

    patch("Mirror arm", "seals", 32, 14, arm, joint)
    patch("Mirror shell", "enamel", 64, 26, lambda u, v: point(u, v * 0.99999, s, params), joint)

    def glass(u, v):
        x, y, z = point(u, 0, s, params)
        return (
            x + (params[0] + 0.004 - x) * v,
            y + (s * params[1] - y) * v,
            z + (params[2] - z) * v,
        )

    patch("Mirror rim", "seals", 64, 5, lambda u, v: glass(u, v * 0.095), joint)
    patch("Mirror glass", "chrome", 64, 6, lambda u, v: glass(u, 0.095 + 0.9049 * v), joint)

    def strip(u, v):
        # Follow the forward skin, below the widest section.
        x, y, z = point(0.975 - v * 0.018, u * 0.991, s, params)
        return x + 0.002, y + s * 0.002, z

    patch("Mirror repeater", "chrome", 42, 5, strip, joint)


def solve(path):
    import numpy as np
    from scipy.optimize import least_squares
    from snow import TRAIN, CHECK, orient
    from fit import project
    from winter_parts import boxes

    reg = np.load(path)
    initial = np.array([0.64, 0.966, 1.217, 0.19, 0.072, 0.105, 0.047, 0.04, 0.018])
    spread = [0.024, 0.02, 0.008, 0.02, 0.006, 0.01, 0.022, 0.023, 0.009]
    basis = [(u / 48, v * 0.9999 / 16) for v in range(17) for u in range(49)]

    def cloud(t):
        return np.array([point(u, v, params=t) for u, v in basis])

    def errors(p, i):
        q = orient(i, project(reg[str(i)], p))
        return np.r_[q.min(0), q.max(0)] - boxes[i]["Mirror shell"]

    def loss(t):
        p = cloud(t)
        # Approximate clearance envelope sampled along the rising side glass.
        gap = p[:, 1] - np.interp(
            p[:, 2], [1.12, 1.15, 1.17, 1.19, 1.30], [0.928, 0.904, 0.873, 0.832, 0.790]
        )
        return np.r_[
            (t - initial) / spread,
            np.minimum(gap, 0) / 0.004,
            np.array([errors(p, i) for i in TRAIN]).ravel() / 2,
        ]

    fit = least_squares(loss, initial)
    print(fit.x)
    for i in TRAIN + CHECK:
        print(i, errors(cloud(PARAMS), i).round(2))


if __name__ == "__main__":
    import sys

    solve(sys.argv[1])
