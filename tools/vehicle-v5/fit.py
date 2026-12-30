"""Manually observed pixels at half scale. Never adjust model from test rows."""

import json, sys
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares
from specs import cars

sys.path.append(str(Path(__file__).resolve().parent.parent / "vehicle-v4"))
from evidence import camera, project, poses, cams, H, observations

# near & far wheels (front then back), top & bottom corners of windscreen or backlight,
# front & rear handles, near lamp (inner top, outer top, inner base, outer base), plate centre
data = {
    "golf": [
        (
            615,
            1,
            [(278, 233, 199, 267), (430, 159, 135, 182)],
            [(323, 54), (208, 53), (285, 115), (130, 105)],
            [(377, 124), (421, 107), (145, 185), (224, 165), (135, 206), (211, 197), (73, 219)],
        ),
        (
            615,
            -1,
            [(425, 165, 143, 188), (269, 237, 201, 272)],
            [(212, 55), (81, 48), (207, 114), (36, 96)],
            [(368, 126), (302, 134), (143, 131), (227, 126), (134, 155), (235, 156), (76, 201)],
        ),
        (
            484,
            -1,
            [(429, 181, 155, 208), (251, 187, 154, 219)],
            [(197, 30), (65, 33), (199, 73), (29, 76)],
            [(344, 108), (277, 102), (144, 89), (211, 83), (142, 106), (222, 108), (85, 154)],
        ),
    ],
    "octavia": [
        (
            555,
            1,
            [(257, 218, 185, 251), (419, 154, 129, 178)],
            [(297, 50), (178, 55), (262, 112), (122, 104)],
            [(352, 113), (405, 96), (137, 165), (196, 167), (117, 191), (206, 183), (60, 208)],
        ),
        (
            530,
            -1,
            [(428, 172, 149, 196), (259, 211, 179, 241)],
            [(238, 55), (122, 51), (180, 99), (62, 85)],
            [(358, 126), (284, 127), (146, 106), (177, 118), (129, 151), (181, 154), (73, 127)],
        ),
        (
            690,
            1,
            [(281, 254, 214, 294), (431, 136, 109, 161)],
            [(346, 38), (225, 31), (299, 120), (152, 89)],
            [(391, 110), (431, 84), (122, 205), (205, 216), (99, 237), (218, 235), (42, 240)],
        ),
        (
            690,
            -1,
            [(432, 143, 123, 164), (316, 248, 207, 288)],
            [(280, 58), (149, 49), (212, 131), (67, 105)],
            [(399, 92), (344, 139), (155, 156), (207, 176), (138, 225), (217, 227), (67, 181)],
        ),
        # Independent Chilean Ambiente. Mirror to front left.
        (
            690,
            1,
            [(291.5, 285, 252.5, 318), (423, 250.5, 225, 275.5)],
            [(315, 123), (187.5, 123), (292, 177), (116, 176.5)],
            [
                (370.5, 190),
                (412, 181),
                (181.5, 220),
                (238, 221.5),
                (163, 245),
                (252, 239.5),
                (97, 264.5),
            ],
        ),
    ],
    "kodiaq": [
        (
            516,
            1,
            [(248, 198, 162, 235), (414, 169, 141, 197)],
            [(299, 36), (169, 30), (272, 91), (121, 77)],
            [(347, 109), (402, 102), (151, 120), (222, 114), (141, 139), (207, 130), (71, 162)],
        ),
        (
            520,
            -1,
            [(420, 166, 137, 192), (261, 200, 164, 235)],
            [(185, 38), (74, 34), (169, 81), (36, 78)],
            [(356, 109), (289, 109), (130, 106), (222, 99), (162, 121), (212, 125), (83, 118)],
        ),
    ],
}


