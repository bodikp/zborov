import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {relative,join,dirname} from 'node:path';
import {Group} from 'three';
import {records,worldParts,entryFile} from './reconstruction.mjs';
import {reviewData} from './review-summary.mjs';
import {catalogue} from '../packages/catalogue/usage.js';
import {roomChildren} from '../packages/catalogue/bindings.js';
import {createRegistry} from '../packages/catalogue/registry.js';
import {roomStudy} from '../assets/household/households.js';
import {createAsset,defaults,disposeAsset} from '../assets/household/catalog.js';
import {makeTile} from '../assets/materials/tile.js';
import {architecture} from '../assets/materials/architecture.js';
import {civicFinishes} from '../assets/materials/civic.js';
import {construction} from '../assets/architecture/batch.js';
import {buildHouse} from '../assets/architecture/house.js';
import {resolveHouse} from '../assets/architecture/resolve.js';
import {buildFront} from '../assets/architecture/townhouse.js';
import {studies,buildZborovHeritageStudy} from '../assets/scenes/heritage.js';
import {compose} from '../assets/scenes/kosice.js';
import {extensionScene} from '../assets/scenes/kosice-hlavna.js';
import {compose as dlhaLukaScene} from '../assets/scenes/dlha-luka.js';
import {compose as bardejovScene} from '../assets/scenes/bardejov.js';
import {compose as presovScene} from '../assets/scenes/presov.js';
import {cathedralViews} from '../places/sk/localities/kosice/register.mjs';
import {examples,assemble} from '../assets/scenes/property-studies.js';
import {specimen,sizes} from '../assets/vegetation/catalog.js';
import {scenes,landscape} from '../assets/scenes/landscapes.js';
import {covers,grasses} from '../assets/ground/catalog.js';
import {streetSurface} from '../assets/scenes/street-surface.js';
import {assemble as survey} from '../assets/scenes/survey.js';
import {streetStudies,streetLayout} from '../assets/scenes/streets.js';
import {farmStudies} from '../assets/scenes/farm-plots.js';
import {buildFarm} from '../assets/scenes/farm.js';

