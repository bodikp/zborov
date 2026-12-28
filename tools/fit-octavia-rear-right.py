"""Fit Erben C from two wheels and registration plate ends, with EXIF priors."""
import json

import numpy as np
from scipy.optimize import least_squares
from vehicle_projection import local_camera, project

# Wheel face planes and painted plate width are approximate. Marks use
# 768 x 576, exactly 3/8 of the full image. Weights are in image pixels.
marks = [
    ([-1.2465, -.883, .316], [509, 373], 3),
    ([1.4395, -.883, .316], [585, 277], 4),
    ([-1.2465, -.883, .53], [511, 331], 7),
    ([-1.2465, -.883, .102], [506, 416], 7),
    ([1.4395, -.883, .53], [587, 251], 7),
    ([1.4395, -.883, .102], [583, 304], 7),
    ([-2.266, .2555, .733], [218, 296], 5),
    ([-2.266, -.2555, .733], [321, 308], 5),
]
points = np.array([m[0] for m in marks])
picks = np.array([m[1] for m in marks])
weights = np.array([m[2] for m in marks])
prior = np.array([.63, .17, 0, 5.3, 768*37/36, 384, 288])


def residual(p):
    errors = project(p, points, .79)[0] - picks
    return np.r_[(errors/weights[:, None]).ravel(), p[2]/.04,
                 (p[4:]-prior[4:])/[52, 24, 18]]


if __name__ == '__main__':
    fit = least_squares(residual, prior)
    if not fit.success:
        raise RuntimeError(fit.message)
    view = local_camera(fit.x, .79, (768, 576), zip(points, picks))
    view.update(status='fitted', source='LS-OCTAVIA-ERBEN-C', asset='object.vehicle.octavia',
                original=[2048, 1536], checks=[[-2.3, .909, 0, 262, 269],
                                               [-2.1609, .81675, .67475, 418, 309]])
    print(json.dumps({'rear-right': view}, indent=2))
