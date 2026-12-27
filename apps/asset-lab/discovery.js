const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fold=v=>String(v).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const unique=a=>[...new Set(a)];
const fmt=n=>n.toLocaleString('en-US');
const page=$('page'), dialog=$('details');
const count=(n,singular)=>fmt(n)+' '+singular+(n===1?'':'s');
const link=(name,url)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>`;
const options=(id,title,items)=>`<select aria-label="${title}" id="${id}"><option value="">${title}</option>${items.map(item=>`<option value="${esc(item)}">${esc(item)}</option>`).join('')}</select>`;
const controls=(placeholder,fields)=>`<div class="tools"><input id="query" aria-label="Search" placeholder="${placeholder}" type="search">${fields}<button id="reset">Clear</button></div><div id="total" class="count" role="status"></div><div id="results"></div>`;
const osm=id=>'https://www.openstreetmap.org/way/'+id;
const field='Side view', road='Road view';
let data, byClass, byExample, byView, current='', focusId='SV-040', limit=24;

function tags(keys){
  return `<div class="tags">${keys.map(k=>`<a class="tag" href="#classes/${k}">${esc(byClass[k].label)}</a>`).join('')}</div>`;
}
function card(e,full=false){
  const v=byView[e.id];
  const photos=e.image?`<img loading="lazy" alt="${esc(e.label)}" src="${esc(e.image)}">`:'';
  const title=full?esc(e.label):`<a href="#examples/${e.id}">${esc(e.label)}</a>`;
  return `<article class="card">
    <div class="tiny">${esc(e.id)} · ${esc(e.role||e.kind)}</div>
    ${photos}<h3>${title}</h3>
    <small>${esc([e.date,e.credit].filter(Boolean).join(' · '))}</small>
    <p>${esc(e.description)}</p>
    ${e.goal?`<p class="check"><b>Reconstruction check</b>${esc(e.goal)}</p>`:''}
    ${v?`<small>${camera(v)}${v.studies.length?' · Cited by '+esc(v.studies.join(', ')):''}</small>`:''}
    ${e.tags.length?full?tags(e.tags):`<details><summary>${e.tags.length} features</summary>${tags(e.tags)}</details>`:''}
    <div class="credit">${e.links.map(l=>link(l.label,l.url)).join('')}</div></article>`;
}
function camera(v){
  return esc([v.fov?v.fov+'° field of view':'',v.pitch?'Pitch '+v.pitch+'°':''].filter(Boolean).join(' · '));
}
function explain(c){
  return `<div class="tiny">${c.section} / ${esc(c.family)}</div><h2>${esc(c.label)}</h2>
    <p>${c.uses.map(k=>esc(data.uses[k])).join(' · ')}</p>
    <p>${count(c.side,'side view')} · ${count(c.road,'road view')} · ${count(c.examples.length,'total reference')}</p>
    ${c.finish?`<p><a href="materials.html">Material library</a> · ${esc(c.finish)}</p>`:''}
    ${c.try.length?'<p>Recipes to compare visually</p>'+tags(c.try):''}
    ${c.status==='Comparison only'?'<p>This study has no tagged local example yet.</p>':''}
    ${c.examples.length?c.examples.map(id=>card(byExample[id])).join(''):'<p>Search target only. Find a dated example before including it in the kit.</p>'}`;
}
function footprint(b){
  const {id,number,street,ring}=b;
  const x=ring.map(p=>p[0]),y=ring.map(p=>p[1]), w=Math.max(...x)-Math.min(...x),h=Math.max(...y)-Math.min(...y);
  const view=[Math.min(...x)-1,Math.min(...y)-1,w+2,h+2].join(' ');
  const label=[street,number].filter(Boolean).join(' ')||'Unaddressed';
  return `<article class="card foot">
    <div class="row"><b>${esc(label)}</b><small>${esc(b.tag)}</small></div>
    <svg class="bshape" viewBox="${view}" aria-label="Footprint, north up"><polygon points="${ring.join(' ')}" vector-effect="non-scaling-stroke"/></svg>
    <h3>${b.group}</h3>
    <p>${b.length} × ${b.width} m · ${b.area} m²<br>Roof tone · ${esc(b.tone||'unknown')}<br>Geometry match · ${b.match}</p>
    ${b.prior.length?'<small>Includes earlier façade estimates in data</small>':''}
    ${b.targets.length?'<small>Camera targets · '+b.targets.map(id=>link(id,byView[id].url)).join(' · ')+'</small>':''}
    <div class="credit">${link('OSM '+id,osm(id))}${b.notes.map(k=>`<a href="#examples/${k}">${k}</a>`).join('')}</div></article>`;
}
function classGroups(rows){
  const groups=new Map();
  for(const c of rows){
    const k=c.section+' / '+c.family;
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push(c);
  }
  return [...groups].map(([name,items],i)=>{
    const line=c=>{
      const pic=c.examples.map(k=>byExample[k].image).find(Boolean);
      const icon=pic?`<img src="${esc(pic)}" alt="" loading="lazy">`:`<span class="symbol">${c.side||'·'}</span>`;
      return `<a class="line" href="#classes/${c.id}">${icon}<span><b>${esc(c.label)}</b><small>${c.finish?'Recipe · '+c.id:c.try.length?'Compare '+count(c.try.length,'recipe'):esc(c.id)}</small></span>
        <small class="${c.local?'':'missing'}">${c.status}</small><span>${c.side} side</span><span>${c.examples.length} total</span><span>→</span></a>`;
    };
    return `<details class="group" ${!i||groups.size<=5?'open':''}><summary><span>${esc(name)}</span><small>${count(items.length,'variant')} · ${items.filter(c=>c.local).length} local</small></summary>${items.map(line).join('')}</details>`;
  }).join('');
}

function mapGraphic(rows,selected){
  const path=p=>'M'+p.map(([x,y])=>Math.round(x)+','+Math.round(y)).join(' ');
  const main=['primary','secondary','tertiary'];
  const lines=big=>data.map.roads.filter(([k])=>main.includes(k)===big).map(([,p])=>path(p)).join('');
  const route=selected.kind===road;
  const box=route?'-910 -380 1850 1420':'-240 -748 1150 956';
  const size=route?19:14;
  const pins=[...rows.filter(e=>e!==selected),selected].map(e=>{
    const [x,y]=e.point,active=e===selected;
    const bearing=byView[e.id]?.heading;
    return `<g data-pin="${e.id}" class="pin ${active?'chosen':''}" role="button" tabindex="0" aria-label="${esc(e.id+' '+e.label)}" transform="translate(${x} ${y})">
      <title>${esc(e.id+' · '+e.label)}</title>
      <circle r="${size*1.45}" style="fill:transparent;stroke:none"/>
      ${active&&bearing?`<path d="M-32 -24L0 -76L32 -24Z" transform="rotate(${Number(bearing)+2.63})" fill="#a34724"/>`:''}
      <circle r="${active?size*1.45:size}"/>
      ${active?`<text x="${size*2}" y="7" style="font-size:${size*1.85}px">${e.id}</text>`:''}</g>`;
  }).join('');
  return `<svg viewBox="${box}" aria-label="Camera positions on the village plan">
    <g fill="none" stroke-linejoin="round"><path d="${data.map.streams.map(path).join('')}" stroke="#97bfc4" stroke-width="8"/>
    <path d="${lines(false)}" stroke="#fffcf2" stroke-width="6"/><path d="${lines(true)}" stroke="#fffdf3" stroke-width="15"/></g>
    <path fill="#a6b39d" d="${data.buildings.map(b=>path(b.ring)+'Z').join('')}"/>${pins}</svg>`;
}
function feature(rows){
  const box=$('spread');
  box.hidden=!rows.length;
  if(!rows.length){box.innerHTML='';return;}
  const e=rows.find(t=>t.id===focusId)??rows[0];
  focusId=e.id;
  const v=byView[e.id], i=rows.indexOf(e);
  box.innerHTML=`<div class="map"><div class="maparea">${mapGraphic(rows,e)}</div>
    <div class="mapkey"><span>${count(rows.length,'camera')} · ${count(unique(rows.map(r=>r.street)).length,'street')}</span>${link('© OpenStreetMap contributors','https://www.openstreetmap.org/copyright')}</div></div>
    <div id="feature"><div class="row"><div class="tiny">${e.id} &nbsp; / &nbsp; ${e.role||e.kind}</div><small>${i+1} of ${rows.length}</small></div>
    <h2>${esc(e.label)}</h2><small>${esc(e.date)} · ${esc(e.credit)} ${v?' · '+camera(v):''}</small>
    <p>${esc(e.description)}</p>${e.goal?`<p class="check"><b>Reconstruction check</b>${esc(e.goal)}</p>`:''}
    <div class="actions"><a class="action" href="${esc(e.links[0].url)}" target="_blank" rel="noopener noreferrer">${e.links[0].label}</a>
    <a class="tag" href="#examples/${e.id}">${e.tags.length} features</a>
    <button id="prev" aria-label="Previous camera">←</button><button id="next" aria-label="Next camera">→</button></div></div>`;
  const pick=id=>{focusId=id;feature(rows);};
  for(const b of box.querySelectorAll('[data-pin]')){
    b.onclick=()=>pick(b.dataset.pin);
    b.onkeydown=evt=>{if(['Enter',' '].includes(evt.key)){evt.preventDefault();pick(b.dataset.pin);}};
  }
  for(const [id,step] of [['prev',-1],['next',1]])$(id).onclick=()=>{pick(rows[(i+step+rows.length)%rows.length].id);$(id).focus()};
}

function cameras(){
  const s=data.views.filter(v=>v.status==='Reviewed');
  const roles=unique(s.map(v=>v.role));
  const register=data.views.filter(v=>v.status!=='Reviewed').sort((a,b)=>b.status.localeCompare(a.status));
  page.innerHTML=`<div class="spread" id="spread"></div>
    ${controls('Search a target, feature or camera ID',options('kind','Camera set',[field,road])+options('street','All streets',unique(data.examples.filter(e=>e.point).map(e=>e.street)))+options('role','All views',roles))}
    <details class="method"><summary>How to read these views</summary>
      <p>${roles.map(role=>s.filter(v=>v.role===role).length+' '+role.toLowerCase()).join(' · ')}. The sample deliberately includes cropped views, obstructed walls and public spaces. Each name is a camera target. An image can show more than one property.</p>
      <p>Switch to Road view for the forward-facing Panoramax pass. Those frames test the path from the carriageway to the plot. The side views test façades and boundaries. The arrow gives the saved viewing direction.</p>
      <p>Future test · Match every visible feature and relationship at each saved camera, including shared roofs, planting, paths and gate openings. List hidden areas separately. No reconstruction has been scored here.</p>
    </details>
    <details class="method"><summary>Street coverage · ${data.streets.filter(s=>s.side).length} of ${data.streets.length} streets sampled across the road</summary>
    <p>The next largest unsampled streets by named footprint count are ${data.streets.filter(s=>!s.side).slice(0,3).map(s=>esc(s.street)).join(', ')}. Check for a clear side view and a second angle before classifying a house.</p>
    <p>Counts group images by camera target or road segment. The ${fmt(data.buildings.filter(b=>!b.street).length)} footprints without a street label are excluded.</p>
    ${data.streets.map(s=>`<div class="row"><b>${esc(s.street)} · ${s.footprints}</b><small>${s.side} side · ${s.frontage} frontage · ${s.road} road</small></div>`).join('')}</details>
    <details class="method"><summary>Other camera links and reserved angles · ${register.length}</summary>
    <p>${data.views.length} citations refer to ${unique(data.views.map(v=>v.pano)).length} Google panoramas. Six distinct angles are reserved for a later test. Earlier address notes may exist.</p>
    ${register.map(v=>`<p><small>${v.status}</small> · ${link(v.id+' · '+v.label,v.url)} · ${v.heading}° · ${esc(v.date)}</p>`).join('')}</details>`;
  $('kind').remove(0);
  $('kind').value=field;
}

function sourcesPage(){
  return `<p class="lede">Start with a view across the road for the house. Follow the road for pavement changes. Use dated local photographs for a second angle or an earlier condition.</p>
    ${data.sources.map(([name,role,note,url])=>`<div class="source"><b>${link(name,url)}</b><span class="tiny">${esc(role)}</span><p>${esc(note)}</p></div>`).join('')}
    <div class="method"><h3>What counts as evidence</h3>
    <p>Camera tags describe what is visible across a frame. A date on a photo constrains one moment. A regional precedent can guide a design without proving the same arrangement at a Zborov address.</p>
    <p>The linked comparisons illustrate appearance. Only the credited comparison files already held by the Lab are served here. Open original files to check rights. Inspect material, species and age separately.</p>
    <p>For streets without a verified side view, seek a dated, permitted survey from both sides of the street. Include adjacent houses, the verge, entrances and obstructing vegetation.</p></div>`;
}
let buildList,viewer,epoch=0;
const gallery=id=>buildList?.properties?.some(item=>item.id===id)?'properties':'survey';
const studyImage=(id,alt)=>`<img loading="lazy" src="${gallery(id)}/${id}.jpg" alt="${esc(alt)}">`;
const chooseStudy=(key,label)=>`<a class="openStudy" href="#build/${key}">${studyImage(key,'')}<span>${esc(label)} →</span></a>`;

function showStudy(id,photo){
  const snp=current==='snp';
  const {views,items,family,properties}=buildList;
  const property=!snp&&properties.some(v=>v.id===id);
  const district=!snp&&family.some(v=>v.id===id);
  const list=snp?views:property?properties:district?family:items;
  const item=list.find(v=>v.id===id)||list[0],index=list.indexOf(item);
  const key=item.id,route=snp?'snp':'build';
  const pager=i=>`#${route}/${list[(index+list.length+i)%list.length].id}`;
  const tags=property?'Bardejov district · Plots · 2026':snp?'Zborov · One property, three views':district?'Bardejov district · Street gable':'Zborov · '+item.kind+' study';
  const other=key==='sideGarage'?'yard':key==='landing'?'porch':key==='longHouse'?'street':key==='roof'?'street':key==='joinery'?'porch':['walk','access','apron'].includes(key)?'yard':null;
  page.innerHTML=`<article class="study">
    <div class="picture">
      <div id="viewport">
        <img src="${gallery(key)}/${key}.jpg" alt="${esc(item.name)} · generated view">
        <span class="badge">Cycles render</span>
      </div>
      <div class="viewBar">
        <button id="orbit">Explore in 3D</button><button id="homePose" hidden>Reset camera</button>
        <small role="status" id="help">${snp?'Same house and courtyard in all three views':district?'Illustrative study · 2026':'Illustrative plot · 2026'}</small>
      </div>
      ${snp||district||property?`<div class="poseList">${list.map(v=>`<a href="#${route}/${v.id}" ${v.id===key?'aria-current="page"':''}>
        ${studyImage(v.id,'')}${esc(v.name)}</a>`).join('')}</div>`:''}
    </div>
    <section class="caption">
      <div class="studyStep"><a href="${pager(-1)}" aria-label="Previous view">←</a>
        ${index+1} / ${list.length}<a href="${pager(1)}" aria-label="Next view">→</a></div>
      <div class="eyebrow">${esc(tags)}</div>
      <h2>${snp?'SNP <em>· '+esc(item.name)+'</em>':esc(item.name)}</h2>
      <p>${esc(item.seen)}</p>
      <h3>Still uncertain</h3><p>${esc(item.limits)}</p>
      ${snp?`<p class="smallNote">The listing identifies SNP. The parcel, dimensions and camera positions are unverified. This study stays off the village map.</p>
        <div class="sourceLink">${link('Open original photo',item.url)}
          <a href="photos.html#${item.photo}">${item.photo} · photo record</a></div>`:
        `<p class="smallNote">${esc(item.inputs)}</p>
        ${property?`<div class="sourceLink"><a href="production.html?view=${key}#property">Adjust in village renderer</a>
          <a href="https://github.com/bodikp/zborov/blob/main/assets/buildings/residential-plot/versions/2026/reviews/history.md">Review</a></div>`:''}
        ${item.kind==='House'?`<a class="action" href="houses.html#frontage-${district?'end':key}">Adjust this template →</a>`:''}
        ${district?`<div class="sourceLink"><a href="photos.html?town=bardejov&amp;set=Street+gable+%C2%B7+2026">Ten district references</a>
          <a href="https://github.com/bodikp/zborov/blob/main/assets/buildings/gable-house/versions/2026/reviews/history.md">Review and limits</a></div>`:''}
        ${other?`<a class="action" href="#snp/${other}">See it at SNP →</a>`:''}`}
      <a class="back" href="#build">← All studies</a>
    </section></article>
    ${snp?'':`<section class="decisions"><h3>Photo references</h3><div class="samples">${item.exampleIds.map(photo).join('')}</div></section>`}`;
  const box=$('viewport'),toggle=$('orbit'),home=$('homePose'),help=$('help');
  const plate=box.querySelector('img'),badge=box.querySelector('.badge');
  const turn=epoch;
  let missing=false;
  toggle.onclick=async()=>{
    if(viewer){
      viewer.release();viewer=null;
      box.querySelector('canvas')?.remove();
      home.hidden=true;plate.hidden=false;badge.textContent='Cycles render';
      help.textContent='Saved camera view';toggle.textContent='Explore in 3D';
      return;
    }
    help.textContent='Preparing the 3D model…';toggle.disabled=true;
    const canvas=document.createElement('canvas');
    try{
      const {orbit}=await import('./survey-orbit.js');
      if(epoch!==turn)return;
      box.prepend(canvas);
      viewer=orbit(canvas,key);
      plate.hidden=true;home.hidden=false;badge.textContent='3D model';
      toggle.textContent='Show render';toggle.hidden=missing;
      help.textContent='Drag to orbit · scroll or pinch to zoom';
    }catch(e){
      canvas.remove();
      help.textContent='3D needs WebGL 2. You can still inspect the photo records.';
      toggle.hidden=true;
    }finally{toggle.disabled=false}
  };
  home.onclick=()=>viewer?.reset();
  plate.onerror=()=>{
    missing=true;
    if(!viewer&&!toggle.disabled&&turn===epoch)toggle.click();
  };
  if(plate.complete&&!plate.naturalWidth)plate.onerror();
  for(const img of page.querySelectorAll('.poseList img, .sample img'))img.onerror=()=>img.remove();
}

