"""Refit local cameras against the recorded marks. No image access or writes.

Run python3 tools/fit-heritage.py [camera ID ...] with NumPy and SciPy.
Compare the printed poses and the withheld errors before updating the register.
"""

import json
from pathlib import Path
from subprocess import check_output
import sys

import numpy as np
from scipy.optimize import least_squares


# Initial estimates and weak priors in local metres and degrees, in the order
# x, height, z, heading, tilt, vertical field, vertical shift fraction, roll.
# Period photographs can have large shifts and nearly parallel verticals.
estate = {
    'RK-01': [-11, 1.68, 41, 25, 1, 38, .26, 0],
    'R04': [-6, 1.55, 21.5, -24, 3, 45, .32, 0],
    'K25': [61.1, 1.57, -67.42, -135, 3, 27.9, .13, 0],
}
initial = {
    **estate,
    'G05': [-5, 1, 16, 25, 10, 30, 0, 0],
    'BEL-01': [.45, .9, 10, 6, 14, 56, 0, 0],
    'BEL-02': [-6, 1.15, -6, 123, 18, 50, 0, 0],
}


def basis(pose):
    yaw, pitch = np.radians(pose[3:5])
    forward = np.array([np.sin(yaw)*np.cos(pitch), np.sin(pitch), -np.cos(yaw)*np.cos(pitch)])
    right = np.array([np.cos(yaw), 0, np.sin(yaw)])
    return forward, right, np.cross(forward, right)


def fit(name, view):
    start = np.array(initial[name])
    spread = ([32, 1, 40, 35, 1.55, 19, .12, 1.2] if name in estate
              else [10, .67, 10, 30, 16, 17, .045, 1.2])
    w, h = view['size']
    points = view['points']
    world = np.array([p[1:4] for p in points])
    photo = np.array([p[4:6] for p in points])
    check = np.array([len(p) == 7 and bool(p[6]) for p in points])

    def offsets(pose):
        forward, right, down = basis(pose)
        roll = np.radians(pose[7])
        rotation = [[np.cos(roll), np.sin(roll)], [-np.sin(roll), np.cos(roll)]]
        focal = .5*h / np.tan(np.radians(pose[5]/2))
        delta = world - pose[:3]
        frame = (delta @ np.stack([right, down]).T) @ rotation
        pixels = frame * (focal / (delta @ forward))[:, None]
        return pixels + [w/2, h*(.5 + pose[6])] - photo

    def residual(pose):
        return np.r_[offsets(pose)[~check].ravel() / (.007*w), (pose-start)/spread]

    result = least_squares(residual, start, loss='soft_l1', f_scale=1.5, bounds=(
        [-200, .36, -200, -360, -25, 9, -.4, -3],
        [200, 4, 200, 360, 60, 100, .47, 3]))
    pose = result.x
    forward = basis(pose)[0]
    if not result.success or np.any((world - pose[:3]) @ forward <= 0):
        raise ValueError(f'Check starting pose and controls for {name}')
    # Orbit distance affects interaction but has no effect on the projection.
    target = pose[:3] + forward * np.linalg.norm(world[~check].mean(axis=0) - pose[:3])
    error = np.linalg.norm(offsets(pose), axis=1) * 100 / w
    return dict(eye=pose[:3].round(5).tolist(), target=target.round(5).tolist(),
                fov=round(pose[5], 5), shift=round(pose[6], 6), roll=round(pose[7], 5),
                fitPercent=round(error[~check].mean(), 3), checkPercent=round(error[check].mean(), 3))


if __name__ == '__main__':
    module = Path(__file__).resolve().parents[1] / 'assets/scenes/heritage-fits.js'
    script = f"import {{fits}} from {json.dumps(module.as_uri())};console.log(JSON.stringify(fits))"
    views = json.loads(check_output(['node', '--input-type=module', '-e', script]))
    print(json.dumps({k: fit(k, views[k]) for k in sys.argv[1:] or views}, indent=2))
