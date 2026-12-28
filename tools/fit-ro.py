"""Reconstruct the imhd.sk 23720 foreground camera, with fit-octavia.py output.

Use --camera for Lab measurements. Use the 980 × 406 crop at (699, 834) of the 1920 × 1246 scan. The camera is
approximate. Wheel edges partly disappear under the wings and into shadows.
"""
import json
import sys

import numpy as np
from scipy.optimize import least_squares
from vehicle_projection import project, local_camera, extrema

# Hub centre then estimated bounds (left, top, right, bottom). No side windows.
picks = np.array([[232, 334, 176, 272, 288, 394], [683, 263, 640, 201, 736, 318]])
angles = np.linspace(0, 2*np.pi, 120, endpoint=False)
wheels = [np.array([[x, 1.238, .535]] +
                   [[x+.535*np.cos(t), z, .535+.535*np.sin(t)]
                    for t in angles for z in [.953, 1.171]]) for x in (3.79, -1.61)]
bumper = np.array([[5.14, -.87, .592]])


def bounds(p):
    result = []
    for wheel in wheels:
        uv, _, _ = project(p, wheel, 1.485)
        result.append([*uv[0], *uv.min(0), *uv.max(0)])
    return np.array(result)


def residual(p):
    # A point on the far bumper helps resolve the view around the front.
    tip, _, _ = project(p, bumper, 1.485)
    return np.r_[(tip[0]-[20, 313])/6,
                 ((bounds(p)-picks)/[2, 2, 6, 5, 6, 5]).ravel(),
                 p[2]/.022, (p[4]-2600)/1500]


if __name__ == '__main__':
    fit = least_squares(residual, [-2.02, .31, 0, 25, 2600, 504, 182],
                        bounds=([-2.5, .1, -.1, 7, 630, -100, -700],
                                [-1.61, .8, .1, 120, 12000, 1200, 700]))
    if not fit.success:
        raise RuntimeError(fit.message)
    tip, origin, rows = project(fit.x, bumper, 1.485)
    print("Wheel residuals", (bounds(fit.x)-picks).round(1),
          "bumper residual", (tip[0]-[20, 313]).round(1), file=sys.stderr)
    if "--camera" in sys.argv:
        marks = [(bumper[0], [20, 313])]
        for ring, picked in zip(wheels, picks):
            marks.append((ring[0], picked[:2]))
            marks.extend(extrema(fit.x, 1.485, ring, picked[2:]))
        print(json.dumps(local_camera(fit.x, 1.485, (980, 406), marks)))
    else:
        print(json.dumps([fit.x.tolist(), origin.tolist(), rows.tolist()]))
