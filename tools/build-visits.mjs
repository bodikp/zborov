// The release list chooses what to publish. World records supply the actual
// entry points. Only the selected script, labels and links reach the browser.
import {copyChurchPanels} from './lab-files.mjs';
import {build} from 'esbuild';
import {access,readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {resolveWorld} from './reconstruction.mjs';
import {visitorPlan} from './visitor-plan.mjs';

const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const read=file=>readFile(file,'utf8');
const template=await read('apps/visitor/street.html');

export function catalogue(rows,resolve=resolveWorld){
  const seen=new Set();
  if(rows.filter(row=>row.home).length!==1)throw Error('Expected one home visit');
  return rows.map(row=>{
    const slug=row.place.split('.').at(-1);
    if(!/^[a-z][a-z0-9-]*$/.test(slug)||seen.has(slug)||!row.name||!row.eras.length)
      throw Error('Invalid or duplicate visitor place '+row.place);
    seen.add(slug);
    if(new Set(row.eras.map(String)).size!==row.eras.length)throw Error('Duplicate era '+row.place);
    const versions=row.eras.map(year=>{
      const key=row.place+'@'+year;
      const {defaults,era}=resolve(key);
      if(!/^\d{4}$/.test(year)||Number(era)!==year||!defaults.visitor)throw Error('Invalid visitor entry '+key);
      return {year,entry:defaults.visitor,button:defaults.button};
    });
    if(!row.home&&(!row.source||!row.credit||!row.route))throw Error('Missing street credits or route '+row.place);
    const start=row.start??versions.at(-1).year;
    if(!versions.some(v=>v.year===start))throw Error('Unknown starting era '+row.place);
    for(const v of versions){
      v.file=slug+'-visit'+(v.year===start?'':'-'+v.year);
      v.href=row.home?'./':v.file+'.html';
    }
    return {...row,versions,href:versions.find(v=>v.year===start).href};
  });
}

export function picker(places,current,active){
  const options=places.map(p=>'<option value="'+p.href+'"'+(p===current?' selected':'')+'>'+escape(p.name)+'</option>');
  const buttons=current.versions.map(v=>{
    const attrs=current.home?'id="'+escape(v.button)+'"':v===active?
      'class="selected" aria-pressed="true" disabled':'aria-pressed="false" data-href="'+v.href+'"';
    return '<button '+attrs+'>'+v.year+'</button>';
  });
  return '<div id="visitPicker"><select translate="no" id="visitPlace" aria-label="Place">'+options.join('')+
    '</select><div id="era" role="group" aria-label="Era">'+buttons.join('')+'</div></div><script defer src="place.js"></script>';
}

export async function streetPage(out,row,version,controls){
  const {file,entry,year}=version;
  await mkdir(out,{recursive:true});
  const {metafile}=await build({metafile:true,stdin:{contents:`import {streetVisit} from './apps/visitor/street-visit.js';
    import {visit} from './${entry}'; streetVisit(visit);`,resolveDir:process.cwd()},bundle:true,minify:true,format:'iife',target:'es2020',outfile:join(out,file+'.js')});
  for(const file of Object.keys(metafile.inputs))
    if(/^(scenes|apps\/asset-lab|dist)\//.test(file))throw Error('Lab dependency in '+entry+': '+file);
  if(metafile.inputs['packages/renderer/tree-layer.js']){
    // A standalone visit needs the same complete set as the village.
    const {treeMaps}=await import('./tree-maps.mjs');
    const {streetSpecies}=await import('./orchard-maps.mjs');
    const dir=join(out,'street');
    const maps=['bark','blade','crown','medium-crown','large-crown'];
    const files=streetSpecies.flatMap(kind=>maps.map(map=>join(dir,kind+'-'+map+'.webp')));
    const complete=await Promise.all(files.map(file=>access(file))).then(()=>true,()=>false);
    if(!complete)await treeMaps(dir);
  }
  const fields={
    NAME:escape(row.name),ROUTE:escape(row.route),YEAR:year,SCRIPT:file+'.js',
    CREDIT:escape(row.credit),SOURCE:escape(row.source),
    STYLE:controls?'<link rel="stylesheet" href="place.css">':'',
    PICKER:controls||'<div><strong>'+escape(row.name)+'</strong><small>'+escape(row.route.toUpperCase())+' · '+year+'</small></div>',
    OVERVIEW:row.overview?'<button id="overview"></button>':'',
    BACK:controls?'href="./" data-home hidden':'href="'+escape(row.back)+'"'
  };
  await writeFile(join(out,file+'.html'),template.replace(/%%([A-Z]+)%%/g,(_,name)=>fields[name]));
}

export async function buildVisits(out,rows){
  rows??=JSON.parse(await read('apps/visitor/places.json'));
  const places=catalogue(rows);
  const home=places.find(p=>p.home);
  const {eras}=visitorPlan(home.place);
  if(eras.length!==home.versions.length||!eras.every(e=>home.versions.some(v=>v.button===e.button&&v.year===e.year)))
    throw Error('The home engine requires its complete set of era controls');
  const path=join(out,'index.html');
  const html=await read(path);
  // Previous archive-matched builds have the era buttons in the nav.
  const brand='<div class="brand">';
  const legacy=/<div id="era" class="pill">[^]*?<\/div>/;
  const slot='<!--visit-picker-->';
  // A fresh archive-matched source build may already have this picker.
  // Reuse its slot only if the entire generated control matches.
  const ready=html.replace(picker(places,home),slot);
  const page=ready.includes(slot)?ready:ready.replace(legacy,'').replace(brand,brand+slot);
  if(!page.includes(slot)||page.includes('id="visitPlace"'))throw Error('Missing home navigation slot');
  copyChurchPanels(out);
  await mkdir(join(out,'assets/scenes'),{recursive:true});
  await copyFile('assets/scenes/kloofendal-sky.webp',join(out,'assets/scenes/kloofendal-sky.webp'));
  for(const file of ['place.js','place.css'])await copyFile('apps/visitor/'+file,join(out,file));
  for(const p of places.filter(p=>!p.home)){
    for(const v of p.versions)await streetPage(out,p,v,picker(places,p,v));
  }
  const css='<link rel="stylesheet" href="place.css">';
  await writeFile(path,(page.includes(css)?page:page.replace('</head>',css+'</head>'))
    .replace(slot,()=>picker(places,home)));
}

if(process.argv[1]===fileURLToPath(import.meta.url))await buildVisits(process.argv[2]);
