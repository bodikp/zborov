import {mixComparison} from './renderer/comparison.js';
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

export function compareAsset({stage,api,asset,row,c,el,tr,link,button,message,mountWorld}){
  const v=row.view;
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
  el(model,'b',tr('Model','Model'),'matchLabel');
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
  let url,closed=false,loaded=false,failed=false,loading=!!row.previewUrl;
  const report=()=>{
    if(closed)return;
    if(failed)message.textContent=tr('Model unavailable · Check WebGL','Model nie je dostupný · Skontrolujte WebGL');
    else if(loading)message.textContent=tr('Loading photo…','Načítava sa fotografia…');
    else if(!loaded)message.textContent=tr('Load a local photo to compare','Na porovnanie načítajte miestnu snímku');
    else if(!c.fit)message.textContent=tr('Approximate position','Približná poloha');
    else if(dots.style.display!=='none')message.textContent=c.check?
      tr('Gold · fit   Blue · held out','Zlatá · kalibrácia   Modrá · kontrola'):
      tr('Gold · fit controls only','Zlatá · iba kalibrácia');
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
    for(const option of mode.options)option.disabled=!loaded&&!['pair','model'].includes(option.value);
    if(!loaded&&mode.selectedOptions[0]?.disabled)mode.value='pair';
    const method=mode.value;
    frame.dataset.mode=method;
    layout();
    img.hidden=!loaded;status.hidden=loaded;
    if(!loaded&&(!row.previewUrl||url))status.textContent=tr('Load a local photo','Načítajte miestnu snímku');
    slider.hidden=slider.disabled=!['fade','wipe'].includes(method);
    model.style.visibility=method==='photo'?'hidden':'';
    mixComparison(photo,divider,method,Number(slider.value));
  }
  mode.onchange=sync;slider.oninput=sync;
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
  sync();report();
  if(row.previewUrl)img.src=row.previewUrl;
  let preview;
  const failure=error=>{if(!closed){console.error(error);failed=true;report()}};
  try{
    if(mountWorld)mountWorld(render,row).catch(failure);
    else if(c.local){
      import('./asset-preview.js').then(({prepare})=>{
        if(closed)return;
        preview=prepare(render,v);
        return preview.show(api,{asset,preset:v.preset,parameters:v.parameters??{}});
      }).catch(failure);
    }else{
      const target=new URL(c.url,location.href);
      target.searchParams.set('embedded','registered');
      const embed=el(render,'iframe');
      embed.title=asset+' · '+c.id;embed.tabIndex=-1;
      embed.src=target.href;
    }
  }catch(error){failure(error)}
  return {comparison:true,dispose(keepSize=false){
    window.removeEventListener('keydown',escape);
    if(!keepSize)expand(false);
    closed=true;observer.disconnect();img.onload=img.onerror=null;img.removeAttribute('src');
    preview?.dispose();if(url)URL.revokeObjectURL(url);box.remove();
  }};
}
