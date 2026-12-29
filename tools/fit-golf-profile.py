"""Screen Golf profile camera changes. Re-render shortlisted poses to check visibility.

Use vehicle-pixels.mjs with factor 2 and the same camera file. The inverse depths
belong to the initial view only. No car geometry or benchmark masks are modified.
"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import binary_erosion, distance_transform_edt, gaussian_filter, map_coordinates
from scipy.optimize import least_squares


def axes(p, width, height):
    a, b, r = np.deg2rad(p[[3, 4, 7]])
    c, s = np.cos, np.sin
    u = np.array([c(a), 0, s(a)])
    t = np.array([s(a)*s(b), -c(b), -c(a)*s(b)])
    n = np.array([s(a)*c(b), s(b), -c(a)*c(b)])
    rotation = np.array([u*c(r)-t*s(r), t*c(r)+u*s(r), n])
    focal = .5*height/np.tan(np.deg2rad(p[5]/2))
    return rotation, focal, np.array([width*(.5+p[8]), height*(.5+p[6])])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cameras", type=Path)
    parser.add_argument("depth_dir", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--lower", action="store_true", help="Prioritize lower edge and aim just inside the trace")
    parser.add_argument("--appearance", nargs=2, metavar=("PHOTO", "RENDER"), type=Path)
    args = parser.parse_args()
    if args.output.resolve() == args.cameras.resolve():
        parser.error("Write the trial camera to a separate file")
    v = json.loads(args.cameras.read_text())["profile"]
    if v["source"] != "LS-GOLF-ROME":
        parser.error("Expected the Rome Golf wheel controls")
    width, height = v["width"], v["height"]
    p0 = np.r_[v["pose"], v["shiftX"]]
    points = np.array(v["points"], float)
    depth = np.fromfile(args.depth_dir/"profile.f32", "<f4").reshape(height*2, width*2)
    ref = np.asarray(Image.open(args.depth_dir/"profile-mask.png"))[:, :, 3] >= 128
    distance = (distance_transform_edt(~ref)-distance_transform_edt(ref))/2
    hit = np.isfinite(depth)
    rotation, focal, origin = axes(p0, width, height)

    def unproject(y, x):
        uv = np.stack([x+.5, y+.5], axis=1)/2
        rays = np.c_[(uv-origin)/focal, np.ones(len(x))] @ rotation
        return p0[:3] + rays/depth[y, x, None]

    def project(p, xyz):
        basis, f, centre = axes(p, width, height)
        q = (xyz-p[:3]) @ basis.T
        return centre + f*q[:, :2]/q[:, 2:]

    def sample(field, p, xyz):
        uv = project(p, xyz)
        return map_coordinates(field, (uv[:, ::-1]*2-.5).T, order=1)

    y, x = np.where(hit & ~binary_erosion(hit))
    edge = unproject(y, x)
    scale = np.array([.13, .18, .17, 2, 3, 3, .04, .6, .03])
    weight = np.where(y >= 600, 1.45, 1.) if args.lower else .8

    def pose_error(p):
        # Test both half-sample conventions for the rasterized boundary.
        contour = sample(distance, p, edge) + (.25 if args.lower else -.25)
        controls = project(p, points[:, :3]) - points[:, 3:]
        return np.r_[weight*contour, 5*np.nan_to_num(controls).ravel(),
                     44*controls[[0, 4]].ravel(), (p-p0)/scale*9]

    p = p0
    if args.appearance:
        def intensity(path):
            image = Image.open(path).convert("RGB")
            if image.size != tuple(v["original"]):
                parser.error("Appearance inputs must be the full native frames")
            return np.asarray(image.resize((2*width, 2*height), Image.Resampling.LANCZOS), float).mean(2)

        photo, render = map(intensity, args.appearance)
        yy, xx = np.where(hit & ref)
        subset = np.random.default_rng(12).choice(len(xx), 15500, replace=False)
        yy, xx = yy[subset], xx[subset]
        surface = unproject(yy, xx)
        for blur in (6, 2, .5):
            target = gaussian_filter(photo, blur)
            predicted = gaussian_filter(render, blur)[yy, xx]

            def objective(trial):
                diff = sample(target, trial, surface) - predicted
                return np.r_[pose_error(trial), (.07 if args.lower else .11)*diff]

            p = least_squares(objective, p, x_scale=scale, max_nfev=18).x
    else:
        p = least_squares(pose_error, p, x_scale=scale, max_nfev=18).x
    v["pose"], v["shiftX"] = p[:8].round(9).tolist(), round(p[8], 9)
    args.output.write_text(json.dumps({"profile": v}, indent=2)+"\n")


if __name__ == "__main__":
    main()
