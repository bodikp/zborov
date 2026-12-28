"""Fit the open entrance side of vehicle 39, imhd.sk 2453."""
import json
import sys
import numpy as np
from scipy.optimize import least_squares
from vehicle_projection import local_camera, project

# Full scan 1920 x 1085, crop (0,338,1160,506). People hide the rear hub
# and rear landing. Use visible upper jambs and one front landing and two visible roof caps.
marks = [
    ([3.79, 0, 2.97], [934, 107], 9),
    ([-.35, 0, 2.97], [473, 127], 12),
    ([3.79, -1.238, .535], [954, 368], 4),
    ([3.79, -1.171, 0], [952, 430], 7),
    ([3.255, -1.171, .535], [891, 372], 8),
    ([4.325, -1.171, .535], [1015, 366], 8),
    ([2.73, -1.22, 2.535], [819, 161], 7),
    ([1.45, -1.22, 2.535], [687, 168], 7),
    ([-2.49, -1.22, 2.535], [237, 187], 7),
    ([-3.78, -1.22, 2.535], [100, 195], 8),
    ([1.45, -1.25, .41], [694, 410], 9),
    ([5.16, -1.05, .592], [1097, 339], 13),
]
points = np.array([m[0] for m in marks])
picks = np.array([m[1] for m in marks])
weights = np.array([m[2] for m in marks])
prior = np.array([1.78, .06, -.04, 21, 2100, 960, 204.5])


def residual(p):
    errors = project(p, points, 1.485)[0] - picks
    return np.r_[(errors/weights[:, None]).ravel(),
                 p[2]/.06, (p[4:]-prior[4:])/[1500, 140, 100]]


if __name__ == '__main__':
    fit = least_squares(residual, prior,
        bounds=([1.1,-.15,-.15,8,700,510,-200],[2.2,.3,.15,95,11000,1300,570]))
    if not fit.success:
        raise RuntimeError(fit.message)
    view = local_camera(fit.x, 1.485, (1160, 506), zip(points, picks))
    view.update(asset='object.vehicle.ro', source='VHC-IMHD-2453', status='fitted',
                original=[1920, 1085], crop=[0, 338, 1160, 506], actions={'Doors': 1},
                checks=[[-1.177, 1.794, 1.248, 395, 257], [.137, 1.794, 1.248, 540, 251]])
    print(fit.x, (fit.fun[:2*len(marks)].reshape(-1, 2)*weights[:, None]).round(1), file=sys.stderr)
    print(json.dumps({'boarding': view}, indent=2))
