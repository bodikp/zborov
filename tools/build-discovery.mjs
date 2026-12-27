import {readFileSync, mkdirSync, writeFileSync, existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {readPairs} from '../research/find.mjs';
import geo from '../places/sk/localities/zborov/geo/source.json' with {type:'json'};
import {families,planting} from '../assets/architecture/catalog.js';
import {byId} from '../packages/world/duklianska.js';
import {sarisById} from '../packages/world/sariska.js';
import {photos,licensePaths} from '../apps/asset-lab/photos.js';
import {species} from '../assets/vegetation/catalog.js';
import {materialPhotos} from './material-photos.mjs';
import {classify,uses} from './discovery/classes.mjs';
import {buildings} from './discovery/footprints.mjs';
import {views} from './discovery/views.mjs';
import {historical,listings,localPhotos,notes,roads,route} from './discovery/evidence.mjs';
import {sources} from './discovery/sources.mjs';

const root=new URL('../',import.meta.url);
const read=path=>readFileSync(new URL(path,root),'utf8');
const two=i=>String(i+1).padStart(2,'0');
const split=s=>s?s.split(' '):[];
const osm=id=>'https://www.openstreetmap.org/way/'+id;
const check=(value,message)=>{if(!value) throw Error(message);return value};
const reserved=new Set([11,38,42,47,56,75]);
const sample='Side view', forward='Road view', photo='Local photo', prior='Address note';
const links=text=>[...text.matchAll(/\[([^\]]+)\]\((https:\/\/[^\s]+?)\)(?=\s|$)/g)].map(([,label,url])=>({label,url}));

// Map pins only. Local linearization of GDAL EPSG:4326 to EPSG:8353 at
// 49.37, 21.31, evaluated in 0.001° steps. Below 3 cm projection error for
// these 78 register points. Camera coordinate uncertainty is much larger.
function pin(viewpoint){
  const [lat,lon]=viewpoint.split(',').map(Number), x=lon-21.31, y=lat-49.37;
  return [Math.round(192.624+72554.063*x+5107.996*y),Math.round(-172.613+3335.215*x-111103.278*y)];
}
function cameras(records,lots) {
  const result=[];
  for(const {id,type,date,links} of records.values()){
    if(type!=='panorama') continue;
    const n=Number(id.slice(3)), {label,url}=links[0];
    const query=new URL(url).searchParams;
    const [role,tags,description,goal]=views[n]??[];
    const status=role?'Reviewed':reserved.has(n)?'Reserved':'Register';
    // Target names are search aids. A camera can be across from the intended
    // building, between two lots, or looking past it. Do not inherit frame tags.
    const match=label.match(/^(.+?) (\d+(?: & \d+)*)$/);
    const street=match?.[1]??(n<6?'Duklianska':label.split('-')[0].trim());
    const targets=match?match[2].split(' & ').map(k=>street+' '+k):[];
    const candidates=lots.filter(lot=>targets.includes(lot.street+' '+lot.number) ||
      (label==='Dom smútku' && lot.id==='51103590'));
    for(const lot of candidates) lot.targets.push(id);
    const studies=[...families,...planting].filter(f=>f.sources.includes(id)).map(f=>f.name);
    result.push({id,label,street,status,studies,point:pin(query.get('viewpoint')),role:role??'',date,url,
      pano:query.get('pano'),heading:query.get('heading'),pitch:query.get('pitch')??'',
      fov:query.get('fov')??'',viewpoint:query.get('viewpoint')??'',targets,
      candidates:candidates.map(lot=>lot.id),tags:split(tags),description:description??'',goal:goal??''});
  }
  return result;
}

function earlierNotes(add,lots,sv){
  const byLot=new Map(lots.map(l=>[l.id,l]));
  for(const [data,prefix,street] of [[byId,'D','Duklianska'],[sarisById,'S','Šarišská']]){
    for(const [way,q] of data){
      const key=prefix+q[0], label=street+' '+q[0];
      if(!(key in notes)) continue;
      const lot=check(byLot.get(way),'Missing lot '+way);
      const matches=sv.filter(v=>v.candidates.includes(way)&&v.id!=='SV-024');
      const id='NOTE-'+key;
      lot.notes.push(id);
      add(id,prior,label,notes[key],q.at(-1).replace(' A red roof is visible in April 2012.',''),{
        date:'2026 study',lot:way,street,credit:matches.length?'Earlier description · links are possible comparison angles':'Earlier description · no matched panorama target',
        links:[{label:'OSM way',url:osm(way)},...matches.map(v=>({label:v.id,url:v.url}))]});
    }
  }
  const old=sv.find(v=>v.id==='SV-024');
  add('NOTE-D27-12','Earlier view',old.label,'red','The earlier note records a red roof in April 2012. Compare with the dark roof in the later study.',{
    links:[{label:old.id,url:old.url}],street:old.street,date:old.date,credit:'Earlier description · Google Street View'});
}

