"""Build catalogue covers with the visitor renderer, checking each walking station."""
import hashlib, json, os, sys, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from functools import partial

root = Path('exports/slovakia')
site = json.loads((root/'site.json').read_text())
spec = site['capture']
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    for w in site['worlds']:
        key = w['id']
        if sys.argv[1:] and key not in sys.argv[1:]: continue
        page = browser.new_page(viewport={k:spec[k] for k in ('width','height')},device_scale_factor=1)
        page.on('pageerror',lambda e: print(str(e)[:300]))
        page.on('console',lambda m: print(m.text[:300]) if m.type=='error' else None)
        page.on('response',lambda r: print(r.status,r.url) if r.status>=400 else None)
        print(key,flush=True)
        page.goto(f"{base}?world={key}&era={w['era']}&capture&profile={spec['profile']}#{w['cover']}")
        page.wait_for_function('window.capture || document.querySelector("[role=alert]")',timeout=360000)
        if page.evaluate('!!window.capture'):
            page.wait_for_timeout(1800)
            data = page.evaluate('({clearance:capture.clearance(),shot:capture.shot,stats:capture.stats(),blocked:capture.check()})')
            print(data,flush=True)
            assert all(r['min'] is not None and r['min']>2 for r in data['clearance']), data
            assert data['stats']['buffer']==[spec['width'],spec['height']]
            assert not data['blocked'] and not data['stats']['issue']
            img = page.screenshot(type='jpeg',quality=90,timeout=360000)
            (root/(key+'.jpg')).write_bytes(img)
            (root/(key+'.json')).write_text(json.dumps(dict(data,revision=site['revision'],camera=w['cover'],settings=spec,sha256=hashlib.sha256(img).hexdigest())))
            # Street checks use the same built visitor, outside the publication.
            if folder := os.getenv('EXPLORE_STREETS'):
                out = Path(folder)
                out.mkdir(exist_ok=True,parents=True)
                for station in dict.fromkeys([w['start'],*(w['landmarks'] if os.getenv('EXPLORE_LANDMARKS') else [])]):
                    page.evaluate('id=>capture.visit(id)',station)
                    page.wait_for_timeout(2400)
                    page.screenshot(path=str(out/f'{key}-{station}.jpg'),quality=92,timeout=360000)
                    stats = page.evaluate('capture.stats()')
                    print(key,station,stats,flush=True)
                    assert not stats['issue']
        else:
            raise RuntimeError('Capture failed for '+key)
        page.close()
    browser.close()
