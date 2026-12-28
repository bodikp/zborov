import {shots} from './assets/scenes/kosice.js';
import {resolveFront,types} from './assets/architecture/townhouse.js';
import {civicFinishes,civicTile} from './assets/materials/civic.js';
import {lawns} from './places/sk/localities/kosice/plan.js';
import {houses} from './places/sk/localities/kosice/fronts.js';

const $=id=>document.getElementById(id);
const fullStreet=new URLSearchParams(location.search).get('walk')==='hlavna';
const walkTitle=fullStreet?'Hlavná · Košice':'Cathedral walk';
if(fullStreet){
  document.querySelector('h1').textContent=document.title='Hlavná · Košice';
  $('extent').textContent='Cathedral block · 200 × 200 m';
  $('studyNote').textContent='The full walk follows both sides of Hlavná. These eight views cover the original square. The theatre, upper floors and roof profiles are provisional.';
  $('hlavna').href='square.html#square';
  $('hlavna').textContent='Cathedral square ↗';
}
const node=(tag,text)=>{
  const el=document.createElement(tag);
  if(text)el.textContent=text;
  return el;
};
const notes={
  square:'St Elisabeth stands between Urban Tower to the north and St Michael’s Chapel to the south. Follow the bend in Hlavná on either side.',
  south:'Compare the two tiers of windows, the southern portal and the patterned slopes behind the gable. The chapel and gardens are simplified.',
  west:'The approach along Alžbetina frames the tall north tower on the left and the shorter south tower on the right.',
  market:'Count the upper bays above the shops. The low corner house gives way to a balcony and a narrower ochre frontage.',
  palace:'The long pink front of Hlavná 28 has a central carriage portal with a balcony above it. Compare its rhythm with the shops farther north.',
  east:'Look for the narrow blue frontage at 33 and the change of height towards 37. At 35 and 39 the windows and colours are provisional.',
  nave:'Looking east, the pulpit falls on the left. Follow the crossing ribs to the winged altar and three tall lights. Pier spacing and vault heights are provisional.',
  organ:'Looking west, the pulpit changes sides. Check the three openings below the gallery against two photographs from the same 2021 visit.'
};
const keys=Object.keys(shots),buttons=new Map(),unavailable=new Set();
let key='square',live,walk,manual,busy=false,front=null,records;
const photoLink=id=>{
  const link=node('a',id+' ↗');
  link.href='photos.html?town=kosice#'+id;
  return link;
};
function sources(ids){
  const links=ids.map(photoLink);
  $('references').replaceChildren(...links);
  if(!$('preview').checked||!ids.length)return;
  records??=fetch('kosice-images.json').then(r=>r.json()).then(data=>new Map(data.rows.map(r=>[r.id,r])));
  records.then(rows=>links.forEach((a,i)=>{
    const row=rows.get(ids[i]);
    if(!a.isConnected||!row?.thumbnailUrl||!/^(CC0 |CC BY(?:-SA)? |Public domain$)/.test(row.license))return;
    const img=node('img');
    img.alt=row.title;img.referrerPolicy='no-referrer';img.loading='lazy';
    img.onerror=()=>{img.remove();a.classList.remove('withPhoto')};
    img.src=row.thumbnailUrl;
    a.prepend(img);a.classList.add('withPhoto');
    a.append(node('small',[row.date,row.credit,row.license].filter(Boolean).join(' · ')));
  })).catch(()=>{records=null});
}
function current(){
  if(!front)return {...shots[key],refs:shots[key].refs.map(ref=>'KE-'+ref),note:notes[key]};
  const {refs}=front;
  const note=front.id==='ke-40'?'The photograph shows the neighbouring row. The bay count here is estimated.':
    refs.length?'Compare the openings with the linked views.':'The appearance is an estimate without an assigned photograph.';
  return {...live.frontage(front),refs,title:address(front),note:summary(front)+' · '+note};
}
function caption(){
  const view=current();
  $('viewTitle').textContent=view.title;
  $('observation').textContent=view.note;
  const comparison=!front&&({square:'KE-WM-11372359',south:'KE-WM-192132',west:'KE-WM-11314642',
    nave:'KE-WM-43591043',organ:'KE-FM-335231'})[key];
  $('compare').href='landmarks.html?town=kosice'+(comparison?'#'+comparison:'');
  sources(view.refs);
  if(!view.refs.length)$('references').textContent='No photograph linked to this frontage.';
  for(const [k,b] of buttons)b.setAttribute('aria-pressed',String(!front&&k===key));
}
function status(message=''){
  $('status').textContent=message;
  $('status').hidden=!message;
}
function mode(isLive){
  manual?.leave();
  walk?.pause();
  $('model').hidden=$('liveTools').hidden=!isLive;
  $('still').hidden=isLive||unavailable.has(key);
  $('render').disabled=unavailable.has(key);
  $('render').setAttribute('aria-pressed',String(!isLive));
  $('explore').setAttribute('aria-pressed',String(isLive));
  status();
  caption();
  if(isLive)live.show(current());
}
function failed(){
  manual?.dispose();manual=null;walk?.pause();walk=null;
  live?.dispose();live=null;front=null;
  mode(false);
  status(unavailable.has(key)?'No render available. Try a browser with WebGL 2.':'3D unavailable here. You can still browse the rendered views.');
}
async function openModel(house=null){
  if(busy)return;
  busy=true;
  $('explore').disabled=true;
  try{
    if(!live){
      status('Building the square…');
      const [{viewer},{walkControls}]=await Promise.all([import('./square-live.js'),import('./kosice-walk.js')]);
      const route=fullStreet?await import('./assets/scenes/hlavna-walk.js'):null;
      const extend=fullStreet?(await import('./assets/scenes/kosice-hlavna.js')).extendHlavna:null;
      live=viewer($('model'),$('layers'),failed,false,{extend,shadow:route?.streetShadow,detail:route?.streetDetail});
      walk=walkControls($('walk'),pose=>{
        live.pose(pose);
        if($('viewTitle').textContent===walkTitle)return;
        $('viewTitle').textContent=walkTitle;
        $('observation').textContent=fullStreet?'Follow both rows from Námestie osloboditeľov to Námestie Maratónu mieru and back. Choose a stop or scrub the distance. Building details are provisional.':'Alžbetina to the west front, around the choir and back through the south square.';
        $('references').replaceChildren();
        $('compare').href='landmarks.html?town=kosice';
        for(const button of buttons.values())button.setAttribute('aria-pressed','false');
      },route);
      if(fullStreet){
        const {manualWalk}=await import('./hlavna-controls.js');
        manual=manualWalk(live,$('model'),walk);
      }
    }
    front=house;
    mode(true);
    if(fullStreet&&!house)walk.update();
  }catch(error){
    console.warn(error);failed();
  }finally{
    busy=false;
    $('explore').disabled=false;
  }
}
function select(k,write=true){
  key=k;front=null;
  if(write)history.replaceState(null,'','#'+key);
  const still=$('still');
  still.alt='Košice study model · '+shots[key].title;
  still.onerror=()=>{
    if(key!==k)return;
    unavailable.add(k);still.hidden=true;$('render').disabled=true;
    if($('model').hidden)openModel();
  };
  still.src='square/'+key+'.jpg';
  if(unavailable.has(k)&&$('model').hidden)openModel();
  else mode(!$('model').hidden);
}
keys.forEach((id,i)=>{
  const b=node('button'),img=node('img');
  b.onclick=()=>select(id);
  img.alt='';img.onerror=()=>img.hidden=true;img.src='square/'+id+'.jpg';
  b.append(node('small',String(i+1).padStart(2,'0')),img,node('span',shots[id].title));
  $('views').append(b);buttons.set(id,b);
});
$('explore').onclick=()=>openModel(front);
$('render').onclick=()=>{front=null;history.replaceState(null,'','#'+key);mode(false)};
$('reset').onclick=()=>{mode(true);if(fullStreet&&!front)walk.update()};
$('model').addEventListener('pointerdown',()=>walk?.pause());
$('model').addEventListener('wheel',()=>walk?.pause(),{passive:true});
$('preview').onchange=()=>caption();
$('prev').onclick=()=>select(keys[(keys.indexOf(key)+keys.length-1)%keys.length]);
$('next').onclick=()=>select(keys[(keys.indexOf(key)+1)%keys.length]);
function fromURL(){
  const [shot,id]=location.hash.slice(1).split('/');
  select(keys.includes(shot)?shot:'square',false);
  if(fullStreet&&!location.hash){openModel();return}
  const house=all.find(h=>h.id===id);
  if(house){
    inspect(house.id);
    openModel(house);
  }
}

