// Only built-in modes can be enabled by a record. Mode names never become
// module names, URLs, selectors or HTML. The model view is always present.
export const modes={
  model:['Model','Model'],front:['Front','Spredu'],side:['Profile','Zboku'],top:['Above','Zhora'],
  face:['Head','Hlava'],crown:['Crown','Koruna'],trunk:['Trunk','Kmeň'],
  sphere:['Sphere','Guľa'],block:['Block','Kocka'],compare:['Photo comparison','Porovnanie s fotografiou']
};
export function viewsFor(model,asset,config){
  const builder=model.entry.export;
  const extras=Object.entries(config.families).filter(([prefix])=>
    model.id===prefix||model.id.startsWith(prefix+'.')).flatMap(([,modes])=>modes);
  const views=new Set(['model']);
  for(const key of [...extras,...config.builders[builder]??[],...model.views??[]]){
    if(!Object.hasOwn(modes,key))throw Error('Unknown Lab view '+key+' on '+model.id);
    if(['sphere','block'].includes(key)&&!['finishMaps','makeTile','surface','civicTile'].includes(builder))continue;
    if(['trunk','crown'].includes(key)&&builder!=='buildTree')continue;
    if(key==='face'&&builder!=='cast')continue;
    if(key!=='compare')views.add(key);
  }
  if(asset.cameras.some(c=>c.url))views.add('compare');
  return [...views];
}
