"""Assemble Makovica from repository source. Never load code from a media pack."""
import base64, hashlib, json, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
app=root/'apps/visitor'
os.chdir(root)
subprocess.run(['node','tools/check-public.mjs',*(['--visitor'] if '--lab' not in sys.argv else [])],check=True)
out=root/'exports/site-zborov'
lab='--lab' in sys.argv
visit='--check-visit' in sys.argv
baseline='--baseline' in sys.argv
if visit and lab:
    sys.exit('Choose either a visitor check or a Lab build.')
archive=Path(os.environ['ZBOROV_ARCHIVE']).resolve() if not (lab or visit) and os.getenv('ZBOROV_ARCHIVE') else None
if baseline and not archive:sys.exit('Set ZBOROV_ARCHIVE to the matching visitor media pack for --baseline.')
TEXTURES=['carpentryOak.webp', 'carpentryShake.webp', 'carpentryShakeN.webp', 'carpentryTile.webp', 'carpentryTileN.webp', 'cliff.webp', 'cliffn.webp', 'cobblestone_floor_01_diff.webp', 'cobblestone_floor_01_nor_gl.webp', 'grass.webp', 'leaves.webp', 'meadow.webp', 'normal.webp', 'oak.png', 'path.webp', 'plaster.webp', 'plastern.webp', 'sky.webp', 'stones.webp', 'tree0.webp', 'tree1.webp', 'tree2.webp', 'tree3.webp', 'wood_table_001_diff.webp', 'wood_table_001_nor_gl.webp']
def copy(a,b):
    if a.is_symlink() or not a.is_file(): raise ValueError(a.name)
    shutil.copyfile(a,b)
def digest(data):return hashlib.sha256(data).hexdigest()[:12]

def daylight(stage, target):
    # Never attach the old, order-only atlas to modern geometry. A public
    # bake sees only the public assembly. The restricted bake stays local.
    subprocess.run(['node', 'tools/bake-daylight.mjs', stage], cwd=root, check=True)
    recipe = root/'tools/bake-daylight.py'
    blender = os.environ.get('BLENDER', 'blender')
    version = subprocess.check_output([blender, '-v']).splitlines()[0]
    key = hashlib.sha256((stage/'daylight.key').read_bytes()+recipe.read_bytes()+version).hexdigest()
    cache = root/'exports/daylight'/key
    cache.mkdir(parents=True, exist_ok=True)
    atlas = cache/'valley-gi.lut'
    if not atlas.exists():
        subprocess.run([blender, '-b', '--factory-startup', '--python-exit-code', '1',
                        '-P', recipe, '--', stage], cwd=root, check=True)
        (stage/'valley-gi.lut').replace(atlas)
    (stage/'daylight.bin').unlink()
    copy(atlas, target/'valley-gi.lut')
    return target.name+'/valley-gi.lut?v='+digest(atlas.read_bytes())
def add_visits(dest):
    subprocess.run(['node','tools/build-visits.mjs',dest],cwd=root,check=True)

# A baked village lightmap is specific to one geometry revision. When the
# village and street releases differ, use a verified Git build of the village.
# Never take the model or HTML from ZBOROV_ARCHIVE.
if archive and not baseline and os.getenv('ZBOROV_BASE_BUILD'):
    base=Path(os.environ['ZBOROV_BASE_BUILD']).resolve()
    if base==out or archive in base.parents:raise ValueError('Use a separate source build')
    meta=json.loads((base/'revision.json').read_text())
    live=json.loads((archive/'dist/revision.json').read_text())
    if not meta['archive'] or meta['revision']!=live.get('zborovRevision',live['revision']):
        raise ValueError('Expected the archive-matched Zborov source build')
    if digest((base/'model.js').read_bytes())!=meta['model']:raise ValueError('Village bundle changed')
    with tempfile.TemporaryDirectory(dir=root/'node_modules') as tmp:
        dest=Path(tmp)/'output'
        shutil.copytree(base,dest)
        add_visits(dest)
        meta['zborovRevision']=meta['revision']
        meta['revision']=os.environ['REVISION']
        (dest/'revision.json').write_text(json.dumps(meta))
        if out.exists():shutil.rmtree(out)
        shutil.copytree(dest,out)
    sys.exit(0)

