"""Capture the local church study. Only serve the scene inputs on loopback."""
from base64 import b64decode
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import re
import shutil
import sys
from threading import Thread
from playwright.sync_api import sync_playwright

folder = Path(sys.argv[1]).resolve()
views = json.loads((folder/'scene.json').read_text())['views']


class LocalStudy(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(folder), **kwargs)

    def do_GET(self):
        if not re.fullmatch(r'/(index\.html|view\.js|scene\.json|church\.bin|sky\.png|(?:panel|south|joseph|votive)Painting\.jpg|tile-\d+\.png)', self.path):
            return self.send_error(404)
        return super().do_GET()

    def do_HEAD(self):
        self.send_error(405)

    def log_message(self, *args):
        pass


with ThreadingHTTPServer(('127.0.0.1', 0), LocalStudy) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'),
                                 args=['--enable-unsafe-swiftshader'])
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.add_init_script('window.captureChurch=true')
    page.goto(f'http://127.0.0.1:{server.server_port}/index.html')
    page.evaluate('() => window.loadedChurch')
    for key in sys.argv[2:] or views:
        if key.removesuffix('-late') not in views:
            raise ValueError(key)
        png = page.evaluate('key => window.churchFrame(key)', key)
        if errors:
            raise RuntimeError('\n'.join(errors))
        (folder / (key+'-webgl.png')).write_bytes(b64decode(png, validate=True))
        print(key, flush=True)
    browser.close()
    server.shutdown()
