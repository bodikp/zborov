const el=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)];
const read=async url=>{const r=await fetch('world/'+url+'.json');if(!r.ok)throw Error(r.status);return r.json()};
const [book,survey]=await Promise.all([read('g7'),read('audit')]);
const {entries,plates}=book,byId=id=>entries.find(e=>e.id===id),plate=e=>plates.find(p=>p.id===e.id);
const links='https://github.com/bodikp/zborov/blob/main/scenes/locations/zborov/street-atlas/2026/sources.md';
const label=e=>e.street+' '+(e.number||'· '+e.id);
const hash=location.hash.slice(1).split('/');
let mode=['walk','map','model','plates'].includes(hash[0])?hash[0]:'plates';
let index=entries.findIndex(e=>e.id===(hash[1]||plates[0]?.id));
if(index<0)index=1;
let plot=mode==='walk'?Math.max(0,Math.min(19,Math.floor(Number(hash[1])||0))):0;
let sk=localStorage.getItem('atlas-lang')==='sk',gen=0,live,detail=true,pose='front';
const tr=(en,sl)=>sk?sl:en;
const count=entries.filter(e=>e.fit).length,held=entries.length-count;
const buildingCount=Object.keys(survey.buildings).length;
const reasons={
 review:['Outline flagged for review','Obrys čaká na kontrolu'],
 authored:['Existing model preserved','Zachovaný autorský model'],
 use:['Building use unconfirmed','Neoverené využitie budovy'],
 road:['Road alignment uncertain','Neistá poloha cesty'],
 scale:['Beyond the house dimensions tested','Mimo overených rozmerov domu'],
 angle:['No suitable free wall','Bez vhodnej voľnej steny'],
 clearance:['Space reserved for a neighbour or route','Priestor pri susednej stavbe alebo ceste'],
 study:['Local comparison','Miestna analógia'],photo:['Address in photograph','Adresa na fotografii']
};
const descriptions=[
 ['The reference pairs two pale windows with striped blinds. Look for the deeper sills, warm plinth and shadow under the gutter.','Na predlohe sú dve svetlé okná s pruhovanými roletami. Všimnite si hlbšie parapety, hnedý sokel a tieň pod odkvapom.'],
 ['Dark divided windows, a transom and a pale repair band follow an older local example.','Tmavé členené okná, nadsvetlík a svetlý pás opravenej omietky vychádzajú zo staršieho miestneho príkladu.'],
 ['White three-part windows sit above a brown tiled plinth. Compare the pavement, gate and grass at the road edge.','Biele trojdielne okná sú nad hnedým obkladaným soklom. Porovnajte chodník, bránu a trávnatý okraj cesty.']
];
const photoURLs=['https://www.infotrend.sk/imgcache/cw/1011/ch/570/wt/upperright/or/1/-64520671f5869c0df5647ad1.jpg',
 'https://www.kingreal.sk/realestate/pdf/11860077-tlac#page=1','https://www.bazos.sk/img/1/708/198088708.jpg'];
