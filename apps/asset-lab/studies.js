import {zborov,examples} from './study-scopes.js';
import {subjects,photoLink,normalize} from './locations.js';
import {names,pairs,villages} from './room-data.js';

export const tests=[
  ['Device','Rendering profiles','Replay a study in Light, Balanced and Crisp','profiles'],
  ['Device','Device baseline','Seven passes across trees, grass and landscapes','benchmark'],
  ['Device','Current view','10-second test in Live stats','local'],
  ['Zborov · 1680','Castle route','60 seconds · Choose Run in Live stats','production.html?test=1#castle-1680','production visitor'],
  ['Vegetation','Orchard detail','Compare level of detail along four identical walks','lod'],
  ['Vegetation','Canopy walk','Compare Classic, Cluster and Reference','canopy'],
  ['Fictional studies','SNP · Gate to kitchen','Time three walks on the furnished street','street-atlas.html#walk/0','synthetic'],
  ['Zborov · 2026','Duklianska · Whole street','Compare both street editions on the same walk','production.html?test=1#duklianska','residential'],
  ['Zborov · 2026','Duklianska 26–30','Open the scene and choose Benchmark walk','duklianska.html','street cameras'],
  ...[['fricka','Frička house','H1A'],['sophia','St Sophia','Žofia'],['duklianska','Duklianska 28','street cameras'],['homestead','Lab yard','Integration']].map(([id,title,alias])=>
    [id==='homestead'?'Fictional studies':id==='fricka'?'Frička · House study':'Zborov · 2026',title,'Second camera · Live 3D and Cycles','validation.html#'+id,alias]),
  ['Zborov · 2026','Street atlas','Five fixed Cycles pairs','street-atlas.html#plates','survey'],
  ['Zborov · 2026','Duklianska 26–30','Compare live clusters and a fixed Cycles view','duklianska.html#view=28&mode=split','street cameras'],
];

export const rooms=pairs.map(([number,title,sk,note],i)=>({
  name:names[i],id:'H'+(1+(i>>1)),village:villages[i>>1],code:'BK-0'+number,title,sk,note,
}));
export const station=v=>'SV-'+String(v.id).padStart(3,'0');
export const streetLink=(id,mode='cluster')=>'duklianska.html#view='+id+'&mode='+mode;
export const plateLink=({id,name})=>'#'+(id.startsWith('H')?'houses':'objects')+'/'+id+'/cycles-'+name;
export const recordLabel=r=>[r.fit,r.points && r.points+' points',r.interior?'Interior':'Exterior'].filter(Boolean).join(' · ');
export const materialLink=(id,r)=>r.file?
  '#'+(r.phase===5?'scenes/'+id+'/orbit':'materials/'+id+'/sample')+'/compare':'materials.html#'+id;
export const studyURL=path=>new URL(path,new URL('./',import.meta.url)).href;
export const streetName=e=>[e.street,e.number].filter(Boolean).join(' ')||e.id;

let request;
export function studyIndex(){
  // Street atlas plate availability belongs to the deployed release, including restored pairs.
  const read=async path=>{
    const response=await fetch(studyURL(path));
    if(!response.ok)throw Error('Missing '+path);
    return response.json();
  };
  return request??=Promise.all([read('study-index.json'),read('world/g7.json').catch(()=>({entries:[],plates:[]}))])
    .then(([data,atlas])=>({...data,atlas}));
}

