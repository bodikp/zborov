"""Isolated camera sensitivity experiment on the exported surfaces."""

from pathlib import Path
import json, ctypes, sys
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, binary_fill_holes
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
from PIL import Image, ImageDraw
from fit import project
import regions
import review


class Pose:
    """Small rigid camera correction around the body plus coupled focal/distance change."""

    def __init__(self, P):
        principal = P[:2, :3] @ P[2, :3]
        self.f = np.linalg.norm(P[0, :3] - principal[0] * P[2, :3])
        self.K = np.eye(3)
        self.K[:2, 2] = principal
        self.K[0, 0] = self.K[1, 1] = self.f
        self.E = np.linalg.solve(self.K, P)
        assert np.allclose(self.E[:, :3] @ self.E[:, :3].T, np.eye(3), atol=1e-5)
        self.pivot = self.E @ np.array([0, 0, 0.78, 1])

    def __call__(self, t):
        # Units of t are prior standard deviations. Bound each to +/-2.
        dx, dy, zoom, dolly, rx, ry, rz = t * np.array([10, 10, 0.025, 0.09, 0.027, 0.04, 0.02])
        K = self.K.copy()
        K[:2, :2] *= np.exp(dolly + zoom)
        R = Rotation.from_rotvec([rx, ry, rz]).as_matrix()
        E = R @ self.E
        E[:, 3] += self.pivot * np.exp(dolly) - R @ self.pivot
        E[:2, 3] += np.array([dx, dy]) * self.pivot[2] * np.exp(-zoom) / self.f
        return K @ E


def samples(P, buf):
    # Start from visible glass and tyre surfaces only. Use inward depth
    # at boundaries so the background depth never displaces a control.
    rows = []
    for label in [1, 3]:
        mask = buf[:, :, 4] == label
        if label == 3:
            mask = binary_fill_holes(mask)
        gy, gx = np.gradient(gaussian_filter(mask.astype(float), 2))
        for axis in [0, 1]:
            y, x = np.where(np.diff(mask.astype(int), axis=axis) != 0)
            step = ~mask[y, x]
            a, b = y + step * (axis == 0), x + step * (axis == 1)
            ok = (buf[a, b, 4] == label) & (np.hypot(gx[a, b], gy[a, b]) > 0.132)
            a, b, x, y = a[ok], b[ok], x[ok], y[ok]
            rows.append(
                np.c_[
                    x + 0.5 + 0.5 * (axis == 1),
                    y + 0.5 + 0.5 * (axis == 0),
                    buf[a, b, 3],
                    -gx[a, b],
                    -gy[a, b],
                    np.full(len(x), label),
                ]
            )
    m = np.vstack(rows)[::3]
    xy = m[:, :2]
    ray = np.c_[xy, np.ones(len(xy))] * m[:, 2:3]
    world = (ray - P[:, 3]) @ np.linalg.inv(P[:, :3]).T
    normals = m[:, 3:5] / np.linalg.norm(m[:, 3:5], axis=1)[:, None]
    return world, normals, m[:, 5]


def align(pose, buf, im, stable=True, pins=None):
    X, N, L = samples(pose(np.zeros(7)), buf)
    grey = np.array(im.convert("L"), float)
    t = np.zeros(7) if pins is None else anchored(pose, *pins)
    for sig, extent in ([(3, 17), (1.5, 10), (1, 6)] if stable else [(4, 28), (2, 15), (1, 8)]):
        gy, gx = np.gradient(gaussian_filter(grey, sig))
        delta = np.arange(-extent, extent + 1)
        for _ in range(6):
            xy = project(pose(t), X)
            coords = (xy[:, None, :] + N[:, None, :] * delta[None, :, None] - 0.5)[
                :, :, ::-1
            ].transpose(2, 0, 1)
            a, b = [map_coordinates(g, coords, order=1) for g in (gx, gy)]
            slope = a * N[:, 0:1] + b * N[:, 1:2]
            # Line search along the projected boundary normal. Accept either
            # polarity with a preference for dark windows and rubber.
            strength = abs(slope) ** 2 / (np.hypot(a, b) + 0.01)
            score = (
                np.tanh(strength * sig / 34)
                * np.where(slope < 0, 0.65, 1)
                * np.exp(-1.25 * (delta / extent) ** 2)
            )
            best = score.argmax(1)
            target = (xy * N).sum(1) + delta[best]
            w = score.max(1)
            w *= np.where(L == 1, 1, 1.25)

            def cost(q):
                distance = (project(pose(q), X) * N).sum(1) - target
                if stable:
                    weight = (1 + (distance / (2 * sig)) ** 2) ** (-0.25)
                    prior = q
                    if pins is not None:
                        prior = np.r_[q, ((project(pose(q), pins[0]) - pins[1]) / 3).ravel()]
                    return np.r_[w * weight * distance, prior * np.sqrt(len(X)) * 0.95]
                return np.r_[w * distance, q * sig * np.sqrt(len(X) / 50)]

            t = least_squares(
                cost,
                t,
                bounds=(-2, 2),
                loss="linear" if stable else "soft_l1",
                f_scale=2 * sig,
                max_nfev=12,
            ).x
    return t, dict(glass=int(sum(L == 1)), tyre=int(sum(L == 3)))


def evaluate(P, X, y):
    diff = project(P, X) - y
    return dict(mean=float(np.linalg.norm(diff, axis=1).mean()), delta=diff.round(3).tolist())


