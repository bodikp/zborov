"""Camera correction and edge extraction invariants."""

import unittest
import numpy as np
from edge_pose import Pose, samples, anchored, project


class TestPose(unittest.TestCase):
    def setUp(self):
        self.P = np.array([[820, 0, 476, 476 * 5], [0, 820, 270, 270 * 5], [0, 0, 1, 5]], float)
        self.xyz = np.array([[x, y, z] for x in (-1, 1) for y in (-0.6, 0.6) for z in (0, 1.4)])

    def test_zero_and_reflection(self):
        for sign in (1, -1):
            p = self.P @ np.diag([1, sign, 1, 1])
            pose = Pose(p)
            np.testing.assert_allclose(pose(np.zeros(7)), p)
            q = pose(np.ones(7))
            self.assertEqual(np.sign(np.linalg.det(q[:, :3])), sign)
            np.testing.assert_allclose(q[:2, :3] @ q[2, :3], [476, 270])

    def test_recovery(self):
        pose = Pose(self.P)
        target = project(pose(np.array([0.5, -0.5, 0.2, 0.35, 0.2, -0.3, 0.1])), self.xyz)
        fit = anchored(pose, self.xyz, target)
        self.assertLess(np.linalg.norm(project(pose(fit), self.xyz) - target, axis=1).mean(), 0.4)

    def test_surface_depth(self):
        buf = np.zeros((100, 150, 5))
        buf[10:60, 10:60, 3:] = [5, 1]
        buf[20:85, 85:130, 3:] = [7, 3]
        points, normals, labels = samples(self.P, buf)
        self.assertEqual(set(labels), {1, 3})
        np.testing.assert_allclose(points[:, 2], np.where(labels == 1, 0, 2))
        np.testing.assert_allclose(np.linalg.norm(normals, axis=1), 1)
        px = project(self.P, points)
        centres = np.where((labels == 1)[:, None], [35, 35], [107.5, 52.5])
        self.assertTrue(np.all(((px - centres) * normals).sum(axis=1) > 0))


if __name__ == "__main__":
    unittest.main()
