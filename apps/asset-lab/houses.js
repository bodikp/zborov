import {sunSky,displaySize,createRenderer,present} from './rendering.js';
import * as T from 'three';
import {softwareRenderer} from './software.js';
import {OrbitControls} from './vendor/OrbitControls.js';
import {families,familyById,planting,frames,coverings} from './assets/architecture/catalog.js';
import {plots} from './assets/scenes/house-row.js';
import {resolveHouse} from './assets/architecture/resolve.js';
import {construction,toolsFor} from './assets/architecture/batch.js';
import {buildHouse} from './assets/architecture/house.js';
import {shrub} from './assets/vegetation/shrubs.js';
import {finishLibrary} from './assets/materials/architecture.js';

const $=id=>document.getElementById(id);
const labels={standing:'Standing seam',clay:'Clay tile',shake:'Timber shingles',ribbed:'Corrugated sheet',
  white:'White',graphite:'Graphite',oak:'Oak','six-light':'Six-light sash'};
const format=n=>n.toLocaleString('en-US');
const option=(name,value)=>new Option(name,value);
for(const year of [2026,1955]){
  const group=document.createElement('optgroup');
  group.label=year===2026?'2026 · Village':'1955 · Regional precedents';
  for(const t of families.filter(t=>t.year===year))group.append(option(t.name,t.id));
  $('family').append(group);
}
$('plant').add(option('None',''));
for(const t of planting)$('plant').add(option(t.name,t.id));

let data,model,renderer,controls,object,view='threequarter';
const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.15,230),library=finishLibrary(true);
const {sun:sunlight}=sunSky(scene,{color:0xfff1dc,strength:2.45,sky:0xf3f8ff,ground:0xc7bfad,fill:1.64});
sunlight.position.set(-14,21,13);sunlight.castShadow=true;
Object.assign(sunlight.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:.5,far:75});
sunlight.shadow.camera.updateProjectionMatrix();
sunlight.shadow.mapSize.setScalar(2048);sunlight.shadow.normalBias=.021;sunlight.shadow.bias=-.00015;

scene.fog=new T.Fog(0xf1f2e9,25,70);
const render=()=>{camera.updateMatrixWorld();if(renderer)present(renderer,scene,camera)};

