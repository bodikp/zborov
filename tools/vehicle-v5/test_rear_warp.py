"""Check for orientation reversals on a grid across the rear quarter."""

from pathlib import Path
import sys
import numpy as np
from correction import Shape


def check(folder):
    fit = Shape(np.load(folder / "winter.npz"))
    x, y, z = np.mgrid[-2.37:-0.6:100j, 0.45:0.97:21j, 0.2:1.2:80j]
    p = np.c_[x.ravel(), y.ravel(), z.ravel()]

    def jacobian(q):
        J = np.stack(
            [(fit.moved(q + d) - fit.moved(q - d)) / 0.0002 for d in np.eye(3) * 0.0001], axis=1
        )
        return np.linalg.det(J)

    k = np.concatenate([jacobian(q) for q in np.array_split(p, 32)])
    print(len(k), k.min(), p[k.argmin()], k.max(), p[k.argmax()])
    if not np.all(np.isfinite(k) & (k > 0)):
        raise ValueError("Invalid displacement gradient")


if __name__ == "__main__":
    check(Path(sys.argv[1]))
