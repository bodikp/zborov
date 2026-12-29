"""Project metric Lab positions or triangulate annotated pixels along known rays."""
import json
from pathlib import Path
import runpy
import numpy as np

root = Path(__file__).resolve().parents[2]
axes = runpy.run_path(str(root/'tools/fit-vehicle-photo.py'))['axes']
cameras = json.loads((root/'assets/object/vehicle/golf/cameras.json').read_text())


class View:
    def __init__(self, name, width=900):
        cam = cameras[name]
        pose = np.array([*cam['pose'], cam.get('shiftX', 0)])
        self.eye = pose[:3]
        self.rotation, self.f, self.center = axes(pose, width, width*cam['height']/cam['width'])

    def uv(self, points):
        local = (np.asarray(points)-self.eye) @ self.rotation.T
        return self.center + local[..., :2]*self.f/local[..., 2:]

    def at(self, pixel, axis, value):
        ray = np.r_[(np.array(pixel)-self.center)/self.f, 1] @ self.rotation
        return self.eye + ray*((value-self.eye[axis])/ray[axis])


if __name__ == '__main__':
    for name, cam in cameras.items():
        view = View(name, cam['width'])
        errors = [view.uv(row[:3])-np.array(row[3:], float) for row in cam['points'][:10]]
        print(name, 'wheel RMS px', np.sqrt(np.nanmean(np.square(errors))))
