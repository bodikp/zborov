"""Numerical checks for the Golf photo solver."""
import runpy
import tempfile
import unittest
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
fit = runpy.run_path(str(ROOT/'tools/fit-golf-panels.py'))


class PanelFit(unittest.TestCase):
    def test_material_errors_use_common_pixels(self):
        report = runpy.run_path(str(ROOT/'tools/vehicle-material-errors.py'))['report']
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root/'front-materials.json').write_text('["background", "lens", "glass"]')
            np.array([0, 1, 1, 2], dtype='<u2').tofile(root/'front-materials.u16')
            photo = Image.new('RGBA', (4, 1), (80, 30, 40, 255))
            photo.putpixel((2, 0), (0, 0, 0, 0))
            photo.save(root/'photo.png')
            Image.new('RGBA', (4, 1)).save(root/'front-mask.png')
            render = Image.new('RGB', (4, 1), (100, 20, 40))
            render.putpixel((3, 0), (80, 30, 40))
            render.save(root/'render.png')
            rows = report(root, 'front', root/'photo.png', root/'render.png', True)
            self.assertEqual([r['pixels'] for r in rows], [1, 1])
            self.assertEqual(rows[0]['median_render_minus_target'], [20, -10, 0])
            self.assertEqual(rows[0]['mae'], 10)
            self.assertEqual(rows[1]['total_error'], 0)

    def test_grid_roundtrip(self):
        path = ROOT/'assets/vehicles/golf-panel-fit.js'
        field = fit['read_grid'](path)
        with tempfile.TemporaryDirectory() as folder:
            out = Path(folder)/'trial.js'
            fit['write_grid'](out, field)
            self.assertEqual(path.read_bytes(), out.read_bytes())

    def test_perspective(self):
        view = dict(width=400, height=200, pose=[1, 2, 3, 0, 0, 90, 0, 0])
        points, derivative = fit['projection'](view, np.array([249.5]), np.array([99.5]),
                                               np.array([.25]))
        np.testing.assert_allclose(points, [[3, 2, -1]])
        np.testing.assert_allclose(derivative[0], [[.025, 0, .0125], [0, -.025, 0]])

    def test_pins(self):
        matrix, limit = fit['weights'](np.array([[1.2295, .315, .75], [0, 1.479, 0],
                                                 [1.83, .71, .6], [1.83, .71, -.6]]))
        np.testing.assert_allclose(matrix.sum(axis=1), np.ones((4, 1)))
        np.testing.assert_array_equal(matrix.toarray()[2], matrix.toarray()[3])
        np.testing.assert_array_equal(limit, [[0, 0, 0], [1, 0, 0], [1, 1, 1], [1, 1, -1]])

    def test_rgb_sampling_gradient(self):
        image = np.random.default_rng(12).uniform(0, 255, (7, 8, 3))
        points = np.array([[1.31, 3.75, 7.5], [2.64, 5.05, 3.1]])
        sample = fit['sample']
        _, dx, dy = sample(image, *points)
        for axis, expected in enumerate((dx, dy)):
            delta = np.zeros_like(points)
            delta[axis] = 1e-5
            diff = sample(image, *(points+delta))[0]-sample(image, *(points-delta))[0]
            np.testing.assert_allclose(diff/2e-5, expected, atol=1e-6)

    def test_regularizer_gradient(self):
        rng = np.random.default_rng(12)
        x, step = rng.normal(size=(2, np.prod(fit['GRID']), 3))
        penalty = fit['regularize']
        eps = .0001
        central = (penalty(x+eps*step)[0]-penalty(x-eps*step)[0])/(2*eps)
        self.assertAlmostEqual(central, (penalty(x)[1]*step).sum(), places=6)


if __name__ == '__main__':
    unittest.main()