function resetView(which){
  view=which;
  for(const id of ['front','side','threequarter'])$(id).setAttribute('aria-pressed',String(view===id));
  if(!controls||!object)return;
  const {width:w,depth:d,height:h}=object.userData;
  const ang={front:0,side:Math.PI/2,threequarter:.58}[view],tilt=view==='threequarter'?.31:.075;
  const x=Math.sin(ang),z=Math.cos(ang),target=new T.Vector3(0,h*.41,.35);
  let distance=0;
  // Fit the eight model corners, even in portrait orientation.
  const tangent=Math.tan(camera.fov*Math.PI/360);
  for(const X of [-w/2-.65,w/2+.65])for(const Z of [-d/2-.65,d/2+1.55])for(const Y of [0,h]){
    const towards=X*x+(Z-target.z)*z,dy=Y-target.y;
    const forward=towards*Math.cos(tilt)+dy*Math.sin(tilt);
    const vertical=dy*Math.cos(tilt)-towards*Math.sin(tilt);
    distance=Math.max(distance,forward+1.11*Math.max(Math.abs(X*z-(Z-target.z)*x)/camera.aspect,Math.abs(vertical))/tangent);
  }
  scene.fog.near=distance+Math.max(w,d)*.67;scene.fog.far=scene.fog.near+44;
  controls.target.copy(target);camera.position.set(x*Math.cos(tilt),Math.sin(tilt),z*Math.cos(tilt)).multiplyScalar(distance).add(target);
  controls.update();render();
}
function resize(){
  if(!renderer)return;
  const {clientWidth:w,clientHeight:h}=$('frame');
  camera.aspect=w/h;camera.updateProjectionMatrix();displaySize(renderer,w,h);
  resetView(view);
}
function link(parent,href,label,external=false){
  const a=document.createElement('a');a.href=href;a.textContent=label;
  if(external){a.target='_blank';a.rel='noopener noreferrer'}
  $(parent).append(a);
}
function refs(parent,keys){
  $(parent).replaceChildren();
  for(const key of keys){
    const s=data?.sources[key];
    if(s&&key.startsWith('BJ-'))link(parent,'photos.html?town=bardejov#'+key,`${key} · ${s.label} · ${s.date}`);
    else if(s)link(parent,s.url,`${key} · ${s.label} · ${s.date} ↗`,true);
  }
}
function choices(id,list,key){
  $(id).replaceChildren(...list.map(v=>option(labels[v]+(v===key?' · inherited':''),v)));
  $(id).value=key;
}
// Each change travels through the same sparse override validator used by
// the house builder. A new appearance never becomes a new family.
const variations={
  end:[['loft','Loft',{window:'Window',twin:'Twin lights',vents:'Two vents',blank:'Plain loft',bare:'Blank end',rail:'With rail'}],
    ['loftFinish','Gable finish',{wall:'Same wall',contrast:'Contrast',boards:'Boards'}],
    ['clip','Roof tip',{0:'Full gable',0.16:'Small clip',0.24:'Clipped',0.32:'Deep clip'}],
    ['pitch','Roof slope',{0.65:'65%',0.84:'84%',0.93:'93%',1.05:'105%'}],
    ['levels','Storeys',{1:'One',2:'Two'}],['bays','Bays',{1:'One',2:'Two',3:'Three'}],
    ['spacing','Spacing',{regular:'Regular',close:'Close'}],['transom','Transoms',{false:'Off',true:'On'}],
    ['base','Base height',{0.25:'25 cm',0.42:'42 cm',0.55:'55 cm',0.75:'75 cm',0.9:'90 cm'}]],
  eaves:[['join','Ends',{true:'Joined',false:'Detached'}],['dormers','Dormers',{0:'None',2:'Pair'}]],
  hip:[['blinds','Blinds',{true:'Partly lowered',false:'Open'}],['bays','Window bays',{2:'Two',3:'Three'}]],
  projection:[['cap','Wing roof',{hip:'Hip',gable:'Gable'}],['wing','Projection',{0.8:'Shallow',1.36:'Medium',2.5:'Deep'}],
    ['dormers','Dormers',{0:'None',2:'Pair'}]],
  upper:[['garage','Ground floor',{true:'Garage bay',false:'Window bay'}]]
};
for(const list of Object.values(variations))list.push(['wall','Wall finish',{render:'Render',roughcast:'Roughcast',skim:'Smooth'}]);
for(const [i,plot] of plots.entries())$('plot').add(option((i+1)+' · '+plot.name,i));
function applyPlot(){
  const plot=plots[+$('plot').value],v=plot.values;
  for(const [key] of variations.end)$('choice-'+key).value=String(v[key]??model.parts[key]);
  $('width').value=plot.width;$('depth').value=plot.depth;
  $('roof').value=v.roof?.material??model.parts.material;
  $('windows').value=v.frame??model.parts.frame;
  draw();resetView(view);
}
$('plot').onchange=applyPlot;
function select(){
  model=familyById.get(location.hash.slice(1).replace(/^frontage-/,'g24-'))??families[0];
  const {id,name,year,width,depth,parts:p}=model;
  $('family').value=id;
  $('title').textContent=name;
  document.title=name+' · Asset Lab';
  $('folio').textContent=`Šariš   /   ${year}   /   ${String($('family').selectedIndex+1).padStart(2,'0')} of ${families.length}`;
  $('width').min=p.passage?8:p.garage?(p.service?p.bays*3:9):p.shutters?9:Math.max(3,Math.ceil(p.bays*1.83));
  if(p.study)$('width').min=['hip','end'].includes(p.study)?4:8;
  $('district').hidden=p.study!=='end';$('plot').value='2';
  const choicesBox=$('variations');
  choicesBox.replaceChildren();choicesBox.hidden=!p.study;
  for(const [key,title,options] of variations[p.study]||[]){
    const label=document.createElement('label'),field=document.createElement('select');
    label.htmlFor=field.id='choice-'+key;label.textContent=title;
    for(const [value,name] of Object.entries(options))field.add(option(name,value));
    field.value=String(p[key]??0);field.onchange=()=>{draw();resetView(view)};
    const control=document.createElement('div');
    control.append(label,field);choicesBox.append(control);
  }
  $('width').value=width;$('depth').value=depth;
  choices('roof',coverings,p.material);choices('windows',frames,p.frame);
  $('windows').disabled=!!p.service&&!p.high;
  $('plant').value=year===1955||p.service?'':id==='garden'?'bank':'hedge';
  $('basis').textContent=model.basis;
  refs('references',model.sources);
  $('period').textContent='Village · '+year;
  const item=data?.coverage[year].selected[id];
  $('adopted').textContent=item?format(item.count)+' fitted '+(item.count===1?'example':'examples'):'Study only';
  $('limits').textContent=item?year===2026?'Mapped outlines with inferred façades. Roof colour and covering have separate sources.':'Illustrative placements on the historical plan. Individual addresses remain uncertain.':'No matching village placement was selected.';
  $('examples').replaceChildren();
  const record=data?.models?.[year]?.[id];
  if(record){
    const key=record.asset;
    link('examples','reviews.html?kind=Buildings&q='+encodeURIComponent(key)+'&open='+encodeURIComponent(key),'Review · '+key);
  }
  if(year===2026)link('examples','discovery.html#build/property','Explore complete residential plots');
  if(p.study==='end')link('examples','discovery.html#build/row','Explore the five houses together');
  if(p.study)link('examples','discovery.html#build/'+p.study,'View the photo checks →');
  const route='inspection.html#regional-'+year;
  $('village').href=route;
  for(const o of item?.examples??[]){
    const href='inspection.html?building='+encodeURIComponent(o.id)+'#regional-'+year;
    link('examples',href,(o.street||'Historical plot')+' · '+o.id+' ↗');
  }
  draw(true);
}

