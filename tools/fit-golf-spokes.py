"""Estimate split-spoke angles and widths on the registered Rome Golf photograph."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
from scipy.optimize import differential_evolution

CAMERAS = Path(__file__).resolve().parents[1] / 'assets/object/vehicle/golf/cameras.json'


def wheel_projection(view, axle, track):
    """Project the visible (+Z) wheel face onto native photo pixel centres."""
    x, y, z, yaw, pitch, fov, shift, roll = view['pose']
    a, b, r = np.deg2rad([yaw, pitch, roll])
    c, s = np.cos, np.sin
    u = np.array([c(a), 0, s(a)])
    t = np.array([s(a)*s(b), -c(b), -c(a)*s(b)])
    normal = np.array([s(a)*c(b), s(b), -c(a)*c(b)])
    right, down = u*c(r)-t*s(r), t*c(r)+u*s(r)
    focal = .5*view['height']/np.tan(np.deg2rad(fov/2))
    width, height = view['original']

    def project(radius, theta, depth):
        dx = axle + radius*np.cos(theta) - x
        dy = .315 + radius*np.sin(theta) - y
        dz = track + depth - z

        def dot(axis):
            return axis[0]*dx + axis[1]*dy + axis[2]*dz

        scale = focal/dot(normal)
        return np.array([width*(.5+view['shiftX']+dot(right)*scale/view['width'])-.5,
                         height*(.5+shift+dot(down)*scale/view['height'])-.5])

    return project


def estimate(photo, project, phase, shift):
    angles = np.arange(5)[:, None, None, None]*np.pi*.4
    radius = np.linspace(.083, .194, 18)[None, None, :, None]
    sides = np.array([-1, 1])[None, :, None, None]
    samples = np.array([-1.25, -.8, -.3, 0, .3, .8, 1.25])
    fraction = (radius-.083)/.111

    def loss(values):
        angle, depth, slope, near, far, width, dx, dy = values
        offset = near*(1-fraction)+far*fraction
        theta = angles+angle+np.arcsin((sides*offset+samples*width*.5)/radius)
        uv = project(radius, theta, depth+slope*fraction)
        uv += np.array([dx, dy])[:, None, None, None, None]
        # Reward bright metal between two dark edges. Clip specular outliers.
        light = map_coordinates(photo, uv[::-1], order=1).clip(15, 140)
        contrast = light[..., 1:-1].mean()-light[..., [0, -1]].mean()
        return -contrast + .003*(dx*dx+dy*dy) + 1000*(depth-.11)**2

    bounds = [(phase-.38, phase+.38), (.065, .155), (-.025, .025),
              (.021, .048), (.018, .06), (.018, .051), (-shift, shift), (-shift, shift)]
    return differential_evolution(loss, bounds, seed=3, popsize=6, maxiter=46)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('photo', type=Path)
    parser.add_argument('--allow-shift', action='store_true',
                        help='Diagnose centring error without modifying the camera')
    args = parser.parse_args()
    view = json.loads(CAMERAS.read_text())['profile']
    with Image.open(args.photo) as image:
        if list(image.size) != view['original']:
            parser.error('Expected LS-GOLF-ROME at native resolution')
        photo = np.asarray(image.convert('L'), float)
    keys = ['angle_rad', 'depth_m', 'slope_m', 'inner_offset_m', 'outer_offset_m',
            'width_m', 'centre_dx_px', 'centre_dy_px']
    for name, x, z, start in [('front', 1.2295, .765, -.116), ('rear', -1.3485, .776, .023)]:
        fit = estimate(photo, wheel_projection(view, x, z), start, 30 if args.allow_shift else .001)
        print(json.dumps(dict(wheel=name, loss=fit.fun, **dict(zip(keys, fit.x.tolist())))))
