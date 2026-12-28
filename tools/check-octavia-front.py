"""Wheel-only fit for two independent Octavia views. See living-streets README."""
import argparse
import json
import sys

import numpy as np
from scipy.optimize import least_squares
from vehicle_projection import project, extrema, local_camera

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('view', choices=['a', 'b'])
parser.add_argument('--contact', action='store_true', help='Also constrain tyre contact rows')
parser.add_argument('--camera', action='store_true', help='Export the asset comparison camera')
args = parser.parse_args()
view = args.view
weights = [2, 2, 3, 3, 3, 3] + ([3] if args.contact else [])
# Downsample the original to 1024 by 768, then crop (130,158)-(908,590).
# Hub centre followed by visible rim extrema and bottom tyre row on each axle.
observations = {
    'a': [(105, 264, 80, 129, 221, 308, 319), (431, 334, 393, 469, 280, 388, 402)],
    'b': [(145, 242, 120, 169, 204, 280, 289), (466, 253, 430, 502, 208, 298, 309)]
}
theta = np.linspace(0, 2*np.pi, 360, endpoint=False)
# Treat outer lip radius as a nuisance parameter shared by both axles.
focal = 69*1280/np.hypot(36, 24)


def residual(p):
    r = []
    for x, z, picks in zip([-1.2465, 1.4395], [-.87, -.876], observations[view]):
        ring = [[x, z, .316], *np.column_stack((x+p[7]*np.cos(theta),
                np.full_like(theta, z), .316+p[7]*np.sin(theta)))]
        uv, _, _ = project(p[:7], ring, .73)
        u, v = uv.T
        # The tyre footprint is farther inboard than the outside alloy face.
        contact, _, _ = project(p[:7], np.array([[x, z+.072, 0]]), .73)
        estimate = np.array([*uv[0], min(u), max(u), min(v), max(v), contact[0, 1]])
        r.extend((estimate-picks)[:len(weights)]/weights)
    return np.r_[r, (p[4]-focal)/70, (p[5]-382)/48, (p[6]-226)/40,
                 p[2]/.025, (p[7]-.226)/.012]


fit = least_squares(residual, [2.4, .1, 0, 12, focal, 382, 226, .226])
if not fit.success:
    raise RuntimeError(fit.message)
params = fit.x[:7]
_, origin, rows = project(params, np.zeros((1, 3)), .73)
print('Rim radius', fit.x[7], 'wheel residuals in pixels',
      (fit.fun[:2*len(weights)].reshape(2, -1)*weights).round(1), file=sys.stderr)
if args.camera:
    marks = []
    for x, z, picks in zip([-1.2465, 1.4395], [-.87, -.876], observations[view]):
        u, v, left, right, top, bottom, road = picks
        marks.append(([x, z, .316], [u, v]))
        ring = np.column_stack((x+fit.x[7]*np.cos(theta), np.full_like(theta, z),
                                .316+fit.x[7]*np.sin(theta)))
        marks.extend(extrema(params, .73, ring, [left, top, right, bottom]))
        if args.contact:
            marks.append(([x, z+.072, 0], [None, road]))
    camera = local_camera(params, .73, (778, 432), marks)
    camera.update(original=[2048, 1536], crop=[260, 316, 1556, 864])
    # Outside the fit. Approximate centres of the badge, number plate and
    # near lower lamp on the frozen 5c76f7c mesh, in Lab coordinates.
    targets = {'a': [(694, 234), (706, 302), (571, 338)],
               'b': [(678, 166), (690, 216), (585, 244)]}
    features = [(2.26, .738, 0), (2.3224, .494, 0), (2.2827, .3713, .5485)]
    camera['checks'] = [[*point, *pixel] for point, pixel in zip(features, targets[view])]
    print(json.dumps(camera))
else:
    print(json.dumps([params.tolist(), origin.tolist(), rows.tolist()]))