function publishedStudies(add,lots,sv){
  const g7=read('scenes/locations/zborov/street-atlas/2026/sources.md').split('\n');
  const text=g7.filter(s=>/^[1-5]\. \*\*/.test(s)).slice(0,5);
  g7.filter(s=>s.startsWith('| G7-')).forEach((row,i)=>{
    const [,id,label,sources]=row.split('|').map(s=>s.trim());
    check(id==='G7-'+two(i),'G7 order');
    const lot=id==='G7-02'?'51103544':'';
    if(lot)lots.find(l=>l.id===lot).notes.push(id);
    add(id,'Listing study',label,listings[i],text[i].slice(3).replaceAll('**',''),{
      links:links(sources),lot,date:'Capture unknown',credit:'Zborov listing notes · publisher links may expire'});
  });
  const refs=links(read('assets/materials/surface-tiles/evidence.md')).filter(v=>v.url.startsWith('https://www.google.com/maps/'));
  check(refs.length===roads.length,'Street material sources changed');
  refs.forEach(({label,url},i)=>{
    const query=new URL(url).searchParams;
    const v=check(sv.find(t=>t.pano===query.get('pano')),'Missing road panorama '+label);
    const raw=read('assets/materials/surface-tiles/evidence.md').split(']('+url+')')[1].split('.')[0];
    add('EDGE-'+two(i),'Street note',label,roads[i],label+raw+'.',{
      street:v.street,date:v.date,links:[{label:'Street View · '+query.get('heading')+'°',url}],
      credit:'Earlier street study · camera shared with '+v.id+' · different heading'});
  });
}

function comparisons(add,materials){
  const studies={bays:'eaves','farm-1910':'wood farmRange','farm-1950':'earth farmRange',gateway:'gate'};
  for(const [id,r] of Object.entries(materials)){
    add(r.code,'Comparison',r.name,studies[id]??id,r.caption,{
      date:r.date,image:r.file,credit:r.credit,links:[{label:'Photo source',url:r.source},{label:r.license,url:r.terms}]});
  }
  for(const [key,parts] of Object.entries(photos)){
    for(const [part,[file,credit,license,caption,ext='jpg']] of Object.entries(parts)){
      const source='https://commons.wikimedia.org/wiki/File:'+file;
      const terms=license==='Public domain'?source+'#Licensing':'https://creativecommons.org/'+check(licensePaths[license],license);
      add('TREE-'+key+'-'+part,'Comparison',species[key].en+' · '+part,'tree-'+key,caption,{
        image:'photos/'+key+'-'+part+'.'+ext,credit,links:[{label:'Photo source',url:source},{label:license,url:terms}]});
    }
  }
}

// A visual starting point is weaker than a material identification.
const candidates={
  diagonal:'diamond',tile:'beaver pantile',sheet:'seam corrugated',plaster:'smooth render stucco',
  brickPattern:'firedbrick',brick:'handbrick firedbrick',stone:'fieldstone rubble sandstone',
  wood:'sawn planed',blocks:'pavers herringbone two-tone',paved:'slab pavers',cast:'concrete',
  curb:'kerb',sealed:'road new',lines:'paint',loose:'grit gravel shingle',earth:'dirt trampled',
  turf:'grass lawn',tuft:'grass hay',leafFall:'litter',timberFence:'sawn painted'
};