export function referenceRows(index,registry){
  const {records,features,views,plates,atlas,trees,materials}=index;
  const models=new Map(registry.flatMap(cat=>cat.entries.map(item=>[item.id,item])));
  const rows=[];
  const add=(category,group,title,detail,href,fields={})=>
    rows.push({category,group,title,detail,href,deep:true,symbol:'photo',...fields});
  for(const r of records){
    const name=subjects[r.site].name;
    add('landmarks',name+' · Photo Lab',r.id+' · '+r.title,recordLabel(r),photoLink(r.site,'assets',r.id),
      {scope:zborov,key:r.id,aliases:[name,r.site,r.date,r.credit,models.get(r.site)?.sk,
        r.fit==='Unplaced'?'':'registered camera'].join(' '),fit:r.fit,photos:true});
  }
  for(const [id,views] of Object.entries(trees)){
    const model=models.get(id);
    for(const [part,[file,credit,license,caption]] of Object.entries(views)){
      add('trees','Tree photographs',model.en+' · '+part,credit+' · '+license,'#'+id+'-medium/'+part+'/compare',
        {aliases:[model.sk,id,model.latin,decodeURIComponent(file),caption].join(' '),photos:true});
    }
  }
  for(const [id,r] of Object.entries(materials)){
    const scene=r.phase===5;
    add(scene?'scenes':'materials',scene?'Assembly references':'Material photographs',r.name+' · '+r.code,
      r.file?r.credit+' · '+r.license:'Source record · '+r.credit,materialLink(id,r),
      {scope:scene?examples:undefined,year:scene?models.get(id)?.year:undefined,
        key:r.code,aliases:[id,r.sk,r.caption,r.date].join(' '),phase:r.phase,photos:!!r.file});
  }
  for(const r of rooms)add('houses','Furnished rooms',r.village+' · '+r.title,
    r.id+' · '+r.code+' · Approximate', 'rooms.html#'+r.name,
    {key:r.code,aliases:[r.sk,r.name,r.note,'museum'].join(' '),photos:true});
  for(const p of plates){
    const model=models.get(p.id);
    const category=p.id.startsWith('H')?'houses':'objects';
    add(category,'Cycles · '+(category==='houses'?'Houses':'Objects'),p.name+' · '+model.en,
      'Fixed camera · '+(rooms.find(r=>r.name===p.name)?.title||p.shot),plateLink(p),
      {key:p.name,aliases:[p.id,model.sk,'Blender'].join(' '),cycles:true});
  }
  for(const v of views){
    const address='Duklianska '+v.house;
    add('scenes','Duklianska · Street cameras',address+' · '+station(v),
      'Street View · Estimated'+(v.cycles?' · Cycles':''),streetLink(v.id),
      {scope:zborov,key:address,aliases:'SV'+v.id+' SV-0'+v.id,photos:true,cycles:v.cycles,
        comparison:streetLink(v.id,'split'),year:2026,symbol:'street'});
  }
  for(const e of atlas.entries){
    const title=streetName(e),plate=atlas.plates.find(p=>p.id===e.id);
    add('scenes','Street Atlas',title,e.id+' · '+(e.fit?'Façade study':'Survey retained')+(plate?' · Cycles':''),
      'street-atlas.html#map/'+e.id,{scope:zborov,symbol:'street',key:title,aliases:e.reference,year:2026,
        photos:!!e.fit,cycles:!!plate,comparison:'street-atlas.html#plates/'+e.id});
  }
  for(const [type,id,address] of features){
    const key=type.toLowerCase()+'-'+id;
    add('map','Map · '+type+(type==='Road'?' sections':'s'),address||type+' '+id,
      'Survey · '+(address?type+' '+id:'2026'),'world/#plan/'+key,{scope:zborov,symbol:'map',key:address||id,aliases:key,year:2026});
  }
  for(const [group,title,detail,key,alias] of tests){
    add('benchmarks','Benchmarks · '+group,title,detail,key.includes('.html')?key:'#'+key,
      {symbol:'pulse',aliases:[key,alias,'test'].join(' '),test:key});
  }
  return rows;
}

// Search all categories by default. A chosen filter always stays within its
// category, including when narrowing the results with another search term.
export function searchRows(rows,section,query,filter,scope=''){
  const q=normalize(query),words=q.split(/\s+/),matches=[];
  for(const row of rows){
    if((!q||filter||scope)&&row.category!==section.id)continue;
    if(scope&&row.scope?.id!==scope)continue;
    if(row.deep&&!q&&!['cameras','unplaced','photos','cycles'].includes(filter))continue;
    if(filter&&!(filter===row.group||filter===String(row.year)||
      (filter==='cameras'&&['Fitted','Estimated'].includes(row.fit))||
      (filter==='unplaced'&&row.fit==='Unplaced')||(filter==='photos'&&row.photos)||
      (filter==='cycles'&&row.cycles)||(filter==='baked'&&row.baked)||
      (filter==='phase-'+row.phase)))continue;
    if(q){
      row.search??=normalize([row.title,row.detail,row.aliases,row.scope?.name,row.group,row.year,row.key,row.category,
        row.phase&&'M'+row.phase,row.photos&&'Photo Lab',row.cycles&&'Cycles'].filter(Boolean).join(' '));
      // A house number must not match a survey id or the year 2026.
      if(!words.every(word=>row.search.includes(word)&&
        (!/^\d{1,4}$/.test(word)||row.search.split(/[^a-z0-9]+/).includes(word))))continue;
    }
    const exact=q&&(normalize(row.key||'')===q||normalize(row.title)===q);
    const rank=exact?0:row.test?5:row.category==='map'?4:row.deep?3:row.category===section.id?1:2;
    matches.push({row,rank});
  }
  return matches.sort((a,b)=>a.rank-b.rank).map(m=>m.row);
}
