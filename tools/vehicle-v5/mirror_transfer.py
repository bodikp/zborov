"""Estimate mirror shape against two calibrated views, check the exported connections."""

import json, sys
from pathlib import Path
import numpy as np
from scipy.interpolate import LinearNDInterpolator
from scipy.optimize import least_squares
import review, regions
from fit import project
from mirror_fit import point, FITTINGS


def solve(path, k):
    parts = {}
    review.load(path / (k + "-finish.glb"), parts=parts, dimensions=False)
    spec = {"golf": regions.golf, "octavia": regions.liftback}[k]
    views = json.loads((path / (k + ".json")).read_text())
    assert [v["fit"] for v in views] == [True, True] + [False] * (len(views) - 2)
    body = np.vstack(
        [p for n in ["Glazing", "Reveal", "Door pressing", "Fixed panels"] for p in parts[n]]
    )
    body = body[(body[:, 1] > 0.5) & (body[:, 0] > 0.18) & (body[:, 0] < 1.1) & (body[:, 2] > 0.65)]
    # Soft stand-off prior at the sail panel. This cannot replace a mesh intersection test.
    flank = LinearNDInterpolator(body[:, [0, 2]], body[:, 1], fill_value=0.74)

    def cloud(t):
        return np.array([point(u / 36, v / 12, params=t) for u in range(36) for v in range(13)])

    def err(p, i):
        q = project(np.array(views[i]["P"]), p)
        box = next(z[-1] for z in spec[i + 1] if z[0] == "Mirror shell")
        return np.r_[q.min(0), q.max(0)] - box

    initial = np.array(
        [0.53 if k == "golf" else 0.69, 0.92, 1.04, 0.155, 0.068, 0.105, 0.032, 0.025, 0.009]
    )

    def loss(t):
        p = cloud(t)
        gap = p[:, 1] - flank(p[:, [0, 2]])
        return np.r_[
            (t - initial) / [0.05, 0.035, 0.05, 0.025, 0.011, 0.012, 0.032, 0.027, 0.015],
            np.minimum(gap - 0.018, 0) / 0.007,
            err(p, 0) / 1.8,
            err(p, 1) / 1.8,
        ]

    fit = least_squares(loss, initial)
    if not fit.success:
        raise RuntimeError(fit.message)
    params = FITTINGS[k][0]
    return dict(
        estimated_mm=(fit.x * 1000).round(2).tolist(),
        built_mm=np.round(np.array(params) * 1000, 2).tolist(),
        sampled_edges_px=[err(cloud(params), i).round(2).tolist() for i in range(len(views))],
    )


def connections(path, k):
    f = path / (k + "-finish.interfaces.json")
    if f.stat().st_mtime < (path / (k + "-finish.glb")).stat().st_mtime:
        raise ValueError("Stale interfaces")
    pairs = {n: v for n, v in json.loads(f.read_text()).items() if "Mirror " in n}
    # Both attachment types must appear. The report aggregates left and right.
    expected = {"Door pressing / Mirror arm", "Mirror arm / Mirror shell"}
    return dict(
        interfaces=pairs,
        missing=sorted(expected - set(pairs)),
        unexpected=sorted(set(pairs) - expected),
    )


if __name__ == "__main__":
    base, current = map(Path, sys.argv[1:])
    out = {
        k: dict(**solve(base, k), before=connections(base, k), after=connections(current, k))
        for k in ["golf", "octavia"]
    }
    (current / "mirror-transfer.json").write_text(json.dumps(out, indent=2) + "\n")
    for key, r in out.items():
        print(key, r["after"])
