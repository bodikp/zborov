import {walkView,look,benchmarkView,limit,summarize,start} from './assets/scenes/g8-path.js';
const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s));
const num=n=>n>=1e6?(n/1e6).toFixed(2)+' M':n>=1000?(n/1000).toFixed(1)+' k':String(n);
const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
const tr=(en,sl)=>sk?sl:en;
let sk=localStorage.getItem('atlas-lang')==='sk';
const modes=all('[data-mode]'),strip=$('strip'),stage=$('stage'),canvas=$('gl');
const labels={
  23:['Pale hipped roof, three windows on the bend and a side entrance.','Svetlá valbová strecha, tri okná v zákrute a bočný vchod.'],
  25:['Orchard approach. Compare the gaps in the crowns against the roof.','Prístup cez sad. Porovnajte medzery v korunách pred strechou.'],
  26:['Garden gate, utility pole and the path to the covered entrance.','Brána do záhrady, stĺp a chodník ku krytému vchodu.'],
  27:['Looking along the fence toward the bend and the next house.','Pohľad popri oplotení k zákrute a ďalšiemu domu.'],
  28:['A salmon-colored bay, a clipped dormer and stairs beside the terrace.','Lososový výstupok, zrezaný vikier a schody pri terase.'],
  29:['Five windows below a red gable. Follow the eaves over the porch.','Päť okien pod červenou strechou. Sledujte odkvap nad verandou.'],
  30:['Twin dormers, a sheltered corner and the view down the street.','Dva vikiere, krytý roh a výhľad dolu ulicou.']
};
const params=new URLSearchParams(location.hash.slice(1));
let mode=modes.find(b=>b.dataset.mode===params.get('mode'))?.dataset.mode||'cluster';
let live,loading,failed=false,playing=false,walking=false,running=false,stop=false;
let startTime,firstDrawMs,firstSettledMs;
let turn=0,pitch=0,zoom=1,request=0,previous=0,lastReport=0,lastData,lastFile;
const pixels=()=>Number($('pixels').value);
const progress=msg=>{$('busy').textContent=msg;$('busy').hidden=!msg};
const value=(id,text)=>{$(id).textContent=text};
const spec=await fetch('./g8/street.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()})
  .catch(e=>{progress('Could not load the street. Reload to retry.');throw e});
let current=spec.views.find(v=>v.id===Number(params.get('view')))||spec.views[4];
function nearest(v){
  let best=Infinity,j=0;
  for(let i=0;i<=120;i++){
    const p=spec.track[start-146+i],dist=Math.hypot(v.eye[0]-p[0],v.eye[2]-p[2]);
    if(dist<best){best=dist;j=i}
  }
  return j;
}
for(const v of spec.views){
  const button=document.createElement('button');
  if(v.image){
    const img=document.createElement('img');
    img.src='./g8/'+v.image;img.alt='';
    button.append(img);
  }
  button.append('SV-0'+v.id);
  button.title='Duklianska '+v.house+' · '+v.heading+'°';
  button.onclick=()=>select(v);
  strip.append(button);
}
function translate(){
  document.documentElement.lang=sk?'sk':'en';
  for(const n of all('[data-sk]')){
    n.dataset.en??=n.textContent;
    n.textContent=tr(n.dataset.en,n.dataset.sk);
  }
  value('lang',tr('SK','EN'));
}
function reset(){turn=0;pitch=0;zoom=1}
function stopWalk(){playing=false;previous=0}
let previousView;
function select(v){
  if(running)return;
  previousView=null;current=v;walking=false;stopWalk();reset();
  $('station').value=nearest(current);
  if(!v.image&&['cycles','split'].includes(mode))mode='cluster';
  sync();
}
function sync(){
  const v=current,still=mode==='cycles',split=mode==='split';
  const liveMode=!still&&!failed;
  for(const b of modes){
    b.setAttribute('aria-pressed',b.dataset.mode===mode);
    b.disabled=running||(!v.image&&['cycles','split'].includes(b.dataset.mode))||(failed&&b.dataset.mode!=='cycles');
  }
  for(const [i,b] of [...strip.children].entries()){
    b.setAttribute('aria-pressed',v===spec.views[i]&&!walking);
    b.disabled=running;
  }
  const src='./g8/'+v.image;
  if(v.image&&$('plate').getAttribute('src')!==src)$('plate').src=src;
  $('plate').hidden=!v.image||(!still&&!split&&!!live);
  $('gl').hidden=still;
  stage.classList.toggle('split',split&&!!live);
  $('right').hidden=$('divider').hidden=$('wipe').hidden=!split||!live;
  $('legend').hidden=!liveMode||!$('heat').checked;
  $('settings').disabled=!liveMode||running;
  $('pixels').disabled=mode==='full';
  $('stats').hidden=still;
  $('info').hidden=!still;
  value('info',tr('Blender Cycles · Full geometry. Select a frame below or compare it with the live camera.','Blender Cycles · Plná geometria. Vyberte záber alebo ho porovnajte so živou kamerou.'));
  $('ref').href=v.url;
  $('ref').hidden=walking;
  value('heading',walking?'1.65 m':v.heading+'° · '+v.horizontal+'° FOV');
  value('source',walking?tr('Sidewalk','Chodník'):'SV-0'+v.id);
  value('house',walking?'Duklianska 26–30':'Duklianska '+v.house);
  value('about',walking?tr('Move along the opposite sidewalk. Drag to look around or zoom in to inspect the details.','Prejdite sa po protiľahlom chodníku. Potiahnutím sa rozhliadnite alebo si priblížte detaily.'):tr(...labels[v.id]));
  value('hint',split?tr('Drag the divider to compare.','Potiahnite deliacu čiaru.'):still?tr('Offline render · estimated camera height 2.55 m','Render · odhadovaná výška kamery 2,55 m'):tr('Drag to look · Pinch or scroll to zoom · W / S to walk','Potiahnite pre rozhľad · Priblížte dvoma prstami · W / S pre chôdzu'));
  value('label',still?'Cycles':mode==='full'?tr('Full detail','Plný detail'):tr('Clusters','Klastre'));
  if(live?.cpu&&!still)$('label').textContent+=' · CPU';
  $('software').hidden=!live?.cpu||still;
  value('walk',playing?tr('Pause','Pauza'):tr('Walk','Prechádzka'));
  value('meters',Math.round(+$('station').value)+' m');
  value('px',pixels().toFixed(2)+' px');
  value('test',running?tr('Stop test','Zastaviť test'):tr('Benchmark walk','Test prechádzky'));
  for(const id of ['reset','walk','station'])$(id).disabled=running||failed;
  $('test').disabled=failed||!live;
  $('lang').disabled=running;
  history.replaceState(null,'','#view='+v.id+'&mode='+mode);
  window.updateStudy({page:'g8',id:'duklianska',title:walking?'Duklianska 26–30':'Duklianska '+v.house+' · SV-0'+v.id,
    sk,station:v.id,mode,choose:id=>select(spec.views.find(view=>view.id===id)),active:still||split?'render':'model'});
  if(still)progress('');
  else if(!live&&!loading)start3D();
  else if(!live)progress(tr('Preparing live view…','Príprava 3D…'));
  else renderSoon();
}
function refuse(e){
  console.error(e);
  failed=true;stop=true;stopWalk();
  if(current.image){mode='cycles';walking=false;sync()}
  else progress(tr('3D unavailable','3D nie je k dispozícii'));
  value('status',tr('Live view unavailable. Reload to retry WebGL 2.','Živé zobrazenie nie je dostupné. Skúste obnoviť WebGL 2.'));
}
async function start3D(){
  loading=true;
  startTime=performance.now();
  try{
    progress(tr('Loading the street…','Načítavam ulicu…'));
    const {createStreet}=await import('./g8-runtime.js');
    live=await createStreet(canvas,spec,()=>{if(mode!=='cycles')progress(tr('Preparing trees and surfaces…','Príprava stromov a povrchov…'))},renderSoon);
    progress('');sync();
  }catch(e){refuse(e)}
}
function renderSoon(){
  if(!live||request||running||failed||mode==='cycles')return;
  request=requestAnimationFrame(t=>{request=0;try{render(t)}catch(e){refuse(e)}});
}
function report(data){
  const {mesh,canopy,sent,reference,triangles,calls,resident,failed:lost}=data;
  value('saved',reference?Math.round(100*(1-sent/reference))+'% '+tr('saved','úspora'):'—');
  $('meter').firstElementChild.style.width=(reference?100*sent/reference:0)+'%';
  value('sent',num(sent)+' '+tr('drawn','vykreslené'));
  value('total',num(reference)+' '+tr('full','plné'));
  value('arch',num(mesh.triangles)+' / '+num(mesh.total));
  value('leaves',num(canopy.leafTris)+' / '+num(canopy.referenceTris));
  value('pages',resident+' / '+spec.pages.length+' · '+(data.bytes/1048576).toFixed(1)+' MB');
  value('whole',num(triangles)+' · '+calls+' '+tr('draws','volaní'));
  if(!running){
    if(lost)progress(tr('Missing detail. Reload to retry.','Chýba detail. Obnovte stránku.'));
    else if(mesh.missing&&mode==='full')progress(tr('Loading full detail…','Načítanie detailov…'));
    else progress('');
  }
}
function render(t){
  if(running||failed||mode==='cycles')return;
  if(playing){
    const s=+$('station').value+Math.min(120,t-(previous||t))*.003;
    $('station').value=s;
    value('meters',Math.round(s)+' m');
    if(s>=120){stopWalk();sync()}
    previous=t;
  }
  const from=walking?walkView(spec.track,+$('station').value):current;
  const width=live.slow?640:Math.min(1440,Math.max(640,Math.round(canvas.clientWidth*devicePixelRatio/8)*8));
  lastData=live.draw(look(from,turn,pitch,zoom),{pixels:pixels(),full:mode==='full',debug:$('heat').checked,width},t);
  firstDrawMs??=performance.now()-startTime;
  if(!lastData.mesh.missing&&!lastData.failed)firstSettledMs??=performance.now()-startTime;
  if(t-lastReport>140||!playing){report(lastData);lastReport=t}
  if(playing||lastData.mesh.morphing)renderSoon();
}

function move(v,play=false){
  if(running||failed)return;
  const fresh=!walking;
  if(fresh)reset();
  previousView=null;walking=true;playing=play;previous=0;
  if(mode!=='full')mode='cluster';
  $('station').value=limit(v,0,120);
  if(fresh||play)sync();
  else{value('meters',Math.round(v)+' m');value('walk',tr('Walk','Prechádzka'));renderSoon()}
}
for(const b of modes)b.onclick=()=>{
  if(running)return;
  const fixed=k=>k==='split'||k==='cycles';
  const next=b.dataset.mode;
  if(fixed(next)&&!fixed(mode)){
    previousView={turn,pitch,zoom,walking,station:$('station').value};
    walking=false;stopWalk();reset();$('station').value=nearest(current);
  }else if(!fixed(next)&&previousView){
    ({turn,pitch,zoom,walking}=previousView);
    $('station').value=previousView.station;previousView=null;
  }
  mode=next;sync();
};
$('station').oninput=e=>move(+e.target.value);
$('walk').onclick=()=>{
  if(playing){stopWalk();sync()}
  else move(+$('station').value>=119.9?0:+$('station').value,true);
};
$('reset').onclick=()=>select(current);
$('heat').onchange=sync;
$('pixels').oninput=()=>{value('px',pixels().toFixed(2)+' px');renderSoon()};
$('wipe').oninput=e=>stage.style.setProperty('--split',e.target.value+'%');
$('expand').onclick=()=>{stage.classList.toggle('expanded');renderSoon()};
$('lang').onclick=()=>{sk=!sk;localStorage.setItem('atlas-lang',sk?'sk':'en');translate();sync()};
canvas.onwebglcontextlost=e=>{e.preventDefault();refuse(Error('WebGL context lost'))};
window.addEventListener('resize',renderSoon);
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'){stage.classList.remove('expanded');stop=true;renderSoon()}
  if(e.target.matches('input,select,textarea')||running||e.ctrlKey||e.metaKey||e.altKey)return;
  if(['w','s'].includes(e.key.toLowerCase()))move(+$('station').value+(e.key.toLowerCase()==='w'?.6:-.6));
});
const touches=new Map();
const gap=()=>{const [a,b]=[...touches.values()];return b?Math.hypot(a.x-b.x,a.y-b.y):0};
canvas.onpointerdown=e=>{
  if(running)return;
  canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
};
canvas.onpointermove=e=>{
  const prev=touches.get(e.pointerId);
  if(!prev||running||mode==='split')return;
  const old=gap();
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(old)zoom=limit(zoom*gap()/old,.7,4);
  else{
    const scale=.0025/zoom;
    turn-=(e.clientX-prev.x)*scale;pitch=limit(pitch+(e.clientY-prev.y)*scale,-1.2,1.2);
  }
  renderSoon();
};
canvas.onlostpointercapture=e=>touches.delete(e.pointerId);
canvas.onwheel=e=>{
  if(running||mode==='split')return;
  e.preventDefault();zoom=limit(zoom*Math.exp(-e.deltaY*.001),.7,4);renderSoon();
};

