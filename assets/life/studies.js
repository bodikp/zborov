// Lens and focus are independent of the current pose. Coordinates in metres.
// A view stores its label, eye and target in the scene's own frame.
export const scenes={
 1950:['Harvest yard',[.35,1.30,4.25],[0,.86,.07]],
 2026:['Café terrace',[-.12,1.16,3.03],[0,.81,0]],
}
export const studies={
 farmer:{
  title:'Farmer',year:1950,aliases:'gazda farmár hrable hay rake man',
  action:'Raking hay',frames:129,fps:27,
  source:'Rocketbox · Male Adult 14. Adapted CMU 80_34 leaf raking. Local workwear and the effort of moving hay remain unverified.',
  views:{
   body:['Full figure',[1.46,1.29,3.54],[-.01,.85,.55]],
   side:['Side',[-2.51,1.12,3.1],[-.04,.84,.53]],
   portrait:['Portrait',[.12,1.36,1.16],[-.32,1.55,.36]],
   clothes:['Clothing',[.52,1.08,1.98],[-.42,1.03,.27]],
   hands:['Grip',[.24,1.03,1.35],[-.28,1.14,.54]],
   reverse:['Palm side',[.85,1.33,.41],[-.19,1.26,.615]],
   contact:['Rake teeth',[-.53,.32,.66],[.42,.12,.85]],
   feet:['Boots',[-1.11,.26,.98],[-.51,.15,.13]],
   back:['Back',[-2.65,1.34,-2.25],[-.34,.83,.25]],
  },
 },
 hen:{
  title:'Hen',year:1950,aliases:'sliepka chicken peck bird brown animal',
  action:'Pecking grain',frames:114,fps:30,
  source:'Rocketbox · Brown Chicken 01. Hand-animated pecks. No independent footage or evidence of the local breed.',
  views:{
   body:['Full bird',[1.41,.31,.94],[1.23,.20,.16]],
   side:['Side',[1.70,.21,.81],[1.23,.20,.16]],
   portrait:['Head',[.75,.35,.49],[1.12,.34,.23]],
   clothes:['Plumage',[1.54,.26,.62],[1.26,.22,.15]],
   contact:['Beak & grain',[1.23,.065,.56],[1.05,.073,.28]],
   feet:['Feet',[1.47,.085,.41],[1.24,.06,.16]],
   back:['Back',[1.94,.34,-.27],[1.25,.2,.16]],
  },
 },
 guest:{
  title:'Café guest',year:2026,aliases:'woman conversation kaviareň hostka seated',
  action:'Table conversation',frames:484,fps:30,
  source:'Rocketbox · Female Adult 05 and a seated gesture clip. Local facial animation. The outfit and exchange are illustrative.',
  views:{
   body:['Full figure',[.78,1.06,2.08],[-.56,.71,0]],
   side:['Side',[-.66,.80,2.46],[-.58,.71,0]],
   portrait:['Portrait',[.08,1.18,.69],[-.70,1.23,0]],
   clothes:['Clothing',[.48,1.03,1.12],[-.68,.86,0]],
   hands:['Hands',[-.13,.99,.81],[-.57,.87,.01]],
   exchange:['Both guests',[0,1.25,2.13],[0,1.06,.035]],
   reverse:['Far arm',[-.31,1.02,-.90],[-.57,.87,0]],
   contact:['Seat',[-.86,.52,.99],[-.75,.53,.04]],
   feet:['Shoes',[-.19,.18,.88],[-.39,.16,0]],
   back:['Back',[-3,.96,-1.06],[-.77,.73,0]],
  },
 },
}
export const seconds=id=>studies[id].frames/studies[id].fps
export function readStudy(hash){
 const [date,key,view,raw,layer]=hash.replace(/^#/,'').split('/')
 const year=date==='1950'?1950:2026
 const id=Object.hasOwn(studies,key)&&studies[key].year===year?key:''
 if(!id)return {year,id}
 const {views,frames}=studies[id]
 const frame=/^\d+$/.test(raw)?Math.min(frames-1,Number(raw)):null
 return {year,id,view:Object.hasOwn(views,view)?view:'body',frame,solo:layer==='solo'}
}
