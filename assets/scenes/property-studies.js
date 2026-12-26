// Explicit demonstrations. No locations, inferred parcel boundaries or
// sampling weights. The production viewer can place the same property alone.
import {buildProperty,patch} from './property.js';
import {construction} from '../architecture/batch.js';
import {frame} from '../architecture/components.js';
import {contextHouse} from './survey.js';
import {gardenTree} from '../vegetation/study-tree.js';

export const examples={
  cottage:{family:'end',pattern:'timber',plant:'bank',tracks:true,tree:'pear',
    values:{base:.55,bays:3,clip:.24,transom:true,canopy:true},
    finishes:{wall:'roughcast',roof:'standing',frame:'white',plinth:'stone',paving:'slab',metal:'enamel'},
    serviceFinishes:{wall:'skim',roof:'pressed'}},
  range:{family:'eaves',pattern:'wire',plant:'loose',service:'barn',tree:'cherry',drainage:'ditch',
    values:{join:false,dormers:2},finishes:{roof:'clay',wall:'aged',frame:'oak',paving:'gravel',metal:'zinc',ground:'meadow'}},
  villa:{family:'hip',pattern:'iron',plant:'round',mechanism:'slide',drainage:'channel',
    values:{levels:2,bays:3,balcony:true,blinds:false,base:.69},
    finishes:{wall:'skim',roof:'concreteTile',plinth:'mosaic',paving:'pavers',frame:'graphite'}},
  returnWing:{family:'wing',pattern:'steel',plant:'hedge',drainage:'ditch',tree:'apple',setback:6,
    values:{cap:'gable',offset:-.06,wing:1.78,canopy:true,dormers:0},
    finishes:{wall:'render',roof:'ribbed',plinth:'concrete',paving:'concrete',frame:'painted',metal:'weathered'}},
  courtHouse:{family:'eaves',pattern:'masonry',plant:'spread',drainage:'channel',attached:true,
    values:{join:true,canopy:true,dormers:2},finishes:{wall:'skim',roof:'pressed',plinth:'stone',paving:'pavers'},
    serviceFinishes:{wall:'render',roof:'pressed'}},
  pairHouse:{family:'end',pattern:'slat',plant:'screen',doors:2,mechanism:'slide',
    values:{loftFinish:'boards',loft:'twin',bays:2,spacing:'close',clip:0,levels:2},
    finishes:{roof:'clay',plinth:'ceramic',paving:'grid',wall:'render',frame:'oak'},
    serviceFinishes:{wall:'brick',roof:'standing'}}
};
function view(site,label,eye,target,fov=42){return {site,label,eye,target,fov}}
export const studies={
  property:view('cottage','At the gate',[8.2,2.02,22.5],[.64,2.93,6.92],39),
  track:view('cottage','Wheel tracks',[-10.8,1.62,17.4],[-5.86,1.1,10.7],43),
  landing:view('cottage','Garden path',[8.15,1.77,9.1],[5.15,1.27,1.65],45),
  plot:view('cottage','From above',[-10,22,26],[0,0,2],51),
  longHouse:view('range','Along the eaves',[9.9,2.18,20],[0,2.38,5],40),
  barn:view('range','Timber barn',[-7.8,1.85,8.3],[-12,1.93,-2],42),
  hipRoof:view('villa','Upper floor',[-10,2.51,23],[0,3.58,5.2],38),
  crossRoof:view('returnWing','Cross wing',[11.2,2.1,22],[.5,2.54,5.8],38),
  culvert:view('returnWing','Ditch crossing',[3.51,1.49,13.86],[9,.13,12],43),
  sideGarage:view('courtHouse','Garage court',[-3.68,2.36,8.73],[-7.3,1.76,3.62],51),
  garagePair:view('pairHouse','Double garage',[-5.98,2.46,6.39],[-8.7,1.51,-4.62],43),
  upperEnd:view('pairHouse','Boarded loft',[9,2.22,23.6],[.6,3.88,6.3],44)
};
export function assemble(site,library,changes={},context=true){
  if(!Object.hasOwn(examples,site))throw RangeError('Unknown property');
  const recipe=examples[site];
  const result=buildProperty({...recipe,...changes,id:'property/'+site,
    finishes:{...recipe.finishes,...changes.finishes}},library);
  if(!context)return result;
  const {group,info:{plot:{width:w,roadZ:z,gateZ:g,home:h,drainage}}}=result;
  const batch=construction(),t=frame(batch);
  // Undulating distant meadows avoid an exposed tile plane at the horizon.
  // Deliberately independent of any real valley or neighbouring addresses.
  const climb=u=>Math.max(0,Math.abs(u)-40)*.049;
  const field=(u,v)=>{
    const d=Math.max(0,Math.hypot(u,Math.max(0,Math.abs(v)-22))-41);
    // The road climbs the same hill as its shoulder. Fade in the
    // transverse slope away from the carriageway to avoid a vertical cut.
    const t=Math.min(1,Math.max(0,(Math.abs(v-z-2.85)-5)/29));
    const valley=t*t*(3-2*t);
    const channel=drainage==='ditch'&&Math.abs(v-(g+z)/2)<3.5&&Math.abs(u)<w/2+2.5;
    return [u,(channel?-.66:-.14)+climb(u)+d*valley*(.134+.042*Math.cos(u*.071+v*.03)+.038*Math.sin(v*.13)),v];
  };
  const shade=([u,,v])=>.41+.54*patch(u*.14,v*.14)+.27*patch(u*.47,v*.47,2);
  for(let u=-130;u<130;u+=2)for(let v=-130;v<130;v+=2){
    const q=[field(u,v),field(u,v+2),field(u+2,v+2),field(u+2,v)];
    t.quad('plain',0x6d8543,...q,q.map(shade));
  }
  for(const s of [-1,1]){
    const road=(u,v)=>[s*u,climb(u)-.08,z+v];
    for(const [a,b] of [[w/2,40],[40,130]]){
      const q=[road(a,0),road(a,5.7),road(b,5.7),road(b,0)];
      t.quad(h.palette.road.key,h.palette.road.color,...(s<0?q.reverse():q));
    }
    const near=t.at(s*(w/2+22),0,0);
    contextHouse(near.at(-13*s,0,1.2),11.2,9.3,s>0?3.44:5.9,s>0?0xead7bf:0xdfb48c,
      s>0?'ribbed':'clay',s>0?0x867970:0x984c35);
    group.add(gardenTree('hornbeam',1+s,s*(w/2+2.36),g-3.67,8.45));
  }
  batch.finish(group,library,{label:'Surroundings'});
  return result;
}
