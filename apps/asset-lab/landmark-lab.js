import {mixComparison} from '../../packages/renderer/comparison.js';
import {study,cameraRecord,defaultClosed} from './landmark-view.js';
import {cathedral,bounds,clamp as limitValue,siteIndex,gridPoint,localPoint,bearing,project,residuals,refine} from './landmark-camera.js';

import {subjects as village} from './locations.js';
import {cathedralPlan,cathedralStudy} from './cathedral-study.js';

const kosice=new URLSearchParams(location.search).get('town')==='kosice';
const clamp=(n,i)=>limitValue(n,i,kosice?cathedral:undefined);
const records=kosice?CATHEDRAL_RECORDS:LANDMARK_RECORDS;
const subjects=kosice?{[cathedral]:{name:'St Elisabeth',camera:records[0].id}}:village;
const context=kosice?cathedralPlan():LANDMARK_PLAN;
const byId=new Map(records.map(item=>[item.id,item]));
const $=id=>document.getElementById(id);
// The asset page owns the photograph, controls and marks. Only the
// registered render is visible here, independent of local camera edits.
const registered=window.parent!==window&&new URLSearchParams(location.search).get('embedded')==='registered';
if(registered)document.documentElement.classList.add('registered');
const message=s=>$('help').textContent=s;
const defaults='Drag the model to aim. Scroll to zoom. Use Points to inspect the camera fit.';
const storage=kosice?'kosice:view-register:1':'zborov:view-register:1';
if(kosice){
  document.title='Photo Lab · Košice 2026';
  const root=records[0].assetId;
  const site=$('site');
  site.setAttribute('aria-label','Cathedral part');
  site.replaceChildren(new Option('St Elisabeth',cathedral));
  // Every intermediate path is a useful selection, e.g. both galleries
  // or just the organ within the west gallery.
  const prefixes=new Set();
  for(const {partId} of records){
    let id=partId;
    while(id.startsWith(root+'.')){
      prefixes.add(id);
      id=id.slice(0,id.lastIndexOf('.'));
    }
  }
  for(const id of [...prefixes].sort()){
    const path=id.slice(root.length+1).split('.');
    const label=path.map(k=>k[0].toUpperCase()+k.slice(1).replaceAll('-',' ')).join(' / ');
    site.add(new Option(label,id));
  }
  $('town').textContent='Zborov';
  $('town').href=location.pathname;
  if(location.protocol==='file:')$('town').href=location.href.split(/[?#]/)[0];
  $('world').textContent='Square';
  $('closed').parentElement.hidden=true;
  $('daylight').parentElement.hidden=true;
  $('grounds').checked=true;
}
const drafts=new Map(),files=new Map();
let saved={},current,item,index,mode='pair',planTool='move',drag,plan,picking,render,queued;
const status=r=>!r.pose?'Unplaced':r.points?'Fitted':'Estimated';
const mapId=(site,inside)=>inside?({manor:'S23',sophia:'R50',margaret:'LM-153'}[site]??subjects[site].camera):subjects[site].camera;

function validate(data){
  if(!data||data.version!==1||!Array.isArray(data.views))throw Error('Expected Photo Lab export version 1.');
  const valid={};
  for(const {id,pose,aspect,width,points,closed} of data.views){
    if(!byId.has(id)||!Array.isArray(pose)||pose.length!==8||
      !pose.every((n,i)=>Number.isFinite(n)&&n===clamp(n,i))||
      !Number.isFinite(aspect)||aspect<.15||aspect>6||!Number.isFinite(width)||width<1||width>50000||
      (closed!==undefined&&typeof closed!=='boolean')||!Array.isArray(points)||points.length>500||
      !points.every(p=>Array.isArray(p)&&p.length===5&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<=50000)))
      throw Error('Invalid camera or points for '+id);
    valid[id]={id,pose,aspect,width,points,closed:closed??defaultClosed(byId.get(id))};
  }
  return valid;
}
if(!registered)try{saved=validate(JSON.parse(localStorage.getItem(storage)))}catch{}
function persist(){
  try{
    localStorage.setItem(storage,JSON.stringify({version:1,views:Object.values(saved)}));
    $('local').textContent='Saved in this browser. Export to share placements without image files.';
  }catch{$('local').textContent='Storage unavailable. Export before closing the tab.'}
}
function asView(r){
  return {id:r.id,pose:r.pose.slice(),aspect:r.aspect,width:r.width,points:r.points.map(p=>p.slice()),
    closed:r.closed??defaultClosed(r)};
}
function editable(r){
  const start=byId.get(mapId(r.site,r.interior));
  if(!r.pose&&r.interior&&['margaret','chapel'].includes(r.site)){
    const pose=r.site==='chapel'?[0,1.65,2.72,0,7,68,0,0]:[0,1.65,-4.7,0,9,68,0,0];
    return {...r,pose,width:1000,points:[]};
  }
  // For unlocated object details start in the exhibition, never at the street door.
  if(r.site==='manor'&&r.interior&&!r.pose&&r.id>='S24')
    return {...r,pose:[-6.3,6.48,-2.1,36,-6,62,0,0],width:1000,points:[]};
  return {...r,pose:(r.pose??start.pose).slice(),width:r.width??1000,points:structuredClone(r.points??[])};
}
function list(){
  const site=$('site').value,filter=$('filter').value;
  const selected=records.filter(r=>(!site||r.site===site||
    (kosice&&(r.partId===site||r.partId.startsWith(site+'.'))))&&
    (!filter||status(r)===filter||(filter==='Saved'&&saved[r.id])||filter===(r.interior?'Interior':'Exterior')));
  if(kosice){
    const keys=new Set(selected.map(v=>v.id));
    for(const b of $('shortcuts').children)b.hidden=!keys.has(b.dataset.id);
  }
  $('count').textContent=selected.length+' / '+records.length;
  $('list').replaceChildren(...selected.map(r=>new Option(r.id+' · '+r.title,r.id)));
  if(!selected.length)$('list').add(new Option('No matches',''));
  $('list').disabled=!selected.length;
  $('prev').disabled=$('next').disabled=selected.length<2;
  if(selected.some(r=>r.id===item?.id))$('list').value=item.id;
  return selected;
}
function filterList(){
  const selected=list();
  if(!selected.length){message('No records match these filters. The previous view is still open.');return}
  openView($('list').value);
}
function openView(id){
  if(!byId.has(id))id=kosice?records[0].id:subjects[subject]?.camera??'R38';
  item=byId.get(id);
  if(!kosice)window.updateStudy?.({page:'landmarks',id:item.site,title:subjects[item.site].name+' · '+id,station:id,
    choose:openView,from,active:'photos'});
  if(![...$('list').options].some(o=>o.value===id)){
    $('site').value=kosice?cathedral:'';$('filter').value='';list();
  }
  $('list').value=id;
  if(!kosice)document.title='Photo Lab · Zborov '+item.reviewEra;
  current={...editable(item),...structuredClone(drafts.get(id)??saved[id]??{})};
  const previousIndex=index;
  index=siteIndex(item.site);
  if(location.hash!=='#'+id)history.replaceState(null,'','#'+id);
  $('shareText').hidden=true;
  $('name').textContent=item.title;
  $('closed').checked=current.closed??defaultClosed(item);
  $('groundsOption').hidden=!!item.interior||!!render?.cpu;
  if(!kosice&&(index>=2||previousIndex>=2))$('grounds').checked=index<2||index===2&&!item.interior;
  $('siteName').textContent=subjects[item.site].name+'  /  '+item.id+'  /  '+(item.interior?'Interior':'Exterior');
  if(kosice){
    $('partId').hidden=false;
    $('partId').textContent=item.partId;
    const {pose:[x,,z,yaw],interior}=item;
    const approach=interior?(yaw<0?'organ':'nave'):x<0?'west':z>0?'south':'square';
    const base=location.protocol==='file:'?'https://zborov-lab.bodikp.chatgpt.site/':'./';
    $('world').href=base+'square.html#'+approach;
  }else $('world').href='./world/index.html#plan/'+item.site+(item.pose?'/'+item.id:'');
  $('source').href=item.source;
  $('credit').textContent=item.date+' · '+item.credit;
  $('caption').textContent='Reference · '+item.id;
  $('note').textContent=kosice?(item.points?
    'Provisional 2026 fit. Blue squares mark points held out of the fit. The plan uses local metres. Doors are fixed.':
    'Estimated camera without measured points. Room levels, details and sightlines are provisional.'):(!item.pose?'No confirmed camera. The starting position is a shared building overview. ':
    !item.points?'Estimated camera from visible features. ':'Fitted to selected architectural points. ')+
    (!item.interior&&!render?.cpu?(index>=2?'Grounds shows the neighbouring landmark. ':'Grounds are approximate. Switch them off to isolate the building. '):'')+
    (item.id==='M02'?'Compare the tower and chapel together in M01. The nearer M02 station is provisional. Both cameras use the surveyed positions.':
     item.id==='LM-154'?'Use this 2011 view for the chandelier shape only. Ignore flash and glare.':
     item.site==='margaret'&&item.interior?'Compare the visible 2011 furnishings. Ignore flash and glare. Blue squares mark points held out of the fit.':
     item.site==='chapel'&&item.points?'Compare the 2012 shape. The model uses the ochre trim and light frieze seen in the municipal views.':
     'Earlier photographs can show different building states.');
  for(const b of $('shortcuts').children)b.setAttribute('aria-pressed',String(b.dataset.id===id));
  cancelPoint();
  if(!registered)photo();
  update(true);
}
function photo(){
  const url=files.get(item.id)??item.photo;
  $('revert').hidden=!files.has(item.id);
  $('photo').hidden=true;
  $('missing').textContent=url?'Loading reference…':'Source page or PDF. Open the source and load a local image to compare.';
  $('photo').removeAttribute('src');
  if(url){
    $('photo').onload=()=>{
      $('missing').textContent='';$('photo').hidden=false;
      const aspect=$('photo').naturalWidth/$('photo').naturalHeight;
      if(Math.abs(aspect/current.aspect-1)>.005){
        current.points=[];current.aspect=aspect;
        message('Different image proportions. Reference points cleared for this crop.');
        if(drafts.has(item.id))drafts.set(item.id,asView(current));
        update(true);
      }
    };
    $('photo').onerror=()=>{$('missing').textContent='Photo unavailable here. Try the original source or load a local copy.'};
    $('photo').src=url;
  }
}
$('file').onchange=()=>{
  const file=$('file').files[0];if(!file)return;
  if(files.has(item.id))URL.revokeObjectURL(files.get(item.id));
  files.set(item.id,URL.createObjectURL(file));$('file').value='';photo();
};
$('revert').onclick=()=>{
  URL.revokeObjectURL(files.get(item.id));files.delete(item.id);
  current.aspect=item.aspect;current.width=item.width??1000;current.points=structuredClone(item.points??[]);
  if(item.joint&&matchesPose(item.joint.pose))useEaves(true);
  photo();edit(true);
};
function adjustMix(){
  const n=+$('mix').value;
  mixComparison($('reference'),$('divider'),mode,n);
}
function layout(){
  if(!current)return;
  const ratio=current.aspect*(mode==='pair'?2:1);
  const w=registered?innerWidth:Math.min($('stage').clientWidth,Math.max(320,innerHeight*.65)*ratio);
  $('fit').style.width=w+'px';$('fit').style.height=w/ratio+'px';
  requestDraw();
}
function setMode(next){
  cancelPoint();mode=next;$('stage').className=mode;
  for(const button of document.querySelectorAll('[data-mode]'))button.setAttribute('aria-pressed',String(mode===button.dataset.mode));
  $('mixControl').hidden=!['wipe','fade'].includes(mode);
  adjustMix();layout();
}
$('mix').oninput=adjustMix;
$('grounds').onchange=requestDraw;
$('daylight').onchange=()=>{caption($('state').textContent);requestDraw()};
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>setMode(b.dataset.mode);
$('divider').onpointerdown=e=>{$('divider').setPointerCapture(e.pointerId)};
$('divider').onpointermove=e=>{
  if(!$('divider').hasPointerCapture(e.pointerId))return;
  const box=$('fit').getBoundingClientRect();
  $('mix').value=100*(e.clientX-box.left)/box.width;adjustMix();
};

function requestDraw(){
  if(queued||!render)return;
  queued=requestAnimationFrame(()=>{
    queued=0;
    // Downsample the fine glazing, branches and tiled eaves in paired views.
    const scale=mode==='pair'&&!render.cpu&&!drag?Math.max(devicePixelRatio,1.85):devicePixelRatio;
    const w=Math.min(1500,Math.max(320,$('model').clientWidth*scale),1600*current.aspect);
    render(index,current.pose,current.aspect,current.interior,Math.round(w),$('closed').checked,
      $('grounds').checked,$('daylight').checked);
  });
}
function marks(){
  const {points,pose,width,aspect}=current;
  let seen='',predicted='';
  const errors=residuals(current);
  const good=errors.filter(Boolean);
  let label='No control points';
  if(points.length){
    const mean=good.reduce((sum,d)=>sum+Math.hypot(...d),0)/good.length;
    label=good.length===points.length?
      points.length+' points · '+(100*mean/width).toFixed(2)+'% mean error by width':
      good.length+' of '+points.length+' points in front of camera';
  }
  const checks=aspect===item.aspect&&width===item.width?item.checks:null;
  if(checks){
    const deltas=residuals({...current,points:checks});
    const mean=deltas.every(Boolean)?deltas.reduce((s,p)=>s+Math.hypot(...p),0)/width/checks.length:null;
    label+=' · '+checks.length+' withheld · '+(mean===null?'outside view':(100*mean).toFixed(2)+'%');
  }
  $('metric').textContent=label;
  $('solve').disabled=points.length<6||picking!=null;
  $('undoPoint').disabled=!points.length||picking!=null;
  if($('marks').checked){
    const size=width*.009;
    for(const p of points){
      const [u,v]=p.slice(3);
      seen+='<circle cx="'+u+'" cy="'+v+'" r="'+size+'"/>';
      const q=project(pose,p,width,aspect,item.site);
      if(!q)continue;
      const [x,y]=q;
      predicted+='<path d="M'+(x-size)+' '+y+'h'+2*size+'M'+x+' '+(y-size)+'v'+2*size+'"/>';
    }
  }
  if(checks&&$('marks').checked)for(const p of checks){
    const [u,v]=p.slice(3),q=project(pose,p,width,aspect,item.site),r=width*.011;
    seen+='<rect stroke="#56baff" x="'+(u-r)+'" y="'+(v-r)+'" width="'+2*r+'" height="'+2*r+'"/>';
    if(q)predicted+='<path stroke="#56baff" stroke-dasharray="'+r*.6+'" d="M'+u+' '+v+'L'+q.join(' ')+'"/>';
  }
  for(const [id,content,color] of [['observed',seen,'#ffad50'],['projected',predicted,'#09ddba']]){
    const svg=$(id);
    svg.setAttribute('viewBox','0 0 '+width+' '+width/aspect);
    svg.innerHTML='<g fill="none" stroke="'+color+'" stroke-width="'+width*.0035+'">'+content+'</g>';
  }
}
$('marks').onchange=marks;
$('closed').onchange=()=>{current.closed=$('closed').checked;edit()};
const inputs=[];
const labels=['Local X','Height (m)','Local Z','Yaw (°)','Pitch (°)','FOV (°)','Shift','Roll (°)'];
labels.forEach((label,i)=>{
  const el=document.createElement('label'),input=document.createElement('input');
  input.type='number';input.step=i===6?.005:i>=3?.25:.1;
  [input.min,input.max]=bounds(i,kosice?cathedral:undefined);
  el.textContent=label;el.append(input);$('fields').append(el);inputs.push(input);
  input.oninput=()=>{
    if(!Number.isFinite(input.valueAsNumber))return;
    current.pose[i]=clamp(input.valueAsNumber,i);edit(false);
  };
  input.onchange=()=>update(true);
});
function drawPlan(){
  const [x,y,z,yaw,,fov]=current.pose,[u,v]=gridPoint(index,x,z);
  const [cx,cz]=kosice?[44,-9]:gridPoint(index,0,0);
  const heading=bearing(index,yaw),angle=heading*Math.PI/180;
  const overview=!item.pose&&!drafts.has(item.id)&&!saved[item.id];
  $('bearing').textContent=overview?'Overview':heading.toFixed(1)+'° from north';
  $('coords').textContent=overview?'No photo position. Choose Place to set one.':
    kosice?'Local · X '+x.toFixed(1)+' · Z '+z.toFixed(1)+' m':
    'EPSG 8353 · E '+(u-255840).toFixed(1)+' · N '+(-1167770-v).toFixed(1);
  const range=(a,b)=>Math.max(kosice?24:16,Math.abs(a-cx)*.61,Math.abs(b-cz));
  let extent=range(u,v);
  const pins=[];
  $('mapHelp').hidden=planTool!=='browse';
  if(planTool==='browse'){
    for(const option of $('list').options){
      const r=byId.get(option.value);
      if(!r||r.id===item.id||r.site!==item.site||r.interior!==item.interior)continue;
      const {pose,points}=drafts.get(r.id)??saved[r.id]??r;
      if(!pose)continue;
      const [a,b]=gridPoint(index,pose[0],pose[2]);
      extent=Math.max(extent,range(a,b));
      pins.push({id:r.id,a,b,heading:bearing(index,pose[3]),measured:points?.length>=6});
    }
    $('mapHelp').textContent=pins.length?'Select another '+(item.interior?'interior':'exterior')+
      ' camera. Solid dots have control points.':'No other cameras in this selection.';
  }
  const scale=78/extent;
  const screen=(a,b)=>[150+(a-cx)*scale,88+(b-cz)*scale];
  plan={cx,cz,scale};
  const [U,V]=screen(u,v);
  let svg='';
  const grid=extent<40?5:20;
  for(let i=-Math.ceil(150/scale/grid);i<=Math.ceil(150/scale/grid);i++){
    const d=i*grid*scale;
    svg+='<path d="M'+(150+d)+' 0v176M0 '+(88+d)+'h300" stroke="#dce3d8"/>';
  }
  for(const [a,b,w] of context.roads){
    const p=screen(...a),q=screen(...b);
    svg+='<path d="M'+p+'L'+q+'" stroke="#fffef6" stroke-linecap="round" stroke-width="'+w*scale+'"/>';
  }
  for(const ring of context.buildings){
    const points=ring.map(p=>screen(...p).join(','));
    svg+='<polygon points="'+points.join(' ')+'" fill="#d5dad0"/>';
  }
  const blocks=kosice?[[38.5,-9.5,45.3,31.6],[67,-9.5,12,11],[38.6,9.1,8.3,5.5],
    [28.9,8.7,10.9,5.4],[47.8,8.6,10.1,5.2]]:index===3?[]:index===2?[[0,0,8.5,8.5],[0,-13.73,13.1,19.5],[0,-25,10.14,8.53]]:index===1?[[0,-2.88,15.8,21.04],[-6.25,10.7,6.4,6.4],[6.25,10.7,6.4,6.4],[0,9.9,6.11,5.59]]:
    [[0,0,18,18],[-1.02,10.66,6.24,3.48],[-6.5,10.47,5,3.86],[-9.84,5.23,1.92,3.36]];
  if(kosice&&item.interior)for(const x of [24,28.6,33.2,44.2,49.9,55.65,61.4]){
    for(const side of [-1,1]){
      blocks.push([x,-9.5+side*5.14,1.24,1.24]);
      if(side<0||x<61.4)blocks.push([x,-9.5+side*10.48,.8,.8]);
    }
  }
  if(item.interior&&index===1)for(const x of [-3.86,3.86]){
    for(const z of [5.85,1.02,-3.81,-8.64])blocks.push([x,z,.91,.97]);
  }
  if(item.interior&&!index)blocks.push([-2.11,5.23,.88,.8],[4.11,5.23,6.22,4.9]);
  for(const [x,z,w,d] of blocks){
    const path=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>screen(...gridPoint(index,x+a*w/2,z+b*d/2)).join(','));
    svg+='<polygon points="'+path.join(' ')+'" stroke="#637e71" fill="#bdcec2"/>';
  }
  if(index===3){
    const ring=Array.from({length:8},(_,i)=>{
      const a=(i+.5)*Math.PI/4;
      return screen(...gridPoint(index,3.79*Math.sin(a),3.79*Math.cos(a))).join(',');
    });
    svg+='<polygon points="'+ring.join(' ')+'" stroke="#637e71" fill="#bdcec2"/>';
  }
  if(!overview){
    const spread=Math.atan(Math.tan(fov*Math.PI/360)*current.aspect);
    const ray=t=>[U+Math.sin(t)*320,V-Math.cos(t)*320].join(',');
    svg+='<path d="M'+U+' '+V+'L'+ray(angle-spread)+' '+ray(angle+spread)+'Z" fill="#e99547" opacity=".25"/>';
    svg+='<path d="M'+U+' '+V+'L'+ray(angle)+'" stroke="#aa511c" stroke-width="1.5" stroke-dasharray="4 3"/>';
    svg+='<circle cx="'+U+'" cy="'+V+'" r="5.5" stroke="white" stroke-width="2" fill="#c05821"/>';
  }
  for(const pin of pins){
    const [x,y]=screen(pin.a,pin.b);
    svg+='<g data-pin="'+pin.id+'" transform="translate('+x+' '+y+') rotate('+pin.heading+')">'+
      '<title>'+pin.id+'</title><path fill="#19382f" d="M0 -10L-3 -3H3Z"/>'+
      '<circle r="3.7" stroke="#19382f" stroke-width="1.4" fill="'+(pin.measured?'#336951':'white')+'"/></g>';
  }
  svg+='<path d="M15 27V13l-4 6m4-6 4 6M12 160h'+scale*grid+'" stroke="#19382f" stroke-width="2" fill="none"/>';
  $('plan').innerHTML=svg+'<g font-size="10" fill="#19382f"><text x="24" y="22">N</text><text x="12" y="154">'+grid+' m</text></g>';
}
function update(fields){
  $('sightlines').hidden=!item.joint||current.aspect!==item.aspect||current.width!==item.width||!!render?.cpu;
  if(item.joint){
    const primary=matchesPose(item.pose),trial=matchesPose(item.joint.pose);
    $('primaryPose').setAttribute('aria-pressed',String(primary));
    $('jointPose').setAttribute('aria-pressed',String(trial));
    $('sightlineNote').textContent=primary?'The chapel hides too much of the south wing.':
      trial?'The wing is visible, but the tower’s right face is too narrow.':
      'Choose a preset to replace the edited camera angle.';
  }
  if(fields)inputs.forEach((input,i)=>input.value=+current.pose[i].toFixed(4));
  const state=drafts.has(item.id)?'Edited':saved[item.id]?'Saved':status(item);
  caption(state);
  $('state').textContent=state;$('state').className=state==='Unplaced'?'warn':'';
  drawPlan();marks();layout();
}
function caption(state){
  $('sceneLabel').textContent=(item.reviewEra??'2026')+(state==='Unplaced'?' · Overview':' · Model');
  $('daylight').disabled=!render?.baked(index);
  if(!$('daylight').disabled&&$('daylight').checked)$('sceneLabel').textContent+=' · Cycles lighting';
  if(render?.cpu)$('sceneLabel').textContent+=' · Software preview';
}
function edit(fields=true){
  $('shareText').hidden=true;
  if(location.hash!=='#'+item.id)history.replaceState(null,'','#'+item.id);
  drafts.set(item.id,asView(current));update(fields);
}
$('plan').onpointerdown=e=>{
  if(planTool==='browse'){
    const id=e.target.closest('[data-pin]')?.dataset.pin;
    if(id)openView(id);
    return;
  }
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('plan').getScreenCTM().inverse());
  const [x,z]=localPoint(index,plan.cx+(p.x-150)/plan.scale,plan.cz+(p.y-88)/plan.scale);
  if(planTool==='move'){current.pose[0]=clamp(x,0);current.pose[2]=clamp(z,2)}
  else current.pose[3]=Math.atan2(x-current.pose[0],current.pose[2]-z)*180/Math.PI;
  edit();
};
const planTools=['move','aim','browse'];
for(const id of planTools)$(id).onclick=()=>{
  planTool=id;
  for(const key of planTools)$(key).setAttribute('aria-pressed',key===id);
  drawPlan();
};
function cancelPoint(){
  picking=null;$('addPoint').textContent='Add point';$('reference').style.pointerEvents='none';
  message(render?defaults:'WebGL 2 unavailable. Use a WebGL browser to render this view.');
  if(current)marks();
}
$('addPoint').onclick=()=>{
  if(picking!=null){cancelPoint();return}
  if($('photo').hidden){message('Load a reference photo first.');return}
  setMode('pair');picking=[];$('addPoint').textContent='Cancel';
  message('Click a corner on the rendered model on the right.');marks();
};
function unit(event,element){
  const b=element.getBoundingClientRect();
  return [(event.clientX-b.left)/b.width,(event.clientY-b.top)/b.height];
}
$('reference').onpointerdown=e=>{
  if(!picking?.length)return;
  const [x,y]=unit(e,$('reference'));
  current.points.push([...picking,x*current.width,y*current.width/current.aspect]);
  $('marks').checked=true;cancelPoint();edit();
};
$('model').onpointerdown=e=>{
  if(picking){
    const hit=render.pick(index,...unit(e,$('model')));
    const xyz=kosice?hit?.xyz:hit;
    if(!xyz){message('Choose a point on the building.');return}
    picking=xyz;$('reference').style.pointerEvents='auto';
    message((hit.partId?hit.partId+' · ':'')+'Now click the same corner in the photo on the left.');return;
  }
  $('model').setPointerCapture(e.pointerId);
  drag=[e.clientX,e.clientY,current.pose[3],current.pose[4]];
};
$('model').onpointermove=e=>{
  if(!drag||!$('model').hasPointerCapture(e.pointerId))return;
  const gain=current.pose[5]/$('model').clientHeight;
  current.pose[3]=clamp(drag[2]-(e.clientX-drag[0])*gain,3);
  current.pose[4]=clamp(drag[3]+(e.clientY-drag[1])*gain,4);edit();
};
$('model').onlostpointercapture=()=>{drag=null;requestDraw()};
$('model').onwheel=e=>{
  e.preventDefault();current.pose[5]=clamp(current.pose[5]*Math.exp(e.deltaY*.001),5);edit();
};
// Both fits use the same unmodified site and image. Keep the two additional
// eave observations as controls only on the trial that was fitted to them.
function matchesPose(pose){
  return pose.every((n,i)=>current.pose[i]===n);
}
function useEaves(joint){
  // Keep user observations when switching presets, including after a save.
  const eaves=item.joint.eaves;
  current.points=current.points.filter(p=>!eaves.some(q=>q.every((n,i)=>p[i]===n)));
  if(joint)current.points.push(...structuredClone(eaves));
}
function sightline(joint){
  cancelPoint();
  current.pose=(joint?item.joint.pose:item.pose).slice();
  useEaves(joint);
  $('grounds').checked=true;
  edit();
}
$('primaryPose').onclick=()=>sightline(false);
$('jointPose').onclick=()=>sightline(true);
$('undoPoint').onclick=()=>{current.points.pop();edit()};
$('solve').onclick=()=>{
  const next=refine(current);
  if(!next){message('Keep all points in front of the camera before fitting.');return}
  current.pose=next;$('marks').checked=true;edit();
  message('Local fit applied. Inspect the plan and overlay before saving.');
};
$('save').onclick=()=>{
  saved[item.id]=asView(current);drafts.delete(item.id);persist();list();update(true);
};
$('reset').onclick=()=>{
  drafts.delete(item.id);delete saved[item.id];persist();
  if($('filter').value==='Saved')$('filter').value='';
  list();openView(item.id);
};
$('export').onclick=()=>{
  const views=records.flatMap(r=>{
    const row=drafts.get(r.id)??saved[r.id]??(r.pose?asView(editable(r)):null);
    if(!row)return [];
    const kind=drafts.has(r.id)||saved[r.id]?'User':status(r);
    return [cameraRecord(r,row,kind)];
  });
  const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,views},null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.download=kosice?'kosice-cameras.json':'zborov-cameras.json';a.href=url;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('import').onchange=async()=>{
  try{
    const data=validate(JSON.parse(await $('import').files[0].text()));
    let count=0;
    for(const row of Object.values(data)){
      const source=byId.get(row.id);
      if(source.pose&&JSON.stringify(row)===JSON.stringify(asView(editable(source))))continue;
      drafts.set(row.id,row);count++;
    }
    openView(item.id);message('Imported '+count+' changed placements as tab edits. Save any you want to keep.');
  }catch(e){message(e.message)}
  $('import').value='';
};
$('site').onchange=$('filter').onchange=filterList;
$('list').onchange=()=>openView($('list').value);
for(const [key,step] of [['next',1],['prev',-1]])$(key).onclick=()=>{
  const el=$('list');el.selectedIndex=(el.selectedIndex+step+el.length)%el.length;openView(el.value);
};
for(const id of kosice?records.map(r=>r.id):['R38','R50','R54','S21','S22','S23','M01','M02','LM-153','LM-155','LM-158']){
  const b=document.createElement('button');b.textContent=kosice?id.slice(3):id;b.dataset.id=id;b.title=byId.get(id).title;
  b.onclick=()=>openView(id);$('shortcuts').append(b);
}
try{render=kosice?cathedralStudy($('view'),()=>{if(current)requestDraw()}):study($('view'),()=>{if(current){caption($('state').textContent);requestDraw()}})}catch(error){
  console.error(error);$('addPoint').disabled=true;
}
// A shared angle never writes to browser storage or includes a local image.
function readLink(){
  const [id,values,door]=location.hash.slice(1).split('/');
  openView(id);
  if(values===undefined||id!==item.id)return;
  const pose=values.split(',').map(n=>n.trim()?Number(n):NaN);
  if(pose.length!==8||!pose.every((v,i)=>Number.isFinite(v)&&clamp(v,i)===v)){
    message('Invalid camera link. Showing the registered view.');
    return;
  }
  current.pose=pose;
  if(item.joint&&current.aspect===item.aspect&&current.width===item.width){
    if(matchesPose(item.joint.pose))useEaves(true);
    else if(matchesPose(item.pose))useEaves(false);
  }
  current.closed=$('closed').checked=door==='closed';
  edit();
  history.replaceState(null,'','#'+id+'/'+values+'/'+(current.closed?'closed':'open'));
  message('Shared camera. Save in browser to keep this angle.');
}
$('share').onclick=async()=>{
  const url=new URL(location.href);
  url.search=kosice?'?town=kosice':'';
  url.hash=item.id+'/'+current.pose.map(x=>+x.toFixed(5)).join(',')+'/'+($('closed').checked?'closed':'open');
  const box=$('shareText');
  box.value=url.href;
  box.hidden=false;box.select();
  try{
    await navigator.clipboard.writeText(box.value);
    message('Camera link copied. Local images and points stay private.');
  }catch{message('Copy the selected camera link. Local images and points stay private.')}
};
$('share').hidden=location.protocol==='file:';
const params=new URLSearchParams(location.search);
const subject=params.get('subject'), from=params.get('from');
if(Object.hasOwn(subjects,subject)) {
  $('site').value=subject;
  const back=$('back');
  if(['assets','scenes','map','production'].includes(from)){
    const label={assets:'Assets',scenes:'Scenes',map:'Map',production:'Production'}[from];
    back.textContent='← Back to '+label;
    back.hidden=false;
    back.href=from==='production'?'./inspection.html#'+subject:from==='assets'?'./#landmarks/'+subject+'/orbit':'./world/?'+(from==='scenes'?'scene':'plan')+'#'+subject;
    if(document.referrer && new URL(document.referrer).origin===location.origin && history.length>1)
      back.onclick=e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();history.back()}};
  }
}
list();setMode(registered?'only':'pair');readLink();
window.addEventListener('hashchange',readLink);
window.addEventListener('resize',layout);