const read=path=>readFileSync(path,'utf8');
export async function buildCatalogue(regional, index=reviewData({drafts:true})) {
  const info=new Map(index.assets.map(a=>[a.id,a]));
  const assets=records('asset'), sceneList=records('scene'), contexts=[],parts={},uses=[];
  const models=[...assets.values()].map(({record:a,folder})=>{
    const {id,aliases,entry:{key,year,export:builder},parameters,presets,presetLabels,children}=a;
    const {scope,era}=info.get(id);
    const module=relative('.',entryFile({record:a,folder})).replaceAll('\\','/');
    const civic=a.kind==='landmark' && /^build[A-Z]/.test(builder) && /^assets\/architecture\/[a-z0-9-]+\.js$/.test(module);
    return {id,aliases,views:a.views,entry:{key,year,export:builder,...(civic?{module}:{})},parameters,presets,presetLabels,children,scope,era};
  });
  const api=createRegistry(models);
  const selectors=new Map();
  for(const {entry,id} of models){
    if(!entry.key)continue;
    const selector=entry.export+'/'+entry.key;
    if(selectors.has(selector)) {
      // Several historic states share one renderer selector.
      assert(id.startsWith('landmark.'),selector);
      selectors.set(selector,null);
    }else selectors.set(selector,id);
  }
  function select(builder,key){
    const id=selectors.get(builder+'/'+key);
    assert(id,'No unique model for '+builder+'/'+key);
    return id;
  }
  const parentScene=key=>'scene:'+key;
  for(const [key,{folder,record:s}] of sceneList) {
    const parent=parentScene(key);
    const primary=s.instances.length===1?assets.get(s.instances[0].asset).record:null;
    const useModel=primary?.kind==='landmark';
    contexts.push({id:parent,dir:relative('.',folder),href:s.lab?.href??(useModel?primary.lab:undefined),
      title:s.lab?.title});
    for(const {asset,id,preset,parameters,transform,assembly} of s.instances)
      uses.push({parent,asset,id,preset,parameters,transform,assembly,role:'scene'});
  }
  for(const [key,{folder,record:w}] of records('world')){
    const id='world:'+key;
    contexts.push({id,dir:relative('.',folder)});
    for(const part of worldParts({folder,record:w}))
      for(const i of part.instances)uses.push({...i,parent:id,id:part.id+'/'+i.id,role:'placement'});
  }

  // Read actual batch names after the builders have culled empty faces.
  function surfaces(parent,group,slot) {
    const finishes=new Set(),byPart=new Map();
    group.traverse(o=>{
      if(!o.isMesh)return;
      const name=o.name.split(' · ').at(-1);
      const asset=selectors.get('finishMaps/'+name)??selectors.get('civicTile/'+name);
      if(asset)finishes.add(asset);
      if(parent.startsWith('scene:')||parent.startsWith('world:'))return; // Parcel IDs belong to instances, not model parts.
      // Integral parts are triangle ranges in shared batches. Count the
      // material once for this model and retain the finer selection here.
      for(const {id} of o.geometry.userData.parts??[]){
        assert(id.startsWith(parent+'.'),id+' outside '+parent);
        if(!byPart.has(id))byPart.set(id,{materials:new Set(),basic:new Set()});
        const part=byPart.get(id);
        if(asset)part.materials.add(asset);
        else part.basic.add(name);
      }
    });
    for(const asset of finishes)uses.push({parent,asset,role:'surface',slot});
    if(byPart.size)(parts[parent]??={}).components=[...byPart.keys()].sort().map(id=>
      ({id,materials:[...byPart.get(id).materials].sort(),basic:[...byPart.get(id).basic].sort(),views:[]}));
  }
  function batch(parent,build){
    const b=construction(),group=new Group();
    build(b);b.finish(group,null);surfaces(parent,group);disposeAsset(group);
  }
  function tile(parent,key){
    // exterior() also supplies five private patterns with no standalone selector.
    if(selectors.has('makeTile/'+key))uses.push({parent,asset:select('makeTile',key),role:'tile'});
    else {
      assert.equal(makeTile(key,{n:128}).id,key);
      (parts[parent]??={}).pattern=key;
    }
  }
  for(const [key,p] of Object.entries(architecture))tile(select('finishMaps',key),p.id);
  for(const [key,p] of Object.entries(civicFinishes))tile(select('civicTile',key),p.base);
  for(const {id,mix} of covers){
    for(const i of new Set(mix))
      uses.push({parent:select('buildPatch',id),asset:select('buildPatch',grasses[i].id),
        role:'mix',weight:mix.filter(j=>j===i).length/mix.length});
  }
  for(const {entry,id} of models){
    const {key}=entry;
    if(entry.export==='buildHouse'){
      const {width,depth}=api.resolve({asset:id}).parameters;
      const house=resolveHouse({template:key,width,depth});
      if(house.parts.study)uses.push({parent:id,asset:'component.architecture.frame',role:'component'});
      batch(id,b=>buildHouse(b,house));
    }
    if(entry.export==='buildFront')batch(id,b=>buildFront(b,{type:key,line:[[0,0],[16,0]]}));
    if(entry.export!=='createAsset')continue;
    const palette='material.household.palette',names=new Set();
    for(let variant=0;variant<3;variant++){
      const root=createAsset(key,defaults(key,variant));
      root.traverse(o=>{if(o.material?.name)names.add(o.material.name)});
      disposeAsset(root);
    }
    const slots=api.parameters(palette).name.choices.filter(n=>names.has(n));
    if(slots.length)uses.push({parent:id,role:'palette',asset:palette,slots});
    if(!id.startsWith('building.'))continue;
    for(const style of [0,1]){
      const room=roomStudy(key,style);
      const children=roomChildren(room,k=>select('createAsset',k));
      // Each room layout has its own local support graph.
      createRegistry([ ...models.filter(a=>a.id!==id), {...api.get(id),children} ]);
      for(const child of children)uses.push({...child,parent:id,role:'room',style});
      disposeAsset(room.root);
    }
  }
  for(const s of studies){
    const g=buildZborovHeritageStudy(s,null);
    const parent=s.id==='rakoczi'?parentScene('sk.zborov.rakoczi@1910'):select('buildZborovHeritageModel',s.id);
    surfaces(parent,g);disposeAsset(g);
  }
  function streetPlacements(parent,make){
    const ids=new Set(uses.filter(r=>r.parent===parent).map(r=>r.id));
    function placed({id,builder,key,front,transform,variant,roofKey}){
      assert(id&&!ids.has(id),'Duplicate placement '+parent+'/'+id);
      ids.add(id);
      const asset=select(builder,key);
      if(front){
        const parameters=Object.fromEntries(Object.keys(api.parameters(asset)).map(k=>[k,front[k]??false]));
        const roof=select('finishMaps',front.sheet?'standing':'clay');
        uses.push({parent,asset,id,parameters,role:'placement',line:front.line,roof},
          {parent,id,asset:roof,role:'roof',building:asset});
      }else if(builder==='buildHouse'){
        const roof=roofKey&&select('finishMaps',roofKey);
        uses.push({parent,asset,id,transform,role:'placement',roof});
        if(roof)uses.push({parent,id,asset:roof,role:'roof',building:asset});
      }else if(builder==='buildTree'){
        uses.push({parent,asset,id,transform,role:'tree',preset:specimen(key,'small',variant).id});
      }else uses.push({parent,asset,id,transform,role:'shrub'});
    }
    const composition=make({materials:false,textured:false,placed});
    // Gate pairs and planting depend on the actual door and garage toes.
    // Read the finished plan, including rejections by the clearance pass.
    for(const {id,pattern,plan,planted} of composition.margins??[]){
      uses.push({parent,id:id+'.edge',asset:'infrastructure.gate.driveway',role:'placement',
        parameters:{pattern,mechanism:plan.mechanism}});
      for(const {id,form,width,depth,height} of planted)
        uses.push({parent,id,asset:select('gardenShrub',form),role:'garden',parameters:{width,depth,height}});
    }
    for(const {id,kind,asset:preset,x,y,z,turn,h,width} of composition.trees??[]){
      uses.push({parent,id,asset:select('buildTree',kind),preset,role:'tree',
        transform:{position:[x,y,z],yaw:turn,height:h,width}});
    }
    composition.group.traverse(({userData:{placement,assetId},position,quaternion})=>{
      if(placement&&assetId)uses.push({parent,id:placement,asset:assetId,role:'placement',
        transform:{position:position.toArray(),quaternion:quaternion.toArray()}});
    });
    for(const [slot,group] of Object.entries(composition.parts)) {
      const owner=group.userData.assetId;
      if(owner)assert(uses.some(u=>u.parent===parent && u.asset===owner),owner+' missing from '+parent);
      surfaces(owner??parent,group,owner?undefined:slot);
    }
    composition.dispose();
  }
  streetPlacements('world:sk.kosice@2026',compose);
  streetPlacements('world:sk.kosice@2026',extensionScene);
  streetPlacements('world:sk.presov@2026',options=>presovScene({...options,survey:true}));
  streetPlacements('world:sk.dlha-luka@2026',dlhaLukaScene);
  streetPlacements('world:sk.bardejov@2026',bardejovScene);
  for(const {id,assetId,partId,points} of cathedralViews()){
    const part=parts[assetId].components.find(p=>p.id===partId);
    assert(part,'Missing model part for '+id+' · '+partId);
    part.views.push({id,fitted:!!points,href:'landmarks.html?town=kosice#'+id});
  }
  const gables=parentScene('sk.bardejov-district.street-gables@2026');
  for(const site of ['end','row','eaves','hip','projection','upper','snp','street','bridge']){
    const {group}=survey(site,null);
    surfaces(gables,group,site);
    disposeAsset(group);
  }
  for(const form of ['hedge','bank','screen']){
    const asset=select('gardenShrub',form);
    parts[asset]={implementations:['gardenShrub','shrub']};
    uses.push({parent:gables,asset,role:'shrub',slot:'shrub'});
  }

  const plots=parentScene('sk.bardejov-district.residential-plots@2026');
  for(const site of Object.keys(examples)){
    const {group,info:{plot,plants,trees}}=assemble(site,null,{},false);
    for(const home of [plot.home,plot.aux]){
      const i=uses.find(r=>r.parent===plots&&r.id===home.id);
      assert.equal(i.asset,select('buildHouse',home.template));
      for(const [slot,{key}] of Object.entries(home.palette))
        uses.push({parent:plots,id:home.id,asset:select('finishMaps',key),role:'palette',slot});
    }
    for(const {id,form,width,depth,height} of plants)
      uses.push({parent:plots,id,asset:select('gardenShrub',form),role:'garden',parameters:{width,depth,height}});
    for(const [kind,v,x,z,height] of trees)
      uses.push({parent:plots,id:site+'/'+kind,asset:select('buildTree',kind),preset:specimen(kind,'small',v).id,role:'tree',transform:{x,z,height}});
    surfaces(plots,group,site);
    disposeAsset(group);
  }
  for(const def of [...scenes,...streetStudies,...farmStudies]){
    const name=(def.street?'street-':'')+def.id;
    const key=[...sceneList].find(([,s])=>s.folder.endsWith(join('studies',name,'base')))?.[0] ??
      (def.id==='bays'?'examples.construction-bays@base':'examples.farmstead@'+def.year);
    const parent=parentScene(key);
    const context=contexts.find(c=>c.id===parent);
    context.title??={en:def.en,sk:def.sk};
    context.href??='#scenes/'+def.id+'/orbit';
    const counts=new Map();
    for(const {kind,form,variant} of landscape(def).entries){
      const preset=specimen(kind,sizes[form],variant).id;
      if(!counts.has(preset))counts.set(preset,{parent,asset:select('buildTree',kind),preset,role:'tree',count:0});
      counts.get(preset).count++;
    }
    uses.push(...counts.values());
    if(streetStudies.includes(def)){
      const street=new Group();
      await streetSurface(street,streetLayout(def),true);
      for(const mesh of street.children){
        const key=mesh.name.split(' · ').at(-1);
        if(!['water','seal'].includes(key))tile(parent,key);
      }
      disposeAsset(street);
    }
    if(!farmStudies.includes(def))continue;
    const root=new Group(),keys=new Set();
    await buildFarm(root,def,true);
    root.traverse(o=>{if(o.userData.finish)keys.add(o.userData.finish)});
    for(const key of keys)tile(parent,key);
    disposeAsset(root);
  }
  for(const [year,rows] of Object.entries(regional.placements))
    for(const {id,planting,yard=[]} of rows){
      const parent='world:sk.zborov@'+year;
      if(planting)uses.push({parent,asset:select('gardenShrub',planting),role:'shrub',id,slot:'shrub'});
      for(const [i,{form}] of yard.entries()){
        // Kitchen beds are drawn by kitchenRow, outside the gardenShrub catalogue.
        if(form==='kitchen')continue;
        uses.push({parent,asset:select('gardenShrub',form),role:'shrub',id,slot:'yard-'+i});
      }
    }
  for(const [parent,recipes] of Object.entries(regional.landmarkSurfaces))
    for(const recipe of recipes)uses.push({parent,role:'surface',...recipe});
  for(const [year,s] of Object.entries(regional.castle))parts['landmark.sk.zborov.makovica.'+year]=s;
  for(const [year,spans] of Object.entries(regional.crossings))for(const {id,parameters} of spans){
    const subject=models.find(m=>m.entry.export==='settlement'&&m.entry.key===id);
    const parent=subject?.id??'world:sk.zborov@'+year;
    uses.push({parent,id,asset:'infrastructure.bridge.span',role:'deck',parameters});
  }
  for(const [kind,count] of Object.entries(regional.crowns.street))
    uses.push({parent:'world:sk.zborov@2026',asset:select('buildTree',kind),role:'street',count,preset:specimen(kind,'small').id});
  for(const u of uses){
    assert(assets.has(u.parent)||contexts.some(c=>c.id===u.parent),'Unknown owner '+u.parent);
    if(u.parameters||u.preset)api.resolve(u);
  }
  const data={models,contexts,uses,parts,index};
  catalogue(data,regional);
  return data;
}

if(import.meta.main){
  const regional=JSON.parse(read(process.argv[2]??'dist/regional.json'));
  const data=await buildCatalogue(regional);
  const out=process.argv[3]??'dist/catalogue.json';
  writeFileSync(join(dirname(out),'reviews.json'),JSON.stringify(data.index));
  writeFileSync(out,JSON.stringify(data));
  console.log(data.models.length+' assets, '+data.contexts.length+' scenes and worlds, '+data.uses.length+' direct uses');
}
