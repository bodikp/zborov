import {present} from './rendering.js';
import * as T from 'three';
import { $, pairs, segments, toast } from './ui.js';
import { studies, study, defaults, assembly, disposeAsset, walkLayout } from './assets/household/catalog.js';
import { sources } from './assets/household/evidence.js';
import { contacts } from './assets/household/contacts.js';
import { yard } from './assets/household/yard.js';
import { display, fitDistance } from './assets/household/display.js';
import { presetKey,requestDaylight } from './assets/household/lighting.js';
import { library, subjects } from './assets/household/recipes.js';
import { renderShelf } from './cycles.js';
import { softwareRenderer } from './software.js';

const comparison = ['variants','Compare'];
export const collections = [
  {id:'houses',label:'Houses',type:'House',entries:studies.filter(a=>subjects[a.id]),
    views:[['exterior','Exterior'],['plan','Plan'],['walk','Walk'],comparison]},
  {id:'objects',label:'Objects',type:'Object',entries:studies.filter(a=>!subjects[a.id]),
    views:[['model','Model'],['detail','Detail'],comparison]},
];
import {furnish,roomName} from './assets/household/households.js';
import {hero} from './assets/household/staging.js';
const shared=library(()=>localStorage), first=id=>id.startsWith('H')?'houses':'objects';
const abc='ABC', vec=(...v)=>new T.Vector3(...v);
let surroundings=true, baked=true, lang=0, panel='shape', origin=null;
const t=(en,sk)=>lang?sk:en;

export function deepLink(id,token) {
  if(!token || !collections.some(c=>c.id===id))return;
  try {
    const data=JSON.parse(atob(token));
    if(first(data.id)!==id)throw new Error('Wrong collection');
    shared.restore(data);
  }catch(e){toast('Invalid study · '+e.message)}
}

