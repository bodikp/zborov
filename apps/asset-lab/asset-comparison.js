import {mixComparison} from './renderer/comparison.js';
import {prepare} from './asset-preview.js';
import {projectPoint} from './photo-fit.js';

// Crosses mark the photograph. The line ends at the model projection.
// A silhouette extremum only constrains its measured axis.
function marks(frame,v){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 '+v.width+' '+v.height);
  svg.setAttribute('aria-hidden','true');
  for(const key of ['points','checks']){
    const r=v.width/190;
    for(const p of v[key]??[]){
      const [x,y]=projectPoint(v.pose,p,v.width,v.width/v.height,1,v.shiftX);
      const u=p[3]??x,w=p[4]??y;
      const path=document.createElementNS(svg.namespaceURI,'path');
      const cross=(p[3]!=null?'M'+u+' '+(w-r)+'v'+(2*r):'')+(p[4]!=null?'M'+(u-r)+' '+w+'h'+(2*r):'');
      path.setAttribute('d',cross+'M'+u+' '+w+'L'+x+' '+y);
      path.setAttribute('stroke',key==='checks'?'#71efff':'#ffce54');
      path.setAttribute('stroke-width',r*.38);
      svg.append(path);
    }
  }
  frame.append(svg);
  return svg;
}

export function compareAsset({stage,api,asset,row,c,el,tr,link,button,message}){
  const v=row.view;
  const box=el(stage,'div',null,'photoMatch');
  const area=el(box,'div',null,'matchArea');
  const frame=el(area,'div',null,'matchFrame');
  frame.style.setProperty('--ratio',v.width/v.height);
  const model=el(frame,'div',null,'matchModel');
  const photo=el(frame,'div',null,'matchImage');
  const img=el(photo,'img');
  img.alt=row.title??row.id;img.draggable=false;img.referrerPolicy='no-referrer';
  const divider=el(frame,'div',null,'matchDivider');
  const dots=marks(frame,v);
  dots.style.display='none';
  const controls=el(box,'div',null,'matchControls');
  const mode=el(controls,'select');
  mode.setAttribute('aria-label',tr('Comparison mode','Režim porovnania'));
  for(const [value,name] of [['wipe',tr('Wipe','Posun')],['fade',tr('Overlay','Prekrytie')],
    ['photo',tr('Photo','Fotografia')],['model','Model']])mode.add(new Option(name,value));
  const slider=el(controls,'input');
  slider.type='range';slider.value=50;slider.setAttribute('aria-label',tr('Photo share','Podiel fotografie'));
  const toggle=button(controls,tr('Marks','Body'),()=>{
    const visible=dots.style.display==='none';
    dots.style.display=visible?'':'none';
    toggle.setAttribute('aria-pressed',visible);
    report();
  });
  toggle.setAttribute('aria-pressed',false);
  const load=button(controls,tr('Local photo','Miestna snímka'),()=>input.click());
  load.title=tr('Stays in this browser','Zostane iba v tomto prehliadači');
  const input=el(controls,'input');
  input.type='file';input.accept='image/*';input.hidden=true;
  const caption=el(box,'div',null,'matchCredit');
  if(row.sourceUrl){
    const source=link(caption,row.id,row.sourceUrl);
    source.target='_blank';source.rel='noreferrer';
  }else el(caption,'span',row.id);
  if(row.credit)el(caption,'span',row.credit);
  if(row.license==='CC BY-SA 4.0'){
    const license=link(caption,row.license,'https://creativecommons.org/licenses/by-sa/4.0/');
    license.target='_blank';license.rel='noreferrer';
  }else if(row.license)el(caption,'span',row.license);
  let url,closed=false,loaded=false,failed=false;
  const report=()=>{
    if(closed)return;
    if(failed)message.textContent=tr('Model unavailable · Check WebGL','Model nie je dostupný · Skontrolujte WebGL');
    else if(!loaded)message.textContent=tr('Load a local photo to compare','Na porovnanie načítajte miestnu snímku');
    else if(dots.style.display!=='none')message.textContent=c.check?
      tr('Gold · fit   Blue · held out','Zlatá · kalibrácia   Modrá · kontrola'):
      tr('Gold · fit controls only','Zlatá · iba kalibrácia');
    else message.textContent=tr('Mean fit error','Priemerná chyba')+' · '+c.fit.mean.toFixed(1)+' px · '+c.fit.percent.toFixed(2)+'%';
  };
  function sync(){
    mode.disabled=!loaded;
    const method=loaded?mode.value:'model';
    slider.disabled=!['fade','wipe'].includes(method);
    mixComparison(photo,divider,method,Number(slider.value));
  }
  mode.onchange=sync;slider.oninput=sync;
  const drag=e=>{
    if(!loaded||mode.value!=='wipe')return;
    const bounds=frame.getBoundingClientRect();
    slider.value=100*(e.clientX-bounds.left)/bounds.width;
    sync();
  };
  frame.onpointerdown=e=>{frame.setPointerCapture(e.pointerId);drag(e)};
  frame.onpointermove=e=>{if(frame.hasPointerCapture(e.pointerId))drag(e)};
  img.onload=()=>{
    if(closed)return;
    const ratio=img.naturalWidth/img.naturalHeight;
    const full=v.original&&Math.abs(ratio-v.original[0]/v.original[1])<.005;
    if(!full&&Math.abs(ratio-v.width/v.height)>.005){
      loaded=false;sync();
      message.textContent=tr('Check image dimensions and crop','Skontrolujte rozmery a výrez');
      return;
    }
    img.removeAttribute('style');
    if(full&&v.crop){
      const [x,y,w,h]=v.crop;
      Object.assign(img.style,{left:-100*x/w+'%',top:-100*y/h+'%',width:100*v.original[0]/w+'%',height:100*v.original[1]/h+'%'});
    }
    loaded=true;sync();report();
  };
  img.onerror=()=>{loaded=false;sync();report()};
  input.onchange=()=>{
    if(!input.files.length)return;
    if(url)URL.revokeObjectURL(url);
    img.src=url=URL.createObjectURL(input.files[0]);
  };
  sync();report();
  if(row.previewUrl)img.src=row.previewUrl;
  let preview;
  const failure=error=>{if(!closed){console.error(error);failed=true;report()}};
  try{
    preview=prepare(model,v);
    preview.show(api,{asset,preset:v.preset,parameters:v.parameters??{}}).catch(failure);
  }catch(error){failure(error)}
  return {comparison:true,dispose(){
    closed=true;img.onload=img.onerror=null;img.removeAttribute('src');
    preview?.dispose();if(url)URL.revokeObjectURL(url);box.remove();
  }};
}