// Plan and comparison numbers both come from the same resolved parameters.
function polygon(points,parent){
  const p=document.createElementNS('http://www.w3.org/2000/svg','polygon');
  p.setAttribute('points',points.map(pt=>pt.join(',')).join(' '));$(parent).append(p);
  return p;
}
function address(h){return h.street?h.street+' '+h.number:'Hlavná · unassigned stretch'}
function summary(h){return types[h.type].en+' · '+h.bays+(h.bays===1?' bay':' bays')+' · '+h.levels+' storeys'}
const all=houses.map(resolveFront),plots=new Map();
for(const lawn of Object.values(lawns))polygon(lawn,'greens');
for(const h of all){
  $('address').add(new Option(address(h),h.id));
  const back=([x,z])=>[x+h.depth*Math.sin(h.angle),z-h.depth*Math.cos(h.angle)];
  const [a,b]=h.line;
  const p=polygon([a,b,back(b),back(a)],'plots');
  if(h.refs.length)p.setAttribute('data-source','');
  p.onclick=()=>inspect(h.id);
  plots.set(h.id,p);
}
function inspect(id){
  const h=all.find(h=>h.id===id);
  $('address').value=id;
  for(const [key,p] of plots)p.classList.toggle('selected',id===key);
  $('parameters').replaceChildren();
  for(const [name,value] of [
    ['Template',summary(h)],
    [h.way?'Map width':'Gap width',h.width.toFixed(1)+' m'],
    ['Estimated eaves',h.eave.toFixed(1)+' m'],
    ['Roof pitch',h.pitch+'° · estimated'],
    ['Street details',[h.shop?'Shops':'',h.balcony?'Balcony':'',h.portal?'Carriage portal':'',h.awning?'Awnings':''].filter(Boolean).join(' · ')||'Simple surrounds']
  ])$('parameters').append(node('dt',name),node('dd',value));
  $('houseRefs').replaceChildren(...h.refs.map(photoLink));
  if(h.id==='ke-40')$('houseRefs').prepend('Neighbouring view only');
  if(!h.refs.length)$('houseRefs').textContent='Estimated frontage · no linked photograph';
  $('face').onclick=()=>{
    $('scene').scrollIntoView({block:'start'});
    history.replaceState(null,'','#'+key+'/'+h.id);
    openModel(h);
  };
}
$('address').onchange=()=>inspect($('address').value);
inspect('ke-34');
addEventListener('hashchange',fromURL);
fromURL();
function swatches(){
  for(const [id,finish] of Object.entries(civicFinishes)){
    const figure=node('figure'),c=node('canvas');
    c.width=c.height=256;
    const ctx=c.getContext('2d');
    if(ctx){
      const img=ctx.createImageData(256,256);
      img.data.set(civicTile(id).rgb);
      ctx.putImageData(img,0,0);
      figure.append(c);
    }
    figure.append(node('strong',finish.en),node('span',finish.sk+' · '+finish.repeat+' m'));
    $('samples').append(figure);
  }
}
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){observer.disconnect();swatches()}
  },{rootMargin:'300px'});
  observer.observe($('finishes'));
}else swatches();
