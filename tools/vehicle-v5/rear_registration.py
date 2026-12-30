"""Isolated rear-view sensitivity. Never replace the frozen observations."""

from pathlib import Path
import ctypes, json, sys
import numpy as np
from PIL import ImageDraw
from scipy.optimize import least_squares
from fit import camera, project
from pair_bounds import bounds, fundamental, check_floor
import review


def report(views, xyz, targets, P):
    train = views[1]
    F = fundamental(np.array(train["P"]), P)
    lines = [bounds(F, x, y)[1] for x, y in zip(train["marks"], targets, strict=True)]
    delta = project(P, xyz) - targets
    return dict(
        mean_px=round(float(np.linalg.norm(delta, axis=1).mean()), 3),
        check_floor_px=round(float(check_floor(lines, 3 * len(lines))), 3),
        errors_xy=delta.round(2).tolist(),
    )


def fabia(folder):
    views = json.loads((folder / "fabia.json").read_text())
    row = views[5]
    assert row["h"] == 662 and not row["fit"]
    pts = np.load(folder / "revision.npz")
    X = np.vstack([pts["side"], pts["rear"]])
    marks = np.array(row["marks"])
    assert list(marks[10]) == [518, 370]
    corrected = marks.copy()
    # In the original 3376 x 2428 frame the diagonal panel joint meets the
    # lower rim of the tail light at about (1959,1314).
    corrected[10] = [534, 358]
    parts = {}
    geo = review.load(folder / "fabia-finish.glb", parts=parts, dimensions=False)
    tyres = sorted(
        [
            x
            for x in parts.get("Sidewall and tread", parts.get("tyres", []))
            if x[:, 1].mean() > 0.6 and np.ptp(x[:, 2]) > 0.57
        ],
        key=lambda x: -x[:, 0].mean(),
    )
    assert len(tyres) == 2
    boxes = [
        (tyres[0], [None, None, 862, 425], 5),
        (tyres[1], [None, 404, 655, 626], 5),
        (parts["Body enamel"][0][::7], [63, 57, 865, 563], 9),
        (parts["Hatch seals"][0], [116, 97, 521, 229], 10),
        (parts["Spoiler"][0], [198, 62, 521, 101], 6),
    ]
    hubs = np.array([[1.18, 0.798, 0.293], [-1.28, 0.793, 0.293]])
    pixels = np.array([[846, 357], [608, 517]])

    def cost(p, focal):
        P = camera(p, 662, True)
        loss = [(331 / np.tan(np.radians(p[5] / 2)) - focal) / 48, p[6] / 0.032, p[7] / 2]
        loss.extend(((project(P, hubs) - pixels) / 3).ravel())
        for x, target, sigma in boxes:
            q = project(P, x)
            delta = np.r_[q.min(0), q.max(0)] - np.array(target, float)
            loss.extend(delta[np.isfinite(delta)] / sigma)
        return loss

    review.draw = ctypes.CDLL(str(folder / "draw.so")).draw
    results = {}
    # EX-Z1080 EXIF 46 mm equivalent. Native 3648 x 2736 diagonal is
    # a hypothesis because the available file is cropped.
    base = row["pose"]
    for label, focal in [
        ("original", None),
        ("legacy_prior", 331 / np.tan(np.radians(base[5] / 2))),
        ("exif_prior", 46 * 920 * 4560 / (3376 * 43.267)),
    ]:
        pose = np.array(base) if focal is None else least_squares(cost, base, args=(focal,)).x
        P = camera(pose, 662, True)
        results[label] = dict(
            pose=pose.tolist(),
            hubs_xy=(project(P, hubs) - pixels).round(2).tolist(),
            original_clicks=report(views, X, marks, P),
            rechecked=report(views, X, corrected, P),
        )
        actual = P.copy()
        actual[:, 1] *= -1
        im = review.shade(review.render(actual, 662, geo), "parts").convert("RGB")
        draw = ImageDraw.Draw(im)
        for (x, y), (u, v) in zip(project(P, X), corrected):
            draw.line((x, y, u, v), "#ffad43", width=2)
            draw.ellipse((u - 5, v - 5, u + 5, v + 5), outline="#ffad43", width=2)
            draw.ellipse((x - 3, y - 3, x + 3, y + 3), fill="#57e6fc")
        im.save(folder / f"grey-{label}.png")
    return results


def octavia(folder):
    views = json.loads((folder / "octavia.json").read_text())
    row = views[3]
    xyz = np.load(folder / "octavia-points.npy")[[0, 1, 7, 8, 9, 10, 11]]
    marks = np.array(row["marks"])
    assert list(marks[0]) == [798, 184] and not row["fit"]
    corrected = marks.copy()
    corrected[0] = [797, 232]  # same recheck as profile_check.py
    P = np.array(row["P"])
    return dict(
        original_clicks=report(views, xyz, marks, P), rechecked=report(views, xyz, corrected, P)
    )


if __name__ == "__main__":
    root = Path(sys.argv[1])
    result = dict(
        fabia=fabia(root), octavia=octavia(Path(sys.argv[2]) if len(sys.argv) > 2 else root)
    )
    (root / "rear-registration.json").write_text(json.dumps(result, indent=1) + "\n")
