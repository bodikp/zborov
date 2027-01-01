"""Replay visitor movement in Chromium, optionally against a reference build."""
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
    if [f['route'] for f in frames] != ['village', 'village', 'crossing', 'crossing']:
        raise ValueError('Expected start and end frames for village and crossing')
    for frame in frames:
        for field, size in [('eye', 3), ('rotation', 4), ('lens', 16)]:
            if len(frame[field]) != size or not all(math.isfinite(x) for x in frame[field]):
                raise ValueError(f"Invalid {field} on {frame['route']}")
        if frame['walking'] != (frame['route'] == 'crossing'):
            raise ValueError(f"Wrong movement mode on {frame['route']}")
        if not all(frame[k] > 0 for k in ('meshes', 'instances', 'triangles')):
            raise ValueError(f"Empty scene on {frame['route']}")
    if frames[0]['eye'] == frames[2]['eye']:
        raise ValueError('Expected distinct village and crossing views')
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
    parser.add_argument('--local', type=Path, metavar='VISITOR_DIR', help='Replay a staged visitor build')
    parser.add_argument('--compare', type=Path, metavar='REFERENCE_DIR', help='Optional second visitor build')
    parser.add_argument('urls', nargs='*', metavar='URL')
    args = parser.parse_args()
    if args.local:
        if args.urls:
            parser.error('Use local visitor builds or URLs')
        runs = [('https://visit.test/', root) for root in (args.local, args.compare) if root]
    else:
        if args.compare or len(args.urls) > 2:
            parser.error('Give one or two visitor URLs, or --local VISITOR_DIR [--compare REFERENCE_DIR]')
        runs = [(url,None) for url in args.urls or ['http://127.0.0.1:4199/']]
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=shutil.which('chromium'),
            args=['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        results = [replay(browser, url, root) for url, root in runs]
        browser.close()
    if len(results) == 2 and results[0] != results[1]:
        raise ValueError('Camera, lens, geometry or quality changed between builds')
    print('Visitor village flight and crossing walk passed.')


if __name__ == '__main__':
    main()
