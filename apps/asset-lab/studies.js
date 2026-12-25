import {subjects,photoLink,normalize} from './locations.js';
import {names,pairs,villages} from './room-data.js';

export const tests=[
  ['Device','Device baseline','Seven passes across trees, grass and landscapes','benchmark'],
  ['Device','Current view','10-second test in Live stats','local'],
  ['Device','Zborov production','60-second castle route · Choose Run in Live stats','production.html?test=1#castle-1680','1680 visitor'],
  ['Vegetation','Orchard detail','Compare level of detail along four identical walks','lod'],
  ['Vegetation','Canopy walk','Compare Classic, Cluster and Reference','canopy'],
  ['Streets','SNP · Fictional walk','Choose Time 3 walks in the furnished street','g7.html#walk/0','G6 G7'],
  ['Streets','Duklianska · G13','30 houses · Compare WebGL and WebGPU','production.html?test=1#duklianska','G13'],
  ['Streets','Duklianska 26–30','Open the scene and choose Benchmark walk','g8.html','G8'],
  ...[['fricka','Frička house','H1A'],['sophia','St Sophia','Žofia'],['duklianska','Duklianska 28','G8'],['homestead','Lab yard','Integration']].map(([id,title,alias])=>
    ['Render comparisons',title,'Second camera · Live 3D and Cycles','validation.html#'+id,alias]),
  ['Render comparisons','Street Atlas','Five fixed Cycles pairs','g7.html#plates','G7'],
  ['Render comparisons','Duklianska 26–30','Compare live clusters and a fixed Cycles view','g8.html#view=28&mode=split','G8'],
];

export const rooms=pairs.map(([number,title,sk,note],i)=>({
  name:names[i],id:'H'+(1+(i>>1)),village:villages[i>>1],code:'BK-0'+number,title,sk,note,
}));
export const station=v=>'SV-'+String(v.id).padStart(3,'0');
export const streetLink=(id,mode='cluster')=>'g8.html#view='+id+'&mode='+mode;
export const plateLink=({id,name})=>'#'+(id.startsWith('H')?'houses':'objects')+'/'+id+'/cycles-'+name;
export const recordLabel=r=>[r.fit,r.points && r.points+' points',r.interior?'Interior':'Exterior'].filter(Boolean).join(' · ');
export const materialLink=(id,r)=>r.file?
  '#'+(r.phase===5?'scenes/'+id+'/orbit':'materials/'+id+'/sample')+'/compare':'materials.html#'+id;
export const studyURL=path=>new URL(path,new URL('./',import.meta.url)).href;
export const streetName=e=>[e.street,e.number].filter(Boolean).join(' ')||e.id;

let request;
export function studyIndex(){
  // G7 plate availability belongs to the deployed release, including restored pairs.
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
      {key:r.id,aliases:[name,r.site,r.date,r.credit,models.get(r.site)?.sk,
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
      {key:r.code,aliases:[id,r.sk,r.caption,r.date].join(' '),phase:r.phase,photos:!!r.file});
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
      {key:address,aliases:'G8 SV'+v.id+' SV-0'+v.id,photos:true,cycles:v.cycles,
        comparison:streetLink(v.id,'split'),year:2026,symbol:'street'});
  }
  for(const e of atlas.entries){
    const title=streetName(e),plate=atlas.plates.find(p=>p.id===e.id);
    add('scenes','Street Atlas',title,e.id+' · '+(e.fit?'Façade study':'Survey retained')+(plate?' · Cycles':''),
      'g7.html#map/'+e.id,{symbol:'street',key:title,aliases:'G7 '+(e.reference||''),year:2026,
        photos:!!e.fit,cycles:!!plate,comparison:'g7.html#plates/'+e.id});
  }
  for(const [type,id,address] of features){
    const key=type.toLowerCase()+'-'+id;
    add('map','Map · '+type+(type==='Road'?' sections':'s'),address||type+' '+id,
      'Survey · '+(address?type+' '+id:'2026'),'world/#plan/'+key,{symbol:'map',key:address||id,aliases:key,year:2026});
  }
  for(const [group,title,detail,key,alias] of tests){
    add('benchmarks','Benchmarks · '+group,title,detail,key.includes('.html')?key:'#'+key,
      {symbol:'pulse',aliases:[key,alias,'test'].join(' '),test:key});
  }
  return rows;
}

// Search all categories by default. A chosen filter always stays within its
// category, including when narrowing the results with another search term.
export function searchRows(rows,section,query,filter){
  const q=normalize(query),words=q.split(/\s+/),matches=[];
  for(const row of rows){
    if((!q||filter)&&row.category!==section.id)continue;
    if(row.deep&&!q&&!['cameras','unplaced','photos','cycles'].includes(filter))continue;
    if(filter&&!(filter===row.group||filter===String(row.year)||
      (filter==='cameras'&&['Fitted','Estimated'].includes(row.fit))||
      (filter==='unplaced'&&row.fit==='Unplaced')||(filter==='photos'&&row.photos)||
      (filter==='cycles'&&row.cycles)||(filter==='baked'&&row.baked)||
      (filter==='phase-'+row.phase)))continue;
    if(q){
      row.search??=normalize([row.title,row.detail,row.aliases,row.group,row.year,row.key,row.category,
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
