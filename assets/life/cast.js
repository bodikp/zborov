// One public asset per body or species. IDs also name the corresponding skin groups.
const hair = {
  short04:'Side part', short02:'Short crop', short03:'Fringe', afro01:'Curls',
  bob01:'Bob', braid01:'Braid', ponytail01:'Ponytail',
};
const outfits = {
  male_casualsuit05:'Field jacket', male_casualsuit03:'Striped shirt', male_worksuit01:'Overalls',
  male_elegantsuit01:'Suit & tie', female_elegantsuit01:'Blouse & skirt',
  female_casualsuit01:'T-shirt & jeans', male_casualsuit01:'Shirt & jeans', male_casualsuit02:'Long-sleeve tee',
};
const choices = (labels, keys) => Object.fromEntries(keys.map(key=>[key,labels[key]]));
const actions = names=>Object.fromEntries(names.map(n=>[n.toLowerCase(),n]));

function person(id,sk,en,height,styles,clothes) {
  return {id,sk,en,height,person:true,parameters:{
    face:{classic:'Classic',angular:'Angular',round:'Round'},
    hair:choices(hair,styles),
    shade:{natural:'Natural',chestnut:'Chestnut',dark:'Espresso',flax:'Honey'},
    outfit:choices(outfits,clothes),
    action:actions(['Walk','Wave','Laugh','Stretch']),
  }};
}
function animal(id,sk,en,height,length,action) {
  return {id,sk,en,height,length,parameters:{action:actions(['Watch','Walk',action])}};
}
export const cast=[
  {id:'people',label:'People',type:'Person',
    views:[['body','Full body','rotate'],['face','Face','search'],['detail','Clothing'],['side','Profile']],
    entries:[
      person('man','Muž','Man',1.75,['short04','short02','afro01'],['male_casualsuit05','male_casualsuit03','male_worksuit01','male_elegantsuit01']),
      person('woman','Žena','Woman',1.604,['ponytail01','bob01','braid01','short03'],['female_elegantsuit01','female_casualsuit01','male_casualsuit01']),
      person('child','Dieťa','Child',1.37,['short02','short04','bob01','ponytail01'],['male_casualsuit01','male_casualsuit02','male_worksuit01','male_casualsuit03']),
    ]},
  {id:'animals',label:'Animals',type:'Animal',
    views:[['body','Full body','rotate'],['face','Head','search'],['side','Profile'],['front','Front']],
    entries:[
      animal('dog','Pes','Beagle · Dog',.61,.77,'Sniff'),
      animal('cow','Krava','Dairy cow',1.45,2.36,'Graze'),
      animal('horse','Kôň','Bay horse',2.04,3.05,'Graze'),
    ]},
];
for(const family of cast)for(const entry of family.entries){
  entry.aliases=[entry.id,...Object.values(entry.parameters).flatMap(o=>Object.values(o))].join(' ');
}
export function readCast(entry, values=[]) {
  return Object.fromEntries(Object.entries(entry.parameters).map(([key, options],i)=>
    [key, Object.hasOwn(options,values[i]) ? values[i] : Object.keys(options)[0]]));
}
export function castPath(entry,options){
  const values=Object.keys(entry.parameters).map(k=>options[k]);
  while(values.length && values.at(-1)===Object.values(readCast(entry))[values.length-1]) values.pop();
  return values.length?'/'+values.join('/'):'';
}
