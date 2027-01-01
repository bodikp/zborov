// G21 and G22. No network, image files, camera fitting or runtime assignments.
import screening from '../../places/sk/localities/zborov/evidence/surveys/zborov/screening.json' with {type:'json'};
import road from '../../places/sk/localities/zborov/evidence/surveys/zborov/road.json' with {type:'json'};
import local from '../../places/sk/localities/zborov/evidence/surveys/zborov/local.json' with {type:'json'};
import {families, planting} from '../../assets/architecture/catalog.js';
import {photos} from '../../apps/asset-lab/photos.js';
import {species} from '../../assets/vegetation/catalog.js';
import {materialPhotos} from '../material-photos.mjs';
import {localPhotos} from './evidence.mjs';
import {classify} from './classes.mjs';
import {requirements} from './requirements.mjs';

const materials = materialPhotos();
const classes = classify(materials, species);
const known = new Set(classes.map(c=>c.id));
const candidates = {
  House:new Set(families.filter(f=>f.kind==='house' && f.year===2026).map(f=>f.id)),
  Material:new Set(classes.filter(c=>c.finish).map(c=>c.id)),
  Asset:new Set()
};
const modern = ['Form','Detail','Setting'];
const check = (ok,msg) => { if (!ok) throw Error(msg); };
const distinct = a => new Set(a).size;
const sameSource = (a,b) => {
  const clean = s => decodeURIComponent(s).normalize().replaceAll('_',' ');
  return clean(a)===clean(b);
};

export function checkSources(ids, records) {
  for (const {en} of records) {
    if (!['image','gallery','plan','panorama'].includes(en.type)) continue;
    const item = ids.get(en.id);
    check(item,'Missing research photo '+en.id);
    const links = [item.sourceUrl,item.imageUrl,...(item.references||[]).map(r=>r.url)];
    check(en.links.some(l=>links.includes(l.url)),'Changed research photo '+en.id);
  }
  const documents = new Set(records.filter(({en})=>['article','pdf'].includes(en.type)).map(({en})=>en.id));
  for (const study of [...families,...planting]) {
    for (const id of study.sources)
      check(ids.has(id)||documents.has(id),'Missing architecture source '+id);
  }
}

// Validate after alias/crop resolution. The older viewer register stays intact.
// Prefixes are ambiguous. SV-02 is a regional museum album on SME.
export function excluded(row, ids) {
  for (let r=row; r; r=r.cropOf && ids.get(r.cropOf)) {
    if (r.collection==='streetview' || /google street view/i.test(r.source)) return true;
    for (const link of [r.sourceUrl,r.imageUrl,r.thumbnailUrl,...(r.references||[]).map(ref=>ref.url)]) {
      if (!link) continue;
      const url = new URL(link);
      if (url.searchParams.get('map_action')==='pano' || url.hostname==='maps.app.goo.gl' ||
          /(^|\.)google\.[a-z.]+$/.test(url.hostname) && url.pathname.startsWith('/maps') ||
          /(^|\.)maps\.google\./.test(url.hostname) || /streetview/i.test(url.hostname+url.pathname)) return true;
    }
  }
  return false;
}

