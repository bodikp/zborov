"""Held-out Mexico City carriage, LS-MEXICO-2024. Project the frozen Victoria.

Use output as the pose file with render-vehicle-match.py --camera courtyard.
The near and visible far wheel bounds constrain the pose. A different wheelbase
or wheel size will bias it. No seat, step or hood point enters the fit.
"""
import json
import sys

import numpy as np
from scipy.optimize import least_squares
from vehicle_projection import project, local_camera, extrema

picks = [[315, 383, 526, 584], [766, 299, 1061, 582]]
angles = np.arange(360)*np.pi/180
rings = [np.array([[x+r*np.cos(t), .7535, r+r*np.sin(t)] for t in angles])
         for x, r in [(1.113, .43), (-1.197, .55)]]
far = rings[0] * [1, -1, 1]
height = 1.115
# 26 mm equivalent per EXIF, 4032 x 1908 original sampled at 1280 x 606.
prior = np.array([-np.pi/2, .07, 0, 5, 1280*26/36, 640, 303])


def residual(p):
    bounds = []
    for ring in rings:
        uv = project(p, ring, height)[0]
        bounds.append([*uv.min(0), *uv.max(0)])
    other = project(p, far, height)[0]
    return np.r_[((np.array(bounds)-picks)/7).ravel(),
                 (other[:, 0].max()-559)/8, (other[:, 1].max()-485)/12,
                 (p[2]-prior[2])/.03, (p[4:]-prior[4:])/[80, 35, 30]]


if __name__ == '__main__':
    fit = least_squares(residual, prior)
    if not fit.success:
        raise RuntimeError(fit.message)
    marks = [m for ring, picked in zip(rings, picks)
             for m in extrema(fit.x, height, ring, picked)]
    marks.extend(extrema(fit.x, height, far, [None, None, 559, 485]))
    camera = local_camera(fit.x, height, (1280, 606), marks)
    camera.update(asset='object.vehicle.carriage', source='LS-MEXICO-2024',
                  status='fitted', frame='asset', width=1280, height=606,
                  original=[4032, 1908])
    print('Rim errors (px)', (fit.fun[:8]*7).round(1), file=sys.stderr)
    print('Far rim errors (px)', (fit.fun[8:10]*[8, 12]).round(1), file=sys.stderr)
    print(json.dumps({'courtyard': camera}, indent=2))