def solve(c, row, canon=False):
    h, s, w, g, _ = row
    X = np.array([[c.A, c.T + 0.08, c.R], [c.D, c.U + 0.08, c.R]])
    G = np.array([(x, k * y, z) for x, y, z in (c.front if s > 0 else c.back) for k in [1, -1]])
    p0 = np.array([5 * s, 1.5, -4 * s, -129 if s > 0 else 51, -7, 23, 0, 0])
    # 35 mm equivalent from EXIF. Panasonic 4:3 frames use diagonal equivalence.
    if h == 690:
        p0[5] = np.degrees(2 * np.arctan(690 * 43.267 / (2 * 1150 * 28)))
    if canon:
        p0[5] = np.degrees(2 * np.arctan(h * 7.2 / (2 * 920 * 17.342)))
    if h == 484:
        p0[5] = np.degrees(2 * np.arctan(484 * 43.267 / (2 * 1150 * 158)))
    t = np.linspace(0, 2 * np.pi, 128)
    ring = np.stack([np.cos(t), 0 * t, np.sin(t)], 1) * c.rim

    def loss(p):
        P = camera(p, h, s < 0)
        rim = project(P, X[:, None, :] + ring)[:, :, 1]
        return np.r_[
            (p - p0)
            / [
                4,
                1,
                4,
                22,
                14,
                (0.6 if h in (484, 690) else 20),
                (0.002 if h == 690 else 0.035),
                2.5,
            ],
            ((project(P, X) - np.array(w)[:, :2] * 2) / 3).ravel(),
            ((np.c_[rim.min(1), rim.max(1)] - np.array(w)[:, 2:] * 2) / 6).ravel(),
            ((project(P, G) - np.array(g) * 2) / 13).ravel(),
        ]

    p = least_squares(
        loss,
        p0,
        bounds=([-30, -2, -30, -180, -50, 3, -0.15, -10], [30, 8, 30, 100, 30, 65, 0.15, 10]),
    ).x
    return p, camera(p, h, s < 0)


def pair(c, rows):
    ps = [solve(c, row)[0] for row in rows]
    h0 = c.front[1][2] - 0.109
    start = np.r_[
        *ps,
        c.handle[0],
        h0,
        c.handle[1],
        h0 + 0.035,
        c.lip - 0.26,
        (0.49 if c.key == "golf" else c.back[1][2] - 0.18),
    ]

    def model(t, i):
        return np.array(
            [
                (t[16], c.w + 0.016, t[17]),
                (t[18], c.w + 0.016, t[19]),
                (
                    (
                        (c.F - 0.006)
                        if not i
                        else (
                            -c.F
                            + (0.027 if c.key == "golf" else 0.132 if c.key == "octavia" else 0.086)
                        )
                    ),
                    0,
                    t[20 + i],
                ),
            ]
        )

    def loss(t):
        out = [(t[16:] - start[16:]) / [0.08, 0.045, 0.08, 0.045, 0.06, 0.06]]
        for i, (h, s, w, g, marks) in enumerate(rows):
            p = t[8 * i : 8 * i + 8]
            P = camera(p, h, s < 0)
            X = np.array([[c.A, c.T + 0.083, c.R], [c.D, c.U + 0.083, c.R]])
            G = np.array(
                [(x, k * y, z) for x, y, z in (c.front if s > 0 else c.back) for k in [1, -1]]
            )
            if c.key == "golf":
                # YCC-207. Estimated slim Victorian number plate, in metres.
                plate = np.array(
                    [(105, 414), (185, 430), (102, 442), (182, 461)]
                    if i == 0
                    else [(115, 375), (195, 396), (108, 403), (189, 425)]
                )
                corners = model(t, i)[2] + np.array(
                    [(0, y, z) for z in [0.05, -0.05] for y in [-0.186, 0.186]]
                )
                out.append(((project(P, corners) - plate) / 5).ravel())
                # Both photos are uncropped 4272x2856 from the same LX100.
                focal = 1150 * (49, 50)[i] / 43.267
                out.append(np.array([(h * 0.5 / np.tan(np.radians(p[5] / 2)) - focal) / 70]))
            if c.key == "octavia":
                # EX-Z1080 originals are cropped. Unknown prior resampling.
                fpx = 920 * 57 * 4560 / (43.267 * (2316, 2253)[i])
                out.append(np.array([(h / 2 / np.tan(np.radians(p[5] / 2)) - fpx) / 200]))
                plate = np.array(
                    [(65, 391), (175, 405), (63, 422), (175, 442)]
                    if i == 0
                    else [(98, 230), (200, 247), (93, 260), (196, 279)]
                )
                Xp = model(t, i)[2] + np.array(
                    [(0, y, z) for z in [0.055, -0.055] for y in [-0.26, 0.26]]
                )
                out.append(((project(P, Xp) - plate) / 5).ravel())
                out.append(
                    (t[16:] - [0.003, 0.836, -1.002, 0.86, 0.533, 0.797])
                    / [0.05, 0.025, 0.05, 0.025, 0.041, 0.035]
                )
            if c.key == "kodiaq":
                # Cropped EOS 200D frames, native 6000 px width on 22.3 mm sensor.
                focal = (41, 36)[i] * 6000 * 920 / (22.3 * (4970, 4889)[i])
                out.append(np.array([(h * 0.5 / np.tan(np.radians(p[5] / 2)) - focal) / 62]))
                plate = np.array(
                    [(97, 302), (197, 315), (96, 332), (197, 346)]
                    if i == 0
                    else [(109, 218), (220, 224), (106, 246), (216, 253)]
                )
                center = model(t, i)[2]
                out.append(
                    (
                        (
                            project(
                                P,
                                center
                                + np.array(
                                    [(0, y, z) for z in [0.055, -0.055] for y in [-0.26, 0.26]]
                                ),
                            )
                            - plate
                        )
                        / 5
                    ).ravel()
                )
                # Lamp-free body anchors at the wheel arches, sill, and roof.
                body = np.array(
                    [
                        (c.A, c.w - 0.014, 2 * c.R + 0.068),
                        (c.D, c.w - 0.014, 2 * c.R + 0.068),
                        (c.A - 0.43, c.w - 0.037, c.lower),
                        (c.D + 0.43, c.w - 0.037, c.lower),
                    ]
                )
                target = np.array(
                    [(499, 258), (832, 227), (573, 373), (778, 317)]
                    if i == 0
                    else [(841, 221), (525, 261), (790, 328), (595, 361)]
                )
                out.append(((project(P, body) - target) / 10).ravel())
            out.extend(
                [
                    (p - ps[i]) / [2, 0.5, 2, 9, 6, 9, 0.04, 1.8],
                    ((project(P, X) - np.array(w)[:, :2] * 2) / 4).ravel(),
                    ((project(P, G) - np.array(g) * 2) / 18).ravel(),
                    ((project(P, model(t, i)) - np.array(marks)[[0, 1, -1]] * 2) / 3).ravel(),
                ]
            )
        return np.concatenate(out)

    t = least_squares(loss, start).x
    return [(t[i * 8 : i * 8 + 8], model(t, i)) for i in range(2)]


