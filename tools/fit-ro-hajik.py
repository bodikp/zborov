"""Fit the open entrance side of vehicle 39, imhd.sk 2454."""
import json
import sys
import numpy as np
from scipy.optimize import least_squares
from vehicle_projection import local_camera, project

# Gaštanový hájik. Exclude the roof and nose from the camera solution.
marks = [
    ([3.79, -1.238, .535], [1550, 509], 6),
    ([3.79, -1.171, 0], [1549, 606], 6),
    ([3.255, -1.171, .535], [1454, 510], 9),
    ([4.325, -1.171, .535], [1641, 508], 9),
    ([2.73, -1.22, 2.535], [1342, 163], 9),
    ([1.45, -1.22, 2.535], [1136, 166], 9),
    ([-2.49, -1.22, 2.535], [427, 167], 9),
    ([-3.78, -1.22, 2.535], [210, 170], 9),
    ([1.45, -1.25, .41], [1135, 550], 10),
]
points = np.array([m[0] for m in marks])
picks = np.array([m[1] for m in marks])
weights = np.array([m[2] for m in marks])
prior = np.array([1.6, .02, 0, 23, 3800, 960, 206])


def residual(p):
    errors = project(p, points, 1.485)[0] - picks
    return np.r_[(errors/weights[:, None]).ravel(),
                 (p[3]*p[1]-.25)/.45, p[2]/.06, (p[4:]-prior[4:])/[1500, 140, 100]]


if __name__ == '__main__':
    fit = least_squares(residual, prior,
        bounds=([1.1,-.15,-.15,8,700,510,-200],[2.2,.3,.15,95,11000,1300,570]))
    if not fit.success:
        raise RuntimeError(fit.message)
    view = local_camera(fit.x, 1.485, (1840, 660), zip(points, picks))
    view.update(asset='object.vehicle.ro', source='VHC-IMHD-2454', status='fitted',
                original=[1920, 1412], crop=[0, 500, 1840, 660], actions={'Doors': 1})
    print(fit.x, (fit.fun[:2*len(marks)].reshape(-1, 2)*weights[:, None]).round(1), file=sys.stderr)
    print(json.dumps({'hajik': view}, indent=2))
