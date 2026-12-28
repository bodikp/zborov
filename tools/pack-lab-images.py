"""Compact the public Lab without changing any decoded pixels."""
import json
from pathlib import Path

from PIL import Image

root = Path('dist')
for source in sorted((root / 'vehicles').glob('*.png')):
    target = source.with_suffix('.webp')
    with Image.open(source) as original:
        pixels = original.convert('RGBA')
        pixels.save(target, lossless=True, exact=True, method=6)
        with Image.open(target) as packed:
            if packed.size != pixels.size or packed.convert('RGBA').tobytes() != pixels.tobytes():
                raise ValueError(f'Vehicle pixels changed in {target}')
    source.unlink()

# Standalone G8 builds keep local textures. Share only a complete matching set.
g8 = root / 'g8'
textures = [*g8.glob('*.webp'), g8 / 'sky.jpg', g8 / 'spray.png']
street = root / 'street'
if all((street / p.name).is_file() and p.read_bytes() == (street / p.name).read_bytes()
       for p in textures):
    manifest = g8 / 'street.json'
    spec = json.loads(manifest.read_text())
    spec['textureDir'] = './street/'
    manifest.write_text(json.dumps(spec, separators=(',', ':')))
    for path in textures:
        path.unlink()
