// Bundled from the visitor engine's staging tree, with repository data only.
import visitPlan from './visit-plan.json' with {type:'json'};
import {getViews,aimStreet,benchmark,compareWalk,editionName} from './streetTour.js';
import {streetBuildings} from './duklianska2026.js';
import {propertyPose,walkPose,reviewPose,panorama,nearest,extent,pilot,entrancePose} from './streetRoute.js';
import {at} from './atlas.js';
import {monumentStop,monumentView} from './waypoints.js';
import {H} from './land.js';
import {estates} from './valley.js';
import {villageLots,centrePose} from './propertyNetwork.js';
import {reviewCamera} from './regional.js';
import {familyById} from '../../assets/architecture/catalog.js';
import {connectCamera,readCamera} from '../../assets/scenes/lab-camera.js';
import {init} from './engine.js';
import {Group} from 'three';
import {assemble as assembleProperty,studies as propertyViews} from '../../assets/scenes/property-studies.js';
import {boundaries,mechanisms} from '../../assets/scenes/property-edge.js';
import {gardenForms} from '../../assets/vegetation/garden.js';
import {residentialFinishes} from '../../assets/materials/residential.js';
import {finishLibrary} from '../../assets/materials/architecture.js';
import {construction} from '../../assets/architecture/batch.js';
import {frame} from '../../assets/architecture/components.js';
import {homestead} from '../../assets/scenes/homestead.js';
import {wayside} from '../../assets/architecture/wayside.js';
import {landmarks} from '../../assets/scenes/landmarks.js';
import {dragPreference,motionPad} from '../renderer/navigation.js';

const $=id=>document.getElementById(id);
// These exterior studies use the village's historical shells. Keep them out
// of the 2026 camera register and its isolated daylight pages.
const studies=landmarks.filter(p=>['manor','sophia','margaret','chapel','footbridge'].includes(p.id))
  .map(p=>({...p,id:p.id+'-1955',source:p.id,year:1955,label:p.label+' · Study',title:p.title+' · Approximate exterior'}));