function draw(fit=false){
  const width=+$('width').value,depth=+$('depth').value;
  const m=$('roof').value,f=$('windows').value,values={};
  for(const [key] of variations[model.parts.study]||[]){
    const value=$('choice-'+key).value;
    if(value===String(model.parts[key]??0))continue;
    values[key]=['true','false'].includes(value)?value==='true':Number.isFinite(+value)?+value:value;
  }
  if(m!==model.parts.material)values.roof={material:m};
  if(f!==model.parts.frame)values.frame=f;
  const changes=Object.keys(values).length?[{from:model.year,source:'temporary study',values}]:[];
  const id=model.parts.study==='end'?'row/'+plots[+$('plot').value].name:'study/'+(model.parts.study||model.id);
  const h=resolveHouse({template:model.id,width,depth},{changes,id});
  $('w').value=width+' m';$('d').value=depth+' m';
  $('size').textContent=`${width} × ${depth} m   ·   ${h.parts.levels===1?'Single storey':'Two storeys'}`;
  $('finish').textContent=labels[m]+(values.roof?' · override':' · inherited');
  const plant=planting.find(p=>p.id===$('plant').value);
  $('plantBasis').textContent=plant?plant.basis+(model.year===1955?' This modern example has no 1955 attribution.':''):'No planting added to this study.';
  refs('plantRefs',plant?.sources??[]);
  if(!renderer)return;
  const batch=construction(),result=buildHouse(batch,h);
  const point=(...p)=>p,{box}=toolsFor(batch,point);
  const [x,,z]=result.entrance.point;
  const side=h.parts.entry==='side';
  const walkWidth=result.entrance.width+.38;
  if(side)box('flags',0xc0b7a4,x+2,.004,z,4,.044,walkWidth);
  else box('flags',0xc0b7a4,x,.004,z+2.35,walkWidth,.044,4.7);
  box('turf',0x83915e,0,-.083,0,190,.16,190);
  if(plant){
    // Site the group past the edge of the approach, including wider garages.
    const place=(x>0?-1:1)*Math.max(Math.abs(x)>1.2?1.6:walkWidth/2+1.62,width/2-1.47);
    shrub(batch,(u,v,t)=>[place+u,v-.03,depth/2+2.67+t],model.id+'/garden',plant.id);
  }
  if(object){
    scene.remove(object);
    object.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
  }
  object=batch.finish(new T.Group(),library);
  // The software renderer reads linear values directly from the array.
  if(renderer.cpu)for(const mesh of object.children){
    const g=mesh.geometry,c=g.attributes.color;
    g.setAttribute('color',new T.BufferAttribute(Float32Array.from(c.array,v=>v/255),3));
  }
  object.userData={width,depth,height:result.eave+result.rise+(h.parts.chimney?1:0)};
  scene.add(object);
  if(fit)resetView('threequarter');else render();
}
function fail(message){$('error').hidden=false;$('error').textContent=message}
async function start(){
  try{
    const r=await fetch('regional.json');
    if(!r.ok)throw Error('index');
    data=await r.json();
    for(const year of [2026,1955]){
      const {total,assigned,homes,excluded,shrubs}=data.coverage[year];
      const p=document.createElement('p');
      const categories={'attached wing':'attached wings',individual:'individual designs','recorded front':'recorded façades','fitted front':'fitted façades','other use or unsuitable fit':'other uses or unsuitable footprints'};
      p.textContent=`${year} · ${format(assigned)} of ${format(total)} placements use the library, including ${homes} inferred homes and ${assigned-homes} service buildings. Other placements include ${Object.entries(excluded).map(([k,n])=>n+' '+categories[k]).join(', ')}. `+
        (year===2026?`${Object.values(shrubs).reduce((s,n)=>s+n,0)} illustrative planting groups.`:'');
      $('coverage').append(p);
    }
  }catch{fail('The source index could not be loaded. Refresh to retry.')}
  try{
    const canvas=$('view');
    const context=canvas.getContext('webgl2',{antialias:true,alpha:true});
    renderer=context?createRenderer(T,'outdoor',{canvas,context,alpha:true}):softwareRenderer(canvas,sunlight,{wind:0});
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFShadowMap;
    controls=new OrbitControls(camera,$('view'));controls.maxPolarAngle=Math.PI*.492;
    controls.minDistance=2;controls.maxDistance=105;
    controls.addEventListener('change',render);
    resize();new ResizeObserver(resize).observe($('frame'));
  }catch{fail('This device could not start WebGL 2. The design notes and source links are available below.')}
  for(const id of ['front','side','threequarter'])$(id).onclick=()=>resetView(id);
  for(const id of ['width','depth','roof','windows','plant'])$(id).oninput=()=>draw();
  for(const id of ['width','depth'])$(id).onchange=()=>resetView(view);
  const openFamily=id=>location.hash=id.replace(/^g24-/,'frontage-');
  $('family').onchange=()=>openFamily($('family').value);
  for(const [key,step] of [['prev',-1],['next',1]])$(key).onclick=()=>{
    openFamily($('family').options[($('family').selectedIndex+step+families.length)%families.length].value);
  };
  $('reset').onclick=select;
  window.addEventListener('hashchange',select);select();
}
start().catch(e=>{console.error(e);fail('The study could not be assembled. Refresh to try again.')});
