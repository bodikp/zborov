// Rebuild the district comparison from inventory IDs. No network or pixels.
import {pathToFileURL} from 'node:url';
import {districtPhotos} from '../places/sk/districts/bardejov/inventory.mjs';
import transfer from '../places/sk/districts/bardejov/evidence/bardejov-district/transfer.json' with {type:'json'};
import {familyById} from '../assets/architecture/catalog.js';
import {resolveHouse} from '../assets/architecture/resolve.js';
import {construction} from '../assets/architecture/batch.js';
import {buildHouse} from '../assets/architecture/house.js';

export function survey(){
  const {rows}=districtPhotos();
  const reserved=new Set(transfer.reserved);
  const development=rows.filter(r=>!reserved.has(r.collection));
  const validation=rows.filter(r=>reserved.has(r.collection));
  const count=set=>({photos:set.length,villages:new Set(set.map(r=>r.collection)).size,
    groups:new Set(set.map(r=>[r.collection,r.credit,r.date].join('/'))).size});
  const tags=[...new Set(development.flatMap(r=>r.tags))].sort();
  const index=tags.map(tag=>{
    const tagged=development.filter(r=>r.tags.includes(tag));
    const form=count(tagged.filter(r=>r.review.use==='Form'));
    return {tag,...count(tagged),form:form.photos,formVillages:form.villages};
  });
  return {development,validation,index,total:count(rows),basis:count(development)};
}

// Run even a partial fit through the real builder. Only the listed fields
// are being tested. Do not synthesize a house for Unknown or Family.
export function exercise(item){
  if(!item.values)return;
  const {template,year}=transfer;
  const {width,depth}=familyById.get(template);
  const changes=[{from:year,source:item.id,values:item.values}];
  const house=resolveHouse({template,width,depth},{year,id:'transfer/'+item.id,changes});
  const result=buildHouse(construction(),house);
  return {house,result};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {total,basis,index,validation}=survey();
  console.log('All district photographs',total,'Development',basis);
  console.log('Groups use village, credit and recorded date. Counts overlap across tags.');
  console.table(index);
  console.table(transfer.tests.map(item=>{
    const {collection,credit}=validation.find(r=>r.id===item.id);
    const built=exercise(item);
    return {village:collection,credit,id:item.id,result:item.outcome,
      frontWindows:built?.result.openings.length,loftOpenings:built?.result.ends[0].holes.length};
  }));
}
