"""Exercise comparison arithmetic independently of lighting and vehicle geometry."""
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from PIL import Image


class CutoutTest(unittest.TestCase):
    def test_alpha_threshold_and_channel_mean(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            photo, render, plot = (root / f"{n}.png" for n in ("photo", "render", "plot"))
            original = Image.new("RGBA", (4, 1))
            original.putdata([(1, 2, 3, 255), (0, 0, 0, 255), (0, 0, 0, 127), (1, 2, 3, 128)])
            original.save(photo)
            model = Image.new("RGBA", (4, 1))
            model.putdata([(1, 2, 3, 255), (90, 0, 0, 255), (1, 2, 3, 128), (0, 0, 0, 127)])
            model.save(render)
            script = Path(__file__).resolve().parents[1] / "tools/compare-vehicle-cutout.py"
            result = subprocess.check_output(
                [sys.executable, script, photo, render, plot, "--region", "pair", "0", "0", "2", "1"],
                text=True)
            self.assertIn("IoU 50.0000%", result)
            self.assertIn("pair: mean 15.00, 2 common, 0 unmatched", result)
            self.assertIn("0 above 80, RGB bias +45.0, +0.0, +0.0", result)
            with Image.open(plot) as board:
                self.assertEqual([board.getpixel((i, 2)) for i in range(4)],
                                 [(0, 0, 0), (30, 30, 30), (255, 87, 49), (0, 225, 255)])


    def test_opaque_render_uses_mesh_coverage(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            photo, render, outline, plot = (root / f"{n}.png" for n in
                                             ("photo", "render", "outline", "plot"))
            reference = Image.new("RGBA", (4, 1))
            reference.putdata([(0, 0, 0, 255)] * 2 + [(0, 0, 0, 0)] * 2)
            reference.save(photo)
            Image.new("RGB", (4, 1), (30, 60, 90)).save(render)
            mask = Image.new("RGBA", (4, 1))
            mask.putdata([(47, 64, 72, 255), (0, 225, 255, 255),
                          (255, 87, 49, 255), (0, 0, 0, 0)])
            mask.save(outline)
            script = Path(__file__).resolve().parents[1] / "tools/compare-vehicle-cutout.py"
            result = subprocess.check_output(
                [sys.executable, script, photo, render, plot, "--outline", outline], text=True)
            self.assertIn("IoU 33.3333%", result)
            self.assertIn("60.000/255", result)


    def test_native_region_uses_same_pixels_in_rgb_photo_and_trace(self):
        with tempfile.TemporaryDirectory() as folder:
            photo, render, outline, plot = (Path(folder) / f"{n}.png" for n in
                                             ("photo", "render", "outline", "plot"))
            original = Image.new("RGB", (8, 4), (255, 255, 255))
            original.putpixel((3, 2), (0, 20, 40))
            original.save(photo)
            Image.new("RGB", (4, 1), (30, 20, 40)).save(render)
            mask = Image.new("RGBA", (8, 4))
            for i, rgb in enumerate([(47, 64, 72), (0, 225, 255), (255, 87, 49)]):
                mask.putpixel((3+i, 2), (*rgb, 255))
            mask.save(outline)
            script = Path(__file__).resolve().parents[1] / "tools/compare-vehicle-cutout.py"
            cmd = [sys.executable, script, photo, render, plot, "--outline", outline, "--crop-origin"]
            result = subprocess.check_output(cmd + ["3", "2"], text=True)
            self.assertIn("IoU 33.3333%", result)
            self.assertIn("10.000/255", result)
            with Image.open(plot) as board:
                self.assertEqual([board.getpixel((i, 2)) for i in range(4)],
                                 [(10, 10, 10), (0, 225, 255), (255, 87, 49), (0, 0, 0)])
            invalid = subprocess.run(cmd + ["5", "2"], capture_output=True, text=True)
            self.assertNotEqual(invalid.returncode, 0)
            self.assertIn("outside the target", invalid.stderr)


if __name__ == "__main__":
    unittest.main()
