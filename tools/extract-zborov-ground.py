"""Resample a registered Zborov cutout of MP-182, DMR 5.0, 26 June 2024.

Usage: python3 tools/extract-zborov-ground.py CACHE OUT
CACHE contains seven HTTP ranges (about 68 MB). OUT receives 4 m grid
rows of centimetres relative to 475 m. Only Python, NumPy and Pillow
with libtiff are needed. See the locality survey for attribution.
"""
import hashlib
import io
from pathlib import Path
import struct
import sys
import urllib.request
import zlib

import numpy as np
from PIL import Image

URL = 'https://opendata.skgeodesy.sk/static/LLS/DMR5/DMR5_0_sjtsk03_bpv.zip'
# The national BigTIFF is a single deflated ZIP member. These checkpoints
# belong to this archive only. Each lists range start, length, byte and
# bit of an internal block boundary, and the corresponding TIFF byte.
BANDS = [
    (8594200000, 7600000, 8134, 0, 9486575962),
    (8946200000, 7500000, 23029, 1, 9851353125),
    (9304500000, 7600000, 97798, 0, 10222584818),
    (9667900000, 6950000, 20438, 0, 10598655566),
    (10035000000, 4100000, 31392, 0, 10978589358),
    (10038400000, 4200000, 74100, 1, 10982092732),
]
INDEX = (151398764158, 30000000, 51174, 0, 156942950196 - 78153537)
# SHA-256 of the selected LZW tiles in row-major order.
DIGEST = 'eb3402e878740361a49b8e6e7770f707dc50354bb0035f2f8036660c6dad4ea6'


def part(cache, spec):
    start, size, offset, bit, origin = spec
    path = cache / f'dmr-{start}-{size}'
    if not path.exists():
        end = start + size - 1
        request = urllib.request.Request(URL, headers={'Range': f'bytes={start}-{end}'})
        with urllib.request.urlopen(request, timeout=120) as reply:
            if reply.headers.get('Content-Range') != f'bytes {start}-{end}/197707257567':
                raise ValueError('Unexpected national archive or range')
            data = reply.read(size + 1)
            if len(data) != size:
                raise ValueError('Truncated range')
            path.write_bytes(data)
    stream = path.read_bytes()[offset:]
    if bit:
        stream = (int.from_bytes(stream, 'little') >> bit).to_bytes(len(stream), 'little')
    # Deflate copies bytes from prior output. Inflate twice to reject any
    # requested byte that still depends on the missing preceding history.
    def inflate(value):
        decoder = zlib.decompressobj(-15, zdict=bytes([value])*32768)
        return decoder.decompress(stream, 80000000)
    a, b = inflate(0), inflate(255)

    def read(pos, length):
        i = pos - origin
        if i < 75000 or i + length > len(a):
            return None
        if a[i:i+length] != b[i:i+length]:
            raise ValueError(f'Unresolved dictionary at byte {pos}')
        return a[i:i+length]
    return read


def decode(data):
    # Wrap one LZW tile in a little-endian single-strip TIFF for libtiff.
    header = b'II' + struct.pack('<HIH', 42, 8, 10)
    for key, kind, value in [(256,4,128), (257,4,128), (258,3,32), (259,3,5),
                             (262,3,1), (273,4,134), (277,3,1), (278,4,128),
                             (279,4,len(data)), (339,3,3)]:
        header += struct.pack('<HHII', key, kind, 1, value)
    with Image.open(io.BytesIO(header + bytes(4) + data)) as tile:
        return np.array(tile)


def mosaic(cache):
    index = part(cache, INDEX)
    bands = [part(cache, spec) for spec in BANDS]
    tiles = []
    for row in range(268, 288):
        for col in range(2635, 2655):
            i = 3357*row + col
            addr, = struct.unpack('<Q', index(156899897908 + 8*i, 8))
            size, = struct.unpack('<I', index(156878372824 + 4*i, 4))
            matches = {read(addr, size) for read in bands} - {None}
            if len(matches) != 1:
                raise ValueError(f'Missing or inconsistent tile {col}, {row}')
            tiles.append(matches.pop())
    digest = hashlib.sha256(b''.join(tiles)).hexdigest()
    if digest != DIGEST:
        raise ValueError(f'Unexpected tile digest {digest}')
    return np.block([[decode(tile) for tile in tiles[i:i+20]] for i in range(0,400,20)])


def resample(data):
    z, x = np.mgrid[-2464:-319:4, -288:1601:4]
    u = 1.02802445*x - .01115528*z - 717.96649
    v = .01115528*x + 1.02802445*z + 1635.44136
    # EPSG:8353 to zero-based pixel centres via dmr5_jtsk03.tfw.
    px = u - 255840 + 594412.4998999861 - 2635*128
    py = v + 1167770 - 1132310.4999001247 - 268*128
    i, j = np.floor(px).astype(int), np.floor(py).astype(int)
    if min(i.min(), j.min()) < 0 or max(i.max(), j.max()) >= 2559:
        raise ValueError('Sampling outside mosaic')
    s, t = px-i, py-j
    alt = ((1-t)*((1-s)*data[j,i] + s*data[j,i+1]) +
           t*((1-s)*data[j+1,i] + s*data[j+1,i+1]))
    if not np.all((alt > 200) & (alt < 800)):
        raise ValueError('Invalid elevation')
    return np.rint(100*(alt-475)).astype(int)


if __name__ == '__main__':
    cache, out = map(Path, sys.argv[1:])
    cache.mkdir(parents=True, exist_ok=True)
    result = resample(mosaic(cache))
    out.mkdir(parents=True, exist_ok=True)
    for first in range(0, len(result), 40):
        np.savetxt(out / f'dmr-{first:03}.csv', result[first:first+40], fmt='%d', delimiter=',')
    print(result.shape, result.min(), result.max())
