import {present} from './rendering.js';
import {createRenderer,studioLights} from './renderer/runtime.js';
import {applyView} from './renderer/shot.js';
// Compare the Lab against an offline Cycles exposure. The inspection scene
// is isolated so looking at a reference cannot overwrite a work in progress.
import * as T from 'three';
import { assembly, disposeAsset } from './assets/household/catalog.js';
import { display } from './assets/household/display.js';
import { library } from './assets/household/recipes.js';
import { softwareRenderer } from './software.js';
import { $,toast } from './ui.js';

let catalogue;
export const plates=()=>catalogue??=fetch('./cycles/index.json').then(r=>r.ok?r.json():[]).catch(()=>[]);
const v=(...xyz)=>new T.Vector3(...xyz);

import {fromRecipe} from './assets/household/households.js';
export function compareCanvas(d,canvas) {
  const bank=library();
  const {id}=d.recipe;
  if(d.recipe.version===1)bank.restore(d.recipe);
  const model=d.recipe.version===2?fromRecipe(d.recipe):assembly(id,bank.get(id),bank.get,bank.populated(id));
  const mesh=display(model), scene=new T.Scene();
  const camera=new T.PerspectiveCamera(d.fov,d.width/d.height,.001,500);
  applyView(camera,d,d.width,d.height);
  const {sky,sun,rim}=studioLights(T,d.shot || 'room');
  const radius=v(...d.extent).length()*.64;
  const center=new T.Box3().setFromObject(mesh).getCenter(v());
  sun.position.set(-1.4,2.7,1.9).multiplyScalar(radius).add(center);
  sun.target.position.copy(center);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.001,far:7*radius});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=radius*.001;
  sun.shadow.bias=-.00011;
  sun.shadow.mapSize.set(1024,1024);
  const floor=new T.Mesh(new T.PlaneGeometry(240,240),new T.ShadowMaterial({opacity:.23}));
  floor.rotation.x=-Math.PI/2;
  floor.position.y=d.base-.0005;
  floor.receiveShadow=true;
  scene.add(mesh,sun,sun.target,rim,sky,floor);
  const buffer=document.createElement('canvas');
  const context=buffer.getContext('webgl2',{alpha:true,antialias:true});
  const renderer=context?createRenderer(T,'comparison',{canvas:buffer,context})
    :softwareRenderer(buffer,sun,{light:1,wind:0});
  try{
    renderer.setSize(d.width,d.height);
    if(renderer.cpu)renderer.shadowMap.enabled=true;

    present(renderer,scene,camera);
    canvas.width=d.width;
    canvas.height=d.height;
    canvas.getContext('2d').drawImage(buffer,0,0);
    return renderer.cpu?'Software preview':'Live 3D · Studio';
  }finally{
    floor.geometry.dispose();floor.material.dispose();sun.shadow.dispose();
    disposeAsset(mesh);disposeAsset(model.root);
    renderer.dispose?.();
    renderer.forceContextLoss?.();
  }
}

export function renderShelf(entry, current, openModel, language) {
  const id=entry.id, btn=$('plates'), dialog=$('exposure');
  const t=(en,sk)=>language()?sk:en;
  let active=true, request=0;
  const available=plates().then(all=>all.filter(p=>p.recipe.id===id));
  available.then(rows=>{if(active)btn.hidden=!rows.length});
  function close(){
    if(!dialog.open)return;
    dialog.close();
    dialog.replaceChildren();
  }
  async function open(name) {
    const lang=language(), label=entry[lang?'sk':'en'];
    const rows=await available;
    if(!active)return;
    if(!rows.length){toast('No Cycles renders for this build');return}
    const selected=rows.find(d=>d.name===name)||rows.find(d=>d.recipe.config.variant===current())||rows[0];
    const restore=location.hash;
    dialog.innerHTML=`<div class="plateHeader"><div><div class="overline">Blender · Cycles</div>
      <h2></h2></div><button type="button" id="closePlate" aria-label="Close">×</button></div>
      <div class="plateBar" id="platesNav"></div>
      <div class="plateFrame">
        <canvas id="labFrame"></canvas><img id="offlineFrame" alt="">
        <div class="separator"></div>
      </div>
      <div class="plateBar plateMix"><button id="leftPlate">Lab</button>
        <input type="range" id="curtain" min="0" max="100" value="100" aria-label="Cycles reveal">
        <button id="rightPlate">Cycles</button>
      </div>
      <div class="plateFoot"><span id="plateText"></span>
        <a id="museumPlate" target="_blank" rel="noopener"></a><a id="fullPlate" target="_blank" rel="noopener"></a><button id="inspectPlate"></button></div>`;
    dialog.querySelector('h2').textContent=label;
    $('closePlate').onclick=close;
    dialog.onclose=()=>{
      request++;
      if(active&&location.hash.includes('/cycles-'))history.replaceState(null,'',restore);
    };
    dialog.onclick=e=>{if(e.target===dialog&&e.clientY<dialog.getBoundingClientRect().top)close()};
    const frame=dialog.querySelector('.plateFrame');
    const slide=$('curtain'), image=$('offlineFrame');
    const draw=()=>{
      frame.style.setProperty('--split',slide.value+'%');
      frame.classList.toggle('split',slide.valueAsNumber>0&&slide.valueAsNumber<100);
    };
    slide.oninput=draw;
    $('leftPlate').onclick=()=>{slide.value=0;draw()};
    $('rightPlate').onclick=()=>{slide.value=100;draw()};
    $('fullPlate').textContent=t('Full size ↗','Plná veľkosť ↗');
    $('inspectPlate').textContent=t('Load preset in 3D','Načítať variant v 3D');
    function choose(d){
      const seq=++request;
      const path='./cycles/'+d.name+'.jpg';
      history.replaceState(null,'',restore.split('/').slice(0,2).join('/')+'/cycles-'+d.name);
      image.alt=label+' · '+d.name;
      image.src=path;
      $('fullPlate').href=path;
      const photo=$('museumPlate');
      photo.hidden=d.shot==='studio';
      photo.textContent=t('Museum photo ↗','Fotografia ↗');
      photo.href='./rooms.html'+(lang?'?sk':'')+'#'+d.name;
      $('inspectPlate').onclick=()=>{close();openModel(d.recipe)};
      const name=d.shot==='studio'?entry.variants[lang][d.recipe.config.variant]:
        label.split(' · ')[0]+' · '+(d.recipe.style?t('Household II','Domácnosť II'):t('Household I','Domácnosť I'));
      $('plateText').textContent=name+' · '+d.width+' × '+d.height+' · '+d.samples+
        t(' samples',' vzoriek')+(d.denoise?' · OIDN':'')+t(' · Saved preset',' · Uložený variant');
      for(const b of $('platesNav').children)b.setAttribute('aria-pressed',String(b.dataset.name===d.name));
      slide.value=100;draw();
      const canvas=$('labFrame');
      canvas.width=1;
      requestAnimationFrame(()=>{
        if(seq!==request||!active||!dialog.open)return;
        compareCanvas(d,canvas);
      });
    }
    for(const row of rows){
      const b=document.createElement('button');
      b.textContent=row.shot==='studio'?row.name.at(-1):t('Home ','Domov ')+(row.recipe.style?'II':'I');
      b.dataset.name=row.name;
      b.onclick=()=>choose(row);
      $('platesNav').append(b);
    }
    dialog.showModal();
    dialog.scrollTop=0;
    choose(selected);
  }
  btn.onclick=()=>open();
  return {open,dispose(){active=false;request++;btn.hidden=true;btn.onclick=null;close()}};
}
