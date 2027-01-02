import {sunSky,displaySize,createRenderer,present} from './rendering.js';
import * as T from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {softwareRenderer} from './software.js';
import {finishLibrary} from './assets/materials/architecture.js';
import {studies,buildZborovHeritageStudy,setStudyCamera,projectMarks} from './assets/scenes/heritage.js';

const $=id=>document.getElementById(id);
// The asset page owns the photograph, controls and marks. Only the
// registered render is visible here, independent of local camera edits.
const registered=window.parent!==window&&new URLSearchParams(location.search).get('embedded')==='registered';
if(registered)document.documentElement.classList.add('registered');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.045,450);
const {sun}=sunSky(scene,{color:0xffedd4,strength:2.35,sky:0xfffaff,ground:0xc8bcab,fill:1.65});

sun.shadow.mapSize.setScalar(2048);
sun.shadow.normalBias=.018;
sun.shadow.bias=-.00012;

const canvas=$('view');
const context=canvas.getContext('webgl2',{antialias:true,alpha:true});
const renderer=context?createRenderer(T,'outdoor',{canvas,context,alpha:true}):softwareRenderer(canvas,sun,{wind:0});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
const controls=new OrbitControls(camera,canvas);
controls.minDistance=1;controls.maxDistance=158;controls.maxPolarAngle=Math.PI*.72;
const materials=finishLibrary(renderer.cpu);
let current,object,view,scheduled=false;
function alignment(){
  if(!view?.points)return;
  const marks=projectMarks(camera,view);
  const error=check=>{
    const set=marks.filter(p=>p.check===check);
    return set.length+(check?' checks':' fit points')+' · '+
      (set.reduce((sum,p)=>sum+p.error,0)/set.length).toFixed(2)+'%';
  };
  $('residual').textContent=marks.every(m=>m.visible)
    ?error(false)+'  /  '+error(true):'Features behind camera · Reset view to compare';
  const layer=$('marks');
  if(layer.hidden)return;
  const w=layer.clientWidth,h=layer.clientHeight,dpr=Math.min(devicePixelRatio,2);
  layer.width=Math.round(w*dpr);layer.height=Math.round(h*dpr);
  const ctx=layer.getContext('2d');
  ctx.scale(dpr,dpr);
  const sx=w/view.size[0],sy=h/view.size[1];
  for(const {u,v,left,top,check,visible} of marks){
    const x=u*sx,y=v*sy,X=left*sx,Y=top*sy;
    ctx.beginPath();
    if(visible){ctx.moveTo(x,y);ctx.lineTo(X,Y)}
    if(check)ctx.rect(x-4.5,y-4.5,9,9);
    else{ctx.moveTo(x+5,y);ctx.arc(x,y,5,0,2*Math.PI)}
    ctx.lineWidth=3.5;ctx.strokeStyle='#18262e';ctx.stroke();
    ctx.lineWidth=1.7;ctx.strokeStyle=check?'#87faff':'#ffd36a';ctx.stroke();
    if(!visible)continue;
    ctx.beginPath();ctx.arc(X,Y,2.85,0,2*Math.PI);
    ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=1.3;ctx.strokeStyle='#18262e';ctx.stroke();
  }
}
function toggleMarks(show){
  $('legend').hidden=$('marks').hidden=!show;
  $('toggleMarks').setAttribute('aria-pressed',String(show));
  $('toggleMarks').textContent=show?'Hide alignment':'Show alignment';
  render();
}
$('toggleMarks').onclick=()=>toggleMarks($('marks').hidden);

