"""Read registered cutouts from the national MP-182 DMR 5.0 archive."""
import hashlib
import io
import struct
import urllib.request
import zlib

import numpy as np
from PIL import Image

URL = 'https://opendata.skgeodesy.sk/static/LLS/DMR5/DMR5_0_sjtsk03_bpv.zip'
# The national BigTIFF is a single deflated ZIP member. These checkpoints
# belong to this archive only. Each lists range start, length, byte and
# bit of an internal block boundary, and the corresponding TIFF byte.
INDEX = (151398764158, 30000000, 51174, 0, 156942950196 - 78153537)


def part(cache, spec, *, url=URL, total=197707257567, prefix='dmr'):
    start, size, offset, bit, origin = spec
    path = cache / f'{prefix}-{start}-{size}'
    if not path.exists():
        end = start + size - 1
        request = urllib.request.Request(url, headers={'Range': f'bytes={start}-{end}'})
        with urllib.request.urlopen(request, timeout=120) as reply:
            if reply.headers.get('Content-Range') != f'bytes {start}-{end}/{total}':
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


def mosaic(cache, specs, rows, columns, expected, *, directory=INDEX,
           stride=3357, offsets=156899897908, sizes=156878372824, **archive):
    index = part(cache, directory, **archive)
    bands = [part(cache, spec, **archive) for spec in specs]
    tiles = []
    for row in rows:
        for col in columns:
            i = stride*row + col
            addr, = struct.unpack('<Q', index(offsets + 8*i, 8))
            size, = struct.unpack('<I', index(sizes + 4*i, 4))
            matches = {read(addr, size) for read in bands} - {None}
            if len(matches) != 1:
                raise ValueError(f'Missing or inconsistent tile {col}, {row}')
            tiles.append(matches.pop())
    digest = hashlib.sha256(b''.join(tiles)).hexdigest()
    if digest != expected:
        raise ValueError(f'Unexpected tile digest {digest}')
    width = len(columns)
    return np.block([[decode(tile) for tile in tiles[i:i+width]] for i in range(0, len(tiles), width)])
