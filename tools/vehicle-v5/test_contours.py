"""Regression checks for paired glass and trim cuts."""

import unittest
from contours import split


class TestContours(unittest.TestCase):
    def test_shared_diagonal(self):
        a, b, c, d = [(x, y, 0, 0, 0, 1) for x, y in [(0, 0), (1, 0), (1, 1), (0, 1)]]
        inside, outside = split([[a, b, c], [a, c, d]], lambda x, y, z: x**2 - 0.25)
        self.assertEqual(len(inside), 2)
        self.assertEqual(len(outside), 2)
        points = set.intersection(*(set(f) for f in inside + outside))
        self.assertEqual(points, {(0.5, 0.5, 0, 0, 0, 1)})

    def test_multiple_constraints(self):
        tri = [(0, 0, 0), (1, 0, 0), (1, 1, 0)]
        sides = split([tri], lambda x, y, z: min(x - 0.27, 0.02))
        for faces in sides:
            cuts = [x for x, y, z in faces[0] if 0 < x < 1]
            self.assertEqual(len(cuts), 2)
            for value in cuts:
                self.assertAlmostEqual(value, 0.27, places=6)


if __name__ == "__main__":
    unittest.main()