// The existing Lab yard is a removable inspection layer, separate from the
// measured village. Reuse its position, lighting, controls and visitor camera.
const residential={id:'property',year:2026,label:'Residential plots',kind:'property',title:'Residential plots'};
const params=new URLSearchParams(location.search);
const first=params.get('view');
let shot=Object.hasOwn(propertyViews,first)?first:'property',overrides={};
let yard,lot,library,legacy,anchor,activeSite,activeOptions;
const controls=new Map();
const choices={
  pattern:['Fence',Object.entries(boundaries).map(([key,[name]])=>[key,name])],
  mechanism:['Vehicle gate',Object.entries(mechanisms).map(([key,[name]])=>[key,name])],
  plant:['Front planting',gardenForms.map(f=>[f.id,f.name])],
  drainage:['Roadside',[['grass','Grass verge'],['channel','Grate and kerb'],['ditch','Ditch and culvert']]],
  tracks:['Driveway',[['full','Full width'],['tracks','Wheel tracks']]]
};
const labels={wall:'Wall',roof:'Roof',plinth:'Base',frame:'Window frame',metal:'Metal',paving:'Paving',road:'Road',ground:'Garden'};
for(const [key,group] of Object.entries(residentialFinishes)){
  choices[key]=[labels[key],Object.entries(group).filter(([id])=>id!=='patch').map(([id,m])=>[id,m.name])];
}
for(const [key,[name,options]] of Object.entries(choices)){
  const el=document.createElement('select'),label=document.createElement('label');
  el.id='plot-'+key;label.htmlFor=el.id;label.textContent=name;
  for(const [value,title] of options)el.add(new Option(title,value));
  el.onchange=()=>{
    const was=overrides;
    if(Object.hasOwn(residentialFinishes,key))overrides={...overrides,finishes:{...overrides.finishes,[key]:el.value}};
    else overrides={...overrides,[key]:key==='tracks'?el.value==='tracks':el.value};
    try{showLot(false)}
    catch(e){overrides=was;fillLotControls();notice(e.message)}
  };
  controls.set(key,el);
  $('plotParts').append(label,el);
}
for(const [key,v] of Object.entries(propertyViews))$('plotCamera').add(new Option(v.label,key));
$('plotCamera').value=shot;
$('plotCamera').onchange=()=>{
  const previous=propertyViews[shot].site;
  shot=$('plotCamera').value;
  if(previous!==propertyViews[shot].site)overrides={};
  const url=new URL(location.href);url.searchParams.set('view',shot);
  history.replaceState(null,'',url);route();
};
$('plotReset').onclick=()=>{overrides={};showLot(true)};
function fillLotControls(){
  const {plot}=lot.info;
  for(const [key,select] of controls)select.value=key==='tracks'?(plot.tracks?'tracks':'full'):
    plot[key]??plot.home.finishes[key];
  const {home,aux}=plot;
  $('plotSize').textContent=home.width+' × '+home.depth+' m · '+(aux.family==='barn'?'Barn':aux.attached?'Attached garage':aux.doors===2?'Double garage':'Garage');
  $('familyLink').textContent='Compare saved design';
  $('familyLink').href='discovery.html#build/'+shot;
}
function inspectionYard(grid,height){
  yard=new Group();
  const {u,v}=landmarks.find(p=>p.id==='homestead');
  const [x,z]=grid(u,v);
  anchor={x,z,y:height(x,z),grid,height};
  yard.position.set(x,anchor.y,z);
  // Engine startup can inspect the yard before the router runs. Only an
  // explicit residential plot should start with an empty mounting point.
  if(!engine||current.kind!=='property')showHomestead();
  return yard;
}
function showHomestead(){
  if(!legacy){
    legacy=homestead(anchor.grid,anchor.height);
    legacy.position.set(0,0,0);
    yard.add(legacy);
  }
  legacy.visible=true;
  yard.position.set(anchor.x,anchor.y,anchor.z);
}
function unmount({keepMaps=false}={}){
  if(!lot)return;
  yard.remove(lot.group);
  lot.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
  if(!keepMaps){library.dispose();library=null}
  lot=activeSite=activeOptions=null;
}
function showLot(reset){
  const camera=propertyViews[shot];
  const old=reset?null:pose(),before=yard.position.y;
  // Moving between views of the same house needs only a camera change.
  if(!lot||activeSite!==camera.site||activeOptions!==overrides)mount(camera);
  fillLotControls();
  const position=([u,h,w])=>yard.localToWorld(yard.position.clone().set(u,h,w)).toArray();
  engine.inspectLayer(true);
  if(reset)engine.direct(position(camera.eye),position(camera.target),camera.fov);
  else{
    // A deep drain may lift the test surface above the village terrain.
    for(const point of [old.eye,old.target])point[1]+=yard.position.y-before;
    engine.direct(old.eye,old.target,old.fov);
  }
}
function mount(v){
  // Reuse the metric tile maps across edits. Build before removing the
  // displayed model so a rejected combination keeps the last valid plot.
  library??=finishLibrary(engine.settings.software);
  const built=assembleProperty(v.site,library,overrides,false);
  unmount({keepMaps:true});
  lot=built;
  if(legacy)legacy.visible=false;
  const {width,rear,roadZ,drainage}=lot.info.plot;
  // Keep the hollow of the ditch above the unmodified visitor terrain.
  const {x,y,z,height}=anchor;
  let lift=0;
  for(let u=-width/2;u<=width/2;u++)for(let w=rear;w<=roadZ+5.72;w++){
    const drain=drainage==='ditch'&&w>roadZ-3&&w<roadZ;
    lift=Math.max(lift,height(x+u,z+w)-y+(drain?.64:w>roadZ-3?.15:.055));
  }
  yard.position.set(x,y+lift,z);
  // Close the temporary bench down to the ground where the grade falls away.
  const apron=construction(),t=frame(apron);
  const row=[[-width/2,rear],[width/2,rear],[width/2,roadZ+5.7],[-width/2,roadZ+5.7]];
  for(let i=0;i<4;i++){
    const [a,b]=row[i],[c,d]=row[(i+1)%4];
    const n=Math.ceil(Math.hypot(c-a,d-b));
    const edge=(j,lower)=>{
      const u=a+(c-a)*j/n,w=b+(d-b)*j/n;
      return [u,lower?height(x+u,z+w)-y-lift-.1:w<lot.info.plot.gateZ?-.006:w>roadZ?-.08:lot.info.edge.grade(w)-.012,w];
    };
    for(let j=0;j<n;j++)t.quad('earth',0xa39870,edge(j,true),edge(j+1,true),edge(j+1,false),edge(j,false));
  }
  apron.finish(lot.group,library);
  yard.add(lot.group);
  activeSite=v.site;activeOptions=overrides;
}

