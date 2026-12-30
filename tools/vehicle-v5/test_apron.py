"""Run with Python or pytest. Sample the longitudinal and vertical slopes."""

import numpy as np
from bumper import reshape


def test_apron():
    x, z = np.mgrid[-2.01:-1.56:451j, 0.18:0.74:1121j]
    p = np.column_stack([x.ravel(), np.zeros(x.size), z.ravel()])
    h = 0.00001
    a, b = [(reshape(p + d) - reshape(p - d)) / (2 * h) for d in np.eye(3)[[0, 2]] * h]
    det = a[:, 0] * b[:, 2] - a[:, 2] * b[:, 0]
    print("Minimum sampled determinant", det.min())
    assert det.min() > 0.05
    moved = reshape(p)
    assert np.array_equal(p[:, 1], moved[:, 1])
    fixed = (p[:, 0] >= -1.59) | (p[:, 2] >= 0.72) | (p[:, 2] <= 0.19)
    assert np.array_equal(p[fixed], moved[fixed])


if __name__ == "__main__":
    test_apron()