export function workshop({entry,scene,camera,nav,renderer,sun,state,select,change,setView,closePanel}) {
  const {id}=entry, house=id[0]==='H', orbit=nav.orbit;
  if(origin && (house||origin.part!==id)) origin=null;
  const saved=origin?.bank??shared;
  const settings=$('craftSettings'), strip=$('triptych');
  const cpu=renderer?.cpu;
  let view, poses=[], primary, bounds, mode, edit=0, fallback, disposed=false;
  const config=()=>saved.get(id);
  const shelf=renderShelf(entry,()=>config().variant,doc=>{
    saved.restore(doc);
    panel='shape';
    select(first(id),id,doc.items?'walk':undefined);
  },()=>lang);
  const hasItems=()=>saved.populated(id);
  const recipe=()=>primary?.recipe??saved.recipe(id,view==='variants');
  const indicator=$('lightStatus');
  function status(){
    if(!house || disposed || !poses.length)return;
    const all=poses.map(q=>q.light),ready=all.filter(s=>s==='baked').length;
    const pending=all.includes('loading');
    const active=ready>0 && !pending;
    indicator.hidden=false;
    indicator.disabled=view==='plan'||all.every(s=>s==='edited'||s==='variant');
    indicator.setAttribute('aria-pressed',String(active));
    indicator.title=t('Switch between baked Cycles daylight and live lighting','Prepnúť medzi svetlom z Cycles a živým osvetlením');
    indicator.textContent=view==='plan'?t('Plan · Live light','Pôdorys · Živé svetlo'):
      pending?t('Loading Cycles light…','Načítava sa svetlo…'):
      active?'Cycles · '+t('Baked light','Vypočítané svetlo')+(ready!==all.length?' '+ready+'/'+all.length:''):
      all.includes('edited')?t('Edited · Live light','Upravené · Živé svetlo'):t('Live light','Živé svetlo');
    const note=$('lightNote');
    if(note)note.textContent=view==='plan'?t('Roof removed. Return to Exterior or Walk for the daylight bake.',
      'Strecha je odkrytá. Svetlo z Cycles vidno zvonka alebo pri prechádzke.'):
      all.includes('variant')?t('This furnished room has baked light on variant ','Táto zariadená izba má vypočítané svetlo vo variante ')+abc[primary.required]+'.':
      all.includes('edited')?t('Edited forms use live lighting. Reset the edited preset to restore its Cycles light.',
      'Upravené tvary používajú živé svetlo. Obnovte variant pre svetlo z Cycles.'):
      all.includes('stale')?t('The geometry, materials or light bake have changed. Using live lighting.',
        'Geometria, materiál alebo svetlo sa zmenili. Zapnuté je živé osvetlenie.'):
      all.includes('missing')?t('No matching light map loaded. Live lighting is active.',
        'Mapa svetla nie je dostupná. Zapnuté je živé osvetlenie.'):
      t('Cycles lights the preset shell. Furniture and small details respond to live light. Tap the light label to compare.',
        'Svetlo domu je vypočítané v Cycles. Nábytok a drobné detaily sa osvetľujú naživo. Ťuknutím na označenie porovnáte svetlo.');
  }
  function light(q,p){
    let key=presetKey(id,p);
    if(q.recipe){
      const {style}=q.recipe;
      const variant=hero(id,style).variant;
      key=p.variant===variant&&!Object.keys(saved.edits(id)).length&&key?roomName(id,style):null;
      q.required=variant;
    }
    if(!key)q.light=q.recipe&&p.variant!==q.required?'variant':'edited';
    else q.light=!baked||view==='plan'?'live':'loading';
    if(q.light==='loading')q.cancel=requestDaylight(q.visual,key,state=>{
      q.light=state;
      if(disposed||!poses.includes(q))return;
      status();
      change(false);
    },q.recipe);
  }
  if(house)indicator.onclick=()=>{
    baked=!baked;
    poses.forEach(q=>{
      q.cancel?.();
      q.cancel=null;
      light(q,q.root.userData.config);
    });
    status();
    change(false);
  };
  const outside=()=>house && surroundings && (view==='exterior'||view==='walk');
  const clean=q=>{
    q.cancel?.();
    q.yard?.traverse(o=>{if(o.isMesh){o.material.map?.dispose();o.material.dispose()}});
    disposeAsset(q.visual);disposeAsset(q.root);
  };
  function make(p){
    const populated=hasItems()&&view!=='variants';
    const a=populated&&saved.style(id)!==null
      ?furnish(id,p,saved.style(id),saved.edits(id)):assembly(id,p,saved.get,populated);
    const visual=display(a,view==='plan');
    const pose={...a,visual,bounds:new T.Box3().setFromObject(visual,true)};
    if(a.items.length)visual.add(contacts(a.items));
    if(outside()){
      pose.yard=yard(id,a.house,pose.bounds,cpu);
      visual.add(pose.yard);
    }
    if(house)light(pose,p);
    return pose;
  }
  function build(rebuildAll=true) {
    $('stage').classList.toggle('farmyard',outside());
    const p=config(), compare=view==='variants';
    const next=compare?[0,1,2]:[p.variant];
    const results=next.map(i=>!rebuildAll&&compare&&i!==p.variant?poses[i]:make(saved.get(id,i)));
    for(const pose of poses)if(!results.includes(pose))clean(pose);
    poses=results;
    primary=poses[compare?p.variant:0];
    bounds=poses.reduce((b,q)=>b.union(q.bounds),new T.Box3());
    for(const q of poses){
      q.visual.visible=q===primary;
      if(!q.visual.parent)scene.add(q.visual);
    }
    const size=primary.bounds.getSize(vec());
    const unit=house?'m':'cm', round=n=>house?n.toFixed(2):+(100*n).toFixed(1);
    pairs('facts',[[t('Width','Šírka'),round(size.x)+' '+unit],[t('Depth','Hĺbka'),round(size.z)+' '+unit],
      [t('Height','Výška'),round(size.y)+' '+unit]]);
    if(view==='walk'){
      const layout=walkLayout(primary);
      if(!layout.clear(camera.position.x,camera.position.z))walk();
      else nav.set('walk',layout);
    }
    status();
    strip.hidden=!compare;
    strip.replaceChildren();
    if(compare)for(let i=0;i<3;i++){
      const b=document.createElement('button');
      b.title=entry.variants[lang][i];
      b.setAttribute('aria-pressed',String(i===p.variant));
      b.textContent=abc[i]+' · '+round(poses[i].bounds.getSize(vec()).x)+' '+unit;
      b.onclick=()=>choose(i);
      strip.append(b);
    }
  }
  function choose(v, reset=false){
    const p=reset?defaults(id,v):saved.get(id,v);
    saved.set(id,p);
    refresh(true);
  }
  function refresh(center=false,rebuildUI=true){
    if(edit)cancelAnimationFrame(edit);
    edit=0;
    if(disposed)return;
    try{
      build(center);
      if(rebuildUI)controls();
      change(center);
    }catch(e){toast(e.message);console.error(e)}
  }
  function mutate(k,n){
    try {
      saved.set(id,{...config(),[k]:n});
      if(!edit)edit=requestAnimationFrame(()=>refresh(false,false));
    }catch(e){toast(e.message)}
  }
  function inspect(part,key){
    origin={id,view,part,key};
    if(key){
      const bank=library(), item=primary.byKey.get(key);
      bank.set(part,item.userData.config);
      origin.bank=bank;
    }else if(id==='H3')saved.set(part,saved.get(part,2));
    panel='shape';
    select('objects',part,'model');
  }
  function goBack(parent,how,apply=true) {
    if(apply&&origin?.key){
      try{shared.revise(parent,{key:origin.key,id,config:config()})}
      catch(e){toast(e.message);return}
    }
    origin=null;
    if(shared.style(parent)===null&&!shared.populated(parent)) shared.chooseHousehold(parent,0);
    else shared.populate(parent,true);
    select('houses',parent,how);
  }
  function pick(ray) {
    if(!primary?.items.length)return;
    for(const {object} of ray.intersectObject(primary.visual,true)){
      if(object.material.transparent)continue;
      if(object.parent.userData.item)inspect(object.parent.userData.item,object.parent.userData.instance);
      return;
    }
  }
  function control(parent,name,cb,cls=''){
    const b=document.createElement('button');
    b.type='button';b.textContent=name;b.className=cls;b.onclick=cb;
    parent.append(b);return b;
  }
  function part(parent,tag,content,cls=''){
    const node=document.createElement(tag);
    node.className=cls;node.textContent=content;parent.append(node);
    return node;
  }
  function controls() {
    const p=config(), i=p.variant;
    const pos=settings.parentElement.scrollTop;
    settings.replaceChildren();
    $('settingTitle').textContent=id+' · '+t('Study','Štúdia');
    const head=part(settings,'div','','studyTabs');
    part(head,'div','','segments').id='studyMode';
    segments('studyMode',[['shape',t('Design','Tvar')],['notes',t('Evidence','Pramene')]],panel,k=>{
      panel=k;controls();settings.parentElement.scrollTop=0;
    });
    control(head,lang?'EN':'SK',()=>{lang=1-lang;controls();refresh(false,false)},'lang');
    part(settings,'p',entry.when[lang],'studyDate');
    if(panel==='notes'){
      part(settings,'p',entry.notes[lang]);
      part(settings,'strong',t('Comparison and gaps','Porovnanie a otvorené otázky'));
      part(settings,'p',entry.review[lang]);
      part(settings,'strong',t('Source links','Odkazy'));
      for(const key of entry.sources) {
        const s=sources[key], link=part(settings,'a',s.label[lang]+' ↗','studyLink');
        link.href=s.url;link.target='_blank';link.rel='noreferrer noopener';
        part(link,'small',(s.ref.includes('-')?s.ref+' · ':'')+s.when[lang]);
      }
      part(settings,'strong',t('What to verify','Čo overiť'));
      part(settings,'p',entry.check[lang]);
      part(settings,'strong',t('Proposed ranges','Navrhnuté rozpätia'));
      part(settings,'p',t('The form draws on the records above. Every setting below is proposed. Local measurements are missing.',
        'Tvar vychádza z uvedených prameňov. Všetky nastavenia sú návrhy. Miestne merania chýbajú.'));
      for(const d of Object.values(entry.params))
        part(settings,'div',d[lang]+' · '+d[3]+'–'+d[4]+' '+d[2],'studyRange');
    }else{
      part(settings,'div','','segments').id='studyForm';
      segments('studyForm',[...abc].map((k,j)=>[String(j),k]),String(i),j=>choose(+j));
      part(settings,'p',entry.variants[lang][i],'studyName');
      if(house){
        part(settings,'p','','hint').id='lightNote';
        if(primary.light==='variant'&&view!=='plan'){
          const v=primary.required;
          if(presetKey(id,saved.get(id,v)))control(settings,
            t('Switch to variant ','Prepnúť na variant ')+abc[v]+t(' for baked light',' pre vypočítané svetlo'),
            ()=>{baked=true;choose(v)},'bakedVariant');
        }
        status();
      }
      if(house && (view==='exterior'||view==='walk')){
        const row=part(settings,'div','','segments');
        row.id='yardMode';
        segments(row.id,[['1',t('Farmyard','Dvor')],['0',t('Studio','Štúdio')]],String(+surroundings),k=>{
          surroundings=k==='1';refresh(false);
        });
      }
      if(subjects[id]&&view!=='variants'){
        const row=part(settings,'div','','segments');row.id='population';
        const choice=!hasItems()?'empty':String(saved.style(id));
        segments('population',[['empty',t('Empty','Prázdny')],['0',t('Home I','Domov I')],['1',t('Home II','Domov II')]],choice,k=>{
          saved.chooseHousehold(id,k==='empty'?null:Number(k));
          if(k!=='empty'&&view==='exterior'){closePanel();setView('plan')}
          else refresh(true);
        });
        const gallery=part(settings,'a',t('Photo Lab · Museum rooms','Foto Lab · Izby zo skanzenu'),'studyLink');
        gallery.href='./rooms.html'+(lang?'?sk':'')+'#'+roomName(id,saved.style(id)??0);
        if(id==='H1')part(settings,'a','Frička · Cycles','studyLink').href='./validation.html#fricka';
        if(hasItems()){
          if(primary.design){
            part(settings,'strong',primary.design.title[lang]);
            part(settings,'p',primary.design.note[lang],'hint');
          }
          const list=part(settings,'details','');
          part(list,'summary',primary.items.length+t(' items · tap to edit',' predmetov · upraviť'));
          const links=part(list,'div','','studyActions');
          const count={};
          for(const q of primary.items) {
            const what=study(q.userData.asset), key=q.userData.instance;
            const n=count[what.id]=(count[what.id]??0)+1;
            const label=what.id+' · '+t(what.en,what.sk).split(' · ')[0]+(n>1?' '+n:'');
            control(links,label+' ↗',()=>inspect(what.id,key)).title=key||label;
          }
          if(primary.design&&Object.keys(saved.edits(id)).length)
            control(list,t('Reset furnishings','Obnoviť zariadenie'),()=>{saved.revise(id);refresh(true)});
        }
      }
      if(view==='walk'){
        const row=part(settings,'div','','studyActions');
        for(const [key,en,sk] of [['entry','Yard','Dvor'],['inside','Hall','Vstup'],['room','Room','Izba']])
          control(row,t(en,sk),()=>{walk(key);closePanel()});
      }
      if(!house){
        const back=origin?.part===id?origin:null;
        const parent=back?.id??(['01','02','09'].includes(id)?'H1':id==='10'?'H3':null);
        if(parent){
          const heating=parent==='H3'&&!back?.key;
          const village=study(parent)[lang?'sk':'en'].split(' · ')[0];
          if(back?.key)part(settings,'p',t('This copy only. Tablecloth and bedding sizes follow their supports.','Iba tento kus. Rozmery obrusu a posteľnej bielizne určuje podklad.'),'hint');
          control(settings,(back?.key?t('Apply to ','Použiť v '):back?'← ':'')+village+(heating?t(' · uses C',' · používa C'):''),
            ()=>goBack(parent,back?.view||'plan'),'returnStudy');
          if(back?.key)control(settings,t('Cancel','Zrušiť'),()=>goBack(parent,back.view,false),'returnStudy');
        }
      }
      for(const [k,d] of Object.entries(entry.params)){
        if(d[9]&&!d[9].includes(abc[i]))continue;
        const label=part(settings,'label',d[lang]), value=part(label,'output','');
        const slider=part(label,'input','');
        slider.type='range';slider.min=d[3];slider.max=d[4];slider.step=d[5];slider.value=p[k];
        slider.setAttribute('aria-label',d[lang]);
        const show=()=>{
          value.value=slider.value+(d[2]?' '+d[2]:'');
          slider.setAttribute('aria-valuetext',value.value);
        };
        show();slider.oninput=()=>{show();mutate(k,slider.valueAsNumber)};
      }
      const row=part(settings,'div','','studySeed');
      const field=part(row,'label',t('Seed','Seed'));
      const seed=part(field,'input','');
      Object.assign(seed,{type:'number',min:'0',max:'4294967295',step:'1',value:p.seed});
      seed.onchange=()=>{
        if(seed.value&&seed.checkValidity())mutate('seed',seed.valueAsNumber);
        else{seed.value=config().seed;toast(t('Use a whole number from 0 to 4294967295','Zadajte celé číslo od 0 do 4294967295'))}
      };
      control(row,t('Reset ','Obnoviť ')+abc[i],()=>choose(i,true));
      const actions=part(settings,'div','','studyActions');
      control(actions,t('Save','Uložiť'),saveFile);
      control(actions,t('Load','Načítať'),openFile);
      control(actions,t('Link','Odkaz'),link);
      part(settings,'p',t('Proposed dimensions · autosaved here','Navrhnuté rozmery · lokálne uložené'),'hint');
    }
    settings.parentElement.scrollTop=pos;
  }
  function saveFile(){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(recipe(),null,2)+'\n'],{type:'application/json'}));
    a.download='zborov-'+id+'-'+abc[config().variant]+'.json';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }
  function openFile(){
    const file=document.createElement('input');
    file.type='file';file.accept='.json,application/json';
    file.onchange=async()=>{
      if(!file.files.length)return;
      try{
        const doc=JSON.parse(await file.files[0].text());
        const nid=shared.restore(doc);origin=null;
        select(first(nid),nid,doc.alternates?'variants':doc.items?'plan':undefined);
      }catch(e){toast(e.message)}
    };
    file.click();
  }
  async function link(){
    const url=location.href.split('#')[0]+'#'+first(id)+'/'+id+'/'+view+'/'+btoa(JSON.stringify(recipe()));
    try{await navigator.clipboard.writeText(url);toast(t('Study link copied','Odkaz je skopírovaný'))}
    catch{prompt(t('Copy study link','Skopírujte odkaz'),url)}
  }

  function walk(place='room'){
    const design=primary.design;
    if(design&&place==='room'&&walkLayout(primary).clear(design.eye[0],design.eye[2])){
      camera.position.fromArray(design.eye);orbit.target.fromArray(design.target);
      camera.lookAt(orbit.target);nav.set('walk',walkLayout(primary));camera.updateProjectionMatrix();
      return;
    }
    const h=primary.house, [x,z]=h[place];
    const to=place==='entry'?h.inside:place==='inside'?h.room:
      (h.placements['01']||h.placements['09']||[x,z-2]).slice(0,2);
    camera.position.set(x,h.floor+1.57,z);
    orbit.target.set(to[0],h.floor+(place==='room'?.88:1.33),to[1]);
    camera.lookAt(orbit.target);
    nav.set('walk',walkLayout(primary));
    camera.updateProjectionMatrix();
  }
  function frame(){
    camera.fov=view==='walk'?72:view==='plan'?8:29;
    camera.clearViewOffset();
    if(view==='walk'){walk();return}
    nav.set('orbit');
    const compare=view==='variants';
    const stack=compare&&camera.aspect<.87;
    strip.classList.toggle('stack',stack);
    const a=compare?(stack?camera.aspect*3:camera.aspect/3):camera.aspect;
    const p=config();
    const dir=vec(...(view==='plan'?[0,1,.0001]:id==='H2'?[p.side&&!compare?.89:-.89,.68,1]:
      house?[-.64,.44,1]:view==='detail'?[-.3,.18,1]:[.59,.4,1])).normalize();
    const target=bounds.getCenter(vec());
    orbit.target.copy(target);
    orbit.zoomToCursor=!compare;
    const scale=bounds.getSize(vec()).length();
    orbit.maxDistance=Math.max(scale*70,100);
    camera.position.copy(target).add(dir);
    camera.lookAt(target);
    const distance=fitDistance(bounds,camera,a,stack?1.46:compare?1.12:1.27);
    camera.position.copy(target).addScaledVector(dir,view==='detail'?distance*.57:distance);
    orbit.update();
    camera.updateProjectionMatrix();
  }
  function setup(next){
    view=next;
    const kind=view==='plan'?'plan':view==='variants'?'variants':'single';
    const firstWalk=(view==='walk'||view==='plan')&&subjects[id]&&!saved.visited(id);
    if(firstWalk)saved.chooseHousehold(id,0);
    if(kind!==mode||firstWalk){build();mode=kind}
    status();
    controls();
    $('instructions').textContent=view==='walk'?t('Drag to look · Walk with WASD or joystick','Ťahaním sa rozhliadnite · Pohyb pomocou WASD alebo páčky'):
      view==='variants'?t('Same scale · Drag to turn all three','Rovnaká mierka · Ťahaním otočíte všetky tri'):
      t('Drag to orbit · Pinch or scroll to zoom','Ťahaním otáčajte · Priblížte dvoma prstami alebo kolieskom');
  }
  function draw(){
    if(view!=='variants'){
      if(outside()){
        // Fade just the distant field beyond the house into a pale sky.
        const distance=camera.position.distanceTo(bounds.getCenter(vec()));
        scene.fog=new T.Fog(0xdde4df,distance+5,distance+32);
      }
      try{present(renderer,scene,camera)}finally{scene.fog=null}
      return;
    }
    const stack=camera.aspect<.87;
    strip.classList.toggle('stack',stack);
    const canvas=renderer.domElement, W=cpu?canvas.width:canvas.clientWidth, H=cpu?canvas.height:canvas.clientHeight;
    const sw=stack?W:Math.floor(W/3), sh=stack?Math.floor(H/3):H;
    const cam=camera.clone();
    cam.clearViewOffset();
    cam.aspect=sw/sh;
    cam.updateProjectionMatrix();
    const ctx=cpu&&canvas.getContext('2d');
    if(cpu){
      fallback??=softwareRenderer(document.createElement('canvas'),sun,state);
      fallback.setSize(sw,sh);
      ctx.clearRect(0,0,W,H);
    }else{
      renderer.clear();
      renderer.setScissorTest(true);
    }
    try{
      for(let i=0;i<3;i++){
        const x=stack?0:i*sw,y=stack?i*sh:0;
        poses.forEach((q,j)=>q.visual.visible=i===j);
        if(cpu){
          fallback.info.reset();
          fallback.render(scene,cam);
          ctx.drawImage(fallback.domElement,x,y);
          for(const f of ['calls','triangles'])renderer.info.render[f]+=fallback.info.render[f];
        }else{
          renderer.setViewport(x,H-sh-y,sw,sh);
          renderer.setScissor(x,H-sh-y,sw,sh);
          renderer.shadowMap.needsUpdate=true;
          renderer.render(scene,cam);
        }
      }
    }finally{
      for(const q of poses)q.visual.visible=q===primary;
      if(!cpu){
        renderer.setScissorTest(false);
        renderer.setViewport(0,0,W,H);
        renderer.shadowMap.needsUpdate=true;
      }
    }
  }
  function dispose(){
    disposed=true;
    shelf.dispose();
    $('stage').classList.remove('farmyard');
    indicator.hidden=true;
    indicator.onclick=null;
    if(edit)cancelAnimationFrame(edit);
    orbit.zoomToCursor=true;
    poses.forEach(clean);
    settings.replaceChildren();
    strip.hidden=true;strip.replaceChildren();
  }
  return {setup,frame,draw,pick,dispose,showPlate:shelf.open,
    get root(){return primary?.root},
    get bounds(){return bounds},
    get radius(){return bounds?.getSize(vec()).length()||1},
    get walking(){return view==='walk'},
    get grounded(){return outside()},
    get house(){return house},
    get filename(){return 'zborov-'+id+'-'+abc[config().variant]}
  };
}
