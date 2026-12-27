"""Shared navigation and Slovak/English interface for the 3D and comparison routes."""
from pathlib import Path
import html,json
base=Path('language')
def read(name):return (base/name).read_text()
def data(x):return json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def localized(page,model=False):
    menu=read('menu.html')
    if model:
        places='''<button id="district" data-icon="map">Village</button>
        <button id="menuMap" data-icon="home">Map and viewpoints</button>
        <button id="menuAtlas" data-icon="map">Village atlas</button>
        <a href="?example=yard#2026/lab-yard">Lab yard · fictional / modelový dvor</a>'''
        tools='''<button id="menuGallery" data-icon="split">Photo comparisons</button>
        <button id="layers" data-icon="tune">Layers and lighting</button>
        <button id="info" data-icon="info">About this model</button>'''
        project=[p for p in sorted(Path('.').glob('LICENSE*')) if p.stem in ('LICENSE-1680','LICENSE-sources','LICENSE-reference','LICENSE-village')]
        third=[p for p in sorted(Path('.').glob('LICENSE*')) if p not in project]
        original='\n'.join(p.read_text() for p in project)
        glossary=json.loads(read('credits.json'))
        translated='\n'.join(glossary.get(line,line) for line in original.splitlines())
        creditblock='<pre id="projectCredits"></pre><script id="creditText" type="application/json">'+data(dict(en=original,sk=translated))+'</script><pre translate="no" lang="en">'+html.escape('\n'.join(p.read_text()for p in third))+'</pre>'
        page=page.replace('<pre>%%CREDITS%%</pre>',creditblock)
    else:
        places='''<a href="./#2026/village-3">Zborov in 2026</a><a href="./#2026/atlas">Street atlas</a><a href="./#1680/0">Historic castle</a>'''
        tools='''<a href="#2">Duklianska 27</a><a href="#35">Šarišská 249/9</a><a href="#93">Municipal photos</a><a href="#96">21 street plans</a>'''
    places+='<a href="./#2026/village-189">Cemetery</a><a href="atlas.html">Geometry review</a>'
    menu=menu.replace('%%PLACES%%',places).replace('%%TOOLS%%',tools).replace('%%SECTION%%','View and tools' if model else 'Gallery and sources')
    toggle='<button id="worldToggle" aria-label="Open menu" aria-expanded="false" aria-haspopup="dialog" aria-controls="worldMenu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>'
    js=read('format.js')+'\n'+read('runtime.js').replace('%%DICTIONARY%%',data(json.loads(read('sk.json'))))
    return page.replace('lang="en"','lang="sk"',1).replace('%%MENU_BUTTON%%',toggle).replace('</head>','<style>'+read('menu.css')+'</style></head>').replace('</body>',menu+'<script>'+js+'</script></body>')