function text(id,s){el(id).textContent=s}
function button(parent,name,fn,cls=''){
 const b=document.createElement('button');b.textContent=name;b.className=cls;b.onclick=fn;el(parent).append(b);return b;
}
function link(name,url){
 const a=document.createElement('a');a.textContent=name;a.href=url;a.target='_blank';a.rel='noopener noreferrer';el('actions').append(a);
}
function facts(rows){
 for(const [k,v] of rows){
  const term=document.createElement('dt'),val=document.createElement('dd');
  term.textContent=k;val.textContent=v;el('facts').append(term,val);
 }
}
function busy(s){el('busy').hidden=!s;text('busy',s||'')}
function options(values,current,go){
 const sel=el('pick');sel.replaceChildren();
 values.forEach(([v,label])=>sel.add(new Option(label,String(v))));
 sel.value=String(current);
 const action=i=>go(values[(i+values.length)%values.length][0]);
 sel.onchange=()=>action(sel.selectedIndex);
 el('prev').onclick=()=>action(sel.selectedIndex-1);
 el('next').onclick=()=>action(sel.selectedIndex+1);
}
function jump(m,i=index){
 mode=m;index=i;pose=plate(entries[index])?.pose??'front';detail=true;render();
}
function evidence(e){
 const fit=e.fit;
 text('section',e.scope==='block'?tr('Block · 10 addresses','Úsek · 10 adries'):tr('Sample · 50 buildings','Vzorka · 50 budov'));
 text('subhead',tr(...reasons[e.reason]));
 text('note',!fit?tr('The survey model is retained. This feature has no new façade, gate or household.','Zachovali sme pôvodný model. Táto budova nemá novú fasádu, bránu ani domácnosť.'):
 e.reference?tr('The listing identifies Šarišská 29. The grey diamond roof, dark transom and repaired plaster are visible. The exact opening positions and the camera angle are estimates.', 'Inzerát uvádza adresu Šarišská 29. Na zábere vidno sivú krytinu s kosoštvorcovým vzorom, tmavý nadsvetlík a opravenú omietku. Polohy otvorov aj uhol kamery sú odhadnuté.'):
 tr(...descriptions[fit.style])+tr(' The finish is a proposal for this house.',' Povrch na tomto dome je návrh.'));
 facts([[tr('Feature','Objekt'),e.id],[tr('Outline','Obrys'),[tr('Review','Kontrola'),tr('Mixed','Zmiešané'),tr('Strong','Silné')][e.confidence.outline]],
  [tr('Front wall','Čelná stena'),fit?fit.l.toFixed(1)+' m':'—'],
  [tr('Gate study','Návrh brány'),fit?.gate?tr('Included','Áno'):'—'],
  [tr('Interior','Interiér'),tr('Unassigned','Nepriradený')]]);
 if(fit)link(tr('Source photo','Fotografia'),photoURLs[fit.style]);
 link(tr('Evidence','Podklady'),links);
 link('OSM','https://www.openstreetmap.org/way/'+e.id);
}
function render(){
 const ticket=++gen,e=entries[index],walking=mode==='walk',mapping=mode==='map';
 if(mode==='plates'&&!plates.length)mode='map';
 if(mode==='plates'&&!plate(e))return jump(mode,entries.indexOf(byId(plates[0].id)));
 live?.stop();busy();text('results','');
 history.replaceState(null,'','#'+mode+'/'+(walking?plot:e.id));
 document.documentElement.lang=sk?'sk':'en';
 all('[data-sk]').forEach(b=>{b.dataset.en??=b.textContent;b.textContent=tr(b.dataset.en,b.dataset.sk)});
 all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
 text('lang',tr('SK','EN'));text('title',walking?tr('From gate to kitchen','Od brány do kuchyne'):mapping?tr('Village coverage','Pokrytie obce'):label(e));
 text('slug',walking?tr('Fictional study · SNP','Modelová štúdia · SNP'):tr('Zborov · Street atlas · 2026','Zborov · Atlas ulíc · 2026'));
 for(const id of ['actions','tools','strip','facts'])el(id).replaceChildren();
 el('compare').hidden=mode!=='plates';el('gl').hidden=!walking&&mode!=='model';el('plan').hidden=!mapping;
 el('move').hidden=!walking;el('stage').classList.toggle('live',mode!=='plates');
 text('coverage',tr(buildingCount.toLocaleString('en-US')+' mapped buildings   ·   '+count+' façade studies   ·   0 assigned interiors',
  '1 718 budov v mape   ·   '+count+' návrhov fasád   ·   0 priradených interiérov'));
 if(!walking){
  const list=mode==='plates'?plates.map(p=>byId(p.id)):entries;
  options(list.map(r=>[entries.indexOf(r),label(r)]),index,i=>{
   if(mapping)focus(entries[i],6);
   jump(mode,i);
  });
  evidence(e);
 }
 window.updateStudy({page:'g7',id:walking?'snp':e.id,sk,mode,jump,atlas:walking?null:e,
  title:walking?'SNP · '+(plot+1):label(e),note:el('note').textContent,
  url:e.fit&&photoURLs[e.fit.style],active:mode==='plates'?'render':'model'});
 if(mode==='plates'){
  const pair=plate(e);
  const reveal=v=>{el('wipe').value=v;el('stage').style.setProperty('--wipe',v+'%')};
  reveal(18);
  el('wipe').oninput=ev=>reveal(ev.target.value);
  el('before').src='world/'+pair.key+'-base.jpg';el('after').src='world/'+pair.key+'-study.jpg';
  text('hint',tr('Drag to compare  ·  Survey on left, study on right','Potiahnite posúvač  ·  Vľavo základ, vpravo návrh'));
  button('tools',tr('Survey','Základ'),()=>reveal(100));button('tools',tr('Split','Porovnať'),()=>reveal(50));
  button('tools',tr('Study','Návrh'),()=>reveal(0));
  for(const p of plates){
   const r=byId(p.id),btn=button('strip',label(r),()=>jump(mode,entries.indexOf(r)));
   const image=new Image();image.src='world/'+p.key+'-study.jpg';image.alt='';btn.prepend(image);btn.setAttribute('aria-pressed',r===e);
  }
  button('actions',tr('Explore in 3D','Otvoriť v 3D'),()=>jump('model'),'primary');
 }else if(mapping){
  text('hint',tr('Green · study   /   Ochre · retained   /   Red · flagged   /   Ring · selection',
    'Zelená · návrh   /   Okrová · zachované   /   Červená · kontrola   /   Kruh · výber'));
  button('tools','−',()=>zoom(.57));button('tools','+',()=>zoom(1.75));
  button('tools',tr('Block','Úsek'),()=>{focus({x:81,z:393},3.5);jump('map',2)});
  button('tools',tr('Village','Obec'),()=>{focus({x:0,z:205},0);draw()});
  button('tools',tr('Footbridge','Lávka'),()=>{
   focus({x:-313,z:177},8);jump('map',52);
   text('results',tr('Western footbridge · 1375895718 · Survey under review. The 8 nearby buildings remain unchanged.',
    'Západná lávka · 1375895718 · Prebieha kontrola. Osem okolitých budov zostalo bez zmeny.'));
  });
  button('actions',tr('View in 3D','Otvoriť v 3D'),()=>jump('model'),'primary');
  text('results',tr('60 checked · '+held+' retained. The western footbridge is still under review. Tap a marker to inspect it.',
   '60 overených · '+held+' ponechaných. Západná lávka čaká na kontrolu. Vyberte bod na mape.'));
  draw();
 }else{
  text('hint',walking?tr('Drag to look · Hold Forward or Back · WASD','Potiahnutím sa rozhliadnete · Podržte Vpred alebo Vzad · WASD'):tr('Drag to orbit · Pinch to zoom','Ťahaním otáčajte · Dvoma prstami priblížte'));
  busy(tr('Building the scene…','Pripravujem scénu…'));
  requestAnimationFrame(()=>requestAnimationFrame(async()=>{
   try{
    live??=(await import('./world/detail.js')).createLive(el('gl'));
    if(gen!==ticket)return;
    if(walking){
     options(live.lots.map((l,i)=>[i,(i+1)+'  ·  '+l.id+'  /  '+(l.style?'II':'I')]),plot,i=>{plot=i;render()});
     text('section',tr('20 plots  /  12 interiors','20 pozemkov  /  12 interiérov'));
     text('subhead',tr('Furnished walkthrough','Zariadený dom'));
     text('note',tr('A separate street for testing six houses and two arrangements each. Pick a plot to load its interior. These homes have no assigned address.','Na modelovej ulici je šesť typov domov, každý s dvoma zariadeniami. Vyberte pozemok. Domy nemajú priradenú skutočnú adresu.'));
     const data=live.walk(plot);
     facts([[tr('House','Dom'),data.id],[tr('Household','Domácnosť'),data.style?'II':'I'],[tr('Eye height','Výška očí'),'1.65 m']]);
     button('tools',tr('Enter','Vstúpiť'),()=>live.tour(false),'primary');
     button('tools',tr('Inside','Vnútri'),()=>live.inside());
     button('tools',tr('Return','Späť'),()=>live.tour(true));
     button('tools',tr('Reset','Odznova'),()=>live.reset());
     button('actions',tr('Time 3 walks','Zmerať 3 trasy'),async ev=>{
      const btn=ev.currentTarget;btn.disabled=true;
      const res=await live.benchmark(s=>text('results',s));
      if(gen!==ticket)return;
      btn.disabled=false;
      if(res)text('results',tr('Warm p95 · ','Po zahriatí p95 · ')+res.join(' / ')+' ms · 1280 × 720');
     });
     link(tr('Room studies','Izby'),'rooms.html');
    }else{
     await live.show(book,e.id,detail,pose);
     if(gen!==ticket)return;
     for(const [k,en,sl] of [['front','Front','Spredu'],['street','Street','Ulica'],['detail','Close','Detail'],['aerial','Above','Zhora']]){
      const b=button('tools',tr(en,sl),()=>{pose=k;live.view(k);all('#tools button').forEach(o=>o.setAttribute('aria-pressed',o===b))});
      b.setAttribute('aria-pressed',pose===k);
     }
     button('actions',detail?tr('Show survey','Zobraziť základ'):tr('Show study','Zobraziť návrh'),()=>{detail=!detail;render()},'primary');
     button('actions',tr('Locate','Nájsť'),()=>{focus(e,6);jump('map')});
    }
    busy();
   }catch(error){if(gen===ticket){busy(tr('3D view unavailable. Try Cycles or Map.','3D nie je dostupné. Skúste Cycles alebo mapu.'));text('results',error.message)}}
  }));
 }
}
const cv=el('plan'),ctx=cv.getContext('2d');
let cx=0,cz=205,scale=0,drag,marks=[];
function focus(point,s){cx=point.x;cz=point.z;scale=s}
function zoom(n){scale=Math.min(25,Math.max(.08,scale*n));draw()}
function draw(){
 if(cv.hidden)return;
 const w=cv.clientWidth,h=cv.clientHeight,dpr=Math.min(devicePixelRatio,2);
 if(!w||!h)return;
 if(!scale)scale=Math.min(w/2000,h/2304);
 cv.width=w*dpr;cv.height=h*dpr;
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineCap=ctx.lineJoin='round';
 const pixel=([x,z])=>[(x-cx)*scale+w/2,(z-cz)*scale+h/2];
 const path=p=>{ctx.beginPath();p.forEach(q=>ctx.lineTo(...pixel(q)))};
 for(const r of survey.roads){
  ctx.strokeStyle=r.v[0]?'#fffffb':'#d7b9a8';
  r.W.forEach((b,i)=>{ctx.lineWidth=Math.max(.9,b*scale);path([r.p[i],r.p[i+1]]);ctx.stroke()});
 }
 for(const b of Object.values(survey.buildings)){path(b.p);ctx.fillStyle='#b2b49e';ctx.fill()}
 for(const b of survey.bridges){path(b.p);ctx.fillStyle=b.v[0]?'#527b81':'#aa382b';ctx.fill()}
 marks=[];
 for(const [i,e] of entries.entries()){
  const [x,y]=pixel([e.x,e.z]);marks.push({x,y,i});
  ctx.fillStyle=e.fit?'#166952':e.reason==='review'?'#b64e35':'#b88432';
  path(survey.buildings[e.id].p);ctx.fill();
  ctx.beginPath();ctx.arc(x,y,scale>1?4:3.5,0,7);ctx.fill();
  if(i===index){ctx.strokeStyle='#1d332e';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,10,0,7);ctx.stroke()}
  if(scale>2&&e.number){
   ctx.font='600 12px DM';ctx.fillStyle='#fff';ctx.textAlign='center';
   ctx.fillText(e.number,x,y+4);ctx.textAlign='start';
  }
 }
 ctx.fillStyle='#193b30';ctx.font='600 13px DM';ctx.fillText('N ↑',w-39,26);
 const m=scale<1?100:scale<5?20:5;
 ctx.fillRect(17,h-17,m*scale,2);ctx.fillText(m+' m',17,h-23);
}
cv.onwheel=ev=>{ev.preventDefault();zoom(Math.exp(-ev.deltaY*.002))};
cv.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,cx,cz};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!drag)return;cx=drag.cx-(e.clientX-drag.x)/scale;cz=drag.cz-(e.clientY-drag.y)/scale;draw()};
cv.onpointerup=e=>{
 if(!drag)return;
 const click=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5;drag=null;
 if(!click)return;
 const near=p=>Math.hypot(e.offsetX-p.x,e.offsetY-p.y);
 const best=marks.sort((a,b)=>near(a)-near(b))[0];
 if(best&&near(best)<18){if(scale<1)focus(entries[best.i],4);jump('map',best.i)}
};
cv.onpointercancel=()=>{drag=null};
new ResizeObserver(draw).observe(cv);
el('lang').onclick=()=>{sk=!sk;localStorage.setItem('atlas-lang',sk?'sk':'en');render()};
all('[data-mode]').forEach(b=>b.onclick=()=>jump(b.dataset.mode));
jump(mode,index);
