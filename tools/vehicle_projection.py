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
