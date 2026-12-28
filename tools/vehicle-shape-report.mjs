// Supply one or more folders from vehicle-shape.mjs covering the whole fleet.
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {keys} from '../assets/vehicles/types.js';
const [output,...folders]=process.argv.slice(2);
const read=file=>readFileSync(file,'utf8');
const json=file=>JSON.parse(read(file));
const base='evidence/collections/';
const sources=new Map(['transport','living-streets'].flatMap(k=>json(base+k+'/sources.json').sources.map(s=>[s.id,s])));
const records=read(base+'living-streets/vehicle-shapes.md').split('## Comparing')[0].split('\n').filter(s=>s.startsWith('| ')).slice(2);
const images=new Map(folders.flatMap(dir=>json(join(dir,'index.json')).map(r=>[r.key,{...r,dir}])));
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const tally=new Map(),seen=new Set();
const cards=records.map(row=>{
  const [,key,status,group,question]=row.split('|').map(v=>v.trim());
  if(!keys.includes(key)||seen.has(key))throw Error('Unexpected vehicle '+key);
  seen.add(key);
  tally.set(status,1+(tally.get(status)??0));
  const {name,dims,dir}=images.get(key);
  const register=json('assets/object/vehicle/'+key+'/evidence.json');
  const links=group==='—'?'':group.split(' ').map((id,i)=>{
    const s=sources.get(id);
    if(!s||!register.sources.some(r=>r.id===id))throw Error(key+' source '+id);
    return '<a target="_blank" rel="noreferrer" href="'+esc(s.source)+'" title="'+esc(s.title)+'">Source '+(i+1)+' ↗</a>';
  }).join(' ');
  const image=readFileSync(join(dir,key+'.png')).toString('base64');
  return '<article data-group="'+status+'"><small>'+status+'</small><h2>'+esc(name)+'</h2>'+
    '<img alt="'+esc(name)+' orthographic views" src="data:image/png;base64,'+image+'">'+
    '<div>'+dims.map(v=>v.toFixed(3)).join(' × ')+' m</div><p>'+esc(question)+'</p>'+links+'</article>';
});
if(keys.length!==cards.length)throw Error('Incomplete fleet');
const options=[...tally].map(([k,n])=>'<option value="'+k+'">'+k+' · '+n+'</option>').join('');
writeFileSync(output,`<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Zborov · Vehicle shapes</title>
<style>
body{margin:auto;max-width:1250px;background:#f6f5ef;padding:16px;color:#193d37;font:16px/1.45 system-ui}h1,h2{letter-spacing:-.035em;line-height:1.15}p{max-width:78ch}
nav{display:flex;gap:6px;position:sticky;top:0;background:#f6f5ef;padding:12px 0}input,select{font:inherit;min-width:0;padding:9px;border:1px solid #abbcb7;border-radius:8px;color:inherit;background:white}input{flex:1}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:14px}article{border:1px solid #d5dad4;border-radius:14px;background:white;padding:16px}h2{margin:4px 0 16px}small{font-weight:650;color:#99532d}img{width:100%;height:auto}div{color:#52726e;font-variant-numeric:tabular-nums}a{color:#186961;margin-right:8px;display:inline-block;padding:4px 0}
</style><h1>Vehicle shapes · Zborov</h1>
<p>Side, front and plan at one scale per vehicle. The full mesh dimensions include mirrors, shafts and fittings. Pale blue shows identified safety glass. These are model checks, not verified measurements of the originals.</p>
<p>Evidence groups distinguish one vehicle, a shared variant, a single view, candidate references and missing matches. Every body still needs review.</p>
<nav><input type=search placeholder="Find a vehicle" aria-label="Find a vehicle"><select aria-label="Evidence group"><option value="">All · ${cards.length}</option>${options}</select></nav>
<main>${cards.join('\n')}</main><script>
const q=document.querySelector('input'),s=document.querySelector('select');
const norm=x=>x.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();
q.oninput=s.onchange=()=>document.querySelectorAll('article').forEach(card=>card.hidden=!!((s.value&&s.value!==card.dataset.group)||!norm(card.querySelector('h2').textContent).includes(norm(q.value))));
</script></html>`);
console.log(Object.fromEntries(tally));
