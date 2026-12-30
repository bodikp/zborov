"""Check whether the automatic corrections preserve the same-shoot registration."""

from pathlib import Path
import ctypes, json, sys
import numpy as np
import review
from edge_pose import align, Pose
from snow import TRAIN, CHECK, residual
from snow_review import oriented_photo, read
from winter_parts import measure


def run(out, d, photos):
    review.draw = ctypes.CDLL(str(d / "draw.so")).draw
    geo, X, parts = read(d)
    reg = np.load(d / "winter.npz")
    rows = {}
    for i in TRAIN + CHECK:
        P = reg[str(i)]
        pose = Pose(P)
        buf = review.render(P, 613, geo)
        im = oriented_photo(photos, i)
        rows[i] = dict(fit=i in TRAIN)
        for key, q in [
            ("original", np.zeros(7)),
            ("wide", align(pose, buf, im, False)[0]),
            ("tight", align(pose, buf, im, True)[0]),
        ]:
            M = pose(q)
            scores = np.linalg.norm(residual(i, M, X), axis=1)
            worst = max(v["worst_px"] for v in measure(i, M, parts).values())
            rows[i][key] = dict(
                mean=float(scores.mean()), worst_box=worst, step=q.tolist(), matrix=M.tolist()
            )
            print(i, key, round(scores.mean(), 2), worst, flush=True)
    (out / "winter.json").write_text(json.dumps(rows, indent=1) + "\n")


if __name__ == "__main__":
    run(*map(Path, sys.argv[1:]))
