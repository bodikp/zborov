"""Estimate a symmetric Golf correction field from depth, photos and Cycles renders.

Input depths are twice the camera resolution, written by vehicle-pixels.mjs.
The photometric objective approximates small changes at fixed visibility.
Always validate the resulting mesh with new renders and silhouettes.
"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter
from scipy.optimize import minimize
from scipy.sparse import csr_matrix

GRID = (21, 13, 6)
ROOT = Path(__file__).resolve().parents[1]
CLEAN = ROOT / 'evidence/collections/living-streets/fit-targets/golf-front-clean.png'


def projection(view, xx, yy, depth):
    """Unproject visible samples. Return position and pixels per mm in X,Y,Z."""
    x, y, z, yaw, pitch, fov, shift, roll = view['pose']
    a, b, r = np.deg2rad([yaw, pitch, roll])
    c, s = np.cos, np.sin
    u = np.array([c(a), 0, s(a)])
    t = np.array([s(a)*s(b), -c(b), -c(a)*s(b)])
    normal = np.array([s(a)*c(b), s(b), -c(a)*c(b)])
    right, down = u*c(r)-t*s(r), t*c(r)+u*s(r)
    focal = .5*view['height']/np.tan(np.deg2rad(fov/2))
    i = ((xx+.5-view['width']*(.5+view.get('shiftX', 0)))/focal)[:, None]
    j = ((yy+.5-view['height']*(.5+shift))/focal)[:, None]
    points = np.array([x, y, z])+(normal+i*right+j*down)/depth[:, None]
    jacobian = np.stack([right-i*normal, down-j*normal], 1)
    return points, jacobian*focal*depth[:, None, None]*.001


def weights(points):
    """Eight trilinear coefficients per sample, with symmetric, pinned axes."""
    x, y, z = points.T
    unit = np.stack([.5+x/4.199, y/1.479, abs(z)/.89], 1)
    w = unit.clip(0, 1)*(np.array(GRID)-1)
    k = np.minimum(w.astype(int), np.array(GRID)-2)
    weights, indices = [], []
    for bit in np.ndindex(2, 2, 2):
        indices.append(np.ravel_multi_index((k+bit).T, GRID))
        weights.append(np.prod(np.where(bit, w-k, 1-(w-k)), 1))
    matrix = csr_matrix((np.array(weights).T.ravel(), np.array(indices).T.ravel(),
                         np.arange(len(x)+1)*8), shape=(len(x), np.prod(GRID)))
    radius = np.hypot(np.minimum(abs(x-1.2295), abs(x+1.3485)), np.maximum(y-.315, 0))
    pin = ((radius-.32)/.105).clip(0, 1)
    limit = np.stack([((2.15-abs(x))/.108).clip(0, 1),
                      ((1.479-y)/.068).clip(0, 1)*((y-.13)/.12).clip(0, 1),
                      np.sign(z)*(abs(z)/.16).clip(0, 1)*((.89-abs(z))/.046).clip(0, 1)], 1)
    return matrix, limit*pin[:, None]


def sample(image, x, y):
    """Bilinear values and exact spatial derivatives, including colour channels."""
    h, w = image.shape[:2]
    i = np.floor(x).astype(int).clip(0, w-2)
    j = np.floor(y).astype(int).clip(0, h-2)
    u = (x-i).clip(0, 1)[:, None]
    v = (y-j).clip(0, 1)[:, None]
    a, b = image[j, i], image[j, i+1]
    c, d = image[j+1, i], image[j+1, i+1]
    top, bottom = a+u*(b-a), c+u*(d-c)
    dx = ((1-v)*(b-a)+v*(d-c))*((x >= 0) & (x < w-1))[:, None]
    dy = (bottom-top)*((y >= 0) & (y < h-1))[:, None]
    return top+v*(bottom-top), dx, dy


class Frame:
    def __init__(self, folder, name, view, photo, strength, rng, refine):
        size = view['width'], view['height']

        def read(path):
            im = Image.open(path).convert('RGB').resize(size, Image.Resampling.LANCZOS)
            return np.array(im, float)

        depth = np.fromfile(folder/f'{name}.f32', '<f4').reshape(size[1]*2, size[0]*2)
        depth = depth[1::2, 1::2]
        ref = Image.open(photo if name == 'front' else folder/f'{name}-mask.png')
        alpha = np.asarray(ref.convert('RGBA').resize(size, Image.Resampling.LANCZOS))[:, :, 3]
        inside, reference = np.isfinite(depth), alpha >= 128
        self.photo, self.render = read(photo), read(folder/f'{name}.png')
        self.photo[~reference] = self.render[~inside] = 140
        # Use every silhouette sample and prefer high-gradient interior details.
        distance = distance_transform_edt(inside)
        edge = inside & (distance <= 1.1)
        contrast = np.hypot(*np.gradient(gaussian_filter(self.render.mean(2), .8)))
        keep = rng.random(inside.shape) < .039+.28*(contrast/22).clip(0, 1)
        y, x = np.where(edge | ((distance > 1.6) & keep))
        points, jac = projection(view, x+.25, y+.25, depth[y, x])
        self.matrix, limit = weights(points)
        self.jac = jac*limit[:, None, :]
        self.y, self.x, self.edge = y, x, edge[y, x]
        self.distance = distance_transform_edt(~reference)-distance_transform_edt(reference)
        self.weight = strength*np.where(self.edge, 5. if refine else 4., 1.)
        if name == 'front':
            lamp = ((x > 420) & (y > 258) & (y < 386) if refine else
                    (x > 742) & (y > 260) & (y < 365))
            self.weight[lamp] *= 2 if refine else 4

    def objective(self, sigma):
        blur = (sigma, sigma, 0)
        photo = gaussian_filter(self.photo, blur)
        render = gaussian_filter(self.render, blur)[self.y, self.x]
        # The outline is geometric, independent of any channel brightness.
        outline = gaussian_filter(self.distance, .85)[:, :, None]*24

        def loss(offsets):
            dx, dy = np.einsum('ijk,ik->ij', self.jac, self.matrix @ offsets).T
            x, y = self.x+dx, self.y+dy
            colour, gx, gy = sample(photo, x, y)
            error = colour-render
            error[self.edge], gx[self.edge], gy[self.edge] = sample(
                outline, x[self.edge], y[self.edge])
            # Smooth absolute channel errors with equal RGB weights.
            scale = np.sqrt(error**2+100)
            factor = error/scale
            gradient = np.stack([(g*factor).mean(1) for g in (gx, gy)], 1)
            grad = np.einsum('ijk,ij,i->ik', self.jac, gradient, self.weight)
            return self.weight @ scale.mean(1), self.matrix.T @ grad
        return loss


def regularize(offsets):
    x = offsets.reshape(*GRID, 3)
    cost, grad = .12*(x*x).sum(), .24*x
    for axis in range(3):
        diff = np.diff(x, axis=axis)
        cost += .68*(diff*diff).sum()
        zero = np.zeros_like(np.take(x, [0], axis=axis))
        grad -= 1.36*np.diff(diff, axis=axis, prepend=zero, append=zero)
    return cost, grad.reshape(-1, 3)


def read_grid(path):
    contents = path.read_text()
    if path.suffix == ".js":
        contents = contents.split('const grid=[', 1)[1].split('];', 1)[0]
        contents = '[' + contents.rstrip().rstrip(',') + ']'
    field = np.array(json.loads(contents), float)
    if field.shape != (np.prod(GRID), 3) or not np.isfinite(field).all():
        raise ValueError('Expected a finite 21 by 13 by 6 vector grid')
    return field


def write_grid(path, field):
    if path.suffix == '.js':
        template = ROOT/'assets/vehicles/golf-panel-fit.js'
        prefix, suffix = template.read_text().split('const grid=[', 1)
        rows = ['  '+json.dumps(row.tolist(), separators=(',', ':'))[1:-1]+','
                for row in field.reshape(-1, GRID[-1], 3)]
        path.write_text(prefix+'const grid=[\n'+'\n'.join(rows)+'\n];'+suffix.split('];', 1)[1])
    else:
        path.write_text(json.dumps(field.tolist())+'\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('rear', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--profile', type=Path)
    parser.add_argument('--base', type=Path, help='Previous field JSON or golf-panel-fit.js for a refinement pass')
    args = parser.parse_args()
    refine = args.base is not None
    views = json.loads((args.folder/'cameras.json').read_text())
    rng = np.random.default_rng(61)
    frames = [Frame(args.folder, key, views[key], path, strength, rng, refine)
              for key, path, strength in [('front', CLEAN, 1), ('rear', args.rear, .55),
                                          ('profile', args.profile, .42)] if path]
    offsets = np.zeros(np.prod(GRID)*3)
    bound = 13 if refine else 34
    for sigma in ([2.2, 1.1, .45] if refine else [5., 2.6, 1.2, .55, .22]):
        losses = [frame.objective(sigma) for frame in frames]

        def objective(values):
            points = values.reshape(-1, 3)
            cost, grad = regularize(points)
            for loss in losses:
                value, derivative = loss(points)
                cost += value
                grad += derivative
            return cost, grad.ravel()

        result = minimize(objective, offsets, jac=True, bounds=[(-bound, bound)]*len(offsets),
                          method='L-BFGS-B', options={'maxiter': 56, 'ftol': 1e-6})
        offsets = result.x
        print(f'Blur {sigma:g} px, {result.nit} iterations, objective {result.fun:.1f}')
    field = offsets.reshape(-1, 3).round(1)
    if refine:
        base = read_grid(args.base)
        field = (base+.85*field).round(1)
    write_grid(args.output, field)


if __name__ == '__main__':
    main()