export function reviewInventory(rows) {
  const ids = new Map(rows.flatMap(r=>[r.id,...r.aliases||[]].map(id=>[id,r])));
  const reviewed = new Map();
  for (const row of rows) if (excluded(row,ids)) reviewed.set(row,{use:'Excluded',periods:[]});
  function add(id,review) {
    const row = ids.get(id);
    check(row && row.id===id, 'Expected canonical inventory ID '+id);
    check(!reviewed.has(row), 'Repeated or excluded review '+id);
    reviewed.set(row,review);
  }
  for (const [category,items] of Object.entries(screening)) {
    for (const id of items) {
      const use = category==='index' ? 'Index' : category==='unavailable' ? 'Unavailable' : 'Context';
      if (use==='Context') check(ids.get(id)?.collection===category,'Wrong screening collection '+id);
      if (use==='Index') check(ids.get(id)?.tags?.includes('gallery'),'Expected gallery '+id);
      add(id,{use,periods:[]});
    }
  }
  function observe(id,{use,group,tags,note,periods=[2026]}) {
    const keys = tags.split(' ');
    check([...modern,'History','Comparison'].includes(use) && group && note,'Incomplete observation '+id);
    check(distinct(keys)===keys.length && keys.every(k=>known.has(k)),'Unknown or repeated class '+id);
    check(periods.every(p=>[1910,1955,2026].includes(p)) && distinct(periods)===periods.length &&
      (!modern.includes(use)||periods.includes(2026)) && (use!=='History'||!periods.includes(2026)),
      'Invalid model period '+id);
    add(id,{use,periods,group,tags:keys,note});
  }
  for (const entries of [road,local])
    for (const [list,entry] of Object.entries(entries))
      for (const id of list.split(' ')) observe(id,entry);
  localPhotos.forEach(([tags,note],i)=>{
    const id='ZS-'+String(i+1).padStart(2,'0');
    const group = ({2:'ZS-01',8:'ZS-07',18:'village-signs',19:'village-signs'})[i+1]||id;
    const use = [9,14].includes(i+1)?'Form':[6,7,8,15,16,20].includes(i+1)?'Setting':'Detail';
    observe(id,{use,group,tags,note});
  });
  function compare(code,url,tags,periods=[]) {
    const row = ids.get(code);
    check(row && sameSource(row.sourceUrl,url),'Missing or changed comparison '+code);
    observe(row.id,{use:'Comparison',group:row.id,tags,note:row.notes || row.title,periods});
  }
  const legacy = {bays:'eaves','farm-1910':'wood farmRange','farm-1950':'earth farmRange',gateway:'gate'};
  for (const [id,item] of Object.entries(materials)) {
    const periods = id==='farm-1910'?[1910]:id==='farm-1950'?[1955]:[];
    compare(item.code,item.source,legacy[id]||id,periods);
  }
  for (const [tree,parts] of Object.entries(photos))
    for (const [part,[file]] of Object.entries(parts))
      compare('TREE-'+tree+'-'+part,'https://commons.wikimedia.org/wiki/File:'+file,'tree-'+tree);
  // Unseen additions are deliberately outside the screened set.
  return rows.map(r=>({...r,review:reviewed.get(r) || {use:'Pending',periods:[]}}));
}

export function buildPlan(rows, items=requirements) {
  const ids = new Map(rows.flatMap(r=>[r.id,...r.aliases||[]].map(id=>[id,r])));
  const eligible = r=>modern.includes(r.review.use) && r.review.periods.includes(2026) && !excluded(r,ids);
  check(distinct(items.map(p=>p.id))===items.length,'Duplicate requirement');
  for (const p of items) {
    check(Object.hasOwn(candidates,p.kind) && p.candidates.every(id=>candidates[p.kind].has(id)),
      'Unknown reuse candidate '+p.id);
    check(p.inputs && p.check && p.name && ['New','Extend','Reuse','Test'].includes(p.action),
      'Incomplete requirement '+p.id);
    const examples=p.exampleIds.map(id=>{
      const row=ids.get(id);
      check(row && id===row.id && eligible(row),'Ineligible 2026 example '+id);
      return row;
    });
    check(distinct(examples)===examples.length && distinct(examples.map(r=>r.review.group))>=2,
      'Need two distinct view groups for '+p.id);
    if (p.kind==='House') check(examples.some(r=>r.review.use==='Form'),'Missing house form '+p.id);
  }
  const counts = Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r.review.use)).map(([k,v])=>[k,v.length]));
  const refs = new Set(items.flatMap(p=>p.exampleIds));
  const examples = Object.fromEntries([...refs].map(id=>{
    const {title,date,review,source,thumbnailUrl,license,credit} = ids.get(id);
    return [id,{title,date,source,thumbnailUrl,license,credit,...review}];
  }));
  const forms = rows.filter(r=>r.review.use==='Form');
  const groups = distinct(forms.map(r=>r.review.group));
  const screened = rows.filter(r=>!['Pending','Index','Unavailable','Excluded'].includes(r.review.use)).length;
  return {period:2026, counts, screened, groups, examples, items,
    classes:classes.map(({id,label,section,family})=>({id,label,section,family,
      examples:rows.filter(r=>r.review.tags?.includes(id)).map(r=>r.id)}))};
}