with tempfile.TemporaryDirectory(dir=root/'node_modules') as tmp:
    stage=Path(tmp)
    src=stage/'packages/world'
    shutil.copytree(root/'packages/world',src)
    shutil.copytree(root/'packages/renderer',stage/'packages/renderer')
    (stage/'packages/catalogue').mkdir()
    copy(root/'packages/catalogue/registry.js',stage/'packages/catalogue/registry.js')
    shutil.copytree(root/'assets',stage/'assets')
    geography=Path('places/sk/localities/zborov')
    for part in ['geo','terrain']:
        shutil.copytree(root/geography/part,stage/geography/part)
    for name in ['1955/placements.json','2026/ground.json','2026/properties.json','2026/access.json','2026/sidewalks.json']:
        placements=Path('places/sk/localities/zborov/worlds')/name
        (stage/placements).parent.mkdir(parents=True,exist_ok=True)
        copy(root/placements,stage/placements)
    # Zborov's renderer has a castle layer and two settlement networks.
    # Resolve the place first so a second town's era can never bleed into it.
    plan=json.loads(subprocess.check_output(['node','tools/visitor-plan.mjs','sk.zborov']))
    for walk in plan['walks']:
        key=geography/'worlds'/str(walk['year'])/'parts/river-walk/part.json'
        (stage/key).parent.mkdir(parents=True,exist_ok=True)
        (stage/key).write_text(json.dumps({'views':[{'path':walk.pop('path')}]}))
    (src/'visit-plan.json').write_text(json.dumps(plan))
    os.chdir(src)
    for name in ['app.js','input.js','history.js','ui.html']:copy(app/name,src/name)
    shutil.copytree(app/'language',src/'language')
    assets={}
    for name in ['ground','relief','valley']:
        raw=subprocess.check_output(['node','--input-type=module','-e',f"import {{elevation}} from './terrain.mjs';process.stdout.write(elevation('{name}'))"])
        assets[name+'.bin']='data:application/octet-stream;base64,'+base64.b64encode(raw).decode()
    dest=stage/'output'
    dest.mkdir()
    stops=[]
    if archive:
        # The archive supplies data only. Both support pages are built locally.
        copy(app/'atlas.html',dest/'atlas.html')
        media=archive/'dist/media'
        (dest/'media').mkdir()
        copy(app/'atlas.js',dest/'media/atlas.js')
        copy(src/'geo/samples.js',dest/'media/samples.js')
        for p in media.rglob('*'):
            if p.is_dir() or p.suffix=='.js' or p.name=='valley-gi.lut':continue
            target=dest/'media'/p.relative_to(media)
            target.parent.mkdir(parents=True,exist_ok=True)
            if p.suffix not in ('.webp','.jpg','.jpeg','.png','.lut','.ttf','.woff','.json','.svg','.avif'):raise ValueError(p.name)
            copy(p,target)
            if p.parent!=media:continue
            assets[p.name]='media/'+p.name+('?v='+digest(p.read_bytes()) if p.suffix=='.lut' else '')
        stops=[r['stop'] for r in json.loads((media/'compare.json').read_text())]
        data=archive/'src'
        for k in ['cloud.bin','landcover.bin','surface.bin']:
            assets[k]='data:application/octet-stream;base64,'+base64.b64encode((data/'data'/k).read_bytes()).decode()
        for k in ['route','plates','approaches','street','sarisViews','district','faces','geo/cemetery']:
            copy(data/(k+'.json'),src/(k+'.json'))
            if k=='district':copy(data/'district.json',stage/geography/'geo/district.json')
        for k in ['streetUI','streetAtlas','villageStops']:copy(app/(k+'.js'),src/(k+'.js'))
        copy(app/'furniture.js',src/'geo/gardens.js')
        Path('cameraData.js').write_text("import fortPhotos from './route.json';import villagePhotos from './plates.json';export {fortPhotos,villagePhotos}")
        for p in data.glob('LICENSE*'):copy(p,src/p.name)
        copy(data/'language/credits.json',src/'language/credits.json')
    else:
        for k in ['cloud','surface','landcover']:assets[k+'.bin']=','
        for k in TEXTURES:assets[k]=None
        # All eras can use the public panorama when the archive is absent.
        assets['sky.webp']='street/sky.jpg'
        Path('faces.json').write_text('[]')
        Path('language/credits.json').write_text('{}')
        copy(root/'places/sk/localities/zborov/survey.md',src/'LICENSE-sources')
        copy(root/'node_modules/three/LICENSE',src/'LICENSE-three')
        with open('villageStops.js','a') as f:f.write('\nexport const atlasStart=Infinity,memorialStart=Infinity;')
        copy(app/'no-media.js',src/'streetUI.js')
        Path('streetAtlas.js').write_text("export {openAtlas} from './streetUI.js'")
    subprocess.run(['node',root/'tools/build-street.mjs',root/'dist/street' if lab else dest/'street'],cwd=root,check=True)
    # Use the same public lighting policy in the Lab and the media-free visitor.
    # A portable development build can opt out or run without Blender.
    bake = os.getenv('ZBOROV_DAYLIGHT', 'auto')
    if archive or '--bake-daylight' in sys.argv or bake=='1' or (
            bake=='auto' and shutil.which(os.environ.get('BLENDER','blender'))):
        assets['valley-gi.lut']=daylight(stage,root/'dist/street' if lab else dest/('media' if archive else 'street'))
    else:
        print('Using live village daylight. Set ZBOROV_DAYLIGHT=1 with Blender to bake.')
    # Lab and visitor compile the same engine. No archive, media, visitor
    # HTML or external build-time source may enter the public Lab target.
    if lab:
        for entry,mode in [('inspection.js','iife'),('compare-zborov.js','esm')]:
            copy(root/'apps/asset-lab'/entry,src/entry)
            js=subprocess.check_output([root/'node_modules/.bin/esbuild',entry,'--bundle','--minify','--format='+mode,'--target=es2020','--legal-comments=none'])
            (root/'dist'/entry).write_bytes(b'const assets='+json.dumps(assets).encode()+b';\n'+js)
        sys.exit(0)
    sys.path.insert(0,str(src))
    from language.build_locale import localized
    if archive:(dest/'compare.html').write_text(localized((app/'compare.html').read_text()))
    page=localized(Path('ui.html').read_text().replace('%%STOPS%%',json.dumps(stops)).replace('%%STILLS%%',Path('language/stills.js').read_text() if archive else ''),model=True)
    if not archive:
        page=page.replace('</head>','<style>#compare,#studyLandmark,#zImage,#menuGallery,#menuAtlas,#openAtlas,#sarArea,#doorArea,#streetAlbum,#studioOpen,#faceList,a[href*="atlas.html"],a[href*="compare.html"],a[href^="media/"]{display:none!important}</style></head>')
        page=page.replace('src:url(media/display.woff)','src:local(Georgia)').replace('src:url(media/sans.ttf)','src:local(Arial)')
        page=page.replace('url(media/pol89.jpg) center/cover','none').replace('src="media/plan.jpg"','hidden')
        page=re.sub(r'<link rel="preload" href="media/[^"]+"[^>]*>', '', page)
    js=subprocess.check_output([root/'node_modules/.bin/esbuild','app.js','--bundle','--minify','--format=iife','--target=es2020','--legal-comments=none'])
    bundle=b'const assets='+json.dumps(assets).encode()+b';\n'+js
    (dest/'model.js').write_bytes(bundle)
    (dest/'index.html').write_text(page.replace('src="model.js"',f'src="model.js?v={digest(bundle)}"'))
    add_visits(dest)
    (dest/'revision.json').write_text(json.dumps(dict(revision=os.getenv('REVISION','local'),archive=bool(archive),model=digest(bundle))))
    os.chdir(root)
    # Exercise the visitor independently of any Lab output. Never overwrite a visitor export.
    if visit:
        subprocess.run(['node','tools/check-immersive.mjs',stage,'--public'],check=True)
        subprocess.run([sys.executable,'tools/check-replay.py','--local',dest],check=True)
        subprocess.run(['node','tools/check-views.mjs','--visitor',dest],check=True)
        sys.exit(0)
    if archive:
        subprocess.run(['node','tools/check-immersive.mjs',stage],check=True)
    if baseline:
        # Capture from this exact staged engine, map and archive. No release
        # files, old visitor exports or public Lab bundles are modified.
        subprocess.run(['node','tools/check-village-light.mjs',stage,*sys.argv[1:]],check=True)
        sys.exit(0)
    if out.exists():shutil.rmtree(out)
    shutil.copytree(dest,out)
    print('Built',out,'with archive' if archive else 'media-free')
