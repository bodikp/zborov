"""Register Scout cameras without lamp, plate, handle or fascia observations."""

import json, sys
from pathlib import Path
import numpy as np
from fit import camera, project, least_squares, solve, data
from specs import cars


def angled(c, v, i):
    # Hub centres, outer lips and road contacts. Rear training frame mirrored.
    hubs, rims, floor = [
        ([(495, 396), (828, 338)], [(454, 325, 536, 470), (804, 283, 853, 394)], [493, 413, 434]),
        ([(839, 331), (523, 400)], [(818, 275, 862, 383), (484, 329, 561, 473)], [400, 497, 443]),
        ([(420, 436), (810, 405)], [(370, 372, 470, 500), (781, 355, 839, 454)], [527, 476, 482]),
    ][i]
    wheels = np.array([[c.A, c.T, c.R], [c.D, c.U, c.R]])
    a = np.linspace(0, np.pi * 2, 128, endpoint=False)
    ring = np.stack((0.246 * np.cos(a), np.full_like(a, 0.105), 0.246 * np.sin(a)), axis=1)
    road = wheels[[0, 1, 1 if i == 1 else 0]].copy()
    road[:, 2] = 0
    road[2, 1] *= -1
    original = np.array(v["pose"])
    initial = solve(c, data["kodiaq"][i])[0] if i < 2 else original

    def components(p):
        P = camera(p, v["h"], v["s"] < 0)
        r = project(P, wheels[:, None, :] + ring)
        return (
            project(P, wheels + [0, 0.083, 0]) - hubs,
            np.c_[r.min(1), r.max(1)] - rims,
            project(P, road)[:, 1] - floor,
        )

    def loss(p):
        hub, rim, ground = components(p)
        prior = (p - initial) / [2, 0.5, 2, 12, 7, 6, 0.075, 1.2]
        if i < 2:
            focal = (41, 36)[i] * 6000 * 920 / (22.3 * (4970, 4889)[i])
            prior[5] = (v["h"] * 0.5 / np.tan(np.radians(p[5] / 2)) - focal) / 65
        return np.r_[prior, hub.ravel() / 2, rim.ravel() / 4, ground / [4, 4, 6]]

    fit = least_squares(loss, initial).x
    return camera(fit, v["h"], v["s"] < 0), fit, components(original), components(fit)


def headon(c, v, i):
    s = v["s"]
    cx = [476, 471][i]
    x, t = [(c.A, c.T), (c.D, c.U)][i]
    a, b = c.front if i == 0 else c.back
    anchors = np.array([(x, t, 0), (-0.65, 0, c.H - 0.035), a, b, (x, t + 0.1175, c.R)])
    pixels = np.array(
        [
            [(835, 757), (cx, 44), (741, 80), (806, 252), (902, 590)],
            [(825, 764), (cx, 40), (733, 82), (794, 221), (887, 595)],
        ][i]
    )

    def mat(p):
        L, h, f, pitch = p
        d = np.array([-s, 0, 0, L])
        y = np.array([0, 0, -1, h])
        D = d * np.cos(pitch) + y * np.sin(pitch)
        Y = y * np.cos(pitch) - d * np.sin(pitch)
        return np.stack([D * cx + [0, f, 0, 0], D * 425 + f * Y, D])

    def loss(p):
        return np.r_[
            (
                (project(mat(p), anchors) - pixels)
                / [[7, 4], [10, 7], [17, 14], [14, 10], [6, 1e4]]
            ).ravel(),
            (p[0] - 14) / 6,
            (p[1] - 0.85) / 0.45,
            p[3] / 0.09,
        ]

    fit = least_squares(
        loss, [14, 0.85, 5700, 0], bounds=([6, 0.25, 1000, -0.3], [40, 2, 20000, 0.3])
    ).x
    return (
        mat(fit),
        fit,
        [project(np.array(v["P"]), anchors) - pixels],
        [project(mat(fit), anchors) - pixels],
    )


def run(root):
    views = json.loads((root / "kodiaq.json").read_text())
    pts = np.load(root / "kodiaq-points.npy")
    out = {}
    for i, v in enumerate(views):
        c = cars["kodiaq"]
        P, p, before, after = (
            headon(c, v, i - 2) if i in (2, 3) else angled(c, v, i if i < 2 else 2)
        )
        X = pts[2:7] if v["s"] == 1 else pts[7:]
        if len(v["marks"]) == 7:
            X = np.vstack([pts[:2], X])

        def score(M):
            delta = project(M, X) - v["marks"]
            return dict(
                mean_px=round(float(np.mean(np.linalg.norm(delta, axis=1))), 2),
                delta_px=delta.round(2).tolist(),
            )

        out[i + 1] = dict(
            original=score(np.array(v["P"])),
            trial=score(P),
            pose=p.tolist(),
            anchors_before=[d.round(1).tolist() for d in before],
            anchors_after=[d.round(1).tolist() for d in after],
            P=P.tolist(),
        )
        print(i + 1, p.round(3), out[i + 1]["original"]["mean_px"], out[i + 1]["trial"])
    (root / "axle.json").write_text(json.dumps(out, indent=2) + "\n")


if __name__ == "__main__":
    run(Path(sys.argv[1]))
