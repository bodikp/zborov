"""Reproduce the three Hlavná fits from the selected controls (NumPy, SciPy).

The original measurements stay in the camera registers. This script reads them
without rewriting anything. The last two pose values are fixed at zero.
"""
from pathlib import Path
import json

import numpy as np
from scipy.optimize import least_squares


# Search boxes in the scene frame. x, eye height and z use metres. The final
# three coordinates are yaw, pitch and vertical field of view in degrees.
search = {
    'PO-S': ([-14, 1.68, 59, 13, 18, 53],
             [(-60, 40), (1.4, 1.92), (30, 130), (-40, 50), (-2, 34), (12, 90)]),
    'PO-B': ([26, 1.68, -25, 87, 10, 48],
             [(9, 38), (1.4, 2), (-45, -8), (45, 140), (-5, 37), (12, 92)]),
    'PO-T': ([37, 1.68, -17, -48, 10, 58],
             [(20, 66), (1.4, 1.92), (-29, 13), (-88, 0), (-7, 28), (20, 107)]),
}


def residuals(pose, points, width, height):
    yaw, pitch, fov = np.radians(pose[3:6])
    right = [np.cos(yaw), 0, np.sin(yaw)]
    forward = [np.sin(yaw)*np.cos(pitch), np.sin(pitch), -np.cos(yaw)*np.cos(pitch)]
    up = np.cross(right, forward)
    rays = points[:, :3] - pose[:3]
    image = rays @ np.array([right, -up]).T / (rays @ forward)[:, None]
    return image * (height/2/np.tan(fov/2)) + [width/2, height/2] - points[:, 3:]


def refit(name, register):
    start, bounds = search[name]
    width, height = register['width'], register['height']
    controls = np.array(register['points'])
    def objective(pose):
        return residuals(pose, controls, width, height).ravel()

    result = least_squares(objective, start, bounds=np.array(bounds).T, xtol=1e-10)
    if not result.success:
        raise RuntimeError(result.message)
    print(name, result.x.round(5), 'active bounds', result.active_mask)
    for key, field in [('points', 'fitPercent'), ('checks', 'checkPercent')]:
        points = np.array(register[key])
        errors = np.linalg.norm(residuals(result.x, points, width, height), axis=1) * 100 / width
        print(f'  {key:6}  mean {errors.mean():.4f}%  max {errors.max():.4f}% at {errors.argmax()+1}')
        if abs(errors.mean() - register[field]) > .001:
            raise ValueError(f'{name} disagrees with {field}')


if __name__ == '__main__':
    for file in sorted(Path(__file__).parent.glob('landmarks/*/2026/cameras.json')):
        for camera, record in json.loads(file.read_text(encoding='utf8')).items():
            if camera in search:
                refit(camera, record)