def fabia(folder):
    # Preserve the original registration of head and tail apertures.
    # Fit poses and the two rigid plate mounts subject to measured bounds.
    from evidence import ids

    src = np.load(folder / "initial.npz")
    X = np.vstack([src[k] for k in ("side", "front", "rear")])
    limits = np.array([0.015, 0.015, 0.024, 0.017, 0.02, 0.018, 0.018, 0.021])

    def move(t):
        q = X.copy()
        for j, i in enumerate((15, 23)):
            q[i : i + 4, 0] += t[2 * j]
            q[i : i + 4, 2] += t[2 * j + 1]
        for i, sg in [(11, 1), (12, 1), (13, -1), (14, -1)]:
            j = int(i in [12, 13])
            q[i, 1] += sg * t[4 + j]
            q[i, 2] += t[6 + j]
        return q

    priors = np.array([0.23, 0.12, 0.24, 2, 2, 2, 0.013, 1.4])

    def loss(t):
        q = move(t)
        out = [t[:8] / limits]
        for i in range(2):
            dt = t[8 + i * 8 : 16 + i * 8]
            P = camera(poses[i] + dt, H[i], i)
            hubs = np.array([[1.18, 0.798, 0.293], [-1.28, 0.793, 0.293]])
            out.extend(
                [
                    dt / priors,
                    ((project(P, hubs) - project(cams[i], hubs)) / 5).ravel(),
                    ((project(P, q[ids[i]]) - observations[i]) / 3).ravel(),
                ]
            )
        return np.concatenate(out)

    lim = np.r_[limits, priors * 2, priors * 2]
    t = least_squares(loss, np.zeros(24), bounds=(-lim, lim)).x
    # Rear mount trial hurt cross-view accuracy. Keep the original mount.
    t[2:4] = 0
    print("Fabia adjustments mm", np.round(1000 * t[:8], 1))
    np.save(folder / "fabia-delta.npy", t[:8])
    for i in range(2):
        poses[i] = (np.asarray(poses[i]) + t[8 + i * 8 : 16 + i * 8]).tolist()
        cams[i] = camera(poses[i], H[i], i)
        print(
            "Fabia train",
            np.linalg.norm(project(cams[i], move(t)[ids[i]]) - observations[i], axis=1).round(1),
        )


