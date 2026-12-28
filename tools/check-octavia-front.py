"""Wheel-only fit for front and rear Octavia views. See living-streets README."""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
from scipy.optimize import least_squares
from vehicle_projection import project, extrema, local_camera

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('view', choices=['a', 'b', 'rejha', 'rear-left'])
parser.add_argument('--contact', action='store_true', help='Also constrain tyre contact rows')
mode = parser.add_mutually_exclusive_group()
mode.add_argument('--plate', action='store_true', help='Rejha 02 diagnostic camera using the rear plate ends')
mode.add_argument('--sensitivity', action='store_true', help='Test adding only the badge to the wheel fit')
mode.add_argument('--camera', action='store_true', help='Export the asset comparison camera')
args = parser.parse_args()
view = args.view
if args.plate and view != 'rear-left':
    parser.error('--plate requires rear-left')
weights = [2, 2, 3, 3, 3, 3] + ([3] if args.contact else [])
# For Erben A and B downsample the original to 1024 by 768, then crop (130,158)-(908,590).
# Hub centre followed by visible rim extrema and bottom tyre row on each axle.
observations = {
    'a': [(105, 264, 80, 129, 221, 308, 319), (431, 334, 393, 469, 280, 388, 402)],
    'b': [(145, 242, 120, 169, 204, 280, 289), (466, 253, 430, 502, 208, 298, 309)],
    # Rejha 02, whole frame reduced from 4905 by 2759.
    'rear-left': [(588, 458, 540, 634, 399, 519, 535), (108, 411, 69, 147, 357, 463, 477)],
    # Rejha 01, whole frame reduced from 4644 by 2612.
    'rejha': [(901, 444, 865, 938, 386, 502, 518), (448, 474, 407, 491, 410, 539, 555)]
}
theta = np.linspace(0, 2*np.pi, 360, endpoint=False)
# Treat outer lip radius as a nuisance parameter shared by both axles.
reverse = view == 'rear-left'
other = reverse or view == 'rejha'
# EOS 550D, 109 or 70 mm on a 22.3 mm sensor. Allow uncertain horizontal cropping.
size = (1032, 580) if other else (778, 432)
focal = (70 if reverse else 109)*size[0]/22.3 if other else 69*1280/np.hypot(36, 24)
cx, cy = (516, 290) if other else (382, 226)
side = 1 if other else -1
offsets = [side*.87, side*.876]


def residual(p):
    r = []
    for x, z, picks in zip([-1.2465, 1.4395], offsets, observations[view]):
        ring = [[x, z, .316], *np.column_stack((x+p[7]*np.cos(theta),
                np.full_like(theta, z), .316+p[7]*np.sin(theta)))]
        uv, _, _ = project(p[:7], ring, .73)
        u, v = uv.T
        # The tyre footprint is farther inboard than the outside alloy face.
        contact, _, _ = project(p[:7], np.array([[x, z-side*.072, 0]]), .73)
        estimate = np.array([*uv[0], min(u), max(u), min(v), max(v), contact[0, 1]])
        r.extend((estimate-picks)[:len(weights)]/weights)
    if args.plate:
        # Near edge then far edge. Keep the fitted tyre-only camera in the Lab.
        plate = [[-2.266,.2555,.733],[-2.266,-.2555,.733]]
        ends = project(p[:7], plate, .73)[0]
        r.extend(((ends-[[879,340],[951,333]])/4).ravel())
    return np.r_[r, (p[4]-focal)/(550 if other else 70), (p[5]-cx)/48, (p[6]-cy)/40,
                 p[2]/.025, (p[7]-.226)/.012]


fit = least_squares(residual, [-1.0 if reverse else -side*2.4, .1, 0, 19 if other else 12, focal, cx, cy, .226])
if not fit.success:
    raise RuntimeError(fit.message)
params = fit.x[:7]
_, origin, rows = project(params, np.zeros((1, 3)), .73)
print('Rim radius', fit.x[7], 'wheel residuals in pixels',
      (fit.fun[:2*len(weights)].reshape(2, -1)*weights).round(1), file=sys.stderr)
if args.plate:
    # No held-out checks are attached to this alternate projection.
    print(json.dumps(local_camera(params, .73, size, [])))
elif args.sensitivity:
    # Leave the published camera and its marks untouched. In the second
    # trial the badge becomes a control. Only lamp and plate are checks.
    folder = Path(__file__).resolve().parents[1] / 'assets/object/vehicle/octavia'
    key = {'a': 'front-high', 'b': 'front-low', 'rejha': 'front-left', 'rear-left': 'rear-left'}[view]
    checks = json.loads((folder / 'cameras.json').read_text())[key]['checks']
    features = np.array([[x, -z, y] for x, y, z, _, _ in checks])
    observed = np.array([row[3:] for row in checks])

    def delta(p):
        return project(p[:7], features, .73)[0] - observed

    trial = least_squares(lambda p: np.r_[residual(p), delta(p)[0]/3], fit.x)
    if not trial.success:
        raise RuntimeError(trial.message)
    for name, solution in [('baseline', fit), ('badge', trial)]:
        p = solution.x
        pixels = np.reshape(residual(p)[:2*len(weights)], (2, -1))*weights
        print(json.dumps(dict(fit=name, yaw_deg=np.degrees(p[0]), rim_m=p[7],
                              wheel_rms_px=np.mean(pixels**2)**.5,
                              plate_lamp_px=np.linalg.norm(delta(p)[1:], axis=1).tolist())))
elif args.camera:
    marks = []
    for x, z, picks in zip([-1.2465, 1.4395], offsets, observations[view]):
        u, v, left, right, top, bottom, road = picks
        marks.append(([x, z, .316], [u, v]))
        ring = np.column_stack((x+fit.x[7]*np.cos(theta), np.full_like(theta, z),
                                .316+fit.x[7]*np.sin(theta)))
        marks.extend(extrema(params, .73, ring, [left, top, right, bottom]))
        if args.contact:
            marks.append(([x, z-side*.072, 0], [None, road]))
    camera = local_camera(params, .73, size, marks)
    if other:
        camera.update(original=[4905, 2759] if reverse else [4644, 2612])
    else:
        camera.update(original=[2048, 1536], crop=[260, 316, 1556, 864])
    # Outside the fit. Approximate centres of the badge, number plate and
    # near lower lamp on the revised bumper, in Lab coordinates.
    targets = {'rear-left': [(926, 301), (916, 338), (798, 343)],
               'a': [(694, 234), (706, 302), (571, 338)],
               'b': [(678, 166), (690, 216), (585, 244)],
               'rejha': [(134, 338), (115, 417), (280, 461)]}
    features = [(2.2585, .7742, 0), (2.3132, .4959, 0), (2.07794, .37156, -side*.650)]
    if reverse:
        # Rear badge, registration and reversing lens on the left return.
        features = [(-2.3, .909, 0), (-2.266, .733, 0), (-2.14072, .81676, -.63387)]
    camera['checks'] = [[*point, *pixel] for point, pixel in zip(features, targets[view])]
    print(json.dumps(camera))
else:
    print(json.dumps([params.tolist(), origin.tolist(), rows.tolist()]))
