"""Pinhole projection of glTF vehicle coordinates in Blender, in metres."""
import numpy as np
from scipy.spatial.transform import Rotation


def project(parameters, xyz, height):
    yaw, slope, roll, distance, focal, cx, cy = parameters
    forward = np.array([np.cos(yaw), np.sin(yaw), -slope])
    forward /= np.linalg.norm(forward)
    right = np.array([np.sin(yaw), -np.cos(yaw), 0])
    up = np.cross(right, forward)
    rows = Rotation.from_euler("z", roll).as_matrix() @ [right, up, forward]
    origin = np.array([0, 0, height]) - distance * forward
    camera = (xyz - origin) @ rows.T
    pixels = camera[:, :2] / camera[:, 2:] * [focal, -focal] + [cx, cy]
    return pixels, origin, rows


def local_camera(p, height, size, points):
    """Convert the fitted Blender camera and marks to the Lab's asset frame."""
    width, h = size
    _, _, roll, _, focal, cx, cy = p
    _, eye, basis = project(p, np.zeros((1, 3)), height)
    look = basis[2]

    def xyz(v):
        return [round(float(n), 8) for n in (v[0], v[2], -v[1])]

    pose = xyz(eye) + [np.degrees(np.arctan2(look[0], look[1])), np.degrees(np.arcsin(look[2])),
                       np.degrees(2*np.arctan(h/(2*focal))), cy/h-.5, -np.degrees(roll)]
    return dict(frame="asset", width=width, height=h, pose=[round(float(v), 10) for v in pose],
                shiftX=round(float(cx/width-.5), 10),
                points=[xyz(mark)+[None if n is None else float(n) for n in uv] for mark, uv in points])


def extrema(p, height, ring, target):
    """Store the actual supporting vertices at this fit, one measured axis each."""
    uv, _, _ = project(p, ring, height)
    for axis, pick, value in zip([0, 1, 0, 1], [np.argmin, np.argmin, np.argmax, np.argmax], target):
        if value is not None:
            mark = [None, None]
            mark[axis] = value
            yield ring[pick(uv[:, axis])], mark
