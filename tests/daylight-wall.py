"""Run with python3 tests/daylight-wall.py and Blender on PATH."""
import gzip
import json
import os
from pathlib import Path
import struct
import subprocess
import tempfile


def panel(left, right, bottom, top, depth=0):
    return [left, bottom, depth, right, bottom, depth,
            right, top, depth, left, top, depth]


# A sill strip below a two-metre opening, a lintel, a parallel wall and
# a piece of narrow trim. Only the first five quads share a chart.
faces = [panel(0, 5, 0, 1), panel(0, 5, 1, 1.004),
         panel(0, 1, 1.004, 2), panel(3, 5, 1.004, 2), panel(0, 5, 2, 3),
         panel(0, 5, 3, 4, .15), panel(0, .1, 0, .6, .3)]
with tempfile.TemporaryDirectory() as folder:
    stage = Path(folder)
    mesh = dict(name='Wall', count=len(faces), normalized=True)
    meta = dict(layout=17, meshes=[mesh], ground=[4, 6])
    (stage/'daylight.json').write_text(json.dumps(meta))
    with (stage/'daylight.bin').open('wb') as out:
        for face in faces:
            out.write(struct.pack('<12f', *face))
        out.write(bytes([1])*len(faces))
        out.write(bytes([160])*12*len(faces))
        out.write(struct.pack('<12f6i', -10, 0, -10, -10, 0, 10, 10, 0, 10,
                              10, 0, -10, 0, 1, 2, 0, 2, 3))
    script = Path(__file__).resolve().parents[1]/'tools/bake-daylight.py'
    subprocess.run([os.environ.get('BLENDER', 'blender'), '-b', '--factory-startup',
                    '--python-exit-code', '1', '-P', script, '--', stage], check=True)
    with gzip.open(stage/'valley-gi.lut') as atlas:
        magic, size, count, slots, layout = struct.unpack('<5I', atlas.read(20))
        assert (count, slots, layout) == (6, 7, 17)
        rect = [struct.unpack('<5I', atlas.read(20)) for _ in range(count)]
        assert [r[0] for r in rect] == list(range(count))
        _, sill, left, right, lintel, other = rect
        # A 4 mm strip can round to zero span. The format reserves one
        # quantization step for it, less than 1/31 of a texel at 2048.
        assert rect[0][4] == sill[2] < sill[4]
        assert left[2] == right[2] and abs(sill[4]-left[2]) <= 1
        assert left[4] == right[4] == lintel[2]
        assert sill[1] == left[1] == lintel[1] < left[3] < right[1]
        assert sill[3] == right[3] == lintel[3]
        assert other[3] < sill[1] or other[1] > sill[3] or other[4] < rect[0][2] or other[2] > lintel[4]
