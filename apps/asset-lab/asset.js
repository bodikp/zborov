import {catalogue} from './packages/catalogue/usage.js';
import {explorer} from './explorer.js';
import {slovak} from './asset-labels.js';
import {libraryKind,modes,viewsFor,supports,studyRoute,viewerKind} from './asset-views.js';

const $=id=>document.getElementById(id);
const repo='https://github.com/bodikp/zborov/blob/main/';
const params=new URLSearchParams(location.search),sk=params.get('lang')==='sk';
const tr=(en,translation)=>sk?translation:en;
const label=key=>sk?slovak[key]??key:key;
const title=a=>sk&&a.sk?a.sk:label(a.title);
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
const form=$('filters'),list=$('list'),stage=$('stage'),panel=$('panel');
const url=id=>'asset.html?id='+encodeURIComponent(id)+tr('','&lang=sk');
const clear=node=>{node.replaceChildren();return node};
const el=(parent,tag,text,cls)=>{
  const n=document.createElement(tag);
  if(text!=null)n.textContent=text;
  if(cls)n.className=cls;
  parent.append(n);
  return n;
};
const link=(parent,text,href)=>{
  const a=el(parent,'a',text);
  a.href=href;
  return a;
};
const button=(parent,text,onclick)=>{
  const b=el(parent,'button',text);b.type='button';b.onclick=onclick;
  return b;
};
const fetchJSON=async path=>{
  const res=await fetch('./'+path+'.json');
  if(!res.ok)throw Error(path+' '+res.status);
  return res.json();
};
function navigate(values,push=false){
  for(const [key,value] of Object.entries(values)){
    if(value)params.set(key,value);
    else params.delete(key);
  }
  history[push?'pushState':'replaceState'](null,'',location.pathname+(params.size?'?'+params:''));
}
document.documentElement.lang=sk?'sk':'en';
if(sk)for(const node of document.querySelectorAll('[data-sk]'))node.textContent=node.dataset.sk;
$('lang').textContent=tr('SK','EN');
$('lang').onclick=()=>{navigate({lang:sk?'':'sk'});location.reload()};
$('reviews').href+=tr('','?lang=sk');
function browse(open){
  $('library').classList.toggle('open',open);
  $('browse').setAttribute('aria-expanded',open);
  if(open)$('search').focus();
  else $('browse').scrollIntoView({block:'nearest'});
}
$('browse').onclick=()=>browse(!$('library').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')browse(false)});

const tabs={
  model:tr('Model','Model'),sources:tr('Evidence','Pramene'),
  review:tr('Review','Hodnotenie'),uses:tr('Usage','Použitie'),
};
function scores(a,node){
  const table=el(node,'table',null,'ratings');
  const head=el(el(table,'thead'),'tr');
  for(const name of [tr('Measure','Ukazovateľ'),tr('Score','Skóre'),tr('Target','Cieľ')])el(head,'th',name);
  const body=el(table,'tbody');
  [tr('Accuracy','Presnosť'),tr('Realism','Realizmus'),tr('Coverage','Pokrytie')].forEach((name,i)=>{
    const row=el(body,'tr'),goal=a.goals[i],level=a.levels[i];
    el(row,'td',name);
    el(el(row,'td'),'b',level??'—',level==null||goal==null?'':level>=goal?'met':'below');
    el(row,'td',goal??'—');
  });
}
function photos(a,node){
  const row=el(node,'div',null,'counts');
  [tr('Assigned','Priradené'),tr('Matched','S kamerou'),tr('Scored','Hodnotené')].forEach((label,i)=>{
    const block=el(row,'div');
    el(block,'b',a.photos[i]);el(block,'small',label);
  });
}
function cameraRows(a,node){
  if(!a.cameras.length)return;
  el(node,'h3',tr('Matched cameras','Priradené kamery'));
  el(node,'small',tr('Accuracy · Realism','Presnosť · Realizmus'));
  for(const c of a.cameras){
    const box=el(node,'div',null,'camera');
    if(c.url)link(box,c.id,url(a.id)+'&tab=review&view=compare&camera='+encodeURIComponent(c.id));
    else el(box,'b',c.id);
    el(box,'span',c.source);
    for(const [key,label] of [['fit',tr('Fit','Kalibrácia')],['check',tr('Held out','Kontrola')]]){
      const m=c[key];
      if(m)el(box,'small',label+' · '+m.count+' · '+m.mean.toFixed(1)+' px ('+m.percent.toFixed(2)+'%)');
      else if(key==='check'&&c.fit)el(box,'small',tr('No held-out marks','Bez kontrolných bodov'));
    }
    for(const o of c.outputs)el(box,'small',({webgl:'WebGL',cycles:'Cycles'}[o.renderer]??o.renderer)+'  '+(o.accuracy??'—')+' · '+(o.realism??'—'));
  }
}
async function evidence(a,node){
  photos(a,node);
  const rows=el(node,'div',tr('Loading…','Načítava sa…'),'sources');
  try {
    const sources=await fetchJSON('asset-data/'+a.id);
    clear(rows);
    if(!sources.length)el(rows,'p',tr('No evidence assigned yet.','Zatiaľ bez priradených prameňov.'));
    const roles={compare:tr('Compare','Porovnanie'),support:tr('Support','Podklad'),
      'independent-check':tr('Independent check','Nezávislá kontrola'),exclude:tr('Excluded','Vylúčené')};
    const types={photo:'Fotografia',image:'Fotografia',panorama:'Panoráma',text:'Text',map:'Mapa',video:'Video',document:'Dokument'};
    for(const row of sources){
      const item=el(rows,'article');
      if(row.thumbnailUrl){
        const img=el(item,'img');
        img.loading='lazy';img.alt=row.title??row.id;img.referrerPolicy='no-referrer';
        img.onerror=()=>img.remove();img.src=row.thumbnailUrl;
      }
      const description=el(item,'div');
      if(row.sourceUrl)link(description,row.id,row.sourceUrl);
      else el(description,'b',row.id);
      const c=a.cameras.find(c=>c.id===row.camera);
      if(c?.url)link(description,c.id,url(a.id)+'&tab=review&view=compare&camera='+encodeURIComponent(c.id));
      el(description,'small',[roles[row.use]??row.use,sk?types[row.type]??row.type:row.type,row.date].filter(Boolean).join(' · '));
      if(row.title)el(description,'span',row.title);
      if(row.credit||row.license)el(description,'small',[row.credit,row.license].filter(Boolean).join(' · '));
    }
  }catch(error){rows.textContent=tr('Evidence unavailable.','Pramene nie sú dostupné.');console.error(error)}
}
function records(a,node){
  const row=el(node,'div',null,'records');
  for(const [file,name] of [['asset.json',tr('Record','Záznam')],['brief.md',tr('Brief','Zadanie')],
    ['evidence.json',tabs.sources],['review.md',tabs.review]]){
    if(!a.missing?.includes(file))link(row,name,repo+a.dir+'/'+file);
  }
}
async function library(){
  const [data,regional,config]=await Promise.all([fetchJSON('catalogue'),fetchJSON('regional'),fetchJSON('views')]);
  const api=catalogue(data,regional),assets=data.index.assets.map(a=>({...a,kind:libraryKind(a)}));
  const ui=explorer(api,assets,{tr,el,link,repo,assetURL:url});
  const search=new Map(assets.map(a=>[a.id,normalize([a.id,...a.aliases??[],a.key,a.title,a.sk,slovak[a.title],
    a.kind,label(a.kind),a.location,label(a.location),a.era,...Object.keys(api.presets(a.id)),
    ...a.cameras.flatMap(c=>[c.id,c.source]),...ui.inputs.get(a.id)].join(' '))]));
  const fields=form.elements;
  fields.q.placeholder=tr('Search names, IDs or cameras','Názvy, ID alebo kamery');
  fields.q.setAttribute('aria-label',fields.q.placeholder);
  for(const [key,name] of [['kind',tr('All kinds','Všetky druhy')],['location',tr('All places','Všetky miesta')]]){
    const select=fields[key];
    select.setAttribute('aria-label',name);
    select.add(new Option(name,''));
    for(const v of [...new Set(assets.map(a=>a[key]))].sort())select.add(new Option(label(v),v));
  }
  let current,preview,selection,editable,initial,saved,request=0,view='model';
  function filtered(){
    const {q,kind,location:place}=Object.fromEntries(new FormData(form));
    const exact=assets.find(a=>a.id===q.trim()||a.aliases?.includes(q.trim()));
    if(exact&&(!kind||kind===exact.kind)&&(!place||exact.location===place))return [exact];
    const words=normalize(q.trim()).split(/\s+/);
    return assets.filter(a=>(!kind||kind===a.kind)&&(!place||place===a.location)&&words.every(w=>search.get(a.id).includes(w)));
  }
  function renderList(reveal=false){
    clear(list);
    const matches=filtered();
    $('count').textContent=matches.length;
    for(const [kind,rows] of Object.entries(Object.groupBy(matches,a=>a.kind))){
      const group=el(list,'div',null,'group');
      el(group,'h3',label(kind)+' · '+rows.length);
      for(const a of rows){
        const keepMotion=params.get('view')==='motion'&&a.kind==='Vehicles';
        const item=link(group,'',url(a.id)+(keepMotion?'&view=motion':''));
        item.title=a.id;
        el(item,'strong',title(a));
        el(item,'small',[label(a.location),label(a.era)].join(' · '));
        if(current===a)item.setAttribute('aria-current','page');
        item.onclick=e=>{
          if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
          e.preventDefault();browse(false);
          navigate({id:a.id,tab:'',view:keepMotion?'motion':'',camera:'',preset:''},true);
          select(a);
        };
      }
    }
    if(!matches.length)el(list,'p',tr('No results. Clear the filters to see all assets.','Bez výsledkov. Zrušte filtre.'));
    if(reveal)list.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
  }
  function filters(){
    navigate(Object.fromEntries(new FormData(form)));
    renderList();
  }
  form.oninput=filters;
  form.onreset=()=>queueMicrotask(filters);
  form.onsubmit=e=>{e.preventDefault();list.querySelector('a')?.click()};
  const setups=new Map();
  let settings,garageControls;
  function select(a){
    ++request;
    preview?.dispose();preview=null;
    current=a;saved=null;
    renderList(true);
    for(const id of ['stage','views','tools','message','heading','tabs','panel'])clear($(id));
    if(!a){
      el($('heading'),'h1',tr('Unknown asset','Neznámy objekt'));
      link($('heading'),tr('Open the library','Otvoriť knižnicu'),'asset.html');
      return;
    }
    const model=api.get(a.id);
    if(a.kind==='Vehicles'){
      if(!setups.has(a.id)){
        let setup={finish:0,dirt:0};
        try{Object.assign(setup,JSON.parse(localStorage.getItem('lab-'+a.id)))}catch{}
        setups.set(a.id,setup);
      }
      settings=setups.get(a.id);
    }
    const presets=Object.keys(api.presets(a.id));
    initial=presets.find(p=>a.lab?.includes('/'+p+'/')||a.lab?.startsWith('#'+p+'/'))??presets[0];
    selection={asset:a.id,preset:presets.includes(params.get('preset'))?params.get('preset'):initial,
      parameters:{...config.parameters[model.entry.export]}};
    editable=supports(model);
    const h=el($('heading'),'div');
    el(h,'small',[label(a.kind),label(a.location),label(a.era)].join('   /   '));
    el(h,'h1',title(a));
    document.title=title(a)+' · Zborov Lab';
    el(h,'code',a.id);
    const actions=el($('heading'),'div',null,'links');
    const study=studyRoute(model,a);
    if(a.kind==='Landmarks'){
      const subject=asset=>asset.dir.slice(0,asset.dir.lastIndexOf('/'));
      const states=assets.filter(row=>subject(row)===subject(a)).sort((x,y)=>x.dir.localeCompare(y.dir));
      if(states.length>1){
        const picker=el(actions,'select');
        picker.setAttribute('aria-label',tr('Era','Obdobie'));
        for(const row of states)picker.add(new Option(label(row.era),row.id));
        picker.value=a.id;
        picker.onchange=()=>{
          navigate({id:picker.value,view:'',camera:'',preset:''},true);
          select(states.find(row=>row.id===picker.value));
        };
      }
    }
    if(model.entry.export==='landmarks'&&model.entry.year===2026)
      link(actions,tr('Lighting ↗','Osvetlenie ↗'),'./#landmarks/'+model.entry.key+'/orbit');
    if(study)link(actions,tr('Open study ↗','Otvoriť štúdiu ↗'),'./'+study);
    for(const [id,name] of Object.entries(tabs))button($('tabs'),name,()=>tab(id)).dataset.tab=id;
    tab(Object.hasOwn(tabs,params.get('tab'))?params.get('tab'):'model');
    const available=viewsFor(model,a,config).filter(v=>editable||v==='compare'||v==='model');
    view=available.includes(params.get('view'))?params.get('view'):'model';
    if(available.length>1){
      const select=el($('views'),'select');
      select.setAttribute('aria-label',tr('View','Pohľad'));
      for(const id of available)select.add(new Option(tr(...modes[id]),id));
      select.value=view;
      select.onchange=()=>{
        if(select.value==='compare'&&preview?.pose)saved={view,pose:preview.pose()};
        view=select.value;
        navigate({view:view==='model'?'':view,camera:''});
        renderList();
        present();
      };
    }
    present();
  }
  function present(){
    if(view==='compare')return comparison();
    if(preview?.comparison){preview.dispose();preview=null}
    navigate({camera:''});
    if(current.kind==='Vehicles'&&!['motion','street'].includes(view)){
      const token=++request;
      preview?.dispose();preview=null;
      clear(stage);clear($('tools'));
      $('message').textContent=tr('Building model…','Pripravuje sa model…');
      import('./garage.js').then(({garage,garagePanel})=>{
        if(token!==request)return;
        const key=api.get(current.id).entry.key;
        preview=garage(stage,key,view,settings);
        garageControls=()=>{
          const node=$('equipment');
          if(!node||!preview)return;
          garagePanel(clear(node),key,settings,preview.actions,()=>{
            preview.apply();
            try{localStorage.setItem('lab-'+current.id,JSON.stringify(settings))}catch{}
            const pre=panel.querySelector('.recipe pre');
            if(pre)pre.textContent=JSON.stringify({...selection,vehicle:settings},null,2);
          },tr);
        };
        garageControls();
        button($('tools'),tr('Reset view','Obnoviť pohľad'),()=>preview.reset());
        $('message').textContent=tr('Drag to orbit · Pinch to zoom','Ťahaním otáčate · Prstami priblížite');
      }).catch(error=>{if(token===request)$('message').textContent=tr('Vehicle preview unavailable','Náhľad nie je dostupný');console.error(error)});
      if(['interactions','variants'].includes(view))tab('model');
      return;
    }
    if(view==='motion'||view==='street'){
      ++request;
      preview?.dispose();preview=null;
      clear($('tools'));
      const frame=el(clear(stage),'iframe');
      frame.className='motion';
      frame.title=title(current)+' · '+modes[view][sk?1:0];
      const key=api.get(current.id).entry.key;
      const path=view==='street'?'town.html?year='+current.era+'&':'driving.html?';
      frame.src=path+'embedded=asset&vehicle='+encodeURIComponent(key)+'&finish='+settings.finish+'&dirt='+settings.dirt+tr('','&lang=sk');
      if(view==='street')link($('tools'),tr('Full town ↗','Celé mesto ↗'),frame.src.replace('embedded=asset&',''));
      if(current.kind==='Vehicles'&&$('equipment'))tab('model');
      $('message').textContent=tr('Simulated motion · No operators or draft animals','Simulovaný pohyb · Bez vodičov a záprahu');
      return;
    }
    stage.querySelector('iframe.motion')?.remove();
    if(editable)return draw();
    clear(stage);clear($('tools'));clear($('message'));
    const a=current;
    const model=api.get(a.id);
    if(viewerKind(model,a)==='study'){
      const target=new URL(studyRoute(model,a),location.href);
      target.searchParams.set('embedded','asset');
      const frame=el(stage,'iframe');
      frame.title=title(a);frame.src=target.href;
      $('message').textContent=tr('Interactive study','Interaktívna štúdia')+' · '+label(a.location)+' · '+label(a.era);
    }else{
      const note=el(stage,'div',null,'placeholder');
      el(note,'p',tr('No 3D preview yet.','3D náhľad zatiaľ nie je dostupný.'));
    }
  }
  function comparison(){
    ++request;
    preview?.dispose();preview=null;
    clear(stage);clear($('message'));
    const cameras=current.cameras.filter(c=>c.url);
    const select=el(clear($('tools')),'select');
    select.setAttribute('aria-label',tr('Matched camera','Priradená kamera'));
    for(const c of cameras)select.add(new Option(c.id,c.id));
    select.value=(cameras.find(c=>c.id===params.get('camera'))??cameras[0]).id;
    const full=link($('tools'),tr('Open','Otvoriť'),'');
    if($('equipment'))tab('model');
    function change(){
      const c=cameras.find(c=>c.id===select.value);
      const token=++request;
      preview?.dispose();preview=null;
      clear(stage);clear($('message'));
      navigate({camera:c.id});
      full.hidden=!!c.local;
      if(c.local){
        $('message').textContent=tr('Loading comparison…','Načítava sa porovnanie…');
        Promise.all([import('./asset-comparison.js'),fetchJSON('asset-data/'+current.id)])
          .then(([{compareAsset},rows])=>{
            if(request!==token)return;
            const row=rows.find(r=>r.camera===c.id&&r.id===c.source);
            preview=compareAsset({stage,api,asset:current.id,row,c,el,tr,link,button,message:$('message')});
          }).catch(error=>{
            if(request===token)$('message').textContent=tr('Comparison unavailable','Porovnanie nie je dostupné');
            console.error(error);
          });
        return;
      }
      full.href=c.url;
      const target=new URL(c.url,location.href);
      target.searchParams.set('embedded','asset');
      const frame=el(clear(stage),'iframe');
      frame.title=title(current)+' · '+c.id;
      frame.src=target.href;
      $('message').textContent=c.source===c.id?c.source:c.source+' · '+c.id;
    }
    select.onchange=change;
    change();
  }
  async function draw(){
    if(view==='compare'||current.kind==='Vehicles')return;
    const token=++request,message=$('message');
    clear($('tools'));
    message.textContent=tr('Building model…','Pripravuje sa model…');
    try{
      const {prepare}=await import('./asset-preview.js');
      if(token!==request)return;
      preview??=prepare(stage);
      const object=await preview.show(api,selection,view);
      if(token!==request)return;
      if(saved?.view===view)preview.restore(saved.pose);
      saved=null;
      message.textContent=tr('Drag to orbit · Scroll or pinch to zoom','Ťahaním otáčate · Kolieskom alebo prstami priblížite');
      button($('tools'),tr('Reset view','Obnoviť pohľad'),()=>preview.reset());
      if(object?.toggle){
        const caption=()=>object.playing?tr('Pause','Pauza'):tr('Play','Prehrať');
        const b=button($('tools'),caption(),()=>{object.toggle();b.textContent=caption()});
      }
    }catch(error){
      if(token!==request)return;
      preview?.dispose();preview=null;
      message.textContent=tr('3D preview unavailable.','3D náhľad nie je dostupný.');
      const route=studyRoute(api.get(current.id),current);
      if(route)link(el(clear(stage),'div',null,'placeholder'),tr('Open study ↗','Otvoriť štúdiu ↗'),'./'+route);
      console.error(error);
      button($('tools'),tr('Retry','Skúsiť znova'),draw);
    }
  }
  function tab(id){
    navigate({tab:id==='model'?'':id});
    for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.tab===id);
    const a=current;
    const node=clear(panel);
    node.scrollTop=0;
    if(id==='model'){
      const {entry}=api.get(a.id);
      if(entry.export==='buildStudy'&&String(a.era)==='1910')
        el(node,'p',tr('Shared reconstruction of the manor and St Sophia.','Spoločná rekonštrukcia kaštieľa a Kostola sv. Žofie.'));
      if(['frame','gateway','buildEdge'].includes(entry.export))
        el(node,'p',tr('Example assembly with illustrative dimensions.','Ukážková zostava s ilustračnými rozmermi.'));
      if(['settlement','span'].includes(entry.export))
        el(node,'p',tr('The crossing is shown in its village setting.','Most je zobrazený v prostredí obce.'));
      if(entry.export==='vehicle'){
        const equipment=el(node,'div');equipment.id='equipment';
        if(preview?.actions)garageControls();
        else el(equipment,'p',tr('Choose Model to edit finishes and operate fittings.','Pre nastavenia zvoľte Model.'));
      }
      const choices=el(node,'div',null,'choices');
      const reset=preset=>{
        selection={asset:a.id,preset,parameters:{...config.parameters[api.get(a.id).entry.export]}};
        navigate({preset:preset===initial?'':preset});
        tab('model');if(editable)draw();
      };
      ui.settings(choices,a,selection,editable,reset,()=>{
        const scroll=node.scrollTop;
        tab('model');node.scrollTop=scroll;draw();
      });
      if(editable&&choices.childElementCount){
        button(node,tr('Reset settings','Obnoviť nastavenia'),()=>reset(initial));
      }
      if(!choices.childElementCount)scores(a,node);
      if(editable){
        const d=el(node,'details',null,'recipe');
        el(d,'summary',tr('Selected settings · JSON','Vybrané nastavenia · JSON'));
        el(d,'pre',JSON.stringify(a.kind==='Vehicles'?{...selection,vehicle:settings}:selection,null,2));
      }
    }else if(id==='sources')evidence(a,node);
    else if(id==='uses')ui.trace(node,a);
    else{
      scores(a,node);
      photos(a,node);
      if(a.revision)link(node,tr('Reviewed build ','Hodnotená verzia ')+a.revision,'https://github.com/bodikp/zborov/commit/'+encodeURIComponent(a.revision));
      link(node,tr('Review dashboard','Všetky hodnotenia'),'reviews.html?open='+encodeURIComponent(a.id)+tr('','&lang=sk'));
      cameraRows(a,node);
    }
    records(a,node);
  }
  function restore(){
    for(const k of ['q','kind','location']){
      fields[k].value=params.get(k)??'';
      if(fields[k].selectedIndex<0)fields[k].selectedIndex=0;
    }
    const id=params.get('id')??params.get('asset');
    const match=id?assets.find(a=>a.id===id||a.aliases?.includes(id)):
      (params.get('q')||params.get('kind')||params.get('location')?filtered()[0]:assets.find(a=>a.id==='vegetation.tree.oak'))??assets[0];
    if(match)navigate({id:match.id,asset:''});
    select(match);
  }
  window.onpopstate=()=>{
    for(const k of [...params.keys()])params.delete(k);
    for(const [k,v] of new URLSearchParams(location.search))params.set(k,v);
    restore();
  };
  restore();
}
library().catch(error=>{
  $('message').textContent=tr('Unable to load the library. Reload this page.','Knižnica sa nenačítala. Obnovte stránku.');
  console.error(error);
});