const regional=visitPlan.eras.filter(e=>e.village).reverse().map(({year})=>({id:'regional-'+year,title:'Regional houses',label:'Regional houses',year,kind:'regional'}));
const monuments=wayside.map(p=>({...p,label:p.name,title:p.sk,kind:'wayside'}));
const walks=visitPlan.walks.map(walk=>({...walk,kind:'walk'}));
const scenes=[...landmarks,...walks,...studies,residential,...regional,...monuments,{id:'centre',title:'Village streets',label:'Village streets · Addresses',year:2026,kind:'centre'},{id:'duklianska',title:'Duklianska',label:'Duklianska · Whole street',year:2026}];
const cameras={duklianska:3,manor:0,sophia:1,footbridge:2,village:3,'village-1955':3,
  bridge:4,margaret:5,chapel:6,valley:7,homestead:3};
const place=$('place'),panel=$('panel'),message=$('notice');
const press=(button,on)=>button.setAttribute('aria-pressed',String(on));
const sceneGroups=new Map();
for(const p of scenes){
  const area=p.kind==='demo'?'Fictional studies':p.kind==='property'?'Bardejov district':'Zborov';
  const label=area+' · '+p.year;
  if(!sceneGroups.has(label)){
    const group=document.createElement('optgroup');
    group.label=label;
    sceneGroups.set(label,group);
    place.append(group);
  }
  sceneGroups.get(label).append(new Option(p.label+' · '+p.year,p.id));
}
let engine,current,timer,running=false;
function notice(text,keep=false){
  clearTimeout(timer);
  message.hidden=!text;message.textContent=text;
  if(!keep)timer=setTimeout(()=>message.hidden=true,3850);
}
function toggle(open){
  panel.classList.toggle('open',open);
  $('togglePanel').setAttribute('aria-expanded',String(open));
}
$('togglePanel').onclick=()=>toggle(!panel.classList.contains('open'));
document.addEventListener('keydown',event=>{if(event.key==='Escape')toggle(false)});
function walking(on){
  const active=engine.walk(on);
  if(on&&!active)notice('Move closer to the ground to start walking.');
  press($('walk'),active);press($('fly'),!active);$('altitude').hidden=active;
}
const storage=()=>'lab.camera.'+current.id+(current.kind==='property'?'/'+shot:'');
let distance=20;
function pose(){
  if(!engine)return;
  const c=engine.camera,target=c.getWorldDirection(c.position.clone()).multiplyScalar(distance).add(c.position);
  return {eye:c.position.toArray(),target:target.toArray(),fov:c.fov,
    light:$('light').selectedIndex,profile:engine.settings.profile};
}
function restore(v){
  distance=Math.hypot(...v.eye.map((n,i)=>v.target[i]-n));
  walking(false);
  engine.direct(v.eye,v.target,v.fov);
  if(v.light!=null){$('light').selectedIndex=v.light;$('light').onchange()}
  if(v.profile){$('quality').value=v.profile;$('quality').onchange()}
}
const address=$('address');
for(const {street,num,id,tag} of villageLots)address.add(new Option(street+' '+(num||tag),id));
function showAddress(step=0,above=$('raised').getAttribute('aria-pressed')==='true'){
  address.selectedIndex=(address.selectedIndex+step+villageLots.length)%villageLots.length;
  const id=address.value,estate=estates[2026],lot=villageLots[address.selectedIndex];
  const url=new URL(location.href);
  url.searchParams.set('building',id);
  history.replaceState(null,'',url);
  $('raised').setAttribute('aria-pressed',String(above));
  $('eyeLevel').setAttribute('aria-pressed',String(!above));
  walking(false);
  aimStreet(engine,centrePose(estate,id,above));
  const family=estate.architecture.find(q=>q.id===id)?.template;
  const label=family?familyById.get(family).name:estate.network.access.some(e=>e.id===id)?'Fitted frontage':lot.tag==='yes'?'Individual structure':lot.tag;
  $('context').textContent=[lot.street+' '+lot.num,label,'2026 · Inferred details'].join(' · ');
}
address.onchange=()=>showAddress();
$('priorLot').onclick=()=>showAddress(-1);
$('nextLot').onclick=()=>showAddress(1);
$('eyeLevel').onclick=()=>showAddress(0,false);
$('raised').onclick=()=>showAddress(0,true);
function route(){
  current=scenes.find(p=>p.id===location.hash.slice(1))||landmarks[0];
  const {id,title,year,kind}=current;
  place.value=id;
  const village=year===2026&&kind!=='demo'&&kind!=='property';
  $('daylightCheck').hidden=$('daylightStatus').hidden=!village;
  if(!village&&engine?.settings.chartView!==1){
    $('chartView').value='1';
    engine?.quality('chartView',1);
  }
  $('centreControls').hidden=id!=='centre';
  $('streetControls').hidden=id!=='duklianska';
  const property=kind==='property';
  $('plotControls').hidden=!property;
  $('walk').disabled=property;
  $('geometry').hidden=id==='duklianska'||property;
  stopStreet();
  $('context').textContent=kind==='demo'?'Fictional furnished yard · 2026':(title==='Zborov'?'':'Zborov · ')+title+' · '+year;
  if(property)$('context').textContent='Bardejov district · Illustrative plot · 2026';
  const sceneId=kind==='wayside'||kind==='centre'?'village':current.source?(year===1955?'village-1955':'village'):kind==='regional'?(year===1955?'village-1955':'village'):id;
  $('familyLink').hidden=!property&&kind!=='regional'&&kind!=='wayside';
  $('familyLink').textContent=kind==='wayside'?'Reference study':'House study';
  connectCamera($('geometry'),'./world/?scene#'+sceneId,sceneId,pose);
  window.updateStudy?.({page:'production',id:sceneId,propertyView:property?shot:null,title:current.label+' · '+year,year,pose,from:'production',active:'render',settings:()=>{toggle(true);$('light').focus()}});
  $('comparisonLink').hidden=!['sophia','homestead','duklianska'].includes(id);
  connectCamera($('comparisonLink'),'validation.html?production&resume=production#'+id,id,pose);
  if(!engine)return;
  if(running)engine.stopTest();
  engine.era(year);walking(false);
  if(!property){unmount();overrides={}}
  if(property){
    if(!yard)engine.inspectLayer(true);
    showLot(true);
  }
  else if(kind==='castle')engine.look(0,true);
  else if(kind==='wayside'){
    engine.direct(...monumentView(monumentStop(current),engine.camera.aspect));
    $('familyLink').href='heritage.html#'+id;
  }
  else if(kind==='centre'){
    const requested=new URLSearchParams(location.search).get('building');
    address.value=villageLots.find(q=>q.id===requested)?.id??villageLots[0].id;
    showAddress();
  }
  else if(kind==='regional'){
    const list=estates[year].architecture;
    const requested=new URLSearchParams(location.search).get('building');
    const h=list.find(r=>r.id===requested)??list.find(r=>r.template===(year===1955?'podhradie':'veranda')&&reviewCamera(r,estates[year]))??list.find(r=>reviewCamera(r,estates[year]))??list[0];
    const {eye,target,fov}=reviewCamera(h,estates[year])??h.camera;
    engine.direct(eye,target,fov);
    $('context').textContent=['Zborov',h.street,h.id,familyById.get(h.template).name,'Inferred · '+year,
      h.origin.tone.startsWith('roof25/')?'Sampled roof colour':'Estimated roof colour'].filter(Boolean).join(' · ');
    $('familyLink').href='houses.html#'+h.template.replace(/^g24-/,'frontage-');
  }
  else if(id==='square'){
    const [x,z]=at(current.u,current.v),y=H(x,z);
    engine.direct([x+42,y+37,z+55],[x,y+3,z],48);
  }else engine.village(cameras[current.source??id]);
  if(kind==='walk'){
    const active=engine.beginRiver();
    press($('walk'),active);press($('fly'),!active);$('altitude').hidden=active;
    if(!active)notice('The start of the trail is blocked.');
  }
  distance=20;
  if(kind==='demo'){
    if(yard)showHomestead();
    else engine.inspectLayer(true);
  }
  if(!property)engine.inspectLayer(kind==='demo');
  const setup=id==='duklianska'?startStreet(engine).catch(e=>notice(e.message,true)):null;
  try{$('restore').disabled=!localStorage.getItem(storage())}catch{$('restore').disabled=true}
  return setup;
}
let side=-1,trial=0,testing=false,endComparison;
function lockStreet(active){
  for(const id of ['light','quality','chartView'])$(id).disabled=active;
  $('streetControls').querySelectorAll('select,input,button').forEach(el=>{
    if(['measure','compareWalk'].includes(el.id))return;
    if(active&& !el.disabled){el.dataset.locked='';el.disabled=true}
    else if(!active&&el.hasAttribute('data-locked')){delete el.dataset.locked;el.disabled=false}
  });
}
function interrupted(E,key,signature){
  if(key!==trial)return true;
  if(document.hidden||signature!==runSettings(E)){
    stopStreet();
    $('streetReport').textContent='Benchmark stopped · display or render settings changed.';
    return true;
  }
  return false;
}
function runSettings(E){
  return JSON.stringify([E.settings.profile,E.R.domElement.width,E.R.domElement.height,
    E.street.options.mode,$('light').value,$('chartView').value,!!E.street.gpu]);
}
function describeRun(E,rows){
  const {width,height}=E.R.domElement;
  for(const row of rows)Object.assign(row,{
    profile:E.settings.profile,width,height,sky:$('light').value,daylight:E.settings.field,
    backend:E.street.gpu?'WebGPU':E.settings.software?'WebGL software':'WebGL 2',
    revision:document.querySelector('meta[name=revision]')?.content||'local',
  });
  return JSON.stringify(rows);
}
function stopStreet(){
  if(testing)lockStreet(false);
  trial++;testing=false;$('measure').textContent='Benchmark walk';
  endComparison?.();endComparison=null;
  $('compareWalk').textContent='Compare editions';
}
async function startStreet(E){
  const views=await getViews();
  if(current.id!=='duklianska')return;
  const params=new URLSearchParams(location.search),options=E.street.options;
  const focus=$('streetView'),step=$('station'),scope=$('scope');
  if(['full','gpu','meshlets','clusters'].includes(params.get('draw')))$('drawing').value=params.get('draw');
  scope.value=params.has('pilot')?'pilot':'street';
  let edition=params.get('street')==='g13'?'g13':'g36';
  let enabled=params.get('street')!=='off';
  const update=()=>{
    stopStreet();
    const native=['gpu','meshlets'].includes($('drawing').value);
    options.enabled=enabled;
    options.edition=native?'g13':edition;
    for(const k of ['materials','lighting','planting','debug'])options[k]=$(k).checked;
    options.pixels=+$('error').value;
    $('pixels').textContent=options.pixels+' px';
    options.mode=$('drawing').value;
    E.street.error='';
    $('gpuNote').hidden=!native;
    $('compareWalk').disabled=native;
    press($('after'),enabled&&options.edition==='g36');press($('g13'),enabled&&options.edition==='g13');
    press($('before'),!enabled);
    $('error').disabled=options.mode==='full';
    E.R.shadowMap.needsUpdate=true;E.request();
  };
  const station=s=>{
    step.value=s;$('metres').textContent=Math.round(step.value)+' m';
  };
  const move=(preset='')=>{
    stopStreet();walking(false);station(+step.value);
    aimStreet(E,walkPose(+step.value,side));focus.value=preset;$('panorama').hidden=true;
  };
  for(const [button,value] of [['left',-1],['right',1]])$(button).onclick=()=>{
    side=value;press($('left'),side<0);press($('right'),side>0);move();
  };
  step.oninput=()=>move();
  $('before').onclick=()=>{enabled=false;update()};
  $('g13').onclick=()=>{enabled=true;edition='g13';update()};
  $('after').onclick=()=>{
    enabled=true;edition='g36';
    if(['gpu','meshlets'].includes($('drawing').value))$('drawing').value='clusters';
    update();
  };
  for(const k of ['materials','lighting','planting','debug','drawing','error'])$(k).oninput=update;
  const stops=[
    [180,-1,'Nos. 29–30 · Bend'],[236,-1,'No. 28 · From the sidewalk'],
    [449,-1,'No. 23 · Hip roof'],[517,1,'Nos. 10–11 · Paired houses'],
    [617,1,'Nos. 16–17 · Front hedge'],[654,1,'Nos. 18–19 · Upper end']
  ];
  const look=(s,d,id='')=>{
    side=d;press($('left'),side<0);press($('right'),side>0);station(s);move(id);
  };
  focus.onchange=()=>{
    if(!focus.value)return move();
    stopStreet();walking(false);
    const house=streetBuildings.get(focus.value);
    if(house){
      const p=nearest(house[2],house[3]);
      station(p.s);side=Math.sign(p.side);
      press($('left'),side<0);press($('right'),side>0);
      aimStreet(E,propertyPose(house));$('panorama').hidden=true;return;
    }
    const stop=stops.find(([s])=>focus.value==='walk-'+s);
    if(stop)return look(stop[0],stop[1],focus.value);
    if(focus.value==='entry'){
      station(231);aimStreet(E,entrancePose());$('panorama').hidden=true;return;
    }
    const v=views.find(v=>v.id===+focus.value);
    station(nearest(v.x,v.z).s);aimStreet(E,panorama(v));
    $('panorama').hidden=false;$('panorama').href=v.url;
  };
  function fill(id){
    options.scope=scope.value;
    [step.min,step.max]=extent[options.scope];
    focus.replaceChildren(new Option('Free walk',''),new Option('No. 28 · Gates and steps','entry'));
    for(const [s,,title] of stops)if(s>=+step.min&&s<=+step.max)focus.add(new Option(title,'walk-'+s));
    for(const [id,[n]] of [...streetBuildings].sort((a,b)=>a[1][0]-b[1][0]))
      if(options.scope==='street'||pilot(n))focus.add(new Option(n===9?'Dom smútku':'Duklianska '+n,id));
    for(const v of views)if(options.scope==='street'||pilot(v.house))
      focus.add(new Option('SV-'+String(v.id).padStart(3,'0')+' · '+(v.house?'Duklianska '+v.house:'Approach'),v.id));
    focus.value=id;if(!focus.value)focus.value='entry';
    focus.onchange();update();
  }
  scope.onchange=()=>fill(focus.value);
  $('compareWalk').onclick=async()=>{
    if(testing)return stopStreet();
    const key=++trial,saved=pose(),prior={enabled:options.enabled,edition:options.edition};
    const report=$('streetReport'),status=t=>report.textContent=t;
    delete report.dataset.results;
    const signature=runSettings(E);
    lockStreet(true);testing=true;walking(false);$('compareWalk').textContent='Stop comparison';
    endComparison=()=>{
      Object.assign(options,prior);
      aimStreet(E,saved);
      if(!report.dataset.results)status('Comparison stopped.');
    };
    options.enabled=true;
    try{
      const rows=await compareWalk(E,status,()=>interrupted(E,key,signature));
      if(!rows||key!==trial)return;
      const result=rows.map(r=>editionName(r.edition)+' · '+r.median.toFixed(1)+' ms median · '+r.p95.toFixed(1)+
        ' ms p95 · '+r.calls+' peak draws · '+(r.triangles/1e6).toFixed(2)+' M peak triangles');
      status(rows[0].frames+' views each · '+E.R.domElement.width+' × '+E.R.domElement.height+' · '+result.join(' · '));
      report.dataset.results=describeRun(E,rows);
    }catch(e){if(key===trial)notice(e.message,true)}
    finally{if(key===trial)stopStreet()}
  };
  $('measure').onclick=async()=>{
    if(testing)return stopStreet();
    if(E.street.gpu?.preparing||E.street.options.mode==='meshlets'&&!E.street.gpu?.info?.clusters){
      notice('Wait for the WebGPU counters before timing the walk.');return;
    }
    const key=++trial;
    const status=t=>$('streetReport').textContent=t;
    const signature=runSettings(E);
    lockStreet(true);testing=true;walking(false);$('measure').textContent='Stop walk';
    let results;
    delete $('streetReport').dataset.results;
    try{results=await benchmark(E,side,status,()=>interrupted(E,key,signature))}
    catch(error){if(key===trial)status(error.message)}
    finally{if(key===trial)stopStreet()}
    if(!results)return;
    const warm=results.slice(1);
    status('First pass p95 '+results[0].p95.toFixed(1)+' ms · warm '+warm.map(s=>s.p95.toFixed(1)).join(' / ')+' ms · worst '+Math.max(...warm.map(s=>s.max)).toFixed(1)+' ms · '+warm.reduce((n,s)=>s.over50+n,0)+' over 50 ms · '+E.R.domElement.width+' × '+E.R.domElement.height);
    const peak=key=>Math.max(...warm.map(v=>v[key]));
    $('streetReport').textContent+=' · up to '+peak('calls')+' draws · '+peak('triangles').toLocaleString()+' triangles'+
      (peak('peak')?' · '+(peak('peak')/1048576).toFixed(1)+' MiB street geometry & maps · '+(peak('uploads')/1048576).toFixed(1)+' MiB panel uploads':'');
    const foliage=k=>Math.max(...warm.map(v=>v.planting[k]));
    if(foliage('crowns')||foliage('blades'))$('streetReport').textContent+=
      ' · planting peaks · '+foliage('crowns')+' 3D trees · '+foliage('leafTriangles').toLocaleString()+
      ' leaf triangles · '+foliage('blades').toLocaleString()+' grass blades';
    $('streetReport').dataset.results=describeRun(E,results);
  };
  side=params.get('side')==='right'?1:-1;
  press($('left'),side<0);press($('right'),side>0);
  fill(params.get('building')||(params.get('view')==='entry'?'entry':+params.get('sv')||'entry'));
  if(params.has('station')&&Number.isFinite(+params.get('station'))){
    const s=+params.get('station');
    look(s,side,stops.some(([x,d])=>x===s&&d===side)?'walk-'+s:'');
  }
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&testing){
    stopStreet();$('streetReport').textContent='Benchmark stopped · tab hidden.';
  }
});
window.addEventListener('lightframe',()=>{
  if(current?.id!=='duklianska'||!engine?.street)return;
  const {stats:s,options,gpu,error}=engine.street;
  if(error&&testing){stopStreet();$('streetReport').textContent='Benchmark stopped when the renderer changed.'}
  if(error){
    $('drawing').value='clusters';$('gpuNote').hidden=true;$('compareWalk').disabled=false;
    $('streetStats').textContent=error;return;
  }
  if(gpu){
    const label=options.mode==='meshlets'?'Native · '+gpu.info?.clusters.toLocaleString()+' meshlets · '+gpu.info?.triangles.toLocaleString()+' padded triangles':'Standard · '+gpu.render?.triangles.toLocaleString()+' triangles';
    $('streetStats').textContent=gpu.preparing?'Preparing WebGPU geometry…':label;
    return;
  }
  if(!s.active){$('streetStats').textContent='Original village';return}
  const {calls,triangles}=engine.R.info.render;
  const bytes=s.allocated+s.reserved+s.textures+(s.detail?.detailBytes||0);
  $('streetStats').textContent=[
    editionName(s.edition)+' · '+s.houses+' buildings',
    s.detail?s.detail.gates+' gates · '+(options.planting?s.detail.shrubs:0)+' shrubs':'',
    s.triangles.toLocaleString()+' / '+s.total.toLocaleString()+' panel triangles',
    s.trees+' close + '+s.midTrees+' intermediate 3D trees',
    (s.leafTriangles+s.midTriangles).toLocaleString()+' leaf triangles · '+s.grass.toLocaleString()+' grass blades',
    s.items+' / '+s.pages+' pages · '+(bytes/1048576).toFixed(1)+' MiB panels, parts & maps',
    'Whole scene · '+calls+' draws · '+triangles.toLocaleString()+' triangles'
  ].filter(Boolean).join(' · ');
});

