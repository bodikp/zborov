"""Build complete-frame visitor comparisons and record the exact inputs."""
from pathlib import Path
import hashlib
import json
import math
import sys

from PIL import Image, ImageDraw, ImageFont, ImageOps

root = Path('places/sk')
study = root/'church-finishes'
models, refs, output = map(Path, sys.argv[1:4])
output.mkdir(parents=True, exist_ok=True)
sites = {
    'kosice': ('Košice   /   St Elisabeth', 'ke-elisabeth/2026/accuracy/walk/manifest.json', 'KE-WM-11083245'),
    'presov': ('Prešov   /   St Nicholas', 'mikulas/2026/accuracy/route/visit/manifest.json', 'E11'),
    'zborov': ('Zborov   /   St Margaret', 'margaret/2026/accuracy/sculpture/evidence.json', 'LM-MARG-06')
}
width, side, gap = 1680, 524, 20
left = (width-3*side-2*gap)//2
ink, muted, blue = '#172b38', '#496577', '#116c6e'


def text_font(size, bold=False):
    return ImageFont.truetype('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf', size)


def sha(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def check_views(site, plan, job):
    if job['site'] != site or job['neutral'] != plan['neutral'] or job['views'].keys() != plan['views'].keys():
        raise ValueError('Unexpected station set for '+site)
    # Zborov is exported in building coordinates. Recover the one shared
    # horizontal rotation and translation from the first eye and sightline.
    # This still catches an independent framing change at any other station.
    if site == 'zborov':
        key = next(iter(plan['views']))
        def basis(record):
            camera = record['views'][key]['camera']
            x, y, z = camera['eye']
            u, _, v = camera['target']
            return x, y, z, math.atan2(v-z, u-x)
        x, y, z, a = basis(plan)
        u, v, w, b = basis(job)
        c, s = math.cos(b-a), math.sin(b-a)

    for key, expected in plan['views'].items():
        row = job['views'][key]
        camera = row['camera']
        if any(row[k] != expected[k] for k in ('roles', 'inside', 'inspection')):
            raise ValueError('Changed station roles for '+key)
        wanted = expected['camera']
        if camera.keys() != wanted.keys():
            raise ValueError('Changed camera fields for '+key)
        for name, value in wanted.items():
            if site == 'zborov' and name in ('eye', 'target'):
                dx, dy, dz = value[0]-x, value[1]-y, value[2]-z
                point = [u+c*dx-s*dz, v+dy, w+s*dx+c*dz]
                if math.dist(camera[name], point) < 1e-6:
                    continue
            elif camera[name] == value:
                continue
            raise ValueError('Changed '+name+' for '+key)


def source(site, key, record):
    url = record.get('sourceUrl') or record['source']
    terms = record.get('license') or record['rights']
    permitted = bool(record.get('published') or (site == 'zborov' and terms == 'CC BY 3.0'))
    licence = record.get('licenseUrl')
    if terms.startswith('CC') and not licence:
        code = 'by-sa' if 'SA' in terms else 'by'
        licence = 'https://creativecommons.org/licenses/' + code + '/' + terms[-3:] + '/'
    photo = refs/(key+'.jpg')
    if (permitted or photo.exists()) and sha(photo) != record['photoSha256']:
        raise ValueError('Not the expected original '+key)
    return dict(author=record['credit'], date=record.get('date'), url=url, licence=terms,
                terms=licence, included=permitted, sha256=record['photoSha256'])


def sheet(site, title, inside, rows, photos):
    label = 'Interior' if inside else 'Exterior and entrance'
    page = Image.new('RGB', (width, 156+len(rows)*599+58), '#faf9f6')
    draw = ImageDraw.Draw(page)
    draw.text((left, 22), title, font=text_font(37, True), fill=ink)
    draw.text((width-left, 32), label, font=text_font(25), fill=blue, anchor='ra')
    draw.line((left, 93, width-left, 93), fill='#9eadaa', width=2)
    for c, name in enumerate(('Source photograph', 'WebGL', 'Blender Cycles')):
        draw.text((left+(side+gap)*c, 108), name, font=text_font(23, True), fill=muted)
    for i, (key, info) in enumerate(rows.items()):
        y = 156+i*599
        src = info['photo']
        record = photos.get(src)
        tag = 'Free inspection' if src is None else 'Lower sun' if key.endswith('-late') else 'Photo station'
        draw.text((left,y), key, font=text_font(23, True), fill=blue)
        draw.text((left+side+gap, y), tag, font=text_font(21), fill=muted)
        if record and record['included']:
            credit = record['author']+'   ·   '+record['licence']
            draw.text((width-left, y+4), credit, font=text_font(17), fill=muted, anchor='ra')
        for c, engine in enumerate((None, 'webgl', 'cycles')):
            x, top = left+(side+gap)*c, y+39
            draw.rectangle((x,top,x+side-1,top+side-1), fill='#e8ebe9')
            if engine is None and (not record or not record['included']):
                note = 'No corresponding photograph' if not record else 'Obec Zborov   ·   Link in sources'
                draw.text((x+side//2, top+side//2), note, font=text_font(21), fill=muted, anchor='mm')
                continue
            path = models/site/(key+'-'+engine+'.png') if engine else refs/(src+'.jpg')
            with Image.open(path) as raw:
                img = ImageOps.exif_transpose(raw).convert('RGB')
            if engine:
                if list(img.size) != info['pixels']:
                    raise ValueError('Incorrect frame size '+str(path))
                info[engine] = sha(path)
            img.thumbnail((side,side), Image.Resampling.LANCZOS)
            page.paste(img, (x+(side-img.width)//2,top+(side-img.height)//2))
    draw.text((left,page.height-56), 'All frames shown in full. Lower sun repeats the model camera with the same reference photo.',
              font=text_font(19), fill=muted)
    page.save(output/(site+('-inside' if inside else '-outside')+'.webp'), quality=90, method=4)


ledger = {}
for site, (title, source_path, late) in sites.items():
    folder = models/site
    sources = json.loads((root/'localities'/site/'landmarks'/source_path).read_text())['sources']
    job = json.loads((folder/'scene.json').read_text())
    plan = json.loads((study/(site+'.json')).read_text())
    check_views(site, plan, job)
    if sha(folder/'church.bin') != job['geometry']:
        raise ValueError('Unexpected geometry for '+site)
    photos, frames = {}, {}
    for key, row in job['views'].items():
        if not row['inspection']:
            photos[key] = source(site, key, sources[key])
        frames[key] = dict(photo=None if row['inspection'] else key,
                           inside=row['inside'], pixels=[row['width'], row['height']])
    frames[late+'-late'] = frames[late].copy()
    for inside in (False, True):
        sheet(site, title, inside, {k:v for k, v in frames.items() if v['inside'] == inside}, photos)
    ledger[site] = dict(mesh=job['geometry'], scene=sha(folder/'scene.json'), viewer=sha(folder/'view.js'),
                        sources=photos, frames=frames)
(output/'manifest.json').write_text(json.dumps(ledger, ensure_ascii=False, indent=2)+'\n')
