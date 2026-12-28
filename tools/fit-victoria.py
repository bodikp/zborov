"""Fit LS-VICTORIA-1 using wheel outlines. Use --camera for Lab measurements."""
import json
import sys
from pathlib import Path
from itertools import product

import numpy as np
from scipy.optimize import least_squares
from vehicle_projection import project, local_camera, extrema

# The 3872 × 2592 museum photograph is reduced to 968 × 648. Fit the
# outer rim extrema rather than the proud axle caps or the display blocks.
target = np.array([[143, 348, 347, 546], [652, 311, 907, 565]])
theta = np.linspace(0, 2*np.pi, 240, endpoint=False)
rings = [np.array([[x+r*np.cos(t), .7535, r+r*np.sin(t)] for t in theta])
         for x, r in [(1.113, .43), (-1.197, .55)]]
far = rings[0] * [1, -1, 1]


def bounds(p):
    result = []
    for ring in rings:
        uv, _, _ = project(p, ring, 1.115)
        result.append([*uv.min(0), *uv.max(0)])
    return np.array(result)


def residual(p):
    # EXIF equivalent focal length is 33 mm. Allow a shifted principal
    # point for cropping, and modest camera roll.
    uv, _, _ = project(p, far, 1.115)
    return np.r_[(uv[:, 0].max()-366)/7, (uv[:, 1].max()-464)/7,((bounds(p)-target)/4).ravel(), (p[4]-887.33)/65,
                 (p[5]-484)/32, (p[6]-324)/24, p[2]/.035]


def sensitivity():
    """Back-project footboard and bow points into assumed side planes."""
    samples = []
    for dx, dy, dz in product([-6, 0, 6], [-6, 0, 6], [-.045, 0, .045]):
        def shifted(p):
            r = residual(p)
            r[:2] -= np.array([dx, dy])/7
            return r

        solution = least_squares(shifted, [-1.55, .06, 0, 4.6, 887, 484, 324])
        if not solution.success:
            raise RuntimeError(solution.message)
        p = solution.x
        _, origin, rows = project(p, far, 1.115)
        points = []
        for x, y, side in [(168, 191, .415), (176, 290, .415),
                           (652, 33, .606), (790, 60, .596)]:
            ray = np.array(rows).T @ [(x-p[5])/p[4], (p[6]-y)/p[4], 1]
            point = origin + ray*(side+dz-origin[1])/ray[1]
            points.extend(point[::2])
        samples.append(points)
    print('Longitudinal and vertical ranges in metres (upper and lower board, peak, aft bow)',
          np.round([np.min(samples, axis=0), np.max(samples, axis=0)], 3), file=sys.stderr)


if __name__ == '__main__':
    fit = least_squares(residual, [-1.55, .06, 0, 4.6, 887, 484, 324])
    if not fit.success:
        raise RuntimeError(fit.message)
    _, origin, rows = project(fit.x, rings[0], 1.115)
    print('Rim residuals', (bounds(fit.x)-target).round(1), file=sys.stderr)
    if "--camera" in sys.argv:
        marks = list(extrema(fit.x, 1.115, far, [None, None, 366, 464]))
        for ring, picked in zip(rings, target):
            marks.extend(extrema(fit.x, 1.115, ring, picked))
        camera = local_camera(fit.x, 1.115, (968, 648), marks)
        # Carry through the hood marks without passing them to least_squares.
        register = Path(__file__).resolve().parents[1]/"assets/object/vehicle/carriage/cameras.json"
        camera["checks"] = json.loads(register.read_text())["profile"]["checks"]
        print(json.dumps(camera))
    else:
        print(json.dumps([fit.x.tolist(), origin.tolist(), rows.tolist()]))
    if '--sensitivity' in sys.argv:
        sensitivity()
