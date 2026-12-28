"""Reproduce the Hlavná fits from the selected controls (NumPy, SciPy).

The original measurements stay in the camera registers. This script reads them
without rewriting anything. For the palace and the two portrait crops PO-M and PO-L, include vertical shift in image
heights and roll in degrees. Both remain zero for the original PO-S and PO-T registrations.
"""
from pathlib import Path
import json

import numpy as np
from scipy.optimize import least_squares


# Search boxes in the scene frame. x, eye height and z use metres. The next
# three coordinates are yaw, pitch and vertical field of view in degrees.
search = {
    'PO-M': ([-3.2, 1.65, 22, 6, 16, 50, -.42, 0],
             [(-6, -1), (1.32, 2), (19, 30), (-23, 29), (0, 41), (27, 75), (-.72, .02), (-5, 5)]),
    'PO-L': ([-19.5, 1.65, -20, 28, 13, 41, .05, 0],
             [(-20, -13), (1.35, 1.93), (-32, -18.7), (0, 65), (-2, 40), (20, 68), (-.24, .29), (-6, 6)]),
    'PO-S': ([-14, 1.68, 59, 13, 18, 53],
             [(-60, 40), (1.4, 1.92), (30, 130), (-40, 50), (-2, 34), (12, 90)]),
    'PO-B': ([9, 1.7, -29, 112, 9, 30, 0, 0],
             [(6, 34), (1.4, 1.95), (-41, -18), (70, 145), (-4, 22), (18, 65), (-0.08, 0.08), (-5, 5)]),
    'PO-A': ([26, 1.7, 12, 43, 8, 39, 0, 0],
             [(12, 46), (1.4, 1.95), (4, 55), (12, 84), (-7, 26), (15, 74), (-0.12, 0.12), (-5, 5)]),
    'PO-F': ([29, 1.65, -2, 65, 15, 41, 0, 0],
             [(29, 39), (1.4, 1.95), (-16, 10), (43, 112), (-2, 29), (20, 75), (-0.18, 0.18), (-5, 5)]),
    'PO-D': ([40, 1.6, -12, 90, 8, 44, -0.09, 0],
             [(34, 45), (1.35, 1.95), (-18, -6), (49, 128), (-8, 38), (24, 64), (-0.26, 0.1), (-6, 6)]),
    'PO-T': ([37, 1.68, -17, -48, 10, 58],
             [(20, 66), (1.4, 1.92), (-29, -3), (-88, 0), (-7, 28), (20, 107)]),
}


def residuals(pose, points, width, height):
    yaw, pitch, fov = np.radians(pose[3:6])
    right = [np.cos(yaw), 0, np.sin(yaw)]
    forward = [np.sin(yaw)*np.cos(pitch), np.sin(pitch), -np.cos(yaw)*np.cos(pitch)]
    up = np.cross(right, forward)
    rays = points[:, :3] - pose[:3]
    image = rays @ np.array([right, -up]).T / (rays @ forward)[:, None]
    shift, roll = pose[6:8] if len(pose) == 8 else (0, 0)
    c, s = np.cos(np.radians(roll)), np.sin(np.radians(roll))
    image = image @ np.array([[c, s], [-s, c]])
    centre = [width/2, height*(.5 + shift)]
    return image * (height/2/np.tan(fov/2)) + centre - points[:, 3:]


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
