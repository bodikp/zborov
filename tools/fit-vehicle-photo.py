"""Refine a parked Lab camera with the depth buffer of a previous render.

Estimate a pose only. Visibility and reflections change with the viewpoint,
so always regenerate the masks and render from the proposed camera to score it.
"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import binary_erosion, distance_transform_edt, gaussian_filter, map_coordinates


def axes(p, width, height):
    a, b, r = np.deg2rad(p[[3, 4, 7]])
    c, s = np.cos, np.sin
    u = np.array([c(a), 0, s(a)])
    t = np.array([s(a)*s(b), -c(b), -c(a)*s(b)])
    n = np.array([s(a)*c(b), s(b), -c(a)*c(b)])
    rotation = np.array([u*c(r)-t*s(r), t*c(r)+u*s(r), n])
    focal = .5*height/np.tan(np.deg2rad(p[5]/2))
    return rotation, focal, np.array([width*(.5+p[8]), height*(.5+p[6])])


def sample(image, uv):
    return map_coordinates(image, (uv[:, ::-1]-.5).T, order=1, mode="nearest")


def gradient(image, uv, jacobian):
    # Chain the local intensity gradient with the 2 x 9 camera Jacobian.
    result = 0
    for axis, step in enumerate(np.eye(2)):
        diff = sample(image, uv+step)-sample(image, uv-step)
        result = result + .5*diff[:, None]*jacobian[:, axis, :]
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cameras", type=Path)
    parser.add_argument("view")
    parser.add_argument("depth_dir", type=Path, help="vehicle-pixels.mjs output, factor 2")
    parser.add_argument("photo", type=Path)
    parser.add_argument("render", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--clean", type=Path, help="Optional aligned RGBA reference")
    parser.add_argument("--mix", type=float, default=.5, help="Fraction of cleaned target")
    parser.add_argument("--region", nargs=4, type=int, metavar=("X", "Y", "W", "H"))
    parser.add_argument("--weight", type=float, default=1, help="Relative region weight")
    parser.add_argument("--outline", type=float, default=5, help="Contour residual multiplier")
    args = parser.parse_args()
    if args.output.resolve() in {f.resolve() for f in (args.cameras, args.photo, args.render, args.clean) if f}:
        parser.error("Use a separate output file")
    if not (0 <= args.mix <= 1 and args.weight > 0 and args.outline >= 0):
        parser.error("Invalid weight or mix")
    views = json.loads(args.cameras.read_text())
    v = views[args.view]
    if v.get("crop") or v.get("actions"):
        parser.error("Use a parked full-frame camera")
    w, h = 2*v["width"], 2*v["height"]
    size = tuple(v["original"])
    scale = np.array(size)/[w, h]
    initial = np.r_[v["pose"], v.get("shiftX", 0.)]
    depth = np.fromfile(args.depth_dir/(args.view+".f32"), "<f4").reshape(h, w)
    with Image.open(args.depth_dir/(args.view+"-mask.png")) as mask:
        ref = np.asarray(mask.getchannel("A")) >= 128
    hit = np.isfinite(depth) & (depth > 0)
    distance = distance_transform_edt(~ref)-distance_transform_edt(ref)
    basis, focal, origin = axes(initial, w, h)

    def unproject(y, x):
        dirs = np.c_[(np.c_[x, y]+.5-origin)/focal, np.ones(len(x))] @ basis
        return initial[:3]+dirs/depth[y, x, None]

    def project(points, p):
        rotation, f, centre = axes(p, w, h)
        q = (points-p[:3]) @ rotation.T
        return (centre+f*q[:, :2]/q[:, 2:])*scale

    def derivative(points):
        # Freeze this linearization for small corrections to the initial pose.
        uv = project(points, initial)
        return np.stack([(project(points, initial+d)-uv)/1e-6 for d in np.eye(9)*1e-6], axis=2)

    edge = unproject(*np.where(hit & ~binary_erosion(hit)))
    edge_jac = derivative(edge)/scale[:, None]
    y, x = np.where(binary_erosion(hit & ref))
    if not len(x):
        parser.error("Initial view and traced photo have no shared interior")
    ids = np.random.default_rng(123).choice(len(x), min(len(x), 95000), replace=False)
    points = unproject(y[ids], x[ids])
    jac = derivative(points)
    uv = project(points, initial)
    weights = np.ones(len(ids))
    if args.region:
        left, top, width, height = args.region
        u, vcoord = uv.T
        inside = (u > left) & (u < left+width) & (vcoord > top) & (vcoord < top+height)
        if not inside.any():
            parser.error("Region missed all samples")
        weights[inside] = np.sqrt(args.weight)

    def read(path):
        with Image.open(path) as image:
            if image.size != size:
                parser.error("Use native images from this camera")
            return np.array(image.convert("L"), np.float32)

    photo, render = read(args.photo), read(args.render)
    if args.clean:
        with Image.open(args.clean) as image:
            clean = np.array(image.resize(size, Image.Resampling.LANCZOS).convert("L"), np.float32)
    # Regularize metre, angular and fractional image parameters separately.
    prior = 500/np.array([.12, .1, .12, 1, 1, 1, .02, .55, .02])
    p = initial.copy()
    for blur in (12, 5, 2, .9):
        target = gaussian_filter(photo, blur)
        if args.clean:
            target = (1-args.mix)*target+args.mix*gaussian_filter(clean, blur)
        predicted = sample(gaussian_filter(render, blur), uv)
        for _ in range(5):
            q = project(points, p)
            diff = sample(target, q)-predicted
            # Robust weights reduce the influence of highlights and shadows.
            robust = weights*(1+diff**2/400)**(-.25)
            contour = project(edge, p)/scale
            residual = sample(distance, contour)+.5
            system = np.vstack([gradient(target, q, jac)*robust[:, None],
                                args.outline*gradient(distance, contour, edge_jac), np.diag(prior)])
            rhs = np.r_[diff*robust, args.outline*residual, (p-initial)*prior]
            p -= np.linalg.solve(system.T@system, system.T@rhs)
    v["pose"], v["shiftX"] = p[:8].round(9).tolist(), round(p[8], 9)
    args.output.write_text(json.dumps(views, indent=2, ensure_ascii=False)+"\n")


if __name__ == "__main__":
    main()
