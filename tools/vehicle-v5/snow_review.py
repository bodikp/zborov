"""Compare both complete exports in six locked cameras from the winter shoot."""

import sys, json, ctypes
from pathlib import Path
from PIL import Image, ImageFont, ImageDraw, ImageOps
import numpy as np
import review
from snow import TRAIN, CHECK, frames, residual, FLIP
from winter_parts import measure


def read(root):
    parts = {}
    geo = review.load(root / "kodiaq-finish.glb", parts=parts, dimensions=False)
    pts = np.load(root / "kodiaq-points.npy")
    names = (
        ["Pull handle"] * 2
        + ["Clear shell"] * 4
        + [
            "Display plate",
            "Gate light",
            "Corner light",
            "Gate light",
            "Corner light",
            "Display plate",
        ]
    )
    for n, p in zip(names, pts):
        objects = parts[n]
        if n in ("Pull handle", "Display plate"):
            x = np.array([0.5 * (a.min(0) + a.max(0)) for a in objects])
        else:
            x = np.vstack(objects)
        miss = min(np.linalg.norm(x - p, axis=1))
        if miss > 0.0005:
            raise ValueError((n, p, miss))
    return geo, pts, parts


def render(base, root, photos=None):
    review.draw = ctypes.CDLL(str(root / "draw.so")).draw
    inputs = [read(p) for p in (base, root)]
    reg = np.load(root / "winter.npz")
    assert np.allclose(inputs[0][1], reg["X"])
    fit = dict(
        original_mm=(reg["X"] * 1000).round(3).tolist(),
        estimated_mm=(reg["Y"] * 1000).round(3).tolist(),
        exported_mm=(inputs[1][1] * 1000).round(3).tolist(),
    )
    (root / "winter-fit.json").write_text(json.dumps(fit, indent=2) + "\n")
    font = ImageFont.truetype("DejaVuSans.ttf", 23)
    log = {}
    for i in TRAIN + CHECK:
        M = reg[str(i)]
        out = Image.new("RGB", (1848, 662), "#171d24")
        ink = ImageDraw.Draw(out)
        row = {}
        for j, (geo, x, parts) in enumerate(inputs):
            buf = review.render(M, 613, geo)
            im = review.shade(buf, "parts")
            error = residual(i, M, x)
            e = np.linalg.norm(error, axis=1)
            label = ["Earlier", "Revised"][j]
            row[label] = dict(
                parts=measure(i, M, parts),
                mean_px=round(float(e.mean()), 3),
                worst_px=round(float(e.max()), 3),
                delta_px=error.round(3).tolist(),
            )
            row[label]["max_box_edge_px"] = max(
                a["worst_px"] for a in row[label]["parts"].values()
            )
            ink.text(
                (928 * j + 14, 10),
                f"{label}    /    {i}    /    {'Fit' if i in TRAIN else 'Check'}    /    {e.mean():.2f} px",
                fill="#ebf0fa",
                font=font,
            )
            out.paste(im, (928 * j, 49))
        print(i, [(a["mean_px"], a["worst_px"]) for a in row.values()])
        log[i] = dict(marks=list(frames[i][3]), matrix=M.tolist(), fit=i in TRAIN, **row)
        out.save(root / f"winter-{i}.jpg", quality=94)
        if photos:
            ref = Image.open(photos / f"KODIAQ_00{i}.jpg")
            ref = (
                ref.resize((2000, 1333), Image.Resampling.LANCZOS).crop((900, 460, 1820, 1073))
                if i == 11
                else ref.resize((920, 613), Image.Resampling.LANCZOS)
            )
            if i in FLIP:
                ref = ImageOps.mirror(ref)
            pair = Image.new("RGB", (920, 1230), "#171d24")
            pair.paste(ref)
            pair.paste(im, (0, 617))
            pair.save(root / f"photo-{i}.jpg", quality=94)
    (root / "winter-errors.json").write_text(json.dumps(log, indent=2) + "\n")


if __name__ == "__main__":
    render(*map(Path, sys.argv[1:]))
