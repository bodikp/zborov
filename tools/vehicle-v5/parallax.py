"""Cross-view experiment. A paired-view fit must earn its extra observations on a third image."""

import sys, json
from pathlib import Path
from scipy.optimize import least_squares
import numpy as np
from fit import project


def trial(folder, name, indices):
    views = json.loads((folder / f"{name}.json").read_text())
    if name == "kodiaq":
        x = np.load(folder / "kodiaq-points.npy")[2:6]
        ids = slice(-5, -1)
    else:
        x = np.load(folder / "revision.npz")["rear" if indices[0] else "front"][:4]
        ids = slice(7, 11)

    def diff(X, i):
        row = views[i]
        return project(np.array(row["P"]), X) - np.array(row["marks"])[ids]

    edges = [(0, 1), (0, 2), (3, 1), (2, 3), (0, 3), (1, 2)]

    def sizes(X):
        return np.array([np.linalg.norm(X[i] - X[j]) for i, j in edges])

    def energy(flat):
        X = flat.reshape(x.shape)
        return np.r_[
            ((X - x) / 0.04).ravel(),
            (sizes(X) - sizes(x)) / 0.012,
            *(diff(X, i).ravel() / 4 for i in indices[:2]),
        ]

    y = least_squares(energy, x.flatten()).x.reshape(x.shape)

    def score(X):
        return np.round([np.linalg.norm(diff(X, i), axis=1).mean() for i in indices], 2).tolist()

    return dict(
        views=[i + 1 for i in indices],
        before=score(x),
        paired=score(y),
        movement_mm=np.round((y - x) * 1000, 1).tolist(),
        worst_edge_change_mm=round(float(abs(sizes(y) - sizes(x)).max()) * 1000, 2),
    )


if __name__ == "__main__":
    folder = Path(sys.argv[1])
    report = {
        name + str(indices[0] + 1): trial(folder, name, indices)
        for name, indices in [("kodiaq", [0, 2, 4]), ("fabia", [0, 2, 4]), ("fabia", [1, 3, 5])]
    }
    print(report)
    (folder / "parallax.json").write_text(json.dumps(report, indent=2) + "\n")
