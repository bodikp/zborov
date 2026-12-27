// Preserve the source and date of an override. A GUI change is temporary
// unless the caller supplies a dated local observation.
export function houseInput(registry,instance,{id,year,source,from=year,to}){
  const {asset,parameters}=registry.resolve(instance);
  const model=registry.get(asset);
  if(model.entry.export!=='buildHouse') throw Error('Not a regional house '+asset);
  const {width,depth,...parts}=parameters, values={};
  for(const [name,value] of Object.entries(parts)){
    if(value===model.parameters[name].default) continue;
    values[name]=name==='roof'?{material:registry.get(value).entry.key}:
      name==='wall'?registry.get(value).entry.key:value;
  }
  if(Object.keys(values).length && !source) throw Error('A change needs a source');
  const changes=Object.keys(values).length?[{source,from,to,values}]:[];
  return [{template:model.entry.key,width,depth},{id,year,changes}];
}

export function roomChildren(room,objectId){
  return room.items.map(item=>{
    const {instance:id,asset,attachment,config}=item.userData;
    return {id,asset:objectId(asset),parameters:config,...(attachment.on?{on:attachment.on}:{}),
      transform:{position:item.position.toArray(),yaw:item.rotation.y*180/Math.PI}};
  });
}
