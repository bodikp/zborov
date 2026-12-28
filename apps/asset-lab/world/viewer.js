import {displaySize,present} from '../rendering.js';
import {connectCamera,readCamera} from '../../../assets/scenes/lab-camera.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createRenderer} from '../../../packages/renderer/runtime.js';
import {applyView} from '../../../packages/renderer/shot.js';
import {createScene} from './scene.js';
import {landmarks,lookup} from '../../../assets/scenes/landmarks.js';
import {matches,subjects,photoLink,rememberVisit} from '../locations.js';
import {agreement,colors,survey,plan} from './map.js';

const specimen=new URLSearchParams(location.search).has('asset');
const el=id=>document.getElementById(id);
async function read(file){
  const r=await fetch(file);
  if(!r.ok)throw Error(file);
  return r;
}
const json=async file=>(await read(file+'.json')).json();
async function world(context){
  const arrays=await Promise.all(['ground','valley','relief'].map(async k=>(await read(k+'.bin')).arrayBuffer()));
  const {scene,select}=createScene(arrays);
  const canvas=el('scene'),R=createRenderer(T,'survey',{canvas,context});
  const camera=new T.PerspectiveCamera(46,1,.22,18000),controls=new OrbitControls(camera,canvas);
  // Ground-level visitor cameras may look up, with a close orbit target.
  controls.minDistance=.01;
  let light,profile;
  function draw(){if(!canvas.hidden)present(R,scene,camera)}
  function resize(){
    const {clientWidth:w,clientHeight:h}=canvas;
    if(!w||!h)return;
    displaySize(R,w,h);
    camera.aspect=w/h;camera.updateProjectionMatrix();draw();
  }
  controls.addEventListener('change',draw);
  return {resize,zoom(k){camera.position.sub(controls.target).divideScalar(k).add(controls.target);controls.update()},
    pose:()=>({eye:camera.position.toArray(),target:controls.target.toArray(),fov:camera.fov,light,profile}),
    show(i,feature,pose){
      const {clientWidth:w,clientHeight:h}=canvas,view=select(i,w/h,feature,specimen);
      ({light,profile}=pose||{});
      applyView(camera,pose||view,w,h);
      controls.target.fromArray(pose?.target||view.target);
      controls.maxDistance=Math.max(4700,camera.position.distanceTo(controls.target));
      controls.minDistance=Math.min(3,camera.position.distanceTo(controls.target));
      controls.update();resize();
    }};
}

