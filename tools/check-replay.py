"""Compare the two real built entry points in Chromium, with no archive."""
import json
import shutil
import sys
from playwright.sync_api import sync_playwright

lab, visitor = sys.argv[1:] or ['http://127.0.0.1:4198/', 'http://127.0.0.1:4199/']
results = []
with sync_playwright() as playwright:
    for url in [lab + 'production.html', visitor]:
        browser = playwright.chromium.launch(executable_path=shutil.which('chromium'),
            args=['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        page = browser.new_page(viewport={'width': 960, 'height': 720})
        page.on('pageerror', lambda error: print(error.stack[:800], flush=True))
        page.on('console',lambda msg:print(msg.text[:250],flush=True) if msg.type=='error' else None)
        page.goto(url+'?lite=1&replay=routes',wait_until='domcontentloaded',timeout=120000)
        data = json.loads(page.locator('#routeReplay').text_content(timeout=150000))
        browser.close()
        results.append(data)
        print(url, data['profile'], flush=True)
        for before,after in zip(data['frames'][::2],data['frames'][1::2]):
            print(before['route'],before['meshes'],before['instances'],before['eye'],after['eye'],flush=True)
            assert before['walking'] == (before['route']=='crossing')
            assert before['eye']!=after['eye'] and before['rotation']!=after['rotation']
            assert before['meshes'] and before['triangles'] and before['lens']==after['lens']
assert results[0]==results[1], 'Camera, lens, geometry or quality changed between builds'
print('Both routes agree.')