def anchors(name, i, row, parts, reflect):
    # Separate photographic control set. No lamp, handle, grille or plate targets.
    from fit import cars, data

    car = cars[name]
    side = row["s"]
    if name == "fabia":
        badge = [(79, 335), (143, 251), (113, 366), (131, 249), (149, 346), (226, 279)][i]
        hubs = [
            [(491, 472), (853, 310)],
            [(858, 317), (514, 493)],
            [(556, 504), (858, 328)],
            [(863, 320), (507, 497)],
            [(570, 495), (854, 333)],
            [(846, 357), (608, 517)],
        ][i]
        key = "Crest"
    else:
        boxes = {"golf": regions.golf, "octavia": regions.liftback, "kodiaq": regions.regions}[name]
        bbox = next(b for n, _, _, b in boxes[i + 1] if n == "Badge rim")
        badge = np.array(bbox).reshape(2, 2).mean(0)
        key = "Badge rim"
        if name == "kodiaq":
            hubs = [
                [(495, 396), (828, 338)],
                [(839, 331), (523, 400)],
                [],
                [],
                [(420, 436), (810, 405)],
            ][i]
        else:
            hubs = np.array(data[name][i][2])[:, :2] * 2
    rim = np.vstack([x for x in parts[key] if x[:, 0].mean() * side > 0])
    xyz = [(rim.max(0) + rim.min(0)) / 2]
    pixels = [badge]
    if len(hubs):
        h = {"kodiaq": 0.083, "golf": 0.079, "octavia": 0.079, "fabia": 0.08}[name]
        xyz.extend([[car.A, car.T + h, car.R], [car.D, car.U + h, car.R]])
        pixels.extend(hubs)
    return np.array(xyz) @ reflect[:3, :3], np.array(pixels)


def anchored(pose, xyz, pixels):
    def cost(q):
        return np.r_[((project(pose(q), xyz) - pixels) / 3).ravel(), q]

    return least_squares(cost, np.zeros(7), bounds=(-2, 2)).x


def component_errors(name, i, parts, P):
    table = dict(
        fabia=regions.fabia, golf=regions.golf, octavia=regions.liftback, kodiaq=regions.regions
    )
    errors = {}
    for label, end, side, observed in table[name][i + 1]:
        if label == "Badge rim":
            continue
        chosen = [
            x
            for x in parts[label]
            if x[:, 0].mean() * end > 0 and (not side or x[:, 1].mean() * side > 0)
        ]
        mat = P.copy()
        if label == "Hatch blade" and name == "fabia" and i in (1, 5):
            mat[:, 1] *= -1
        uv = project(mat, np.vstack(chosen))
        errors[label] = (np.r_[uv.min(0), uv.max(0)] - observed).round(2).tolist()
    return errors


def report(rows):
    # One record per method for compact camera and residual comparisons.
    blocks = []
    for row in rows:
        fields = [json.dumps(k) + ": " + json.dumps(v, allow_nan=False) for k, v in row.items()]
        blocks.append(" {\n  " + ",\n  ".join(fields) + "\n }")
    return "[\n" + ",\n".join(blocks) + "\n]\n"


def run(name, d, photos, out):
    review.draw = ctypes.CDLL(str(d / "draw.so")).draw
    parts = {}
    geo = review.load(d / f"{name}-finish.glb", dimensions=False, parts=parts)
    rows = json.loads((d / f"{name}.json").read_text())
    pts = np.load(d / ("revision.npz" if name == "fabia" else name + "-points.npy"))
    result = []
    for i, row in enumerate(rows):
        P = np.array(row["P"])
        im = Image.open(photos / f"{name}{i+1}.jpg")
        assert im.size == (920, row["h"]), (name, i, im.size)
        flip = (
            (name == "fabia" and i in (1, 5))
            or (name == "golf" and row["s"] < 0)
            or (name == "octavia" and i == 3)
        )
        reflect = np.diag([1, -1 if flip else 1, 1, 1])
        pose = Pose(P @ reflect)
        buf = review.render(P @ reflect, row["h"], geo)
        xyz, pixels = anchors(name, i, row, parts, reflect)
        qwide, count = align(pose, buf, im, False)
        qtight, _ = align(pose, buf, im)
        qmix, _ = align(pose, buf, im, pins=(xyz, pixels))
        t = anchored(pose, xyz, pixels)
        controls = dict(world=xyz.tolist(), photo=pixels.tolist())
        # No access to scoring clicks in the adjustment above.
        y = np.array(row["marks"])
        if name == "fabia":
            X = np.vstack([pts["side"], pts["front" if row["s"] == 1 else "rear"]])
        else:
            j = 2 if row["s"] == 1 else 7
            X = pts[j : j + 5]
            if len(y) == 7:
                X = np.vstack([pts[:2], X])

        # Deliberately contaminated comparison: how much can a camera
        # alone explain when it is allowed to see all the answers?
        def residual(q):
            return np.r_[(project(pose(q) @ reflect, X) - y).ravel(), q]

        oracle = least_squares(residual, np.zeros(7), bounds=(-2, 2)).x
        data = dict(fit=row["fit"], controls=controls, samples=count)
        trials = dict(
            original=np.zeros(7), wide=qwide, tight=qtight, pins=t, mixed=qmix, answers=oracle
        )
        for key, q in trials.items():
            mat = pose(q) @ reflect
            data[key] = dict(
                **evaluate(mat, X, y),
                matrix=mat.tolist(),
                step=q.tolist(),
                boxes=component_errors(name, i, parts, mat),
            )
        result.append(data)
        print(name, i + 1, *[round(data[k]["mean"], 2) for k in trials], flush=True)
    (out / f"{name}.json").write_text(report(result))


if __name__ == "__main__":
    out, photos, *roots = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=False)
    for n, d in zip(("fabia", "golf", "octavia", "kodiaq"), roots, strict=True):
        run(n, d, photos, out)