function render(){
  if(scheduled)return;
  scheduled=true;
  requestAnimationFrame(()=>{
    scheduled=false;
    camera.updateMatrixWorld();
    const d=camera.getWorldDirection(new T.Vector3()),deg=180/Math.PI;
    const heading=(Math.atan2(d.x,-d.z)*deg+360)%360;
    const at=camera.position.toArray().map(x=>x.toFixed(2)).join(', ');
    $('pose').textContent='Eye ('+at+') m · Heading '+heading.toFixed(1)+'° · Tilt '+
      (Math.asin(T.MathUtils.clamp(d.y,-1,1))*deg).toFixed(1)+'° · Vertical field '+camera.fov.toFixed(1)+'°'+
      (view?.points?' · Roll at reset '+view.roll.toFixed(2)+'° · Vertical shift '+(view.shift*100).toFixed(1)+'%':'');
    alignment();
    present(renderer,scene,camera);
  });
}
function resize(){
  const aspect=view?.aspect??1.48;
  const width=registered?innerWidth:Math.max(1,Math.min($('frame').clientWidth,Math.max(375,innerHeight*.72)*aspect));
  $('stage').style.width=width+'px';
  $('stage').style.height=width/aspect+'px';
  camera.aspect=aspect;camera.updateProjectionMatrix();
  displaySize(renderer,width,width/aspect);render();
}
function light(){
  const deg=+$('sun').value,a=deg*Math.PI/180,r=current.width*.76+current.height*.6;
  $('bearing').textContent=deg+'°';
  const [x,,z]=current.overview[1];
  sun.target.position.set(x,0,z);
  sun.position.set(x+Math.sin(a)*r*1.6,1.55*r,z+Math.cos(a)*r*1.6);
  Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.05,far:4*r});
  sun.shadow.camera.updateProjectionMatrix();
  render();
}
function reset(){
  const [eye,target,fov]=view?[view.eye,view.target,view.fov]:current.overview;
  controls.target.fromArray(target);
  setStudyCamera(camera,view??{eye,target,fov,aspect:1.48});
  controls.update();resize();
  $('caption').textContent=view?view.id+(view.points?' · Fitted camera':' · Estimated camera')+' · Drag to adjust':'Drag to orbit · Scroll or pinch to zoom';
}
let serial=0;
function choose(){
  serial++;$('file').value='';
  view=current.views.find(v=>v.id===$('camera').value);
  $('compare').hidden=!view;
  $('fit').hidden=!view?.points;toggleMarks(false);
  $('photo').replaceChildren();$('photo').hidden=$('mix').hidden=$('error').hidden=true;
  if(view){
    $('source').href=view.source??view.photo;
    $('check').textContent=view.check;
    $('byline').textContent=view.credit;
    $('load').disabled=false;$('load').textContent='Compare photo';
    $('load').hidden=!view.photo;
    if(view.photo&&new URLSearchParams(location.search).get('embedded')==='asset')overlay(view.photo);
  }
  reset();
}
function mix(){
  $('amount').textContent=$('opacity').value+'%';
  $('photo').style.opacity=+$('opacity').value/100;
}
$('load').onclick=()=>{
  if($('photo').childElementCount){
    $('photo').hidden=$('mix').hidden=!$('mix').hidden;
    $('load').textContent=$('mix').hidden?'Compare photo':'Hide photo';return;
  }
  if(view.photo)overlay(view.photo);
};
$('local').onclick=()=>$('file').click();
$('file').onchange=()=>{
  const file=$('file').files[0];
  if(file&&view)overlay(URL.createObjectURL(file),true);
  $('file').value='';
};
function overlay(url,local=false){
  const img=new Image(),request=++serial;
  const release=()=>{if(local)URL.revokeObjectURL(url)};
  const fail=message=>{
    if(serial!==request)return;
    $('load').disabled=false;$('error').hidden=false;$('error').textContent=message;
  };
  img.referrerPolicy='no-referrer';img.alt=view.title+' · '+view.credit;
  $('load').disabled=true;$('error').hidden=true;
  img.onload=()=>{
    release();
    if(serial!==request)return;
    const ratio=img.naturalWidth/img.naturalHeight;
    const matches=r=>Math.abs(ratio/r-1)<.02;
    const full=view.crop&&matches(view.crop[4]/view.crop[5]);
    if(!full&&!matches(view.aspect))return fail('This image has different proportions. Check the original framing.');
    $('load').hidden=false;$('load').disabled=false;$('load').textContent='Hide photo';
    $('byline').textContent=(local?'Local image · Reference credit · ':'')+view.credit;
    if(full){
      const [x,y,w,h,W,H]=view.crop;
      Object.assign(img.style,{left:-100*x/w+'%',top:-100*y/h+'%',width:100*W/w+'%',height:100*H/h+'%'});
    }
    $('photo').replaceChildren(img);$('photo').hidden=$('mix').hidden=false;
    $('opacity').value='50';mix();
  };
  img.onerror=()=>{
    release();
    fail(local?'Cannot read this image. Try a JPEG, PNG or WebP.':'Use Source to open the original, then open a local copy here.');
  };
  img.src=url;
}
function select(){
  const [site,ref]=location.hash.slice(1).split('/');
  current=studies.find(s=>s.id===site)??studies[0];
  const {id,name,year,sk,note,origin,links,views}=current;
  $('study').value=id;$('title').textContent=name;document.title=name+' · Zborov Lab';
  $('folio').textContent=sk+'  /  '+(year===1910?'c. ':'')+year;
  $('status').textContent=year===1910?'Historical study':'2026 · Provisional exterior';
  $('note').textContent=note;$('history').textContent=origin;
  $('record').href='https://github.com/bodikp/zborov/blob/main/places/sk/localities/zborov/landmarks/'+id+'/'+year+'/brief.md';
  $('village').href='inspection.html#'+(year===1910?'sophia':id);
  $('village').textContent=year===1910?'St Sophia today':'Village view';
  $('references').replaceChildren(...links.map(([label,url])=>{
    const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
  }));
  $('camera').replaceChildren(new Option('Overview',''),...views.map(v=>new Option(v.id+' · '+v.title,v.id)));
  $('camera').value=views.find(v=>v.id===ref)?.id??'';
  if(object?.name!==id){
    if(object){
      object.removeFromParent();
      for(const m of object.children){m.geometry.dispose();m.material.dispose()}
    }
    object=buildZborovHeritageStudy(current,materials,renderer.cpu);
    const keys=object.children.map(m=>m.name.split(' · ')[1]).map(key=>
      ({ashlar:'dressed stone',oldShake:'aged shingles',weatherboard:'weathered wood',standing:'folded metal',
        skim:'smooth plaster',masonryBase:'cast base',courtyard:'crushed fines',glazing:'clear glass',casement:'painted wood',flags:'flagstone'})[key]??key);
    scene.add(object);
    $('finishes').textContent=keys.filter(k=>k!=='plain').join(' · ');
    const total=object.children.reduce((sum,m)=>sum+m.geometry.index.count/3,0);
    $('count').textContent=total.toLocaleString('en')+' triangles including ground';
  }
  scene.fog=new T.Fog(0xe4e7df,year===1910?112:43,year===1910?183:88);
  light();choose();
}
for(const s of studies)$('study').add(new Option(s.name+' · '+s.year,s.id));
$('study').onchange=()=>location.hash=$('study').value;
$('camera').onchange=()=>location.hash=current.id+($('camera').value?'/'+$('camera').value:'');
$('reset').onclick=reset;$('sun').oninput=light;$('opacity').oninput=mix;
controls.addEventListener('change',render);
controls.addEventListener('start',()=>{
  if(view)$('caption').textContent=view.id+' · Camera adjusted · Reset view to return';
});
window.addEventListener('hashchange',select);
window.addEventListener('resize',resize);
new ResizeObserver(resize).observe($('frame'));
select();
