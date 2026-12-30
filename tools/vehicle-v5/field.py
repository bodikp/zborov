"""Test a paired-view correction on every vertex of the assembled front end.
Inspect strains and a camera withheld from this separate trial before applying it."""

import sys, ctypes, json
from pathlib import Path
import numpy as np
from scipy.interpolate import RBFInterpolator
from PIL import Image
import review
from fit import project
from parallax import trial


def evaluate(folder):
    review.draw = ctypes.CDLL(str(folder / "draw.so")).draw
    geo, faces = review.load(folder / "kodiaq-finish.glb")
    result = trial(folder, "kodiaq", [0, 2, 4])
    marks = np.load(folder / "kodiaq-points.npy")
    x = marks[2:6]
    # Pin the wheel house, A post, base of the valance, and centre trim.
    frame = np.array(
        [
            (a, b, h)
            for a in [1.65, 1.94, 2.19, 2.34]
            for b in [0, 0.30, 0.56, 0.88]
            for h in [0.38, 0.72, 1.04]
            if a == 1.65 or b < 0.31 or h == 0.38
        ]
    )
    centers = np.vstack((x, frame))
    vectors = np.vstack((np.array(result["movement_mm"]) / 1000, np.zeros_like(frame)))
    rbf = RBFInterpolator(centers, vectors, kernel="gaussian", epsilon=3.8, smoothing=0.015)

    def mask(x):
        return (
            np.clip((x[:, 0] - 1.84) / 0.26, 0, 1)
            * np.clip((x[:, 2] - 0.38) / 0.33, 0, 1)
            * np.clip((x[:, 1] - 0.26) / 0.27, 0, 1)
        )

    def offset(x):
        mirror = np.ones_like(x)
        mirror[:, 1] = np.sign(x[:, 1])
        a = x * mirror
        w = mask(a)
        w = w * w * (3 - 2 * w)
        out = np.zeros_like(x)
        active = w > 0
        out[active] = rbf(a[active]) * mirror[active] * w[active, None]
        return out

    active = np.flatnonzero((geo[:, 0] > 1.84) & (geo[:, 2] > 0.38) & (np.abs(geo[:, 1]) > 0.26))
    p = geo[active, :3]
    delta = offset(p)
    J = np.stack([(offset(p + 0.0001 * d) - delta) / 0.0001 for d in np.eye(3)], axis=-1)
    cams = json.loads((folder / "kodiaq.json").read_text())
    canvas = Image.new("L", (1380, 3 * 426), 31)
    records = []
    for j, alpha in enumerate((0, 0.5, 1)):
        local = geo.copy()
        local[active, :3] += delta * alpha
        A = alpha * J + np.eye(3)
        n = np.einsum("nji,nj->ni", np.linalg.inv(A), geo[active, 3:6])
        local[active, 3:6] = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        strain = np.linalg.svd(A, compute_uv=False)
        record = {
            "weight": alpha,
            "min_scale": round(float(strain.min()), 3),
            "max_scale": round(float(strain.max()), 3),
            "folds": int((np.linalg.det(A) <= 0).sum()),
            "lamp_means_px": [],
        }
        for i, idx in enumerate([0, 2, 4]):
            v = cams[idx]
            P = np.array(v["P"])
            residual = project(P, x + alpha * offset(x)) - np.array(v["marks"])[-5:-1]
            record["lamp_means_px"].append(round(float(np.linalg.norm(residual, axis=1).mean()), 2))
            pic = review.shade(review.render(P, v["h"], (local, faces)), "parts")
            canvas.paste(
                pic.resize((460, v["h"] // 2), Image.Resampling.LANCZOS), (460 * j, i * 426)
            )
        records.append(record)
        print(record, flush=True)
    canvas.save(folder / "field.jpg", quality=94)
    (folder / "field.json").write_text(json.dumps(records, indent=2) + "\n")


if __name__ == "__main__":
    evaluate(Path(sys.argv[1]).resolve())
