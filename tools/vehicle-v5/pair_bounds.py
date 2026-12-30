"""Audit frozen 920 px correspondences without training on check photos.

For homogeneous clicks x and y a common 3D point requires y.T F x = 0.
If both pixels move at most t, expanding the bilinear form gives
|y.T F x| <= t (||F x||_xy + ||F.T y||_xy) + t^2 ||F_xy,xy||_2.
The positive root is a lower bound on the larger displacement, not the
mean. No shape, dimension or depth restrictions enter the bound.
"""

from pathlib import Path
import json, sys
import numpy as np


def fundamental(P, Q):
    inv = np.linalg.inv(P[:, :3])
    a, b, c = Q @ np.r_[-inv @ P[:, 3], 1.0]
    F = np.array([[0, -c, b], [c, 0, -a], [-b, a, 0]]) @ Q[:, :3] @ inv
    if not np.linalg.norm(F):
        raise ValueError("Coincident cameras")
    return F / np.linalg.norm(F)


def bounds(F, x, y):
    x, y = np.r_[x, 1.0], np.r_[y, 1.0]
    A = np.linalg.norm((F.T @ y)[:2])
    B = np.linalg.norm((F @ x)[:2])
    Q = np.linalg.norm(F[:2, :2], 2)
    r = abs(y @ F @ x)
    # If the fitted click is exact, the check click must reach its epipolar line.
    t = 2 * r / (A + B + np.sqrt((A + B) ** 2 + 4 * Q * r)) if r else 0.0
    return dict(
        min_max_px=round(float(t), 3), check_line_px=round(float(r / B), 3) if B else None
    ), ((r / B, (A + Q * r / B) / B) if B else (0.0, 0.0))


def check_floor(lines, budget):
    # r <= A*a + B*b + Q*a*b, so check error b >= max(0,(r-A*a)/(B+Q*a)).
    # Its tangent at zero is a lower bound. Spend fitted error a first on
    # the steepest slopes until the budget is gone or all bounds reach zero.
    total = 0.0
    for height, slope in sorted(lines, key=lambda line: -line[1]):
        spend = min(budget, height / slope) if slope else 0.0
        total += max(0.0, height - slope * spend)
        budget -= spend
    return total / len(lines)


def audit(folder):
    report = {}
    for car in ("fabia", "golf", "octavia", "kodiaq"):
        views = json.loads((folder / (car + ".json")).read_text())
        for j, b in enumerate(views):
            if b["fit"]:
                continue
            i, a = next((i, v) for i, v in enumerate(views) if v["fit"] and v["s"] == b["s"])
            F = fundamental(np.array(a["P"]), np.array(b["P"]))
            names = ["front handle", "rear handle"]
            if car == "fabia":
                names += ["strip start", "strip join", "strip end", "repeater", "mirror"]
                names += [
                    f"{group} {k+1}"
                    for group in (["lamp", "grille", "plate"] if b["s"] == 1 else ["lamp", "plate"])
                    for k in range(4)
                ]
            else:
                names += [
                    "inner upper lamp",
                    "outer upper lamp",
                    "inner lower lamp",
                    "outer lower lamp",
                    "plate centre",
                ]
            n = len(b["marks"])
            assert len(names) == len(a["marks"]) and (
                n == len(names) or (car == "kodiaq" and n == 5)
            )
            rows = {
                name: bounds(F, x, y) for name, x, y in zip(names[-n:], a["marks"][-n:], b["marks"])
            }
            key = f"{car} {i+1}-{j+1}"
            floor = check_floor([v[1] for v in rows.values()], 3 * len(a["marks"]))
            rows = {k: v[0] for k, v in rows.items()}
            report[key] = dict(check_mean_floor_at_fit_3_px=round(floor, 3), points=rows)
            print(round(floor, 3), end=" ")
            print(
                key,
                sum(v["min_max_px"] > 5 for v in rows.values()),
                "/",
                n,
                max(rows.items(), key=lambda q: q[1]["min_max_px"]),
            )
    return report


if __name__ == "__main__":
    folder = Path(sys.argv[1])
    (folder / "pair-bounds.json").write_text(json.dumps(audit(folder), indent=1) + "\n")