async function renderBuildList(id){
  const turn=epoch;
  page.innerHTML='<p role="status">Loading photo comparisons…</p>';
  try {
    if(!buildList){
      const response=await fetch('survey.json');
      if(!response.ok) throw Error(response.status);
      buildList=await response.json();
    }
    if(turn!==epoch)return;
    const {counts,screened,groups,examples,items,family,properties}=buildList;
    const familyExamples={...buildList.familyExamples,...buildList.propertyExamples};
    const useLink=(key,label)=>`<a href="photos.html?use=${key}">${fmt(counts[key]||0)} ${label}</a>`;
    const photo=id=>{
      const r=familyExamples[id]||examples[id];
      const preview=r.thumbnailUrl && /^(CC0 |CC BY(?:-SA)? |Public domain$)/.test(r.license);
      const credit=[r.credit,r.source!==r.credit&&r.source,r.date,r.license].filter(Boolean).join(' · ');
      return `<a class="sample" href="photos.html${familyExamples[id]?'?town=bardejov':''}#${esc(id)}">
        ${preview?`<img loading="lazy" referrerpolicy="no-referrer" src="${esc(r.thumbnailUrl)}" alt="${esc(r.title)}">`:''}
        <strong>${esc(id)} ↗</strong><span>${esc(r.note)}</span><small>${esc(credit)}</small></a>`;
    };
    if(current==='snp'||properties.some(item=>item.id===id)||items.some(item=>item.id===id)||family.some(item=>item.id===id)){
      showStudy(id,photo);
      return;
    }
    const entry=item=>`<details class="group decision" ${item===items[0]?'open':''}>
      <summary><span>${esc(item.name)}</span><small>${item.id==="upper"?"Trial":"View study"}</small></summary>
      <div class="brief">
        <div class="checkView">${chooseStudy(item.id,'Open view')}<div>
          <p>${esc(item.seen)}</p><p><b>Still uncertain</b> ${esc(item.limits)}</p>
        </div></div>
        <p><b>Parameters</b> ${esc(item.inputs)}</p>
        ${item.candidates.length?`<p><b>Compare existing designs</b> ${item.candidates.map(esc).join(' · ')}</p>`:''}
        <div class="samples">${item.exampleIds.map(photo).join('')}</div>
      </div></details>`;
    const sections={House:'House templates',Material:'Materials',Asset:'Shared parts and planting'};
    page.innerHTML=`<section class="reviewIntro"><div class="eyebrow">Zborov · House studies · 2026</div>
      <h2>From photos to parts</h2>
      <p>${useLink('Form','house views')} fall into ${fmt(groups)} groups of related shots. ${useLink('Detail','detail views')}
        and ${useLink('Setting','landscape views')} help connect each house to the street.</p>
      <p>These are local studies. The same house can appear several times and the main road is overrepresented. See the <a href="#snp">SNP house from three angles</a> to check how the parts fit together. Compare <a href="#build/row">five street gables in Bardejov district</a> to see how one design varies.</p>
      <div class="checkView">${chooseStudy('property','Residential plots')}<div><h3>From door to road</h3><p>Explore six properties and twelve saved views. Change the roof, front garden, driveway and gate in the village renderer.</p></div></div>
      <details><summary>How we screened ${fmt(screened)} records</summary>
        <p>We reviewed available thumbnails, photos and cited pages for features useful in the modern village.
        The model year is separate from the date of the photo. View groups collect related shots and can contain several buildings.</p>
        <p>We kept ${useLink('History','historical references')}, ${useLink('Comparison','comparison images')}
        and ${useLink('Context','other records')} separate. The last group includes castle views, events and distant approaches.</p>
        <p>Outside the visual review were ${useLink('Index','gallery indexes')}, ${useLink('Unavailable','unavailable archive records')}
        and ${fmt(counts.Excluded)} Google Street View links. ${counts.Pending?useLink('Pending','new records await review.'):''}
        Earlier survey tabs retain their original sources.</p>
        <p>Existing designs are engineering references. Confirm their visible features independently using the linked evidence.
        An observation supports only the features described. Check reuse rights at the source.</p></details></section>
      <div class="studyShelf">${items.filter(item=>item.kind==='House').map(item=>chooseStudy(item.id,item.name)).join('')}</div>
      <details class="crossCheck"><summary>What changes in 12 other groups of photos</summary>
        <p>We checked these views after choosing the design examples. They come from other groups in the same survey. A different group can still show the same property.</p>
        ${buildList.checks.map(r=>`<p><a href="photos.html#${esc(r.id)}">${esc(r.id)}</a> ${esc(r.note)}</p>`).join('')}</details>
      ${Object.entries(sections).map(([kind,title])=>{
        const list=items.filter(p=>p.kind===kind);
        return `<section class="decisions"><h2>${title} <em>${list.length}</em></h2>${list.map(entry).join('')}</section>`;
      }).join('')}`;
    for(const img of page.querySelectorAll('.sample img, .openStudy img'))img.onerror=()=>img.remove();
  }catch(error){
    console.error(error);
    if(turn===epoch)page.innerHTML='<p>Could not load the build list. Try the <a href="photos.html?use=Form">house photos</a>.</p>';
  }
}

