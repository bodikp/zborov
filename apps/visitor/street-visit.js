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

export function streetVisit({routes,routeMap,compose,walker,centre,overview,shadowSize,haze=0,back=['Guided walk','Prehliadka']}){
  const $=id=>document.getElementById(id);
  const canvas=$('view'),menu=$('destination'),stops=routes[0].stops;
  let sk=navigator.language.startsWith('sk'),lost=false;
  const visitor=$('visitPlace');
  if(visitor)try{sk=localStorage.getItem('zborov.locale')!=='en'}catch{}
  function translate(){
    const t=(en,local)=>sk?local:en;
    document.documentElement.lang=sk?'sk':'en';
    $('language').textContent=sk?'EN':'SK';
    if(overview)$('overview').textContent=t('Overview','Prehľad');
    $('reset').textContent=t('Reset','Späť na bod');
    $('light').textContent=t('Afternoon','Popoludnie');
    $('help').textContent=t('Walk with WASD, arrows or the pad · Drag to look · Q/E turn','Pohyb WASD, šípky alebo ovládač · Rozhliadnite sa ťahaním · Q/E otočenie');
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
    const live=streetView(canvas,fail,{compose,centre,shadowSize,haze});
    const body=walker(stops[0].at);
    const walk=streetWalk({canvas,pad:$('pad'),view:live,map});
    function reset(){
      walk.leave();
      if(overview){
        const wide=location.hash==='#overview';
        $('overview').setAttribute('aria-pressed',String(wide));
        $('map').hidden=wide;
        $('pad').style.display=wide?'none':'';
        if(wide){live.stand(overview);return}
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
