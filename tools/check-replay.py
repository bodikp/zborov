"""Compare the Lab and a media-free visitor build in Chromium."""
import argparse
import json
import math
from pathlib import Path
import shutil
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright


def local_files(root):
    root = root.resolve()

    def serve(route):
        url = urlsplit(route.request.url)
        path = (root / unquote(url.path[1:] or 'index.html')).resolve()
        if url.netloc == 'visit.test' and path.is_relative_to(root) and path.is_file():
            route.fulfill(path=path)
        else:
            route.abort()

    return serve


def check_frames(data):
    frames = data['frames']
    if [f['route'] for f in frames] != ['yard', 'yard', 'crossing', 'crossing']:
        raise ValueError('Expected start and end frames for yard and crossing')
    for frame in frames:
        for field, size in [('eye', 3), ('rotation', 4), ('lens', 16)]:
            if len(frame[field]) != size or not all(math.isfinite(x) for x in frame[field]):
                raise ValueError(f"Invalid {field} on {frame['route']}")
        if frame['walking'] != (frame['route'] == 'crossing'):
            raise ValueError(f"Wrong movement mode on {frame['route']}")
        if not all(frame[k] > 0 for k in ('meshes', 'instances', 'triangles')):
            raise ValueError(f"Empty scene on {frame['route']}")
    # The optional yard adds a house and trees to the same 2026 scene.
    # An empty layer on both sides would otherwise pass the equality check.
    for yard, crossing in zip(frames[:2], frames[2:]):
        if yard['meshes'] <= crossing['meshes'] or yard['instances'] <= crossing['instances']:
            raise ValueError('Furnished yard layer missing from the flight')
    for start, end in zip(frames[::2], frames[1::2]):
        print(start['route'], start['meshes'], start['instances'], start['eye'], end['eye'], flush=True)
        if start['eye'] == end['eye'] or start['rotation'] == end['rotation'] or start['lens'] != end['lens']:
            raise ValueError(f"Camera stalled or lens changed on {start['route']}")


def replay(browser, url, root=None):
    page = browser.new_page(viewport={'width': 960, 'height': 720})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: print(msg.text[:250], flush=True) if msg.type == 'error' else None)
    if root:
        page.route('**/*', local_files(root))
    try:
        page.goto(url + '?lite=1&replay=routes', wait_until='domcontentloaded', timeout=120000)
        data = json.loads(page.locator('#routeReplay').text_content(timeout=150000))
        if errors:
            raise RuntimeError(errors)
        print(root or url, data['profile'], flush=True)
        check_frames(data)
        return data
    finally:
        page.context.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--local', type=Path, metavar='VISITOR_DIR', help='Use local dist/ and a staged visitor build')
    parser.add_argument('urls', nargs='*', metavar='URL')
    args = parser.parse_args()
    if args.urls and (args.local or len(args.urls) != 2):
        parser.error('Give both Lab and visitor base URLs or --local VISITOR_DIR')
    if args.local:
        lab = visitor = 'https://visit.test/'
    else:
        lab, visitor = args.urls or ['http://127.0.0.1:4198/', 'http://127.0.0.1:4199/']
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=shutil.which('chromium'),
            args=['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        a = replay(browser, lab + 'production.html', Path('dist') if args.local else None)
        b = replay(browser, visitor, args.local)
        browser.close()
    if a != b:
        raise ValueError('Camera, lens, geometry or quality changed between builds')
    print('Yard flight and crossing walk agree in both builds.')


if __name__ == '__main__':
    main()
