import {town,bodies,streets,envelope} from './assets/scenes/traffic.js';
import {roster,types} from './assets/vehicles/types.js';
import {neighbourhood,spriteWidth} from './town-map.js';

const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const year=[1910,1955,2026].find(y=>y===+params.get('year'))??2026;
const embed=params.has('embedded'),requested=params.get('vehicle');
const names={wagon:'Farm wagon',handcart:'Handcart',roadster:'Roadster',ro:'Škoda 706 RO'};
const name=k=>types[k]?.name??names[k];
const base=neighbourhood(year),map=$('map'),ctx=map.getContext('2d'),host=map.parentNode;
const modes=$('mode'),target=$('target');
const sprites=new Map();
for(const k of roster(year)){
  const img=new Image();img.src='./vehicles/'+k+'.webp';sprites.set(k,img);
}
const webgl=$('view').getContext('webgl2',{antialias:true});
if(!webgl)for(const option of [...modes.options].slice(2))option.remove();
document.body.classList.toggle('embed',embed);
document.querySelector('nav a[href="?year='+year+'"]').setAttribute('aria-current','page');
let sim,subjects,subject,seed=11,running=true,world,loading=false,zoom=1,panX=0,panZ=0;
let transform;
function focus(){
  subject=subjects[+target.value]??subjects[0];
  $('inspect').href='./asset.html?kind=Vehicles&id=object.vehicle.'+subject.key;
  world?.focus();
}
function init(){
  const count=Math.round(({1910:7,1955:14,2026:24})[year]*Number($('density').value));
  sim=town(year,seed,count);
  subjects=[...sim.cars,...sim.lots];
  if(sim.yard)subjects.push(sim.yard);
  target.replaceChildren();
  for(const [i,v] of subjects.entries()){
    v.name=name(v.key);
    target.add(new Option(v.name+' · '+(v.service?'Parking demo':v.pose?'№ '+(i+1):'Parked '+(i-sim.cars.length+1)),i));
  }
  target.value=String(Math.max(0,subjects.findIndex(c=>c.key===requested)));
  if(requested){
    const chosen=subjects[+target.value];
    chosen.custom={paint:params.get('paint'),trim:params.get('trim')};
    chosen.style=Math.max(0,Math.min(5,Math.floor(+params.get('finish')||0)));
  }
  $('count').textContent=sim.cars.length+' on road · '+sim.lots.length+' parked';
  world?.clear();focus();
}
function track(){modes.value='trace';mode()}
target.onchange=()=>{focus();if(modes.value==='map')track()};
$('play').onclick=()=>{running=!running;$('play').textContent=running?'Pause':'Play'};
$('restart').onclick=()=>{const id=target.value;init();target.value=id;focus()};
$('density').onchange=init;
$('options').onclick=()=>{$('menu').hidden=!$('menu').hidden;$('options').setAttribute('aria-expanded',!$('menu').hidden)};
$('seed').onclick=()=>{seed=(seed+7919)%100000;init()};
$('seed').title='Randomise traffic and parking';
$('paths').onchange=$('bounds').onchange=()=>{if(!['map','trace'].includes(modes.value))track()};
async function mode(){
  const full=!['map','trace'].includes(modes.value);
  map.hidden=full;$('view').hidden=!full;
  if(full&&!world&&!loading){
    loading=true;
    try{
      const {town3D}=await import('./town-3d.js');
      world=await town3D(webgl,base,year);
    }catch(e){console.error(e);track()}
    finally{loading=false}
  }
  world?.focus();
}
modes.onchange=mode;
function size(){
  const r=Math.min(devicePixelRatio,1.7);
  map.width=host.clientWidth*r;map.height=host.clientHeight*r;
}
new ResizeObserver(size).observe(host);size();
function pos(c){return c.pose?c.pose():c}
let start;
map.onpointerdown=e=>{start=[e.clientX,e.clientY,panX,panZ];map.setPointerCapture(e.pointerId)};
map.onpointermove=e=>{
  if(!start||modes.value!=='map')return;
  panX=start[2]+e.clientX-start[0];panZ=start[3]+e.clientY-start[1];
};
map.onpointerup=e=>{
  if(!start)return;
  const d=Math.hypot(e.clientX-start[0],e.clientY-start[1]);start=null;
  if(d>5||!transform)return;
  const {scale,tx,tz}=transform;
  let near=18,id=-1;
  subjects.forEach((c,i)=>{
    const p=pos(c),dist=Math.hypot(e.offsetX-tx-p.x*scale,e.offsetY-tz-p.z*scale);
    if(dist<near){id=i;near=dist}
  });
  if(id!==-1){target.value=id;focus();track()}
};
map.onwheel=e=>{
  e.preventDefault();zoom=Math.min(8,Math.max(1,zoom*Math.exp(-e.deltaY*.0015)));
  if(zoom===1)panX=panZ=0;
};
map.ondblclick=()=>{zoom=1;panX=panZ=0;modes.value='map';mode()};
function drawMap(){
  const w=host.clientWidth,h=host.clientHeight,p=pos(subject),near=modes.value==='trace';
  const scale=near?Math.min(w,h)/45:zoom*Math.min(w,h)/369;
  const tx=w/2+(near?-p.x*scale:panX),tz=h/2+(near?-p.z*scale:panZ);
  transform={tx,tz,scale};
  const c=ctx;
  c.setTransform(map.width/w,0,0,map.height/h,0,0);
  c.fillStyle=year===1910?'#a0a66c':'#95a56e';c.fillRect(0,0,w,h);
  c.translate(tx,tz);c.scale(scale,scale);c.drawImage(base.base,-200,-200,400,400);
  if($('paths').checked)for(const [i,r] of sim.routes.entries()){
    c.beginPath();c.strokeStyle='hsla('+i*49+',90%,55%,.84)';c.lineWidth=1.8/scale;
    for(const p of r.line)c.lineTo(p.x,p.z);c.stroke();
  }
  const dark=$('day').selectedIndex;
  if(dark){c.fillStyle=dark===1?'#663b3945':'#0f1935ae';c.fillRect(-800,-800,1600,1600)}
  function draw(k,p,id,light=false){
    const stamp=sprites.get(k),span=spriteWidth(k);
    c.save();c.translate(p.x,p.z);c.rotate(p.a);
    if(light){
      c.fillStyle='#fff0ab72';c.beginPath();c.moveTo(1,0);c.lineTo(10,-2.14);c.lineTo(10,2.14);c.fill();
    }
    if(id===subject||(!near&&id?.pose)){
      c.strokeStyle=id===subject?'#ffdf76':'#fff9e5';c.lineWidth=1.6/scale;
      c.beginPath();c.arc(0,0,Math.max(envelope(k)[0]*.64,(id===subject?9:4)/scale),0,7);c.stroke();
    }
    if(stamp?.naturalWidth)c.drawImage(stamp,-span/2,-span/4,span,span/2);
    else{c.fillStyle='#efeacd';c.fillRect(-2,-.95,4,1.9)}
    if(id?.brake&&!id.horse){
      c.fillStyle='#fa291b';for(const s of [-1,1])c.fillRect(-id.L/2-.09,s*id.W*.35,.21,.22);
    }
    if(id?.horse){
      c.fillStyle='#533927';c.beginPath();c.ellipse(id.L/2+2.13,0,1.35,.38,0,0,7);c.fill();
      c.fillRect(id.L/2+3.14,-.18,.63,.36);
    }
    c.restore();
  }
  for(const c of subjects){
    draw(c.key,pos(c),c,dark&&c.pose&&!c.horse);
    if(c.tail)draw('trailer',c.tail);
  }
  if($('bounds').checked)for(const b of bodies(sim)){
    c.save();c.translate(b.x,b.z);c.rotate(b.a);c.strokeStyle='#ff9b51';c.lineWidth=1.2/scale;
    c.strokeRect(-b.L/2,-b.W/2,b.L,b.W);c.restore();
  }
}
init();
if(requested)modes.value=webgl?'follow':'trace';
mode();
let last=performance.now(),elapsed=0;
function frame(now){
  const dt=Math.min(.2,(now-last)/1000);last=now;
  if(running)elapsed+=dt*parseFloat($('rate').value);
  while(elapsed>=.05){sim.step();elapsed-=.05}
  if(map.hidden)world?.draw(sim,subject,modes.value,$('day').selectedIndex,dt);
  else drawMap();
  $('status').textContent=subject.name+' · '+(subject.pose?(subject.speed*3.6).toFixed(1)+' km/h':'Parked');
  $('details').textContent=year+' · '+(subject.service?subject.state:subject.hold?(subject.bus?'Bus stop':'Scheduled stop'):subject.wait?'Yielding':'Fictional town')+' · Seed '+seed;
  $('clock').textContent=Math.floor(sim.time/60)+':'+String(Math.floor(sim.time%60)).padStart(2,'0');
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
