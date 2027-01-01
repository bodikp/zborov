import {photoLink,subjects} from './locations.js';
import {rooms,plateLink,recordLabel,station,streetLink,streetName,materialLink,studyURL} from './studies.js';
import {cameraLink,readCamera} from './assets/scenes/lab-camera.js';

const repo='https://github.com/bodikp/zborov/blob/main/';
const research=repo+'research/';
const materialGuide=research+'materials/study.md',streetGuide=research+'streets/README.md';
const $=id=>document.getElementById(id);
const click=id=>()=>$(id).click();
const focus=id=>()=>{$(id).scrollIntoView({block:'center'});$(id).focus()};
const addTo=group=>(title,note,go,selected=false,fit)=>group.push({title,note,go,selected,fit});

// Build the menu again when opened. Lighting availability, camera position
// and the active comparison can change without a route change.
export function sections(c,data){
  const groups={model:[],photos:[],render:[],evidence:[],tests:[]};
  const model=addTo(groups.model),photo=addTo(groups.photos),render=addTo(groups.render);
  const evidence=addTo(groups.evidence),test=addTo(groups.tests);
  const {page,id,category,feature,sk}=c;
  const t=(en,sl)=>sk?sl:en;
  const local=page==='library',production=page==='production',world=page==='world';
  const locked=page==='validation',house=category==='houses'||page==='rooms'||id==='fricka';
  // A temporary test plot has no geometry, map or walk destination.
  if(production&&id==='property'){
    const url='discovery.html#build/'+c.propertyView;
    model('Saved design','Orbit the plot and inspect the connections',url);
    photo('Photo references','Visible features and limits',url);
    render('Village renderer','Lighting and quality',c.settings,true);
    render('Cycles','Original design at the saved camera',url);
    evidence('Residential plots','Design choices and sources',repo+'assets/buildings/residential-plot/evidence.md');
    test('Independent review','WebGL and Cycles',repo+'assets/buildings/residential-plot/history/2026/reviews/history.md');
    return groups;
  }
  const item=id==='fricka'?'H1':id;
  const site=subjects[id],castle=id?.startsWith('castle');
  const compare=['sophia','homestead','H1','duklianska'].includes(item)?(item==='H1'?'fricka':id):null;
  const place=site||castle||id==='homestead'||production;
  const records=data?.records.filter(r=>r.site===id)||[];
  const plates=data?.plates.filter(p=>p.id===item)||[];
  const ref=data?.materials[id];
  const back=locked?new URLSearchParams(location.search).get('resume'):null;
  const transfer=()=>locked?readCamera(location.search,id):c.pose?.();
  const geometry=()=>cameraLink(studyURL('world/?scene#'+id),id,transfer());
  const inspection=()=>cameraLink(studyURL('inspection.html#'+id),id,transfer());
  const review=compare&&('validation.html'+(production?'?production&resume=production':world?'?resume=world':'')+'#'+compare);
  if(back&&transfer()&&['world','production'].includes(back)){
    model('Resume '+(back==='world'?'Geometry':'Inspection'),'Return to the saved camera',back==='world'?geometry():inspection());
  }
  if(local){
    if(category==='people'||category==='animals'){
      evidence('Models and motion','Sources and licences','assets/life/cast/credits.txt');
      evidence('Asset review','Appearance, motion and limitations',repo+'assets/'+(category==='people'?'person':'animal')+'/'+id+'/review.md');
    }
    for(const [key,label] of c.views)model(label,key===c.view?'Current view':'',()=>c.view3D(key),key===c.view&&!c.comparing);
    if(c.year&&c.study){
      const other=c.year===1910?1950:1910;
      model('Farmstead · '+other,'Same position and lens',()=>document.querySelector('#farmYear [data-value="'+other+'"]').click());
    }
    if(!site){
      render(c.live,'Lighting and display controls',c.settings,true);
      if(category==='houses'){
        const light=$('lightStatus');
        if(!light.hidden)render(light.disabled?light.textContent:light.getAttribute('aria-pressed')==='true'?'Use live lighting':'Use baked Cycles daylight',
          $('lightNote')?.textContent||light.textContent,light.disabled?null:click('lightStatus'));
      }
    }
    if(c.entry.notes)evidence('Study notes',c.entry.notes[0],c.notes);
    for(const source of c.sources){
      const label=source.ref+' · '+source.label[0];
      evidence(label,source.when[0],source.url);
      if(source.ref.startsWith('BK-'))photo(label,'Museum photograph · '+source.when[0]+' · Reference only',source.url);
    }
    if(category==='trees'){
      for(const [part,[file,credit,license,caption]] of Object.entries(data?.trees[id]||{})){
        const name={tree:'Whole tree',bark:'Bark',leaf:'Foliage'}[part];
        photo(name,credit+' · '+license+' · Reference only',()=>c.showPhoto(part),c.comparing&&part===c.view);
        evidence(name+' · '+credit,caption+' '+license,'https://commons.wikimedia.org/wiki/File:'+file);
      }
    }
    if(c.compareScene){
      photo('AI reference','Generated visual target · Wide view',()=>c.compareScene('ai'),c.comparing&&c.referenceKind==='ai');
      render('Cycles','Offline render · Wide view',()=>c.compareScene('cycles'),c.comparing&&c.referenceKind==='cycles');
    }
    if(c.entry.street){
      photo('Street View','Local street study · Unregistered reference',c.entry.reference);
      evidence('Street construction',c.entry.en+' · Local dimensions, no surveyed lot.',streetGuide);
    }
    if(!site&&!ref&&!c.entry.street&&!c.sources.length&&category!=='trees'){
      evidence(c.entry.en,c.summary(),c.settings);
    }
    test('Rendering profiles','Replay a study across three profiles',()=>c.benchmark('profiles'));
    test('Current view','Open Live stats to run a 10-second sample',c.stats);
    if(['trees','grasses','ground'].includes(category)||c.landscape){
      test('Device baseline','Seven rendering passes',()=>c.benchmark('benchmark'));
      test('Orchard detail','Compare levels of detail',()=>c.benchmark('lod'));
      if(c.canopy)test('Canopy walk','Compare three foliage modes',()=>c.benchmark('canopy'));
    }
  }

  if(place||world){
    if(site&&category!=='landmarks')model('Isolated asset',site.name,'#landmarks/'+id+'/orbit');
    if(castle&&!c.isolated)model('Isolated castle','Makovica · '+c.year,'world/?asset#'+id);
    if(world&&!c.failed)model('Orbit','Survey geometry',c.mode==='3d'?null:click('switch'),c.mode==='3d');
    if(id&&id!=='homestead'){
      const year=c.year??(id==='castle-1680'?1680:id==='village-1955'?1955:2026);
      const stop={manor:0,sophia:1,footbridge:2,bridge:4,margaret:5,chapel:6,valley:7}[id]??3;
      const destination=castle?'0':id==='duklianska'?'duklianska':'village-'+stop;
      model('Visit Zborov ↗','Walk or fly · '+year,'https://zborov.bodikp.chatgpt.site/#'+year+'/'+destination);
    }
    if(id&&(!world||c.isolated))model('View in context','Geometry · Village scene',geometry());
    if(site||world&&(!id||c.year===2026&&!castle&&id!=='homestead')){
      model('Map','2026 survey',world?click('flat'):'world/?plan#'+id,world&&c.mode==='plan');
    }
    if(category==='landmarks'){
      const asset=c.landmark();
      render('Isolated model',c.live,c.settings,true);
      if(asset?.baked!=null)render(asset.baked?'Use live lighting':'Use baked Cycles daylight',
        'Change the diffuse light at this viewpoint',asset.toggleLight);
    }
    if(page==='landmarks'){
      const daylight=$('daylight');
      if(!daylight.disabled)render(daylight.checked?'Use live lighting':'Use baked Cycles daylight',
        'Keep the current photo camera',click('daylight'));
      if(!$('groundsOption').hidden)model($('grounds').checked?'Hide grounds':'Show grounds',
        'Approximate setting · Exterior views only',click('grounds'));
      evidence('Landmark materials and lighting','Comparison guide and assumptions',repo+'.agents/skills/world-building/assets.md#render-matched-views');
    }
    if(!world||!c.failed)render('Geometry','Live 3D · Survey lighting',world?(c.mode==='3d'?null:click('switch')):geometry(),world&&c.mode==='3d');
    if(id&&(!production||!$('controls').disabled))render('Inspection','Live 3D · Visitor lighting',production?c.settings:inspection(),production);
    if(world&&c.note)evidence(c.title,c.note);
    if(site)evidence('Building '+site.building,site.name+' · 2026 survey','world/#review/'+id);
    if(records.length){
      const count=fit=>records.filter(r=>r.fit===fit).length;
      evidence('Camera register',count('Fitted')+' fitted · '+count('Estimated')+' estimated · '+count('Unplaced')+' unplaced',research+'landmarks/README.md');
      const selected=records.find(r=>r.id===c.station);
      if(selected)evidence(selected.id+' · '+selected.credit,selected.date+' · '+recordLabel(selected),selected.source);
      // Keep the selected station and the subject's primary fit at the top.
      const order=r=>r.id===c.station?0:r.id===site.camera?1:2;
      for(const r of records.sort((a,b)=>order(a)-order(b)))photo(r.id+' · '+r.title,[recordLabel(r),r.credit,r.date].join(' · '),
        c.choose?()=>c.choose(r.id):photoLink(id,c.from||'assets',r.id),r.id===c.station,r.fit);
    }
    evidence('Survey sources','Terrain, buildings, streets and attribution','world/sources.txt');
    if(castle)test('Castle route · 1680','Open Live stats to run the 60-second route','inspection.html?test=1#castle-1680');
    if(id==='homestead')model('Frička house','Furnished study · Fictional placement','#houses/H1/exterior');
  }

  if(ref&&local){
    photo(ref.name+' · '+ref.code,'Reference only · '+ref.credit+' · '+ref.license,()=>c.showPhoto(c.view),c.comparing);
    photo('All material studies','Surfaces, assemblies and sources','materials.html#'+id);
    evidence(ref.code+' · '+ref.credit,ref.caption+' '+ref.date+' · '+ref.license,ref.source);
    evidence('Methods and sources','Materials and assemblies',materialGuide);
    if(c.study)for(const [key,r] of Object.entries(data.materials)){
      if(!r.file)evidence(r.name,r.caption,'materials.html#'+key);
    }
    if(!c.study)model('Construction bays','Compare whole assemblies','#scenes/bays/orbit');
  }
  if(page==='materials'){
    model('Material sample','Surface controls','#materials/limewash/sample');
    for(const key of ['bays','farm-1910','farm-1950'])model(data?.materials[key]?.name||key,'Assemblies','#scenes/'+key+'/orbit');
    for(const [key,r] of Object.entries(data?.materials||{})){
      if(r.file)photo(r.name+' · '+r.code,r.credit+' · '+r.license,materialLink(key,r));
    }
    render('Live 3D','Inspect maps and lighting','#materials/limewash/sample');
    evidence('Material references','Methods, licences and limitations',materialGuide);
  }
  if(house||category==='objects'){
    if(!local)model(t('House study','Štúdia domu'),item,'#houses/'+item+'/exterior');
    if(page==='rooms'){
      if(!$('walk').hidden)model(t('Walk through','Vstúpiť'),c.title,$('walk').href);
      evidence(c.room.code+' · '+c.source,c.room.note,c.url);
      evidence(t('Museum register','Zoznam prameňov'),'Bardejovské Kúpele · 2010',research+'interiors/skanzen.md');
    }
    if(house)for(const r of rooms.filter(r=>r.id===item).reverse()){
      groups.photos.unshift({title:sk?r.sk:r.title,note:r.code+' · '+t('Approximate museum comparison','Približné porovnanie so skanzenom'),
        go:'rooms.html'+(sk?'?sk':'')+'#'+r.name,selected:r.name===c.room?.name});
    }
    if(!local)render(t('Live 3D','Živý 3D model'),data?.baked.includes(item)?
      t('Baked daylight for original presets','Vypočítané svetlo pre pôvodné varianty'):item,'#houses/'+item+'/exterior');
    for(const p of plates)render('Cycles · '+p.name,t('Fixed comparison','Pevný pohľad')+' · '+(rooms.find(r=>r.name===p.name)?.title||p.shot),
      local?()=>c.plate(p.name):plateLink(p),p.name===c.room?.name);
    if(plates.length)test(t('Compare with Cycles','Porovnať s Cycles'),t('Inspect the fixed render and live model','Porovnajte model s pevným pohľadom'),
      local?()=>c.plate():plateLink(plates.find(p=>p.name===c.room?.name)||plates[0]));
  }
  const streetViews=data?.views||[];
  const houseNumber=feature?.address?.match(/^Duklianska (2[6-9]|30)$/)?.[1];
  if(houseNumber)for(const v of streetViews.filter(v=>String(v.house)===houseNumber))
    photo(station(v),'Duklianska '+v.house+' · Estimated street camera',streetLink(v.id));
  if(id==='duklianska'){
    if(!production)model(t('Duklianska · Whole street','Duklianska · Celá ulica'),'Village · 30 buildings','inspection.html?sv='+(c.station||27)+'#duklianska');
    test(t('Compare street editions','Porovnať verzie ulice'),'Whole street · Walk both sides','inspection.html?test=1#duklianska');
    if(page!=='g8')model('Duklianska 26–30','Street cameras · Full detail & clusters',streetLink(28,'full'));
    if(!local)model(t('Sidewalk study','Štúdia chodníka'),t('Local model · Unregistered','Miestny model · Bez registrácie'),'#scenes/duklianska/orbit');
    for(const v of streetViews)photo(station(v)+' · Duklianska '+v.house,t('Estimated camera · Street View','Odhad polohy · Street View'),
      c.choose?()=>c.choose(v.id):streetLink(v.id),c.station===v.id);
    if(page==='g8'){
      const camera=streetViews.find(v=>v.id===c.station);
      if(camera){
        photo('Street View · '+station(camera),'Google Maps',camera.url);
        evidence(station(camera),'Google Maps · '+t('Estimated camera height 2.55 m','Odhad výšky kamery 2,55 m'),camera.url);
      }
      for(const [key,label] of [['cluster',t('Clusters','Klastre')],['full',t('Full detail','Plný detail')],['cycles','Cycles'],['split',t('Compare','Porovnať')]]){
        const button=document.querySelector('[data-mode="'+key+'"]');
        if(!button.disabled)render(label,['cluster','full'].includes(key)?'Live 3D':t('Fixed camera','Pevná kamera'),()=>button.click(),c.mode===key);
      }
      if(!$('walk').disabled)model($('walk').textContent,t('Along the sidewalk','Po chodníku'),click('walk'));
      model(t('Street Atlas','Atlas ulíc'),'2026','street-atlas.html#map');
      evidence(t('Street study','Štúdia ulice'),'Duklianska · 26–30',streetGuide);
    }
    test(t('Benchmark walk','Test prechádzky'),'Duklianska · 26–30',page==='g8'?focus('test'):'duklianska.html');
  }
  if(id==='snp')model(local?'SNP · Fictional walk':'SNP · Grass verges',local?'20 plots · Furnished houses':'Local street study',
    local?'street-atlas.html#walk/0':'#scenes/snp/orbit');
  if(page==='g7'&&id==='snp'){
    model('Street Atlas','2026',()=>c.jump('map'));
    model(t('Room studies','Izby'),'12 · Photo Lab','rooms.html');
    render(t('Furnished walk','Zariadený dom'),'Live 3D',null,true);
    evidence('SNP',t('Fictional street · No assigned addresses','Modelová ulica bez priradených adries'),streetGuide);
    test(t('Time 3 walks','Zmerať 3 trasy'),'SNP',()=>document.querySelector('#actions button')?.focus());
  }
  const entry=c.atlas||data?.atlas.entries.find(e=>feature?.type==='Building'&&e.id===feature.id);
  if(entry){
    const name=streetName(entry);
    const go=mode=>c.jump?()=>c.jump(mode):'street-atlas.html#'+mode+'/'+entry.id;
    model(t('Street Atlas','Atlas ulíc')+' · 3D',name,go('model'),c.mode==='model');
    model(t('Street Atlas','Atlas ulíc')+' · '+t('Map','Mapa'),entry.id,go('map'),c.mode==='map');
    if(world&&entry.fit)photo(name,entry.reference?'Street Atlas · Address identified':'Street Atlas · Regional analogy',go('map'));
    if(page==='g7'){
      model('SNP',t('Fictional walk','Modelová prechádzka'),()=>c.jump('walk'));
      model('Duklianska 26–30',t('Street cameras','Uličné zábery'),'duklianska.html');
      render(entry.fit?t('Façade study','Štúdia fasády'):t('Survey','Základ'),'Live 3D',go('model'),c.mode==='model');
      if(c.url)photo(name,entry.reference?'Address identified · Approximate':'Regional analogy · Unregistered',c.url);
      evidence(name,c.note,repo+'scenes/studies/street-atlas/2026/sources.md');
      evidence('Map · '+entry.id,'Survey · 2026','world/#plan/building-'+entry.id);
    }
    if(data?.atlas.plates.some(p=>p.id===entry.id)){
      const note=name+' · '+t('Survey and proposed façade','Základ a návrh');
      render('Cycles',note,go('plates'),c.mode==='plates');
      test('Cycles',note,go('plates'));
    }
  }
  if(compare){
    const url=cameraLink(studyURL(review),id,transfer());
    const note=t('Fixed camera · Live 3D and Cycles','Pevná kamera · 3D a Cycles');
    if(!locked){
      render('Cycles · '+(compare==='duklianska'?'Duklianska 28':t('Second camera','Druhý pohľad')),note,url);
      test(t('Render comparison','Porovnanie obrazu'),note,url);
    }else{
      render('Cycles · Fixed camera',note,null,true);
      if(place){
        render('Geometry comparison','Same fixed camera',click('surveyBase'));
        render('Production comparison','Same fixed camera',click('visitorBase'));
      }
      evidence('Methods and credits','Camera and renderer validation',research+'rendering/validation.md');
    }
  }
  return groups;
}
