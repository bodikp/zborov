"""Compare pre-bevel landmark scores with the actual face of each GLB display plate."""

from pathlib import Path
import json, sys
import numpy as np
import review
from fit import project


def measure(path):
    parts = {}
    review.load(path / "fabia-finish.glb", parts=parts, dimensions=False)
    v = json.loads((path / "fabia.json").read_text())
    errors = json.loads((path / "fabia-errors.json").read_text())
    assert len(v) == len(errors) == 6
    results = []
    for row, err in zip(v, errors):
        s = row["s"]
        (p,) = [p for p in parts["Display plate"] if p[:, 0].mean() * s > 0]
        # The two longest principal axes are width and inclined height.
        # Recover the outward-facing plane, then pick actual bevel vertices
        # on that plane at the four lateral/vertical extremes.
        p = np.unique(p, axis=0)
        centred = p - (p.min(0) + p.max(0)) / 2
        _, _, axes = np.linalg.svd(centred, full_matrices=False)
        vertical = axes[1] * np.sign(axes[1, 2])
        normal = axes[2] * np.sign(axes[2, 0]) * s
        depth = centred @ normal
        surface = p[depth >= depth.max() - 0.0001]
        corners = np.array(
            [
                surface[np.argmax(surface[:, 1] * a + (surface @ vertical) * b)]
                for a in [1, -1]
                for b in [1, -1]
            ]
        )
        assert len(np.unique(corners, axis=0)) == 4
        e = np.linalg.norm(project(np.array(row["P"]), corners) - row["marks"][-4:], axis=1)
        results.append(
            dict(
                fit=row["fit"],
                original_mean=round(float(np.mean(err)), 3),
                without_plate=round(float(np.mean(err[:-4])), 3),
                outward_plate=e.round(3).tolist(),
                mean_with_outward_plate=round(float(np.mean(np.r_[err[:-4], e])), 3),
                worst_nonplate=max(err[:-4]),
            )
        )
    return v, results


if __name__ == "__main__":
    base, dest = map(Path, sys.argv[1:])
    a, x = measure(base)
    b, y = measure(dest)
    if a != b:
        raise ValueError("Camera or observations changed")
    for i, (old, new) in enumerate(zip(x, y)):
        print(i + 1, old["without_plate"], new["without_plate"], new["mean_with_outward_plate"])
    (dest / "plate-check.json").write_text(json.dumps(dict(earlier=x, revised=y), indent=2) + "\n")
