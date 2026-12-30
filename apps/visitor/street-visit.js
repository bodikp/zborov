import {flightSurface} from '../../packages/renderer/street-ground.js';
import {streetPlanting} from '../../packages/world/landscape.js';
import {streetView} from '../../packages/renderer/street-view.js';
import {streetWalk,eyeHeight} from '../../packages/renderer/navigation.js';

// Fixed north, metric scale. Clip the route to a neighbourhood around
// the visitor so small turns by the rail and the school remain visible.
export function drawMap(canvas,destinations,path){
  const ctx=canvas.getContext('2d');
  return ([x,,z],yaw)=>{
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,320,320);
    ctx.translate(160,160);
    ctx.scale(4,4);
    ctx.save();ctx.translate(-x,-z);
    ctx.beginPath();
    for(const [a,b] of path)ctx.lineTo(a,b);
    ctx.lineWidth=1.1;ctx.lineJoin='round';ctx.strokeStyle='#f3d29a';ctx.stroke();
    ctx.font='bold 4px system-ui';ctx.textAlign='center';
    for(const [i,{at:[a,b]}] of destinations.entries()){
      ctx.beginPath();ctx.arc(a,b,3,0,Math.PI*2);ctx.fillStyle='#ffefcc';ctx.fill();
      ctx.fillStyle='#163d36';ctx.fillText(i+1,a,b+1.4);
    }
    ctx.restore();
    ctx.fillStyle='white';ctx.font='bold 4px system-ui';ctx.fillText('N',-1.4,-33);
    ctx.rotate(-yaw);
    ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(3,3);ctx.lineTo(0,2);ctx.lineTo(-3,3);
    ctx.closePath();ctx.fillStyle='#60ffe4';ctx.fill();ctx.lineWidth=.65;ctx.strokeStyle='#123d39';ctx.stroke();
  };
}