def studio(c, s):
    # Studio photos are cropped. Fit the perspective to tyre centres at
    # contact, extremities of the shoulder, glass, and roof. Exclude all lamps.
    cx = 476 if s > 0 else 471
    f = c.A if s > 0 else c.D
    T = c.T if s > 0 else c.U
    anchors = [(f, T, 0), (0, 0, c.H - 0.031)]
    pixels = [(828, 756), (cx, 44)] if s > 0 else [(826, 764), (cx, 42)]
    for xyz, uv in zip(
        c.front if s > 0 else c.back,
        ([(741, 80), (806, 252)] if s > 0 else [(733, 82), (794, 221)]),
    ):
        anchors.append(xyz)
        pixels.append(uv)

    def projection(t):
        L, height, focal = t
        return np.array(
            [
                [-s * cx, focal, 0, cx * L],
                [-s * 425, 0, -focal, 425 * L + height * focal],
                [-s, 0, 0, L],
            ]
        )

    def residual(t):
        a = (project(projection(t), np.array(anchors)) - pixels) / np.array(
            [[8, 5], [8, 7], [20, 16], [21, 18]]
        )
        return np.r_[a.ravel(), (t[0] - 13) / 6, (t[1] - 0.8) / 0.27]

    t = least_squares(residual, [13, 0.8, 5200], bounds=([6, 0.2, 1000], [45, 1.6, 22000])).x
    print("studio", s, t)
    return projection(t)


def main(folder):
    for name, rows in data.items():
        c = cars[name]
        views = []
        duo = pair(c, rows[:2])
        for i, row in enumerate(rows):
            h, s, w, g, marks = row
            p, P = solve(c, row, canon=name == "octavia" and i == 4)
            if i < 2:
                p, points = duo[i]
                P = camera(p, h, s < 0)
                print("hardpoints", points.round(3))
            print(
                name,
                i + 1,
                np.round(p, 2),
                "wheel errors",
                np.round(
                    project(P, np.array([[c.A, c.T + 0.08, c.R], [c.D, c.U + 0.08, c.R]]))
                    - np.array(w)[:, :2] * 2,
                    1,
                ).flatten(),
            )
            views.append(
                dict(
                    h=h,
                    s=s,
                    P=P.tolist(),
                    pose=p.tolist(),
                    marks=(np.array(marks) * 2).tolist(),
                    fit=i < 2,
                )
            )
            if i < 2:
                views[-1]["parts"] = points.tolist()
        if name == "kodiaq":
            for s in (1, -1):
                # Studio image. Fix pose from wheel contact line, roof and centreline.
                P = studio(c, s)
                marks = (
                    [(361, 177), (428, 162), (355, 205), (433, 188), (238, 256)]
                    if s == 1
                    else [(334, 154), (420, 139), (358, 161), (431, 182), (236, 176)]
                )
                views.append(
                    dict(h=850, s=s, P=P.tolist(), marks=(np.array(marks) * 2).tolist(), fit=False)
                )

            # A new, lower independent view. Never include it in the pair solve.
            extra = (
                639,
                1,
                [(210, 218, 185, 252), (405, 203, 176, 229)],
                [(269, 77), (176, 77), (239, 123), (116, 121)],
                [(322, 143), (385, 139), (120, 148), (185, 141), (109, 166), (167, 156), (52, 190)],
            )
            pose, P = solve(c, extra)
            views.append(
                dict(
                    h=639,
                    s=1,
                    P=P.tolist(),
                    pose=pose.tolist(),
                    marks=(np.array(extra[-1]) * 2).tolist(),
                    fit=False,
                )
            )
        (folder / (name + ".json")).write_text(json.dumps(views, indent=1))
    fabia(folder)
    views = [
        dict(h=h, s=(-1) ** i, P=P.tolist(), pose=poses[i], marks=obs.tolist(), fit=i < 2)
        for i, (h, P, obs) in enumerate(zip(H, cams, observations))
    ]
    # Grey 2009 pair. Registration is frozen in V3 using wheels and glazing.
    grey = json.loads(
        (Path(__file__).resolve().parent.parent / "vehicle-v3" / "validation.json").read_text()
    )
    checks = [
        [
            (383, 116),
            (426, 94),
            (329, 190),
            (395, 158),
            (421, 138),
            (317, 151),
            (348, 94),
            (159, 181),
            (245, 163),
            (143, 209),
            (221, 198),
            (136, 179),
            (119, 211),
            (37, 194),
            (41, 159),
            (106, 221),
            (104, 242),
            (37, 206),
            (37, 225),
        ],
        [
            (382, 129),
            (326, 137),
            (411, 159),
            (376, 172),
            (334, 195),
            (422, 127),
            (413, 93),
            (250, 125),
            (282, 130),
            (210, 195),
            (259, 185),
            (160, 161),
            (158, 184),
            (79, 151),
            (78, 173),
        ],
    ]
    for i, pts in enumerate(checks):
        v = grey["test" + str(i + 1)]
        h = v["height"]
        views.append(
            dict(
                h=h,
                s=(-1) ** i,
                P=camera(v["pose"], h, i).tolist(),
                pose=v["pose"],
                marks=(np.array(pts) * 2).tolist(),
                fit=False,
            )
        )
    (folder / "fabia.json").write_text(json.dumps(views, indent=1))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
