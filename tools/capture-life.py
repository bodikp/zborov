"""Capture a registered Village life view from the built Lab with Chromium."""
import argparse
import base64
import json
import shutil
import subprocess
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('subject', choices=('hen', 'farmer', 'guest'))
parser.add_argument('output', type=Path)
parser.add_argument('--view', default='body')
parser.add_argument('--frame', type=int, default=0)
parser.add_argument('--width', type=int, default=1200)
parser.add_argument('--height', type=int, default=750)
parser.add_argument('--mesa', action='store_true', help='Use local ANGLE EGL with Mesa on Linux')
parser.add_argument('--solo', action='store_true')
parser.add_argument('--motion', action='store_true', help='Render a full cycle and play twice in a silent MP4')
parser.add_argument('--stride', type=int, default=1, help='Keep every nth frame of a motion capture')
args = parser.parse_args()
root = Path('dist').resolve()
out = args.output.resolve()
if out.is_relative_to(root) or args.stride < 1:
    parser.error('Use a positive stride and a folder outside the build')
out.mkdir(parents=True, exist_ok=True)
year = 2026 if args.subject == 'guest' else 1950
key = f'{year}/{args.subject}/{args.view}/{args.frame}' + ('/solo' if args.solo else '')
name = f'{args.subject}-{args.view}-' + ('solo' if args.solo else 'scene')


def serve(route):
    url = urlparse(route.request.url)
    path = (root / url.path.lstrip('/')).resolve()
    if url.netloc == 'lab.test' and path.is_relative_to(root) and path.is_file():
        route.fulfill(path=path)
    else:
        route.abort()


with sync_playwright() as playwright:
    flags = (['--use-gl=angle', '--use-angle=gl-egl', '--ignore-gpu-blocklist']
             if args.mesa else ['--enable-unsafe-swiftshader'])
    browser = playwright.chromium.launch(executable_path=shutil.which('chromium'), args=flags)
    page = browser.new_page(viewport={'width': args.width, 'height': args.height})
    page.on('pageerror', lambda e: print(e, flush=True))
    page.route('**/*', serve)
    page.goto('https://lab.test/life.html#' + key)
    page.add_style_tag(content='header,footer{display:none} main{min-height:0}')
    page.wait_for_function("document.querySelector('#review').hidden===false", timeout=120000)
    renderer = page.evaluate("""()=>{
        const gl = document.querySelector('canvas').getContext('webgl2')
        const info = gl.getExtension('WEBGL_debug_renderer_info')
        return gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
    }""")
    spec = page.evaluate("""async id=>(await import('./assets/life/studies.js')).studies[id]""", args.subject)
    if args.view not in spec['views'] or not 0 <= args.frame < spec['frames']:
        parser.error('Unknown view or frame outside the cycle')
    if args.motion and spec['frames'] % args.stride:
        parser.error('Stride must evenly divide the frame count to keep the loop duration exact')
    frames = range(0, spec['frames'], args.stride) if args.motion else [args.frame]
    if args.motion:
        rate = f"{spec['fps']}/{args.stride}"
        encoder = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'image2pipe',
                                    '-framerate', rate, '-i', '-', '-pix_fmt', 'yuv420p',
                                    '-filter:v', f'loop=loop=1:size={len(frames)}:start=0',
                                    '-crf', '16', '-threads', '2', str(out / (name + '.mp4'))],
                                   stdin=subprocess.PIPE)
    for i, frame in enumerate(frames):
        # Drive the same paused playhead as the UI. Read before the WebGL buffer clears.
        data = page.evaluate("""async frame=>{
            const input=document.querySelector('#frames')
            input.value=frame
            input.dispatchEvent(new Event('input'))
            return new Promise(resolve=>requestAnimationFrame(()=>{
                resolve(document.querySelector('canvas').toDataURL('image/png'))
            }))
        }""", frame)
        image = base64.b64decode(data.split(',')[1])
        if args.motion:
            encoder.stdin.write(image)
        else:
            (out / f'{name}-{frame}.png').write_bytes(image)
        if i % 10 == 0:
            print(name, frame, flush=True)
    if args.motion:
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError('Video encoding failed')
    browser.close()

# Retain the actual view and source timings alongside the images.
record = dict(key=key, renderer=renderer, camera=spec['views'][args.view], fps=spec['fps'], frames=list(frames),
              size=[args.width, args.height], cycles=2 if args.motion else 0)
(out / (name + ('' if args.motion else f'-{args.frame}') + '.json')).write_text(json.dumps(record, indent=2))
