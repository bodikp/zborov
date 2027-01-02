// Only built-in modes can be enabled by a record. Mode names never become
// module names, URLs, selectors or HTML. The model view is always present.
export const modes={
  rear:['Rear','Zozadu'],interior:['Interior','Interiér'],details:['Details','Detaily'],
  interactions:['Interactions','Ovládanie'],variants:['Variants','Varianty'],street:['Street','Ulica'],
  model:['Model','Model'],motion:['Motion','Pohyb'],front:['Front','Spredu'],side:['Profile','Zboku'],top:['Above','Zhora'],
  face:['Head','Hlava'],crown:['Crown','Koruna'],trunk:['Trunk','Kmeň'],
  sphere:['Sphere','Guľa'],block:['Block','Kocka'],compare:['Photo comparison','Porovnanie s fotografiou']
};
export function comparisonLink(id,camera,sk=false){
  const params=new URLSearchParams({id,view:'compare',camera,tab:'review'});
  if(sk)params.set('lang','sk');
  return 'asset.html?'+params;
}
export function viewsFor(model,asset,config){
  const builder=model.entry.export;
  const extras=Object.entries(config.families).filter(([prefix])=>
    model.id===prefix||model.id.startsWith(prefix+'.')).flatMap(([,modes])=>modes);
  const views=new Set(['model']);
  for(const key of [...extras,...config.builders[builder]??[],...model.views??[]]){
    if(!Object.hasOwn(modes,key))throw Error('Unknown Lab view '+key+' on '+model.id);
    if(['motion','rear','interior','details','interactions','variants','street'].includes(key)&&builder!=='vehicle')continue;
    if(key==='interior'&&['handcart','wagon','roadster','trailer','gig','timber','market','carriage','jawa','z25'].includes(model.entry.key))continue;
    if(key==='street'&&['c734','rto','tr14','s1203'].includes(model.entry.key))continue;
    if(['sphere','block'].includes(key)&&!['finishMaps','makeTile','surface','civicTile'].includes(builder))continue;
    if(['trunk','crown'].includes(key)&&builder!=='buildTree')continue;
    if(key==='face'&&builder!=='cast')continue;
    if(key!=='compare')views.add(key);
  }
  if(asset.cameras.some(c=>c.url))views.add('compare');
  return [...views];
}

// Keep the routing policy independent of WebGL. This also drives the built
// catalogue audit and the links inside the specialist studios.
export const zborovBuilder='buildZborovLandmarks';
export const heritageBuilder='buildZborovHeritageModel';
export const nativeBuilders=[
  'vehicle','buildTree','buildPatch','buildHouse','createAsset','buildFront',
  'finishMaps','makeTile','civicTile','surface','gardenShrub','cast',
  zborovBuilder,heritageBuilder,'hen','person','gateway','buildEdge','frame'
];
export const supports=({entry})=>!!entry.module||nativeBuilders.includes(entry.export);

export function studyRoute(model,asset){
  if(model.entry.export==='studies'&&asset.lab)
    return asset.lab.split('/')[0]+'/'+model.entry.key+'/body';
  return asset.lab;
}
export function viewerKind(model,asset){
  if(supports(model))return 'native';
  const route=studyRoute(model,asset);
  return route&&/^(?:world\/\?asset|[a-z0-9-]+\.html)#/.test(route)?'study':'record';
}
export function landmarkRows(assets){
  return assets.filter(a=>a.kind==='Landmarks').map(a=>{
    const scope=a.dir.match(/^places\/sk\/localities\/([^/]+)\//)?.[1];
    return {category:'landmarks',title:a.title,detail:[a.sk,a.era].filter(Boolean).join(' · '),
      studyKey:a.era==='1955'?undefined:a.key,year:a.era,group:'Landmarks',key:a.id,scope:{id:scope?'sk.'+scope:a.location,name:a.location},
      symbol:'yard',aliases:[a.id,...a.aliases??[],a.key,a.lab].join(' '),
      href:'asset.html?id='+encodeURIComponent(a.id),photos:a.photos[0]>0,
      fit:a.cameras.some(c=>c.url)?'Fitted':undefined,
      cycles:a.cameras.some(c=>c.outputs.some(o=>o.renderer==='cycles'))};
  });
}

// Keep the stable object IDs and catalogue grouping for downstream consumers.
export const libraryKind=asset=>asset.id.startsWith('object.vehicle.')?'Vehicles':asset.kind;
