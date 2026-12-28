"""Fit LS-PH-OCTAVIA-2 or LS-OCTAVIA-2014 (--side). Requires NumPy and SciPy.

Write [parameters, camera origin, world-to-camera rows] to standard output.
Axes in metres are forward, left, up after glTF import into Blender. Camera
rows are right, up, forward. Negate forward and transpose for Blender.
This is a modelling aid. Landmarks include estimated depths on the old body.
"""
import argparse
import json
import sys

import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation


def project(parameters, xyz):
    yaw, slope, roll, distance, focal, cx, cy = parameters
    forward = np.array([np.cos(yaw), np.sin(yaw), -slope])
    forward /= np.linalg.norm(forward)
    right = np.array([np.sin(yaw), -np.cos(yaw), 0])
    up = np.cross(right, forward)
    rows = Rotation.from_euler("z", roll).as_matrix() @ [right, up, forward]
    origin = np.array([0, 0, .72]) - distance * forward
    camera = (xyz - origin) @ rows.T
    pixels = camera[:, :2] / camera[:, 2:] * [focal, -focal] + [cx, cy]
    return pixels, origin, rows


# Manually picked centres and rim bounds on the 1300 x 635 reference.
# Final column is an approximate weighting scale in pixels.
points = []
offsets = [(0, 0), (.214, 0), (-.214, 0), (0, .214), (0, -.214)]
for x, picks in [
    (-1.2465, [(670, 490), (720, 490), (622, 490), (670, 415), (670, 566)]),
    (1.4395, [(1176, 459), (1215, 459), (1140, 459), (1176, 394), (1176, 524)]),
]:
    for (dx, dy), pixel in zip(offsets, picks):
        points.append(([x + dx, -.883, .316 + dy], pixel, 3 if dx == dy == 0 else 12))
points.extend([
    ([-2.304, -.26, .71], [289, 305], 9),
    ([-2.304, .26, .71], [149, 302], 9),
    ([-2.31, 0, .848], [206, 251], 10),
    ([-.65, 0, 1.465], [620, 89], 17),
    ([2.303, -.685, .48], [1241, 403], 22),
])
# LS-OCTAVIA-2014 at 920 x 518. Use tyre bounds and hubs only.
# Leave the roof, pillars and glass out of the objective.
side_points = []
for x, picks in [
    (1.4395, [(189,388), (147,388), (233,388), (189,342), (189,433)]),
    (-1.2465, [(579,399), (529,399), (633,399), (579,350), (579,447)]),
]:
    for (dx, dy), pixel in zip([(0,0), (.316,0), (-.316,0), (0,.316), (0,-.316)], picks):
        side_points.append(([x + dx, .865, .316 + dy], pixel, 2 if dx == dy == 0 else 4))


def residual(p, world, measured, scale, side):
    projected, _, _ = project(p, world)
    # Soft priors for focal length, unknown crop centre, roll and slope.
    priors = [(p[4]-4320)/700, (p[5]-650)/225, (p[6]-318)/145,
              p[2]/.016, (p[1]-.02)/.018]
    if side:
        # 28 mm equivalent on a 36 mm wide frame.
        priors = [(p[4]-716)/51, (p[5]-460)/20, (p[6]-259)/20, p[2]/.03]
    return np.r_[((projected - measured) / scale[:, None]).ravel(), priors]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--side", action="store_true")
    side = parser.parse_args().side
    world, measured, scale = map(np.array, zip(*(side_points if side else points)))
    initial = ([.22 - np.pi/2, 0, 0, 5.62, 716, 460, 259] if side
               else [.95, .022, 0, 12, 4300, 650, 318])
    fit = least_squares(residual, initial, args=(world, measured, scale, side))
    if not fit.success:
        raise RuntimeError(fit.message)
    pixels, origin, rows = project(fit.x, world)
    print("Pixel residuals", (pixels - measured).round(1), file=sys.stderr)
    print(json.dumps([fit.x.tolist(), origin.tolist(), rows.tolist()]))
