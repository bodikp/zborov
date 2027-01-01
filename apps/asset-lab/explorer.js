import {cast,castPath} from './assets/life/cast.js';

const controls={
  width:'Šírka',height:'Výška',depth:'Hĺbka',roof:'Strecha',frame:'Rám',chimney:'Komín',shape:'Tvar',size:'Veľkosť',
  pitch:'Sklon',wall:'Stena',loft:'Podkrovie',bays:'Otvory',levels:'Podlažia',base:'Sokel',spacing:'Rozostup',
  cut:'Rez',wear:'Opotrebenie',wet:'Vlhkosť',seed:'Semeno',density:'Hustota',moisture:'Vlhkosť',contrast:'Kontrast',
  bump:'Reliéf',ao:'Zatienenie',gain:'Jas',metalness:'Kovovosť',roughness:'Drsnosť',roughnessFloor:'Najnižšia drsnosť',
  variant:'Variant',style:'Zariadenie',name:'Povrch',partner:'Druhý povrch',n:'Rozlíšenie',action:'Pohyb',flowers:'Kvety',
  people:'Ľudia',bare:'Bez zariadenia',face:'Tvár',hair:'Vlasy',shade:'Odtieň',shop:'Obchod',balcony:'Balkón',
  storey:'Výška podlažia',ground:'Prízemie',garage:'Garáž',mechanism:'Mechanizmus',pattern:'Vzor',year:'Rok',
  small:'Malý',medium:'Stredný',large:'Veľký',natural:'Prirodzený',upright:'Vzpriamený',irregular:'Nepravidelný'
};
const roles={
  palette:['Palette','Paleta'],component:['Component','Súčasť'],room:['Room','Izba'],deck:['Bridge deck','Mostovka'],
  default:['Default','Predvolené'],surface:['Finish','Povrch'],tile:['Texture','Textúra'],mix:['Seed mix','Zmes'],
  child:['Part','Časť'],footprint:['Building','Budova'],street:['Street trees','Uličné stromy'],garden:['Garden','Záhrada'],
  placement:['Placement','Umiestnenie'],scene:['Scene','Scéna'],tree:['Trees','Stromy'],return:['Side return','Bočná fasáda'],shrub:['Shrub','Ker'],roof:['Roof','Strecha']
};
const routes={
  regional:['Regional template','Regionálna šablóna'],historical:['Historic fallback','Dobové zjednodušenie'],
  duklianska:['Duklianska · individual','Duklianska · individuálny model'],sariska:['Šarišská · individual','Šarišská · individuálny model'],
  booth:['Boundary booth','Búdka na hranici parcely'],front:['Recorded façade','Zdokumentované priečelie'],
  fitted:['Fitted façade','Prispôsobené priečelie'],
  wing:['Attached wing','Pripojené krídlo'],
  fallback:['Other footprint fit','Iný spôsob osadenia']
};
const builders=['vehicle','buildTree','buildPatch','buildHouse','createAsset','buildFront','finishMaps','makeTile','civicTile','surface','gardenShrub'];
const pretty=k=>k.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,c=>c.toUpperCase());
export function explorer(api,assets,{tr,el,link,repo,assetURL}){
  const index=new Map(assets.map(a=>[a.id,a]));
  const ctx=new Map(api.contexts.map(c=>[c.id,c]));
  const name=id=>{
    const a=index.get(id);
    if(a)return tr(a.title,a.sk??a.title);
    const c=ctx.get(id);
    if(!c)return id;
    const [scope,era]=id.slice(id.indexOf(':')+1).split('@');
    const subject=scope.split('.').at(-1);
    const titles={castle:['Makovica Castle','Zborovský hrad'],parish:['Parish grounds','Farský areál'],
      village:['Zborov village','Obec Zborov'],belfry:['Timber belfry','Drevená zvonica'],
      rakoczi:['Rákóczi manor and St Sophia','Rákociho kaštieľ a Kostol sv. Žofie'],
      nepomuk:['St John of Nepomuk','Sv. Ján Nepomucký'],homestead:['Farmyard','Gazdovský dvor'],
      'furnished-rooms':['Furnished rooms','Zariadené izby']};
    const title=id.startsWith('world:')?pretty(subject)+tr(' · world',' · svet'):
      c.title?tr(c.title.en,c.title.sk):titles[subject]?tr(...titles[subject]):pretty(subject.replaceAll('-',' '));
    return [title,era==='base'||title.includes(era)?null:era].filter(Boolean).join(' · ');
  };
  function url(id){
    const c=ctx.get(id);
    if(c)return c.href?.startsWith('#')?'./'+c.href:c.href??repo+c.dir+'/'+(id.startsWith('world:')?'world':'scene')+'.json';
    if(assetURL)return assetURL(id);
    return '?open='+encodeURIComponent(id)+'&q='+encodeURIComponent(id)+tr('','&lang=sk');
  }
  const text=k=>tr(pretty(String(k)),controls[k]??pretty(String(k)));
  const inputs=new Map(assets.map(({id})=>[id,[...api.usedBy(id).flatMap(u=>[u.id,u.parent,u.preset]),
    ...api.dependencies(id).map(u=>u.asset),...api.containing(id),...Object.keys(api.parameters(id)),
    ...(api.parts(id).components??[]).flatMap(p=>[p.id,...p.views.map(v=>v.id)])].filter(Boolean)]));
  let preview;
  function clear(){preview?.dispose();preview=null}
  function related(node,title,rows,field){
    const groups=Object.entries(Object.groupBy(rows,r=>r[field])).sort(([a],[b])=>name(a).localeCompare(name(b)));
    const d=el(node,'details',null,'connections');
    el(d,'summary',title+' · '+groups.length);
    if(!groups.length)el(d,'p',tr('No registered uses.','Bez zaznamenaného použitia.'));
    for(const [id,items] of groups){
      const line=el(d,'div',null,'connection');
      const a=el(line,'a',name(id));a.href=url(id);a.title=id;
      const description=Object.entries(Object.groupBy(items,i=>i.role)).map(([role,list])=>{
        const count=list.reduce((s,r)=>s+(r.count??1),0);
        return tr(...roles[role])+(count>1?' × '+count:'');
      });
      el(line,'span',description.join(' · '));
      const info=items.filter(i=>i.id||i.slot||i.slots||i.preset||i.weight);
      if(!info.length)continue;
      const detail=el(line,'details');
      el(detail,'summary',tr('Selections','Výbery')+' · '+info.length);
      const list=el(detail,'div',null,'selections');
      for(const item of info){
        const {role,id:local,slot,preset,slots,style,on,weight}=item;
        const label=[slot,style==null?null:tr('Layout ','Zostava ')+(style+1),local,preset,slots?.join(', '),
          on?'→ '+on:null,weight?Math.round(100*weight)+'%':null,item.count?'× '+item.count:null].filter(Boolean).join(' · ');
        if(role==='footprint'||role==='roof'&&item.parent.startsWith('world:'))link(list,label,'reviews.html?q='+encodeURIComponent(local)+tr('','&lang=sk'));
        else el(list,'span',label);
      }
    }
  }
  function lookup(node,query){
    const matches=api.placements(query);
    for(const p of matches){
      const box=el(node,'section',null,'lookup');
      el(box,'b','Zborov · '+p.year+' · '+p.id);
      el(box,'span',tr(...routes[p.route]));
      if(p.route==='duklianska'){
        el(box,'span',p.number===9?'Dom smútku':'Duklianska '+p.number);
        el(box,'span',tr('Modelled eave / rise · ','Modelovaný odkvap / výška strechy · ')+p.eave+' / '+p.rise+' m');
        if(p.template)el(box,'span',tr('Inferred plan and finishes · ','Odhad pôdorysu a povrchov · ')+[p.template,p.finishes.wall,p.finishes.roof].join(' / '));
        el(box,'span',p.dimensionSource+' · '+(p.surveyHeight?tr('Survey height estimate ','Odhad výšky ')+p.surveyHeight+' m':tr('Height inferred','Odhadnutá výška')));
        if(p.roofColour)el(box,'span',tr('2025 aerial roof colour · ','Farba strechy z ortofota 2025 · ')+p.roofColour);
        link(box,tr('View in place','Poloha v obci'),'inspection.html?building='+encodeURIComponent(p.id)+'#duklianska');
      }else if(p.route==='wing'){
        link(box,tr('Main building · ','Hlavná budova · ')+p.attachedTo,'inspection.html?building='+encodeURIComponent(p.attachedTo)+'#centre');
      }else if(p.asset){
        link(box,name(p.asset),url(p.asset));
        el(box,'span',p.parameters.width.toFixed(2)+' × '+p.parameters.depth.toFixed(2)+' m');
        link(box,tr('Roof · ','Strecha · ')+name(p.parameters.roof),url(p.parameters.roof));
        el(box,'span',tr('Material · ','Materiál · ')+p.materialSource);
        el(box,'span',tr('Colour · ','Farba · ')+p.toneSource);
        link(box,tr('View in place','Poloha v obci'),'inspection.html?building='+encodeURIComponent(p.id)+'#regional-'+p.year);
      }else el(box,'span',tr('No regional template assigned.','Bez priradenej regionálnej šablóny.'));
    }
    return matches.length;
  }
  // Branches group the underlying mesh IDs. A branch can also have its
  // own finish selections and cameras, distinct from those of its children.
  function components(node,owner,rows){
    const tree={children:new Map()};
    for(const part of rows){
      let entry=tree;
      for(const key of part.id.slice(owner.length+1).split('.')){
        if(!entry.children.has(key))entry.children.set(key,{children:new Map()});
        entry=entry.children.get(key);
      }
      entry.part=part;
    }
    const q=(new URLSearchParams(location.search).get('q')??'').toLowerCase().trim();
    const focus=rows.find(p=>p.views.some(v=>v.id.toLowerCase()===q))?.id??q;
    const selected=id=>focus===id||focus.startsWith(id+'.');
    const root=el(node,'details',null,'connections model-parts');
    root.open=focus===owner||focus.startsWith(owner+'.');
    el(root,'summary',tr('Model parts','Časti modelu')+' · '+rows.length);
    function branch(parent,path,children){
      for(const [key,entry] of children){
        const id=path+'.'+key,d=el(parent,'details');
        d.open=selected(id);
        const {part}=entry;
        el(d,'summary',key).title=id;
        if(part){
          const links=el(d,'div',null,'links');
          link(links,id,'reviews.html?open='+encodeURIComponent(owner)+'&q='+encodeURIComponent(id)+tr('','&lang=sk'));
          for(const mat of part.materials)link(links,name(mat),url(mat));
          const basic={metal:['Metal','Kov'],glass:['Glass','Sklo']};
          for(const key of part.basic)el(links,'span',tr('Basic finish · ','Základný povrch · ')+
            (basic[key]?tr(...basic[key]):key));
          for(const v of part.views)link(links,v.id+' · '+(v.fitted?tr('Fitted','Kalibrovaná'):tr('Estimated','Odhadnutá')),v.href);
        }
        branch(d,id,entry.children);
      }
    }
    branch(root,owner,tree.children);
  }
  function trace(body,a){
    const info=el(body,'div',null,'trace');
    link(info,tr('Asset record','Záznam objektu'),repo+a.dir+'/asset.json');
    const parts=api.parts(a.id);
    for(const [section,values] of Object.entries(parts)){
      if(section==='components'){components(info,a.id,values);continue}
      const labels={pattern:['Internal pattern','Vnútorný vzor'],layers:['Layers','Vrstvy'],rooms:['Rooms','Miestnosti'],
        implementations:['Builders','Generátory']};
      if(!values.length)continue;
      const d=el(info,'details',null,'connections');
      el(d,'summary',tr(...labels[section])+' · '+[values].flat().length);
      el(d,'p',[values].flat().join(' · '));
    }
    related(info,tr('Model uses','Model používa'),api.dependencies(a.id),'asset');
    related(info,tr('Used by','Používané v'),api.usedBy(a.id),'parent');
    const worlds=api.containing(a.id).filter(c=>c.startsWith('world:'));
    if(worlds.length){
      const row=el(info,'div',null,'links worlds');
      for(const id of worlds.sort())link(row,name(id),url(id));
    }
  }
  function inspect(cell,a){
    const model=api.get(a.id), {parameters:defs,entry:{export:builder,key}}=model;
    const presets=api.presets(a.id),presetIds=Object.keys(presets);
    const active=builders.includes(builder),body=el(cell,'div',null,'inspect');
    trace(body,a);
    if(!active&&!Object.keys(defs).length)return;
    const area=el(body,'div',null,'workbench');
    const action=el(area,'div',null,'links');
    const viewer=active?el(area,'div',null,'asset-view'):null;
    const choices=el(area,'div',null,'choices');
    const message=el(area,'small');
    message.setAttribute('role','status');
    let started=false,preset=presetIds.find(k=>a.lab?.includes('/'+k+'/')||a.lab?.startsWith('#'+k+'/'))??presetIds[0];
    const initial=preset,overrides={};
    let mount;
    const selection=()=>({asset:a.id,preset,parameters:overrides});
    const instance=el(area,'details',null,'recipe');
    instance.hidden=!active&&builder!=='cast';
    el(instance,'summary',tr('Selected settings · JSON','Vybrané nastavenia · JSON'));
    const snippet=el(instance,'pre');
    const describe=()=>{snippet.textContent=JSON.stringify(selection(),null,2)};
    async function redraw(){
      describe();
      if(!preview)return;
      try{
        await preview.show(api,selection());
        message.textContent=tr('Drag to orbit · Scroll to zoom · Temporary settings','Ťahaním otočíte · Kolieskom priblížite · Dočasné nastavenia');
      }catch(error){message.textContent=error.message;console.error(error)}
    }
    if(active){
      const start=el(action,'button',tr('3D preview','3D náhľad'),'primary');
      viewer.hidden=true;
      start.onclick=async()=>{
        if(started){preview?.reset();return}
        started=true;
        start.disabled=true;
        viewer.hidden=false;
        message.textContent=tr('Preparing preview…','Príprava náhľadu…');
        try{
          const {prepare}=await import('./asset-preview.js');
          if(!viewer.isConnected)return;
          viewer.scrollIntoView({block:"center"});
          preview=prepare(viewer);
          redraw();
          start.textContent=tr('Reset view','Obnoviť pohľad');
        }catch(error){started=false;message.textContent=error.message;console.error(error)}
        finally{start.disabled=false}
      };
    }else if(builder==='cast'){
      const entry=cast.flatMap(f=>f.entries).find(e=>e.id===key);
      mount=el(action,'a',tr('Open configured model','Otvoriť nastavený model'));
      mount.href=a.lab;
      mount.update=()=>{mount.href=a.lab+castPath(entry,api.resolve(selection()).parameters)};
    }else{
      el(action,'b',tr('Model parameters','Parametre modelu'));
      message.textContent=tr('These controls belong to the linked model or its placement.','Ovládanie patrí prepojenému modelu alebo jeho umiestneniu.');
    }
    if((active||mount)&&Object.keys(defs).length)el(action,'button',tr('Reset settings','Obnoviť nastavenia')).onclick=()=>reset(initial);
    const reset=value=>{
      preset=value;
      for(const key of Object.keys(overrides))delete overrides[key];
      populate();mount?.update();redraw();
    };
    function populate(){
      settings(choices,a,selection(),active||mount,reset,()=>{mount?.update();redraw()});
    }
    populate();describe();
  }
  function settings(choices,a,state,editable,reset,changed){
    const model=api.get(a.id),defs=model.parameters,presetIds=Object.keys(api.presets(a.id));
    const {parameters:overrides,preset}=state;
    choices.replaceChildren();
    function field(label){const row=el(choices,'label');el(row,'span',label);return row}
    if(presetIds.length){
      const picker=el(field(tr('Preset','Predvoľba')),'select');
      picker.name='preset';
      for(const [i,id] of presetIds.entries()){
        const hint=tr(model.presetLabels?.[i],null);
        picker.add(new Option(id+(hint?' · '+hint:''),id));
      }
      picker.value=preset;
      picker.onchange=()=>reset(picker.value);
    }
    const current=editable?api.resolve(state).parameters:{};
    for(const [k,d] of Object.entries(defs)){
      const v=current[k]??d.default;
      const title=tr(d.en,d.sk)??text(k);
      const row=field(title+(d.unit?' · '+d.unit:''));
      const opts=d.choices??(d.type==='boolean'?[false,true]:null);
      if(!editable){
        const desc=opts?.join(' / ')??([d.min,d.max].filter(n=>n!=null).join(' – ')||d.type);
        el(row,'small',[desc,d.default==null?'':tr('Default ','Predvolené ')+d.default].filter(Boolean).join(' · '));
        continue;
      }
      let input;
      const format=o=>d.type==='asset'?name(o):typeof o==='boolean'?(o?tr('Yes','Áno'):tr('No','Nie')):text(o);
      if(opts){
        input=el(row,'select');
        if(d.default===undefined&&!d.required)input.add(new Option('—',''));
        for(const o of opts)input.add(new Option(format(o),o));
      }else{
        input=el(row,'input');
        input.type=d.type==='string'?'text':'number';
        if(input.type==='number'){
          input.step=d.step??(d.type==='integer'?1:'any');
          for(const attr of ['min','max'])if(d[attr]!=null)input[attr]=d[attr];
          input.title=[d.min,d.max].join(' – ');
        }
      }
      input.name=k;input.value=v??'';
      if(assetURL&&d.type==='asset'&&v)link(row,name(v)+' ↗',assetURL(v));
      input.onchange=()=>{
        if(!input.checkValidity()||(!opts&&!input.value)){input.reportValidity();return}
        if(opts&&input.value==='')delete overrides[k];
        else overrides[k]=opts?opts.find(o=>String(o)===input.value):input.type==='number'?input.valueAsNumber:input.value;
        changed();
      };
    }
  }
  return {inputs,inspect,lookup,clear,trace,settings};
}
