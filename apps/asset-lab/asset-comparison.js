import {mixComparison} from './renderer/comparison.js';
import {subjects} from './photo-subjects.js';
import {projectPoint} from './photo-fit.js';

// Crosses mark the photograph. The line ends at the model projection.
// A silhouette extremum only constrains its measured axis.
function marks(frame,v,observed=false){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 '+v.width+' '+v.height);
  svg.setAttribute('aria-hidden','true');
  for(const key of ['points','checks']){
    const r=v.width/190;
    for(const p of v[key]??[]){
      const [x,y]=projectPoint(v.pose,p,v.width,v.width/v.height,v.scale,v.shiftX);
      const u=p[3]??x,w=p[4]??y;
      const path=document.createElementNS(svg.namespaceURI,'path');
      const cross=(p[3]!=null?'M'+u+' '+(w-r)+'v'+(2*r):'')+(p[4]!=null?'M'+(u-r)+' '+w+'h'+(2*r):'');
      path.setAttribute('d',observed?cross:cross+'M'+u+' '+w+'L'+x+' '+y);
      path.setAttribute('stroke',key==='checks'?'#71efff':'#ffce54');
      path.setAttribute('stroke-width',r*.38);
      svg.append(path);
    }
  }
  frame.append(svg);
  return svg;
}