function render(id){
  const {classes,examples,buildings,uses}=data;
  if(current==='build'||current==='snp'){renderBuildList(id);return;}
  if(current==='sources'){page.innerHTML=sourcesPage();return;}
  if(current==='views') cameras();
  if(current==='examples')page.innerHTML=`<p class="lede">Trace a feature to its source. The same property can appear in several records. The earlier descriptions and regional comparisons are labelled separately.</p>`+
    controls('Search notes, camera ID, date or feature',options('kind','All sources',unique(examples.map(e=>e.kind)))+options('family','All classes',unique(classes.map(c=>c.family))));
  if(current==='buildings'){
    const streets=unique(buildings.map(b=>b.street).filter(Boolean)).sort();
    page.innerHTML=`<p class="lede">${fmt(buildings.length)} footprints across ${streets.length} named streets and unaddressed plots. These measurements include churches, sheds and other buildings. A roof tone is a colour estimate.</p>
    <details class="method"><summary>Shape groups and evidence limits</summary>
    <p>Dimensions come from the smallest oriented rectangle that encloses the mapped outline. Compact plots have a length to width ratio under 1.5, long ones under 2.5 and narrow ones 2.5 or more. Indented outlines fill less than 88% of their rectangle. The thresholds are for browsing. Diagrams have independent scales.</p>
    <p>${fmt(buildings.filter(b=>b.tone).length)} roof tones come from 2025 imagery. The geometry match comes from the building audit. The camera links use register targets. Verify the actual view before assigning any feature. The data preserves ${buildings.filter(b=>b.prior.length).length} earlier façade estimates separately.</p></details>`+
    controls('Search OSM ID, street, number or roof tone',options('street','Every street',[...streets,'No street'])+options('shape','All shapes',unique(buildings.map(b=>b.group)).sort())+options('scope','All footprints',['Camera target','Address note','No camera target','Geometry review']));
  }
  if(current==='classes')page.innerHTML=`<p class="lede">15 surface classes, 10 groups of parts, 8 planting groups and 4 aspects of house form. Open a variant for every tagged example. Counts refer to records and can include several views of one subject.</p>`+
    controls('Search a variant, class or use',options('section','All groups',unique(classes.map(c=>c.section)))+
      options('use','All applications',Object.values(uses))+options('status','All evidence',unique(classes.map(c=>c.status))));
  const filters=[...page.querySelectorAll('select,input')];
  function update(){
    const f=Object.fromEntries(filters.map(el=>[el.id,el.value]));
    const matches=(...vals)=>fold(vals.join(' ')).includes(fold(f.query.trim()));
    let rows,unit;
    if(current==='views'||current==='examples'){
      if(current==='views'){
        $('role').disabled=f.kind===road;
        const streets=unique(examples.filter(e=>e.kind===f.kind).map(e=>e.street));
        for(const o of $('street').options)o.disabled=!!o.value&&!streets.includes(o.value);
        if(!streets.includes(f.street)) $('street').value=f.street='';
      }
      rows=examples.filter(e=>(!f.kind||e.kind===f.kind)&&(!f.street||e.street===f.street)&&
        (f.kind===road||!f.role||e.role===f.role)&&(!f.family||e.tags.some(k=>byClass[k].family===f.family))&&
        matches(e.id,e.label,e.description,e.date,e.goal,e.kind,e.credit,e.tags.map(k=>byClass[k].label)));
      if(current==='views')feature(rows);
      unit=current==='views'?'view':'reference';
    }
    if(current==='classes'){
      rows=classes.filter(c=>(!f.section||c.section===f.section)&&(!f.status||f.status===c.status)&&
        (!f.use||c.uses.some(k=>uses[k]===f.use))&&matches(c.label,c.family,c.id,c.uses.map(k=>uses[k])));
      unit='variant';
    }
    if(current==='buildings'){
      rows=buildings.filter(b=>(!f.street||f.street===(b.street||'No street'))&&(!f.shape||f.shape===b.group)&&
        (!f.scope||({'Camera target':b.targets.length,'Address note':b.notes.length,'No camera target':!b.targets.length,'Geometry review':b.match==='Review'})[f.scope])&&
        matches(b.id,b.street,b.number,b.tone,b.tag,b.notes,b.targets));
      unit='footprint';
    }
    const groups=current==='classes';
    $('total').innerHTML=`<strong>${count(rows.length,unit)}</strong><span class="muted">${groups?'Open a class to see variants':current==='views'?'Camera targets can include neighbours':`Showing ${Math.min(rows.length,limit)}`}</span>`;
    $('results').innerHTML=!rows.length?'<p>No matches. Try clearing a filter.</p>':groups?classGroups(rows):
      `<div class="grid">${rows.slice(0,limit).map(e=>current==='buildings'?footprint(e):card(e)).join('')}</div>
      ${rows.length>limit?'<p class="count"><button id="more">Show more</button></p>':''}`;
    if($('more'))$('more').onclick=()=>{limit+=36;update()};
  }
  filters.forEach(el=>el.oninput=()=>{limit=24;update()});
  $('reset').onclick=()=>{filters.forEach(el=>el.value='');if(current==='views')$('kind').value=field;limit=24;update()};
  update();
}

