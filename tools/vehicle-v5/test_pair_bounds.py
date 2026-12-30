"""Sanity checks for pixel lower bounds."""

import unittest
import numpy as np
from pair_bounds import bounds, check_floor, fundamental


class TestBounds(unittest.TestCase):
    def test_rectified(self):
        P = np.eye(3, 4)
        Q = P.copy()
        Q[0, 3] = -1
        record, line = bounds(fundamental(P, Q), [75, 20], [65, 36])
        self.assertEqual(record, dict(min_max_px=8.0, check_line_px=16.0))
        self.assertAlmostEqual(check_floor([line], 3), 13.0)

    def test_budget(self):
        self.assertAlmostEqual(check_floor([(4.0, 1.0), (2.0, 2.0)], 2.0), 1.5)
        self.assertEqual(check_floor([(1.0, 0.0), (1.0, 2.0)], 5.0), 0.5)

    def test_perspective(self):
        rng = np.random.default_rng(765)
        P = np.array([[650, 0, 445, 0], [0, 650, 310, 0], [0, 0, 1, 0]])
        Q = np.array([[730, 0, 512, -476], [0, 730, 222, 140], [0, 0, 1, 0.2]])
        F = fundamental(-7 * P, 2 * Q)
        lines = []
        budget = actual = 0.0
        for _ in range(200):
            pt = np.r_[rng.uniform(-1, 1, 2), rng.uniform(2, 5), 1.0]
            u, v = P @ pt, Q @ pt
            x, y = u[:2] / u[2], v[:2] / v[2]
            self.assertEqual(bounds(F, x, y)[0]["min_max_px"], 0.0)
            a, b = rng.normal(0, 9, (2, 2))
            r, line = bounds(F, x + a, y + b)
            lines.append(line)
            ea, eb = map(np.linalg.norm, (a, b))
            self.assertLessEqual(r["min_max_px"], max(ea, eb) + 0.0005)
            self.assertLessEqual(check_floor([line], ea), eb + 1e-8)
            budget += ea
            actual += eb
        self.assertLessEqual(check_floor(lines, budget), actual / len(lines))


if __name__ == "__main__":
    unittest.main()