async function start(){
  const [data,addresses,cameras,atlas]=await Promise.all([
    json('audit'),json('addresses'),json('cameras'),json('g7').catch(()=>null),
  ]);
  const index=survey(data,addresses), query=el('query'), list=el('views'), select=el('stations');
  const features=new Map(index.features.map(f=>[f.type.toLowerCase()+'-'+f.id,f]));
  const byBuilding=new Map(Object.entries(subjects).map(([id,s])=>[s.building,id]));
  const coverage=new Set(atlas?.entries.map(r=>r.id));
  const map=plan(el('plan'),data,null,f=>chooseFeature(f,false),index);
  const sceneTab=new URLSearchParams(location.search).has('scene');
  const context=el('scene').getContext('webgl2',{antialias:true});
  let mode='plan',preset=landmarks[0],selected,station,view,pending,failed=!context,serial=0;
  const key=()=>preset?.id || selected.type.toLowerCase()+'-'+selected.id;
  const active3D=()=>mode==='3d';
  // Switching to the plan leaves the last free camera untouched. Only reuse
  // it if the user returns to the same place and period.
  let orbitKey;
  const currentPose=()=>orbitKey===key()?view?.pose():null;
  const name=p=>subjects[p.id]?.name || ({'castle-1680':'Castle · 1680','castle-1955':'Castle · 1955','village-1955':'Village · 1955'}[p.id]||p.label);
  const cameraFor=(id,site)=>cameras.find(c=>c.id===id&&c.site===site);
  const address=f=>f.address||f.type+' '+f.id;

  for(const i of [2,1,0]){
    const label=document.createElement('span');
    label.style.setProperty('--tone',colors[i]);
    label.textContent=index.counts[i]+' '+agreement[i].toLowerCase();
    el('legend').append(label);
  }
  function drawer(open){
    el('survey').classList.toggle('open',open);
    el('places').setAttribute('aria-expanded',String(open));
    if(open)query.focus();
  }
  el('places').onclick=()=>drawer(true);
  el('closePlaces').onclick=()=>drawer(false);
  document.addEventListener('keydown',event=>{if(event.key==='Escape')drawer(false)});
  function renderList(){
    const q=query.value.trim();
    list.replaceChildren();
    let group;
    function row(category,title,detail,id,action){
      if(category!==group){
        const h=document.createElement('h3');h.textContent=group=category;list.append(h);
      }
      const b=document.createElement('button'),caption=document.createElement('small');
      b.dataset.preset=id;b.textContent=title;caption.textContent=detail;b.append(caption);
      b.onclick=()=>{drawer(false);action()};
      list.append(b);
    }
    for(const group of ['Landmarks','Village','Other periods & studies']){
      for(const p of landmarks){
        const subject=subjects[p.id];
        const type=subject?'Landmarks':p.year!==2026||p.kind==='demo'?'Other periods & studies':'Village';
        if(type!==group||!matches([name(p),p.title,p.id,p.year,subject?.building].join(' '),q))continue;
        const only3d=p.year!==2026||p.kind!=='village';
        row(type,name(p),p.kind==='demo'?'Fictional · 3D':p.title+(only3d?' · 3D':''),p.id,
          ()=>choose(p,only3d?'3d':mode));
      }
    }
    if(q){
      for(const c of cameras)if(matches(c.id+' '+c.kind,q))
        row('Photo Lab',c.id+' · '+subjects[c.site].name,c.kind,c.id,()=>choose(landmarks[lookup(c.site)],'plan',c.id));
      for(const [id,f] of features)if(matches([f.address,f.type,f.id,coverage.has(f.id)?'Zborov Street Atlas':''].join(' '),q))
        row('Survey',address(f),f.address?f.type+' · '+f.id:agreement[f.record.v[0]],id,()=>chooseFeature(f,true));
    }
    if(!list.children.length)list.textContent='No matching locations or features.';
    highlight();
  }
  function highlight(){
    for(const b of list.querySelectorAll('button'))
      b.setAttribute('aria-pressed',String(b.dataset.preset===key() || b.dataset.preset===station?.id));
  }
  query.oninput=renderList;
  query.onkeydown=e=>{if(e.key==='Enter')list.querySelector('button')?.click()};

  function choose(p,next,cameraId,restore){
    preset=p;
    const subject=subjects[p.id];
    selected=subject?features.get('building-'+subject.building):null;
    station=cameraFor(cameraId||subject?.camera,p.id);
    show(next,restore);
  }
  function chooseFeature(f,recenter){
    const site=f.type==='Building' && byBuilding.get(f.id);
    preset=site?landmarks[lookup(site)]:null;
    selected=f;
    station=site?cameraFor(subjects[site].camera,site):null;
    show(active3D()?'3d':mode,recenter?null:{extent:map.extent()});
  }
  function describe(){
    const id=preset?.id, year=preset?.year||2026, site=subjects[id];
    const subject=site, from=sceneTab?'scenes':'map';
    el('context').textContent=(selected?selected.type+' '+selected.id:'Zborov')+' · '+year;
    el('place').textContent=preset?name(preset):address(selected);
    const note=[];
    if(selected){
      if(preset && selected.address)note.push(selected.address);
      if(!preset&&!selected.address)note.push('No recorded address');
      note.push(agreement[selected.record.v[0]]+' · 2025 aerial edge agreement');
    }else if(preset.kind==='demo')note.push('Fictional placement · Integration study');
    else if(year!==2026)note.push(preset.title+' · Historical reconstruction');
    else note.push(preset.title+' · Geometry study');
    el('evidence').textContent=note.join(' · ');
    document.title=el('place').textContent+' · '+year+' · Zborov Lab';
    el('production').hidden=!preset;
    if(preset)connectCamera(el('production'),'../production.html#'+id,id,currentPose);
    const isolated=specimen&&preset?.kind==='castle'&&active3D();
    el('assets').toggleAttribute('aria-current',isolated);
    if(isolated)el('assets').setAttribute('aria-current','page');
    if(!sceneTab){
      if(isolated)el('map').removeAttribute('aria-current');
      else el('map').setAttribute('aria-current','page');
    }
    const link=el('study');
    link.hidden=false;
    if(preset?.kind==='castle'){
      link.textContent=isolated?'View with terrain':'Isolated asset';
      link.href=(isolated?'?scene#':'?asset#')+id;
    }else if(subject){
      link.textContent='Isolated asset';link.href='../#landmarks/'+id+'/orbit';
    }else if(selected?.type==='Building' && coverage.has(selected.id)){
      link.textContent='Street Atlas';link.href='../street-atlas.html#map/'+selected.id;
    }else if(selected?.type==='Building' && /^Duklianska (2[6-9]|30)$/.test(selected.address)){
      const house=Number(selected.address.split(' ')[1]);
      link.textContent='Street cameras';link.href='../duklianska.html#view='+(house===26?23:house)+'&mode=cluster';
    }else if(!selected&&year===2026&&preset.kind==='village'){
      link.textContent='Street Atlas';link.href='../street-atlas.html#map';
    }else link.hidden=true;
    select.hidden=el('photos').hidden=!station;
    if(station){
      select.replaceChildren(...cameras.filter(c=>c.site===id).map(c=>new Option(c.id+' · '+c.kind,c.id)));
      select.value=station.id;
      el('photos').href='../'+photoLink(id,from,station.id);
    }
    window.updateStudy?.({page:'world',id,title:el('place').textContent,from,mode,year,
      feature:selected,station:station?.id,isolated,failed,note:note.join(' · '),
      pose:currentPose,active:active3D()?'model':'evidence'});
    highlight();
  }
  function focus(){
    const review=mode==='review';
    if(station){
      const [u,v]=station.point;
      const dx=u-selected.x,dy=v-selected.y;
      map.focus(selected.x+dx/2,selected.y+dy/2,Math.max(75,Math.abs(dx)+65,Math.abs(dy)+65),review);
    }else{
      const {x,y,span}=selected||{x:preset.u,y:preset.v,span:preset.span};
      map.focus(x,y,span,review);
    }
  }
  async function show(next,restore){
    const token=++serial;
    const needs3D=preset && (preset.kind!=='village'||preset.year!==2026);
    const fallback=failed && next==='3d';
    const requested=preset;
    if(fallback)next='plan';
    if(next!=='3d'&&needs3D){
      // Historic and fictional presets do not have a 2026 evidence layer.
      preset=landmarks[0];selected=station=null;
    }
    mode=next;
    el('scene').hidden=!active3D();el('plan').hidden=active3D();
    for(const [id,value] of [['flat','plan'],['switch','3d'],['flags','review']])
      el(id).setAttribute('aria-pressed',String(value===mode));
    el('switch').disabled=failed;
    el('unavailable').hidden=!failed;
    el('unavailable').textContent=fallback&&needs3D
      ? name(requested)+' needs WebGL 2. Showing the 2026 village plan.'
      : '3D requires WebGL 2';
    el('legend').hidden=mode!=='review';
    el('mapHint').textContent=active3D()?'Drag to orbit · Pinch to zoom':'North up · Select a feature';
    el('mapProgress').hidden=true;
    describe();
    const hash='#'+mode+'/'+key()+(station?'/'+station.id:'');
    history.replaceState(null,'',fallback && needs3D?'#3d/'+requested.id:hash);
    if(!active3D()){
      el('status').textContent=mode==='review'?'2026 geometry · 2025 aerial edges':index.summary;
      map.mark(selected,station);
      if(restore?.extent)map.restore(restore.extent,mode==='review');else focus();
      return;
    }
    el('status').textContent='3D · '+(preset?.title||address(selected))+' · '+(preset?.year||2026);
    try{
      if(!view){
        el('mapProgress').textContent='Building village…';el('mapProgress').hidden=false;
        pending??=world(context);
        view=await pending;
      }
      if(token!==serial)return;
      el('mapProgress').hidden=true;
      view.show(preset?lookup(preset.id):0,preset?null:selected,restore?.pose);
      orbitKey=key();
    }catch(error){
      failed=true;
      console.error(error);
      if(token===serial)show('3d');
    }
  }

  select.onchange=()=>choose(preset,mode,select.value,active3D()?{pose:view?.pose()}:null);
  el('flat').onclick=()=>show('plan',active3D()?null:{extent:map.extent()});
  el('switch').onclick=()=>show('3d',active3D()?null:{pose:currentPose()});
  el('flags').onclick=()=>show(mode==='review'?'plan':'review',active3D()?null:{extent:map.extent()});
  for(const [id,f]of [['less',1/1.5],['more',1.5]])el(id).onclick=()=>(active3D()?view:map)?.zoom(f);
  el('recenter').onclick=()=>show(mode);
  new ResizeObserver(()=>active3D()?view?.resize():map.draw()).observe(el('surface'));
  if(sceneTab){
    el('scenes').setAttribute('aria-current','page');
    el('map').removeAttribute('aria-current');
    el('railTitle').textContent='Village scenes';
  }
  rememberVisit(()=>({query:query.value,scroll:list.scrollTop,extent:map.extent(),pose:active3D()?view?.pose():null}));
  function route(){
    const saved=history.state?.lab;
    const [first,id,camera]=location.hash.slice(1).split('/');
    const explicit=['plan','review','3d'].includes(first);
    const planLink=!first||new URLSearchParams(location.search).has('plan');
    const next=explicit?first:planLink?'plan':'3d';
    query.value=saved?.query||'';
    if(explicit && features.has(id)){
      const feature=features.get(id);
      const site=feature.type==='Building'&&byBuilding.get(feature.id);
      if(site)choose(landmarks[lookup(site)],next,camera,saved);
      else{
        preset=null;selected=feature;station=null;
        show(next,saved);
      }
    }else{
      const i=lookup(explicit?id:first);
      const p=landmarks[i<0?0:i];
      const pose=next==='3d'&&i>=0?readCamera(location.search,p.id):null;
      choose(p,next,camera,saved||(pose?{pose}:null));
    }
    renderList();
    list.scrollTop=saved?.scroll||0;
  }
  window.addEventListener('hashchange',route);
  route();
}
start().catch(e=>{el('status').textContent='Could not load the geometry. Reload to try again.';console.error(e)});
