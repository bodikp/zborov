"""Render native-resolution neutral views from a local parish job."""
from base64 import b64decode, b64encode
import gzip
import hashlib
import json
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

folder = Path(sys.argv[1])
packed = (folder / 'mesh.json.gz').read_bytes()
mesh = gzip.decompress(packed)
stations = (folder / 'stations.json').read_bytes()
revision = json.loads((folder / 'revision.json').read_text())
for name, data in [('mesh', mesh), ('stations', stations)]:
    if hashlib.sha256(data).hexdigest() != revision[name]:
        raise ValueError('Changed input: ' + name)
views = json.loads(stations)
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=shutil.which('chromium'),
                                         args=['--enable-unsafe-swiftshader'])
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.add_script_tag(path=folder / 'webgl.js')
    # A full cathedral is over 100 MB of JSON. Keep the transfer bounded
    # and decompress the verified bytes locally in the browser.
    page.evaluate('() => { window.parts = []; }')
    step = 768 * 1024
    for offset in range(0, len(packed), step):
        page.evaluate('s => { parts.push(Uint8Array.from(atob(s), c => c.charCodeAt(0))); }',
                      b64encode(packed[offset:offset + step]).decode('ascii'))
    page.evaluate('''async () => {
        const stream = new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'));
        delete window.parts;
        loadGeometry(await new Response(stream).json());
    }''')
    for key in sys.argv[2:] or views:
        png = page.evaluate('row => clayFrame(row)', views[key])
        if errors:
            raise RuntimeError('\n'.join(errors))
        (folder / (key + '-webgl.png')).write_bytes(b64decode(png, validate=True))
        print(key, flush=True)
    browser.close()