function route(){
  const [target,id]=location.hash.slice(1).split('/');
  const tab=['snp','build','classes','examples','sources','buildings'].includes(target)?target:'views';
  const detail=tab==='classes'&&Object.hasOwn(byClass,id)?explain(byClass[id]):
    tab==='examples'&&Object.hasOwn(byExample,id)?card(byExample[id],true):null;
  if(!detail&&dialog.open)dialog.close();
  if(!current||(!detail&&(current!==tab||['snp','build'].includes(tab)))){
    epoch++;viewer?.release();viewer=null;
    current=tab; limit=24;
    document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+current?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
    render(id);
    window.scrollTo(0,0);
  }
  if(detail){
    $('inside').innerHTML=detail;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
}
dialog.onclose=()=>{if(!dialog.open)history.replaceState(null,'','#'+current)};
document.addEventListener('click',e=>{if(!e.target.closest('.download'))document.querySelector('.download').open=false});
try {
  const response=await fetch('discovery.json');
  if(!response.ok) throw Error(response.status);
  data=await response.json();
  const index=array=>Object.fromEntries(array.map(r=>[r.id,r]));
  byClass=index(data.classes);byExample=index(data.examples);byView=index(data.views);
  window.addEventListener('hashchange',route);
  route();
} catch(err){
  page.innerHTML='<p>Survey unavailable. Reload the page or use the downloads above.</p>';
  console.error(err);
}