async function start(){
  route();
  place.onchange=()=>location.hash=place.value;
  window.addEventListener('hashchange',route);
  window.addEventListener('pagehide',()=>{
    if(engine)history.replaceState({lab:{id:current.id,pose:pose()}},'');
  });
  $('stats').open=new URLSearchParams(location.search).has('test');
  const E=engine=await init({layer:inspectionYard,dragScene:dragPreference($('grab'),$('turn')),aimSpot:$('aimSpot')});
  $('controls').disabled=$('joystick').hidden=false;
  $('quality').value=E.settings.profile;
  $('quality').onchange=()=>E.quality('profile',$('quality').value);
  $('light').onchange=()=>E.setLight($('light').selectedIndex);
  $('chartView').onchange=()=>E.quality('chartView',+$('chartView').value);
  $('walk').onclick=()=>walking(true);
  $('fly').onclick=()=>walking(false);
  $('boost').onclick=e=>{
    const on=e.currentTarget.getAttribute('aria-pressed')!=='true';
    E.boost(on);press(e.currentTarget,on);
  };
  motionPad($('joystick'),$('rise'),$('sink'),E);
  $('reset').onclick=route;
  $('save').onclick=()=>{
    try{
      localStorage.setItem(storage(),JSON.stringify(pose()));
      $('restore').disabled=false;notice('Saved for this scene on this device.');
    }catch{notice('Local storage is unavailable.')}
  };
  $('restore').onclick=()=>{
    try{
      restore(JSON.parse(localStorage.getItem(storage())));
    }catch{notice('Save a view for this scene first.')}
  };
  $('runTest').onclick=()=>{
    if(running)return E.stopTest();
    history.replaceState(null,'','#castle-1680');route();
    running=true;$('runTest').textContent='Stop benchmark';$('report').textContent='Running · 1680';
    E.benchmark(result=>{
      running=false;$('runTest').textContent='Run castle route · 60 s';
      $('report').textContent=result?result.frames+' frames · median '+result.median.toFixed(1)+' ms · p95 '+result.p95.toFixed(1)+' ms · '+result.stalls+' stalls':'Cancelled';
    });
  };
  setInterval(()=>{
    if(!$('stats').open)return;
    const s=E.stats(),r=E.R.info.render;
    const atlas=E.street?.daylight;
    if(atlas&&!$('daylightCheck').hidden){
      const ready=atlas.status==='ready'&&!E.street.gpu;
      $('chartView').disabled=testing||!ready;
      $('daylightStatus').textContent=E.street.gpu?'WebGPU street pass · live light':
        ready?atlas.charts.toLocaleString()+' surfaces in '+atlas.chartedMeshes+' of '+atlas.meshes+' static groups · '+E.settings.field:
        atlas.label+(atlas.error?' · '+atlas.error:'');
    }
    $('metricsText').textContent=(s.software?'Software GPU':'WebGL 2')+' · '+s.buffer.join(' × ')+
      ' · '+r.calls+' calls · '+r.triangles.toLocaleString()+' triangles · '+s.memory.textures+' textures · '+
      (s.frames?'median '+s.median.toFixed(1)+' ms · p95 '+s.tail.toFixed(1)+' ms':'idle');
  },750);
  window.addEventListener('travelmsg',e=>notice(e.detail));
  await route();
  const saved=history.state?.lab;
  const transfer=saved?.id===current.id?saved.pose:readCamera(location.search,current.id);
  if(transfer)restore(transfer);
  else if(new URLSearchParams(location.search).get('camera')==='review'&&['sophia','homestead','duklianska'].includes(current.id)){
    const id=current.id;
    const {view}=await fetch('validation/'+id+'.json').then(r=>r.json());
    if(id===current.id)aimStreet(E,id==='duklianska'?reviewPose(view):view);
  }
  notice(E.settings.software?'Software GPU · Reduced effects':'');
}
// A locked, same-origin review frame reuses the visitor view and profile.
// It has no navigation surface and never changes the user's free camera.
const fixed=window.parent!==window&&new URLSearchParams(location.search).has('fixed');
async function reference(){
  const id=location.hash.slice(1);
  if(!['sophia','homestead','duklianska'].includes(id))throw Error('Unknown comparison');
  document.body.classList.add('lockedReview');
  const {view}=await fetch('validation/'+id+'.json').then(r=>r.json());
  const E=await init({layer:homestead,aimSpot:$('aimSpot')});
  E.era(2026);E.village(cameras[id]);E.inspectLayer(id==='homestead');
  aimStreet(E,id==='duklianska'?reviewPose(view):view);
  document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&testing){
    stopStreet();$('streetReport').textContent='Benchmark stopped · tab hidden.';
  }
});
window.addEventListener('lightframe',()=>{
    parent.postMessage({comparison:id,profile:E.settings.profile},location.origin);
  },{once:true});
}
(fixed?reference():start()).catch(error=>{
  if(fixed)parent.postMessage({comparison:location.hash.slice(1),error:true},location.origin);
  console.error(error);
  notice('Live 3D unavailable. Open the map for survey evidence.',true);
  const a=document.createElement('a');a.href='world/';a.textContent=' Open map';message.append(a);
});