$('test').onclick=async()=>{
  if(running){stop=true;return}
  if(!live||failed)return;
  stopWalk();running=true;stop=false;
  const old=mode,oldLimit=live.cache.limit;live.cache.limit=spec.pages.length;mode='cluster';sync();progress('');
  $('save').hidden=true;
  const results={signature:spec.signature,pixels:pixels(),resolution:[1280,720],renderer:live.cpu?'canvas':'webgl2',
    startup:{firstDrawMs,firstSettledMs},passes:[]};
  const options={pixels:pixels(),debug:false,width:1280,height:720};
  try{
    // Load both traversal directions before timing. Never call a missing page
    // a reference or count a stalled background tab as a successful pass.
    value('status',tr('Warming up…','Zahrievanie…'));
    // Pin all detail for this test only. A cold request in a measured pass
    // would give one of the two modes a different workload.
    const pages=Array.from(spec.pages.keys()),cache=live.cache;
    while(!stop&&cache.items.size<pages.length){
      if(cache.failed.size)throw Error('Incomplete geometry');
      cache.update(pages,performance.now());
      await Promise.race(cache.pending.values());
    }
    cache.update([...cache.items.keys()],performance.now());
    for(let i=0;i<8&&!stop;i++){
      live.draw(benchmarkView(spec.track,i,8),{...options,full:i%2===0},await frame());
    }
    await new Promise(resolve=>setTimeout(resolve,230));
    for(let run=0;run<3&&!stop;run++)for(const full of [false,true]){
      if(stop)break;
      const label=full?tr('Full detail','Plný detail'):tr('Clusters','Klastre');
      value('label',label+(live.cpu?' · CPU':'')+' · '+(run+1)+' / 3');
      const times=[],triangles=[],blocks=[],calls=[],activeBytes=[];
      let tick=await frame();
      for(let i=0;i<120&&!stop;i++){
        if(document.hidden)throw Error('Background tab');
        const d=live.draw(benchmarkView(spec.track,i),{...options,full},tick);
        if(d.failed||d.mesh.missing)throw Error('Incomplete geometry');
        if(i%10===0){report(d);value('status',label+' · '+(run+1)+' / 3 · '+(i+1)+' / 120')}
        const next=await frame();
        times.push(next-tick);tick=next;triangles.push(d.triangles);blocks.push(d.canopy.blocks);
        calls.push(d.calls);activeBytes.push(d.bytes);
      }
      if(!stop)results.passes.push({run:run+1,mode:full?'full':'cluster',...summarize(times),times,triangles,blocks,calls,activeBytes});
    }
    if(stop){value('status',tr('Stopped.','Zastavené.'));return}
    const describe=m=>results.passes.filter(p=>p.mode===m).map(p=>p.p95.toFixed(1)).join(' / ')+' ms';
    value('status','P95 · '+tr('Clusters','Klastre')+' '+describe('cluster')+'\n'+tr('Full detail','Plný detail')+' '+describe('full'));
    if(lastFile)URL.revokeObjectURL(lastFile);
    $('save').href=lastFile=URL.createObjectURL(new Blob([JSON.stringify(results)],{type:'application/json'}));
    $('save').hidden=false;
  }catch(e){
    console.warn(e);value('status',tr('Run incomplete. Keep the tab open and check the connection.','Neúplný test. Nechajte kartu otvorenú a skontrolujte spojenie.'));
  }finally{
    live.cache.limit=oldLimit;running=false;mode=failed?'cycles':old;sync();
  }
};
translate();select(current);