export function discovery(){
  const records=new Map(readPairs().map(({en})=>[en.id,en]));
  const materials=materialPhotos(), classes=classify(materials,species);
  const index=new Map(classes.map(c=>[c.id,c]));
  const lots=buildings(), sv=cameras(records,lots), examples=[], seen=new Set();
  function add(id,kind,label,tags,description,extra={}){
    check(!seen.has(id)&&label&&description&&extra.links?.length,'Invalid example '+id);
    seen.add(id);
    if(extra.image) check(existsSync(new URL('apps/asset-lab/'+extra.image,root)),'Missing '+extra.image);
    const keys=Array.isArray(tags)?tags:split(tags);
    for(const tag of keys)check(index.has(tag),id+' invalid tag '+tag);
    examples.push({id,kind,label,tags:keys,description,...extra});
  }
  for(const v of sv.filter(v=>v.status==='Reviewed')){
    add(v.id,sample,v.label,v.tags,v.description,{role:v.role,point:v.point,goal:v.goal,street:v.street,date:v.date,
      credit:'Google Street View · '+v.heading+'°',links:[{label:'Open Street View',url:v.url}]});
  }
  function photograph(id,kind,tags,description){
    const {links,date,notes}=records.get(id);
    const label=links[0].label, street=kind===forward?label.split(' · ')[0]:'';
    add(id,kind,label,tags,description,{date,street,credit:notes,
      ...(kind===forward?{point:notes.split(' · ').at(-1).split(', ').map(Number)}:{}),
      links:links.map((l,i)=>i?l:{...l,label:kind===forward?'View road photo':'Commons file'})});
  }
  route.forEach(([tags,text],i)=>photograph('PX-'+two(i),forward,'sealed lines '+tags,text));
  localPhotos.forEach(([tags,text],i)=>photograph('ZS-'+two(i),photo,tags,text));
  photograph('SJ-04',photo,'sign','Left board in ZS-19, seen up close. Same object.');
  publishedStudies(add,lots,sv);
  earlierNotes(add,lots,sv);
  for(const [scope,rows] of Object.entries(historical)){
    for(const [id,tags] of Object.entries(rows)){
      const {links,date,notes}=records.get(id);
      add(id,scope==='Local'?'Local archive':'Regional precedent',links[0].label,tags,notes,{date,links});
    }
  }
  comparisons(add,materials);
  for(const c of classes){
    c.try=split(candidates[c.id]);
    for(const k of c.try)check(index.get(k)?.finish,'Missing finish '+k);
    const rows=examples.filter(e=>e.tags.includes(c.id));
    c.examples=rows.map(e=>e.id);
    c.side=rows.filter(e=>e.kind===sample).length;
    c.road=rows.filter(e=>e.kind===forward).length;
    c.local=rows.filter(e=>!['Regional precedent','Comparison'].includes(e.kind)).length;
    c.status=c.side?'Side view':c.road?'Road view':c.local?'Other local':rows.length?'Comparison only':'Find example';
  }
  const map={roads:geo.roads.map(([,type,,,path])=>[type,path]),streams:geo.streams.map(r=>r[2])};
  const streets=Object.entries(Object.groupBy(lots,b=>b.street)).filter(([name])=>name)
    .map(([street,b])=>({
      street,footprints:b.length,
      side:sv.filter(v=>v.street===street&&v.status==='Reviewed').length,
      frontage:sv.filter(v=>v.street===street&&v.role==='Frontage').length,
      road:examples.filter(e=>e.street===street&&e.kind===forward).length,
      reserved:sv.filter(v=>v.street===street&&v.status==='Reserved').map(v=>v.id)
    })).sort((a,b)=>b.footprints-a.footprints);
  return {uses,classes,examples,views:sv,buildings:lots,sources,map,streets,
    attribution:'Footprints © OpenStreetMap contributors, ODbL 1.0. Roof tones and audit derived from Ortofotomozaika SR 2025 © GKÚ Bratislava, NLC, CC BY 4.0.',
    limits:'Each side view describes the frame at its saved heading. Candidates match the register target only. A tag does not identify a property, construction date, species or material chemistry. Prior parameters are estimates, not photographic observations.'};
}

function csv(rows){
  const keys=[...new Set(rows.flatMap(Object.keys))];
  const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';
  const lines=rows.map(row=>keys.map(k=>{
    const v=row[k];
    if(k==='links')return v.map(l=>l.url).join(' | ');
    return Array.isArray(v)?v.join(' '):v;
  }));
  return '\ufeff'+[keys,...lines].map(line=>line.map(quote).join(',')).join('\r\n')+'\r\n';
}

export function buildDiscovery(path=new URL('../dist/',import.meta.url)){
  const result=discovery();
  mkdirSync(path,{recursive:true});
  writeFileSync(new URL('discovery.json',path),JSON.stringify(result)+'\n');
  for(const key of ['classes','examples','views','streets','buildings']){
    const rows=key==='buildings'?result.buildings.map(({ring,...b})=>({...b,url:osm(b.id),attribution:result.attribution})):result[key];
    writeFileSync(new URL('discovery-'+key+'.csv',path),csv(rows));
  }
  console.log('Village survey · '+result.classes.length+' distinctions · '+result.examples.length+' references · '+result.buildings.length+' footprints');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)buildDiscovery();