export function compareAsset({stage,api,asset,row,c,el,tr,link,button,message,navigate,mountWorld}){
  const v=row.view;
  const subject=c.local&&asset===subjects[row.id]?.asset?subjects[row.id]:null;
  const prefix='./photos/'+row.id+'-';
  const requested=new URLSearchParams(location.search).get('difference');
  let preview,stats,isolated=!!subject;
  const box=el(stage,'div',null,'photoMatch');
  const area=el(box,'div',null,'matchArea');
  const frame=el(area,'div',null,'matchFrame');
  const ratio=v.width/v.height;
  const model=el(frame,'div',null,'matchModel');
  const photo=el(frame,'div',null,'matchImage');
  const img=el(photo,'img');
  img.alt=row.title??row.id;img.draggable=false;img.referrerPolicy='no-referrer';
  const status=el(photo,'span',tr('Loading photo…','Načítava sa fotografia…'),'matchStatus');
  el(photo,'b',tr('Photo','Fotografia'),'matchLabel');
  const render=el(model,'div',null,'matchRender');
  const plate=el(model,'img');plate.hidden=true;plate.alt='Cycles';
  const modelLabel=el(model,'b','Model','matchLabel');
  const diagnostic=el(frame,'img');diagnostic.hidden=true;diagnostic.className='pixelMap';
  const divider=el(frame,'div',null,'matchDivider');
  const dots=marks(model,v);
  const observed=marks(photo,v,true);
  observed.style.display='none';
  dots.style.display='none';
  const controls=el(box,'div',null,'matchControls');
  const mode=el(controls,'select');
  mode.setAttribute('aria-label',tr('Comparison mode','Režim porovnania'));
  for(const [value,name] of [['pair',tr('Side by side','Vedľa seba')],['wipe',tr('Wipe','Posun')],['fade',tr('Overlay','Prekrytie')],
    ['photo',tr('Photo','Fotografia')],['model','Model']])mode.add(new Option(name,value));
  const engine=el(controls,'select');
  engine.hidden=true;
  engine.setAttribute('aria-label',tr('Renderer','Vykresľovanie'));
  engine.add(new Option('WebGL','live'));
  const cutout=button(controls,tr('Car only','Len auto'),()=>{isolated=!isolated;sync()});
  cutout.hidden=!subject;
  const slider=el(controls,'input');
  slider.type='range';slider.value=50;slider.setAttribute('aria-label',tr('Photo share','Podiel fotografie'));
  const toggle=button(controls,tr('Marks','Body'),()=>{
    const visible=dots.style.display==='none';
    dots.style.display=observed.style.display=visible?'':'none';
    toggle.setAttribute('aria-pressed',visible);
    report();
  });
  toggle.setAttribute('aria-pressed',false);
  toggle.hidden=!v.points?.length;
  const viewer=stage.closest('#viewer');
  function expand(on){
    viewer.classList.toggle('expanded',on);
    size.textContent=on?tr('Restore','Zmenšiť'):tr('Expand','Zväčšiť');
    size.setAttribute('aria-pressed',on);
  }
  const size=button(controls,'',()=>expand(!viewer.classList.contains('expanded')));
  expand(viewer.classList.contains('expanded'));
  const escape=e=>{if(e.key==='Escape')expand(false)};
  window.addEventListener('keydown',escape);
  const load=button(controls,tr('Local photo','Miestna snímka'),()=>input.click());
  load.title=tr('Stays in this browser','Zostane iba v tomto prehliadači');
  const input=el(controls,'input');
  input.type='file';input.accept='image/*';input.hidden=true;
  const caption=el(box,'div',null,'matchCredit');
  if(row.sourceUrl){
    const source=link(caption,tr('Source','Zdroj')+' · '+row.id+' ↗',row.sourceUrl);
    source.target='_blank';source.rel='noreferrer';
  }else el(caption,'span',row.id);
  for(const {world,name,era,key} of row.worlds??[]){
    const params=new URLSearchParams({world,lang:tr('en','sk')});
    link(caption,tr('In world','Vo svete')+' · '+name+' '+era+' ↗','world-photos.html?'+params+'#'+key);
  }
  if(row.credit)el(caption,'span',row.credit);
  if(['CC BY-SA 4.0','CC-BY-SA-4.0'].includes(row.license)){
    const license=link(caption,row.license,'https://creativecommons.org/licenses/by-sa/4.0/');
    license.target='_blank';license.rel='noreferrer';
  }else if(row.license)el(caption,'span',row.license);
  const legend=el(caption,'strong',null,'pixelLegend');
  const sample=el(caption,'output',null,'pixelLegend');
  // Read the local error image at native coordinates, never a resampled copy
  // or the cross-origin photograph. Works with touch as well as a mouse.
  if(subject){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingEnabled=false;
    frame.onclick=e=>{
      if(diagnostic.hidden||!diagnostic.complete||!diagnostic.naturalWidth)return;
      const box=diagnostic.getBoundingClientRect();
      const x=Math.floor((e.clientX-box.left)*diagnostic.naturalWidth/box.width);
      const y=Math.floor((e.clientY-box.top)*diagnostic.naturalHeight/box.height);
      ctx.clearRect(0,0,1,1);
      ctx.drawImage(diagnostic,x,y,1,1,0,0,1,1);
      const [r,g,b,a]=ctx.getImageData(0,0,1,1).data;
      const delta=!a?tr('Outside','Mimo'):r===0&&b===255?tr('Missing','Chýba'):
        r===255&&g===87?tr('Extra','Navyše'):mode.value==='rgb'?'Δ '+r+'/255':tr('Both','Obe');
      sample.textContent=x+', '+y+' · '+delta;
    };
  }
  const full=link(caption,tr('Full resolution ↗','Plné rozlíšenie ↗'),'');
  full.target='_blank';full.rel='noreferrer';full.hidden=true;
  let url,closed=false,loaded=false,failed=false,loading=!!row.previewUrl;
  const report=()=>{
    if(closed)return;
    if(stats&&mode.value==='rgb'){
      message.textContent=tr('Black = match · White = maximum error · Overlap only','Čierna = zhoda · Biela = najväčšia chyba · Iba prekrytie');
    }
    else if(stats&&mode.value==='outline'){
      const count=n=>n.toLocaleString();
      message.textContent=tr('Cyan · missing','Tyrkysová · chýba')+' '+count(stats.missing)+'   '+
        tr('Orange · extra','Oranžová · navyše')+' '+count(stats.excess);
    }
    else if(failed&&engine.value==='live')message.textContent=tr('Model unavailable · Check WebGL','Model nie je dostupný · Skontrolujte WebGL');
    else if(loading)message.textContent=tr('Loading photo…','Načítava sa fotografia…');
    else if(!loaded)message.textContent=tr('Load a local photo to compare','Na porovnanie načítajte miestnu snímku');
    else if(!c.fit)message.textContent=tr('Approximate position','Približná poloha');
    else if(dots.style.display!=='none')message.textContent=c.check?
      tr('Gold · fit   Blue · held out','Zlatá · kalibrácia   Modrá · kontrola'):
      tr('Gold · fit controls only','Zlatá · iba kalibrácia');
    else if(subject)message.textContent=tr('Mean control error','Priemerná chyba bodov')+' · '+c.fit.mean.toFixed(1)+' px / '+v.width+' px';
    else message.textContent=tr('Mean fit error','Priemerná chyba')+' · '+c.fit.mean.toFixed(1)+' px · '+c.fit.percent.toFixed(2)+'%';
  };
  // Narrow screens can stack landscape photos without cropping either layer.
  function layout(){
    const pair=mode.value==='pair';
    const stack=pair&&area.clientWidth<520&&area.clientWidth<area.clientHeight*ratio;
    frame.classList.toggle('stack',stack);
    frame.style.setProperty('--ratio',ratio*(stack ? .5 : pair ? 2 : 1));
  }
  const observer=new ResizeObserver(layout);
  observer.observe(area);
  function sync(){
    const map=m=>m==='outline'||m==='rgb';
    for(const option of mode.options)option.disabled=map(option.value)?!!url:!loaded&&!['pair','model'].includes(option.value);
    if(mode.selectedOptions[0]?.disabled)mode.value='pair';
    const method=mode.value;
    const compare=map(method),cycles=stats&&engine.value==='cycles';
    cutout.hidden=!subject||compare||!!url;
    cutout.setAttribute('aria-pressed',String(isolated));
    toggle.hidden=compare||!v.points?.length;
    engine.hidden=!stats||compare;
    if(subject){
      // Clip only the reference. Clipping the model to this path would
      // conceal the excess metal the comparison is meant to reveal.
      const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+v.width+' '+v.height+'" preserveAspectRatio="none"><path fill="white" d="'+subject.path+'"/></svg>';
      img.style.maskImage=isolated&&!url?'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")':'';
      img.style.maskSize='100% 100%';
      frame.classList.toggle('isolated',isolated&&!url);
      if(cycles&&!plate.src)plate.src=prefix+'cycles.webp';
      plate.hidden=!cycles;
      modelLabel.textContent=cycles?'Cycles':'WebGL';
      render.hidden=!!cycles;
      diagnostic.hidden=!compare;
      sample.textContent=compare?tr('Tap a pixel','Klepnite na pixel'):'';
      if(compare&&diagnostic.dataset.method!==method){
        diagnostic.dataset.method=method;
        diagnostic.alt=mode.selectedOptions[0].text;
        diagnostic.src=prefix+method+'.png';
      }
      legend.textContent=!compare?(subject.otherSpecimen&&!url?
        tr('Different car · grey paint','Iné vozidlo · sivý lak'):''):method==='outline'?
        tr('Overlap','Prekrytie')+' '+(stats.iou*100).toFixed(2)+'% · IoU':
        tr('Cycles · brighter = larger difference','Cycles · svetlejšia = väčší rozdiel')+' · RGB MAE '+stats.mae+'/255';
      full.hidden=!compare&&!cycles;
      if(!full.hidden)full.href=compare?diagnostic.src:plate.src;
      if(!cycles&&!compare&&!preview)start();
    }
    photo.hidden=compare;
    model.hidden=compare;
    frame.dataset.mode=method;
    layout();
    img.hidden=!loaded;status.hidden=loaded;
    if(!loaded&&(!row.previewUrl||url))status.textContent=tr('Load a local photo','Načítajte miestnu snímku');
    slider.hidden=slider.disabled=!['fade','wipe'].includes(method);
    model.style.visibility=method==='photo'?'hidden':'';
    mixComparison(photo,divider,method,Number(slider.value));
    report();
  }
  mode.onchange=()=>{
    if(stats){
      navigate({difference:['outline','rgb'].includes(mode.value)?mode.value:''});
    }
    sync();
  };
  engine.onchange=sync;slider.oninput=sync;
  const drag=e=>{
    if(!loaded||mode.value!=='wipe')return;
    const bounds=frame.getBoundingClientRect();
    slider.value=100*(e.clientX-bounds.left)/bounds.width;
    sync();
  };
  frame.onpointerdown=e=>{if(mode.value!=='wipe')return;frame.setPointerCapture(e.pointerId);drag(e)};
  frame.onpointermove=e=>{if(frame.hasPointerCapture(e.pointerId))drag(e)};
  img.onload=()=>{
    if(closed)return;
    loading=false;
    const ratio=img.naturalWidth/img.naturalHeight;
    const full=v.original&&Math.abs(ratio*v.original[1]/v.original[0]-1)<.005;
    if(!full&&Math.abs(ratio*v.height/v.width-1)>.005){
      loaded=false;sync();
      status.textContent=message.textContent=tr('Check image dimensions and crop','Skontrolujte rozmery a výrez');
      return;
    }
    img.removeAttribute('style');
    if(full&&v.crop){
      const [x,y,w,h]=v.crop;
      Object.assign(img.style,{left:-100*x/w+'%',top:-100*y/h+'%',width:100*v.original[0]/w+'%',height:100*v.original[1]/h+'%'});
    }
    loaded=true;sync();report();
  };
  img.onerror=()=>{
    if(!url&&img.src.startsWith('https://thumb.wikimedia.org/')){
      img.src=img.src.replace('thumb.wikimedia.org','upload.wikimedia.org');return;
    }
    loading=loaded=false;sync();report();
    status.textContent=tr('Photo unavailable','Fotografia nie je dostupná');
  };
  input.onchange=()=>{
    if(!input.files.length)return;
    if(url)URL.revokeObjectURL(url);
    img.src=url=URL.createObjectURL(input.files[0]);input.value='';
  };
  const failure=error=>{if(!closed){console.error(error);failed=true;report()}};
  let started=false;
  async function start(){
    if(started||closed)return;
    started=true;
    try{
      if(mountWorld)await mountWorld(render,row);
      else if(c.local){
        const {prepare}=await import('./asset-preview.js');
        if(closed)return;
        preview=prepare(render,subject?{...v,subject}:v);
        await preview.show(api,{asset,preset:v.preset,parameters:v.parameters??{}});
      }else{
        const target=new URL(c.url,location.href);
        target.searchParams.set('embedded','registered');
        const embed=el(render,'iframe');
        embed.title=asset+' · '+c.id;embed.tabIndex=-1;
        embed.src=target.href;
      }
    }catch(error){failure(error)}
  }
  async function init(){
    if(subject){
      try{
        const res=await fetch(prefix+'pixels.json');
        if(!res.ok)throw Error('No pixel benchmark');
        const data=await res.json();
        if(closed)return;
        if(data.paint!==subject.paint||data.wheels!==subject.wheels||
          data.privacyGlass!==subject.privacyGlass||data.rightHandDrive!==subject.rightHandDrive||data.shiftX!==v.shiftX||
           data.environmentYaw!==v.environmentYaw||data.exposure!==v.exposure||data.backdrop!==v.backdrop||
           JSON.stringify(data.pose)!==JSON.stringify(v.pose))throw Error('Stale pixel benchmark');
        stats=data;
        engine.add(new Option('Cycles','cycles'));engine.value='cycles';
        mode.add(new Option(tr('Silhouette error','Chyba obrysu'),'outline'));
        mode.add(new Option(tr('Colour difference (B&W)','Rozdiel farieb (čiernobielo)'),'rgb'));
        if(['outline','rgb'].includes(requested))mode.value=requested;
      }catch(e){if(!closed)console.warn(e)}
    }
    if(closed)return;
    plate.onerror=()=>{engine.value='live';engine.options[1].disabled=true;sync()};
    diagnostic.onerror=()=>{mode.value='pair';sync()};
    if(!subject)start();
    sync();
    if(row.previewUrl)img.src=row.previewUrl;
  }
  init().catch(failure);
  return {comparison:true,dispose(keepSize=false){
    window.removeEventListener('keydown',escape);
    if(!keepSize)expand(false);
    closed=true;plate.onerror=diagnostic.onerror=null;observer.disconnect();img.onload=img.onerror=null;img.removeAttribute('src');
    preview?.dispose();if(url)URL.revokeObjectURL(url);box.remove();
  }};
}
