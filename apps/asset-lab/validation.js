import {cameraLink,readCamera} from './assets/scenes/lab-camera.js';
import {$} from './ui.js';
import {mixComparison} from './renderer/comparison.js';

const cases={
  fricka:['./#houses/H1/exterior','Compare the eaves, porch posts and door openings of the timber house.','Baked 3D is available in Exterior and Walk for the original presets.'],
  sophia:['./world/?scene#sophia','Follow the twin towers, nave and churchyard wall against the surveyed village.'],
  duklianska:['./duklianska.html#view=28&mode=full','Compare the salmon bay and stairs. The close view covers Duklianska 26–30. Production uses the 2026 village.'],
  homestead:['./world/?scene#homestead','An illustrative furnished house and trees placed in the valley for integration testing.'],
};
const id=Object.hasOwn(cases,location.hash.slice(1))?location.hash.slice(1):'fricka';
const [href,note,bake]=cases[id];
const base='validation/'+id,frame=$('frame'),mix=$('mix'),canvas=$('live');
$('place').value=id;
$('place').onchange=e=>location.href='validation.html#'+e.target.value;
// Release the previous scene, including its render context and worker pool.
window.onhashchange=()=>location.reload();
$('open').href=href;
window.updateStudy({page:'validation',id,title:$('place').selectedOptions[0].textContent,active:'render'});
const resume=new URLSearchParams(location.search).get('resume');
const previous=readCamera(location.search,id);
if(previous&&['world','production'].includes(resume)){
  $('open').textContent='Resume '+(resume==='production'?'Production':'Geometry');
  $('open').href=cameraLink(resume==='production'?'inspection.html#'+id:href,id,previous);
}
$('description').textContent=note;
$('cache').textContent=bake||'Live lighting during navigation. This scene has no published daylight bake.';
$('data').href=base+'.json';
$('still').href=$('plate').src=base+'.jpg';

let mode='wipe',aspect=4/3;
function show(next){
  mode=next;
  frame.className=mode;
  frame.style.setProperty('--ratio',aspect*(mode==='pair'?2:1));
  mix.hidden=!['wipe','fade'].includes(mode);
  mixComparison($('plate'),$('divider'),mode,+mix.value);
  for(const b of $('compareModes').children)b.setAttribute('aria-pressed',String(mode===b.dataset.mode));
}
for(const b of $('compareModes').children)b.onclick=()=>show(b.dataset.mode);
mix.oninput=()=>show(mode);
function wipe(e){
  if(mode!=='wipe')return;
  const r=frame.getBoundingClientRect();
  mix.value=100*(e.clientX-r.left)/r.width;
  show(mode);
}
frame.onpointerdown=e=>{frame.setPointerCapture(e.pointerId);wipe(e)};
frame.onpointermove=e=>{if(frame.hasPointerCapture(e.pointerId))wipe(e)};
const read=async path=>{
  const r=await fetch(path);
  if(!r.ok)throw Error('Missing '+path);
  return r.json();
};
function production({width,height}){
  return new Promise((resolve,reject)=>{
    const preview=document.createElement('iframe');
    preview.title='Fixed camera in the visitor engine';preview.tabIndex=-1;
    preview.src='inspection.html?fixed#'+id;
    const timeout=setTimeout(()=>finish(),150000);
    function finish(profile){
      clearTimeout(timeout);
      window.removeEventListener('message',ready);
      if(profile)resolve('Zborov production · '+profile);
      else{preview.remove();reject(Error('Visitor renderer unavailable'))}
    }
    function ready(e){
      if(e.origin===location.origin && e.source===preview.contentWindow && e.data?.comparison===id)
        finish(e.data.profile);
    }
    window.addEventListener('message',ready);
    // Changing from a wipe to a pair should scale the frame, never resize
    // the GPU buffer or change the production renderer’s quality selection.
    const container=document.createElement('div');
    container.className='lockedFrame';
    preview.width=width;preview.height=height;
    container.append(preview);canvas.replaceWith(container);
    new ResizeObserver(()=>{preview.style.transform='scale('+container.clientWidth/width+')'}).observe(container);
  });
}
async function draw(d){
  if(d.kind==='house'){
    const {enableTextures}=await import('./assets/household/surfaces.js');
    enableTextures();
    const {compareCanvas,plates}=await import('./cycles.js');
    const original=(await plates()).find(p=>p.name===d.key);
    if(!original)throw Error('House metadata missing');
    return compareCanvas({...original,...d.view,width:d.width,height:d.height},canvas);
  }
  if(d.kind==='world'||d.kind==='street'){
    if(d.kind==='street')$('surveyBase').textContent='Duklianska 26–30 · Full detail';
    $('production').hidden=false;
    $('production').href='inspection.html?camera=review#'+id;
    const visitor=new URLSearchParams(location.search).has('production');
    $('profiles').hidden=false;
    for(const name of ['surveyBase','visitorBase']){
      const url=new URL(location.href);
      if(name==='visitorBase')url.searchParams.set('production','');
      else url.searchParams.delete('production');
      $(name).href=url.href;
    }
    $(visitor?'visitorBase':'surveyBase').setAttribute('aria-current','page');
    if(visitor){
      $('notice').textContent='Building the village…';
      return production(d);
    }
    if(d.kind==='world'){
      const {drawSurvey}=await import('./review-world.js');
      await drawSurvey(canvas,d);
      return 'Live 3D · Geometry';
    }
  }
  const {createStreet}=await import('./g8-runtime.js');
  const spec=await read('g8/street.json');
  if(spec.signature!==d.recipe.signature)throw Error('Changed street geometry');
  const street=await createStreet(canvas,spec,()=>{},()=>{});
  const cache=street.cache,pages=[...spec.pages.keys()];
  cache.limit=pages.length;
  while(cache.items.size<pages.length){
    if(cache.failed.size)throw Error('Missing geometry');
    cache.update(pages,performance.now());
    if(!cache.pending.size)throw Error('Incomplete geometry');
    await Promise.race(cache.pending.values());
  }
  // Start the ordinary 220 ms refinement for the last resident pages too.
  cache.update(pages,performance.now());
  await new Promise(resolve=>setTimeout(resolve,230));
  const result=street.draw(d.view,{full:true,pixels:1,width:d.width,height:d.height},performance.now());
  if(result.mesh.missing)throw Error('Incomplete detail');
  return street.cpu?'Software preview':'Live 3D · Full detail';
}
async function load(){
  const d=await read(base+'.json');
  aspect=d.view.aspect;
  $('meta').textContent='Cycles '+d.blender+' · '+d.samples+' samples · '+d.width+' × '+d.height+' · '+d.view.fov+'° vertical · '+d.objects.toLocaleString()+' mesh objects';
  show('only');
  $('compareModes').hidden=true;
  await $('plate').decode();
  $('baseline').textContent=await draw(d);
  $('compareModes').hidden=false;$('notice').hidden=true;
  show('wipe');
}
load().catch(error=>{
  console.error(error);
  show('only');$('compareModes').hidden=true;
  $('notice').textContent='Comparison unavailable on this device. Open the study for other views.';
  $('baseline').textContent='Live view unavailable';
});