export function streetVisit({routes,routeMap,compose,walker,overview,fov,back=['Guided walk','Prehliadka'],...view}){
  const $=id=>document.getElementById(id);
  const canvas=$('view'),menu=$('destination'),stops=routes[0].stops;
  let sk=navigator.language.startsWith('sk'),lost=false;
  const visitor=$('visitPlace');
  if(visitor)try{sk=localStorage.getItem('zborov.locale')!=='en'}catch{}
  let walk,fast=false,notice;
  function modes(){
    const fly=!!walk?.flying;
    $('fly').setAttribute('aria-pressed',String(fly));
    $('walk').setAttribute('aria-pressed',String(!fly));
    $('heightButtons').hidden=!fly;
    $('run').setAttribute('aria-pressed',String(fast));
    $('help').textContent=sk?
      'Pohyb WASD alebo šípkami · Pohľad IJKL alebo Ctrl+šípky · Shift zrýchli · '+(fly?'E hore / Q dole':'Q / E otočenie'):
      'WASD or arrows to move · IJKL or Ctrl+arrows to look · Shift for speed · '+(fly?'E up / Q down':'Q / E to turn');
  }
  const guide=$('guide');
  function showGuide(show){
    document.body.classList.toggle('unguided',!show);
    guide.setAttribute('aria-expanded',String(show));
    const label=sk?(show?'Skryť ponuku a mapu':'Zobraziť ponuku a mapu'):
      (show?'Hide menu and map':'Show menu and map');
    guide.setAttribute('aria-label',label);
    guide.title=label+' (H)';
  }
  guide.onclick=()=>showGuide(guide.getAttribute('aria-expanded')!=='true');
  window.addEventListener('keydown',e=>{
    if(!walk||guide.parentElement.hidden||e.repeat||e.ctrlKey||e.altKey||e.metaKey||
      e.target?.matches?.('input,select,textarea,[contenteditable]'))return;
    if(e.code==='KeyH'){
      e.preventDefault();
      guide.click();
      canvas.focus({preventScroll:true});
    }else if(e.code==='Escape')showGuide(true);
  });
  function translate(){
    const t=(en,local)=>sk?local:en;
    document.documentElement.lang=sk?'sk':'en';
    $('language').textContent=sk?'EN':'SK';
    showGuide(guide.getAttribute('aria-expanded')==='true');
    if(overview)$('overview').textContent=t('Overview','Prehľad');
    $('reset').textContent=t('Reset','Späť na bod');
    $('light').textContent=t('Afternoon','Popoludnie');
    $('fly').textContent=t('Fly','Let');
    $('walk').textContent=t('Walk','Chôdza');
    $('run').textContent=t('Fast','Rýchlo');
    $('rise').setAttribute('aria-label',t('Fly up','Letieť hore'));
    $('sink').setAttribute('aria-label',t('Fly down','Letieť dole'));
    $('pad').setAttribute('aria-label',t('Drag to move','Pohyb potiahnutím'));
    $('motion').setAttribute('aria-label',t('Movement','Pohyb'));
    modes();
    $('back').textContent=$('back').hasAttribute('data-home')?'Zborov':t(...back);
    menu.setAttribute('aria-label',t('Starting point','Štartovací bod'));
    for(const [i,stop] of stops.entries())menu.options[i].textContent=(i+1)+' · '+t(stop.en,stop.sk);
    if(lost)$('status').textContent=t('WebGL 2 unavailable. Reload the page.','WebGL 2 nie je dostupné. Obnovte stránku.');
  }
  for(const stop of stops)menu.add(new Option(stop.en,stop.id));
  $('language').onclick=()=>{sk=!sk;
    if(visitor)try{localStorage.setItem('zborov.locale',sk?'sk':'en')}catch{}
    translate()};
  translate();
  function fail(){lost=true;$('status').hidden=false;translate()}
  function visit(){
    const map=routeMap($('map'),stops);
    let group,roof;
    const live=streetView(canvas,fail,{...view,compose(){
      const model=compose();group=model.group;return model;
    }},streetPlanting);
    const body=walker(stops[0].at);
    walk=streetWalk({canvas,pad:$('pad'),view:live,map,fov,rise:$('rise'),sink:$('sink'),
      surface:(x,z)=>roof(x,z)});
    function mode(fly){
      clearTimeout(notice);
      $('message').hidden=true;
      if(fly)roof??=flightSurface(group,stops);
      if(!walk.mode(fly)){
        $('message').textContent=sk?'Preleť nad chodník alebo použi Späť na bod.':'Fly over a walkable surface or use Reset.';
        $('message').hidden=false;
        notice=setTimeout(()=>{$('message').hidden=true},3500);
      }
      modes();canvas.focus({preventScroll:true});
    }
    $('fly').onclick=()=>mode(true);
    $('walk').onclick=()=>mode(false);
    $('run').onclick=()=>{fast=!fast;walk.boost(fast);modes();canvas.focus({preventScroll:true})};
    function reset(){
      walk.leave();modes();
      $('message').hidden=true;
      if(overview){
        const wide=location.hash==='#overview';
        $('overview').setAttribute('aria-pressed',String(wide));
        $('map').hidden=wide;
        $('motion').hidden=wide;
        $('run').hidden=wide;
        $('pad').style.display=wide?'none':'';
        if(wide){showGuide(true);live.stand(overview);return}
      }
      const stop=stops.find(s=>s.id===location.hash.slice(1))??stops[0];
      menu.value=stop.id;
      if(!body.place(...stop.at))throw Error('Blocked '+stop.id);
      walk.enter(body,[stop.look[0],stop.look[1]+body.eye[1]-eyeHeight,stop.look[2]]);
    }
    menu.onchange=()=>{location.hash=menu.value;canvas.focus()};
    window.addEventListener('hashchange',reset);
    if(overview)$('overview').onclick=()=>{
      location.hash=location.hash==='#overview'?menu.value:'overview';
    };
    $('reset').onclick=()=>{
      if(overview&&location.hash==='#overview')location.hash=menu.value;
      else reset();
      canvas.focus();
    };
    $('light').onclick=e=>{
      const on=e.target.getAttribute('aria-pressed')!=='true';
      e.target.setAttribute('aria-pressed',String(on));live.daylight(on);
    };
    reset();$('status').hidden=true;
  }
  try{visit()}catch(error){console.error(error);fail()}
}
