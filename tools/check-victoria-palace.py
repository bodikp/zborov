"""Wheel-only perspective test of LS-VICTORIA-PALACE, Cuernavaca, 504 × 378.

Redirect stdout to evidence/collections/living-streets/victoria-palace.json.
Use render-vehicle-match.py with --camera palace. The far front wheel is
partly hidden by the crossbar. Exclude the hood, box and wings from fitting.
"""
import json
import sys

import numpy as np
from scipy.optimize import least_squares
from vehicle_projection import project, local_camera, extrema

height = 1.115
theta = np.arange(360)*np.pi/180
picks = [[222, 224, 338, 367], [55, 160, 118, 286], [None, None, 448, 313]]
rings = [np.array([[x+r*np.cos(t), s*.7535, r+r*np.sin(t)] for t in theta])
         for x, r, s in [(1.113, .43, -1), (-1.197, .55, -1), (1.113, .43, 1)]]
prior = np.array([2.4, .06, 0, 4.1, 480, 252, 189])


def residual(p):
    out = []
    for ring, target in zip(rings, picks):
        uv = project(p, ring, height)[0]
        bounds = [*uv.min(0), *uv.max(0)]
        out.extend((a-b)/3 for a, b in zip(bounds, target) if b is not None)
    return np.r_[out, p[2]/.04, (p[4:]-prior[4:])/[140, 22, 18]]


if __name__ == '__main__':
    fit = least_squares(residual, prior)
    if not fit.success:
        raise RuntimeError(fit.message)
    marks = [m for ring, target in zip(rings, picks)
             for m in extrema(fit.x, height, ring, target)]
    v = local_camera(fit.x, height, (504, 378), marks)
    v.update(status='fitted', source='LS-VICTORIA-PALACE',
             asset='object.vehicle.carriage', original=[504, 378])
    print('Wheel residuals', fit.fun[:10]*3, file=sys.stderr)
    print(json.dumps({'palace': v}, indent=2))

    if '--pair' in sys.argv:
        # Solve both cameras and three symmetric pairs simultaneously. These
        # are width estimates only. Do not replace the wheel-only cameras.
        import runpy
        from pathlib import Path
        profile = runpy.run_path(str(Path(__file__).with_name('fit-victoria.py')))
        side = least_squares(profile['residual'], [-1.55, .06, 0, 4.6, 887, 484, 324])
        # Near then far per photo. The second lamp is hidden in profile.
        picks_pair = [[162,192,217,194,342,105,437,109],
                      [169,287,221,273,339,181,430,175],
                      [371,156,np.nan,np.nan,213,82,349,90]]

        def pair_error(x):
            a, b = x[:7], x[7:14]
            out = [*profile['residual'](a), *residual(b)]
            for corner, measured in zip(x[14:].reshape(-1, 3), picks_pair):
                pair = [corner, corner*[1, -1, 1]]
                uv = np.r_[project(a, pair, height)[0].ravel(),
                           project(b, pair[::-1], height)[0].ravel()]
                out.extend(np.nan_to_num(uv-measured)/4)
            return out

        initial = np.r_[side.x, fit.x, [1.50,.64,1.54,1.46,.63,1.11,.605,.78,1.72]]
        pair_fit = least_squares(pair_error, initial)
        if not (side.success and pair_fit.success):
            raise RuntimeError('Pair fit failed')
        print('Board top, bottom and lamp cap (forward, half-width, up) m',
              pair_fit.x[14:].reshape(-1, 3).round(3), file=sys.stderr)
