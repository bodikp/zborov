import {Group} from 'three'
import {construction,toolsFor} from '../../assets/architecture/batch.js'
import {at} from './atlas.js'
import {dimensions,fitParish,parishDoors,recordParish} from './parishReconstruction.js'
import {parishFinish} from './parishFinish.js'
import {landmarkFinish,pigment,fixedDoors} from './landmarkFinish.js'
import {parish,edgePoint} from './precincts.js'
import {shell,places} from './insideVillage.js'
import {painter,tint} from './villageCraft.js'
const {PI,sin,cos}=Math,half=PI/2
// Study frames follow the painter except at St Anne, where +Z faces the street door.
export const landmarkIds=['manor','sophia','margaret','chapel']
export const frames=places.map(p=>p.slice())
frames[3][3]-=half

// Door pose belongs to the scene. Both poses use the same fitted leaves.
export function closedDoors(frame,index){
 return index===2?parishDoors(false):fixedDoors(frame,index)
}

export function parishGeometry(){
 const parts=[]
 assemble({year:2026,ids:['margaret','chapel']},part=>parts.push(part))
 return parts
}

export function buildZborovLandmarks(options){
 return assemble(options)
}

// Keep the historical village batches intact. In 2026 the parish buildings
// have independent frames, and the village owns the fence and the door pose.
function assemble({year,ids,village},record){
 if(year!==1955&&year!==2026)throw Error('Expected a Zborov landmark year of 1955 or 2026')
 const modern=year===2026,isolated=!village
 if(village&&ids)throw Error('The village requires the complete landmark set')
 if(ids)for(const id of ids)if(!landmarkIds.includes(id))throw Error('Unknown Zborov landmark '+id)
 const groups=isolated?landmarkIds.map(id=>!ids||ids.includes(id)?new Group():null):
  modern?[...village.groups.slice(0,2),new Group(),new Group()]:village.groups
 const bodies=[]
 const {maps={},solids=[]}=village??{}
 // One material history per building. Strengths are visual estimates,
 // separate from pigment and independent of temporary wetness.
 const profiles=modern?[
  {grain:.76,roll:.006,splash:.22,runoff:.13}, // S21–22
  {grain:.65,roll:.006,splash:.15,runoff:.09}, // R38, restored
  {grain:.91,shelteredGrain:.39,roll:.014,splash:.52,runoff:.29}, // M02–03
  {grain:.64,roll:.012,splash:.32,runoff:.18}, // M01, LM-ANNE-38
 ]:[
  {grain:1.23,roll:.009,splash:.52,runoff:.27}, // S01, approximate
  {grain:1.32,roll:.011,splash:.46,runoff:.24}, // R12–14, broken tower caps
  {grain:1,roll:.008,splash:.27,runoff:.12},
  {grain:1,roll:.008,splash:.27,runoff:.12},
 ]
 const coats=frames.map(([u,v,h],i)=>{
  const [x,z]=at(u,v)
  return {id:landmarkIds[i],origin:[x,h,z],sills:[],...profiles[i]}
 })
 let brush,B,R,Q,D,rot,finish,study,panes
 function start(i){
  panes=!modern&&i===0?construction():null
  const parish=modern&&i===2
  brush=painter(parish?{}:maps,groups[i],parish?bodies:solids,['Šerédy manor','St Sophia','St Margaret'][i])
  brush.trace(["50952056","50952090","51103422"][i])
  brush.coat(coats[i])
  finish=modern&&i<2?landmarkFinish(maps,groups[i],i,frames[i],solids,isolated,coats[i]):null
  ;({block:B,roof:R,face:Q,round:D,turned:rot}=brush)
  study=isolated&&modern&&i<2
  const [x,z,h,a]=frames[i]
  brush.frame(x,z,a,h)
  if(modern&&i===2){
   // M03 shows local darkening at the tower/nave return. No attribution
   // to a particular leak or species, and no transfer to the 1955 coat.
   coats[i].marks=[
    {source:'M03',point:brush.xyz(-4.25,2.89,-3.44),radius:2.81,height:5.8,amount:1.55},
    {source:'M03',point:brush.xyz(-4.25,1.86,-.59),radius:2.67,height:3.9,amount:.94},
   ]
  }
  if(modern)shell(brush,i,study,i===2?dimensions:undefined)
 }
 const lime=modern?0xf8f0de:0xe1d4b6, band=modern?0xd7c59c:0xcfbc95, dark=0x352c24,iron=0x232e32,lead=0x4e6667,window=0x243237
 function bay(x,y,z,w,h,a=0,arch=false,ped=false,door=false,grille=false,light=''){
   const {B,Q}=rot(x,z,a), foot=y-h/2, rad=arch?w/2:0, top=y+h/2-rad
   if(!door&&(!study||arch||z!==12.4))brush.sill(x,foot-.14,z,w+.42,a)
   if(study&&!door&&finish.casement(x,y,z,w,h,a,arch))return
   const stone=modern?0xe0ca99:0xcabc9e, inset=door?0x4d3021:grille?0x1e2929:window
   if(finish&&!door)finish.window(x,y,z,w,h,a,arch,ped,grille)
   const rect=(m,c,u,t,v,W,H,d)=>B(m,c,u,t,v,W,H,d)
   if(modern&&!door){B("metal",lead,0,foot-.085,.16,w+.47,.058,.39);for(let s of [-1,1]){B("wall",lime,s*(w/2+.145),(foot+top)/2,.166,.043,top-foot,.066);B("wall",lime,s*(w/2+.088),top-.043,.14,.24,.12,.22)}if(arch)B("wall",lime,0,top+rad+.096,.17,.18,.28,.134)}
   // A80 and S01 show a blind arch above paired tower lights. The
   // gallery arches beside it retain their separate full-height grilles.
   const tower=light==='paired',pale=light==='pale'
   const gallery=light==='gallery'
   const glazed=panes&&!door&&(!arch||tower||gallery)
   const glass=glazed?toolsFor(panes,B.point):null
   if(glazed){
    // A closed shadow box behind a single sheet, inside the stone surround.
    // The shell is solid. No view of an undocumented room or modern fit-out.
    const mid=(foot+top)/2,height=top-foot
    rect('plain',0x292522,0,mid,.013,w,height,.018)
    glass.pane('glazing',0x78919e,0,mid,.062,w-.10,height-.08,1,2)
    for(const sign of [-1,1])rect('oak',dark,0,mid+sign*(height/2-.036),.087,w,.072,.078)
    if(pale){
     // Only the pale lower field and dark head are legible in A80.
     // Leave the covering behind the sheet unspecified.
     rect('plain',0xc6baa5,0,mid-height*.085,.035,w-.10,height*.83,.012)
     rect('oak',dark,0,mid+height*.33,.098,w,.052,.045)
    }else if(tower){
     for(const sign of [-1,1])rect('oak',dark,sign*.195,mid,.087,.072,height,.078)
    }else if(!grille&&w>.9){
     rect('oak',dark,0,mid,.093,.063,height,.052)
    }
    if(!pale&&(!grille||tower)){
     const rows=height>1.8?4:2
     for(let j=1;j<rows;j++)rect('oak',dark,0,foot+j*height/rows,.098,w,.036,.042)
    }
   }else rect(door?'oak':'glass',inset,0,(foot+top)/2,.031,w,top-foot,.055)
   for(const s of [-1,1]){
    rect('wall',stone,s*(w/2+.077),(foot+top)/2,.079,.156,top-foot+.045,.18)
    rect('oak',dark,s*(w/2-.036),(foot+top)/2,.085,.074,top-foot,.065)
   }
   if(modern&&arch){
    for(let j=0;j<13;j++){
     let A=(j/13-.5)*PI+.009,U=((j+1)/13-.5)*PI-.009
     let v=(p,r)=>[Math.sin(p)*r,top+Math.cos(p)*r,.178]
     Q('wall',j===6?lime:j%2?band:stone,v(A,rad+.02),v(U,rad+.02),v(U,rad+.154),v(A,rad+.154))
    }
    for(let j=-2;j<=2;j++){
     const t=j*.53,dir=rad*.958
     Q('metal',dark,[-.015,top,.083],[.015,top,.083],[dir*sin(t)+.017,top+dir*cos(t),.083],[dir*sin(t)-.017,top+dir*cos(t),.083])
    }
   }
   if(modern&&w>.85&&!door){
    for(let s of [-1,1]){
     B('wall',band,s*w*.36,foot-.224,.092,.126,.168,.216)
     B('wall',lime,s*(w/2+.093),top-.18,.189,.21,.046,.048)
    }
   }
   if(arch){
    for(let j=0;j<16;j++){
      const p=(j/16-.5)*PI,q=((j+1)/16-.5)*PI
      let circ=(t,r,v)=>[r*sin(t),top+r*cos(t),v]
      if(gallery){
       // S01 and S02 show dark arched gallery openings with a visible
       // division at the spring line. Continue the closed glazing above it.
       Q('plain',0x292522,[0,top,.022],circ(q,rad,.022),circ(p,rad,.022),circ(p,rad,.022))
       const r=rad-.05
       glass.quad('glazing',0x78919e,[0,top,.062],circ(q,r,.062),circ(p,r,.062),circ(p,r,.062),1,null,undefined,2)
       Q('oak',dark,circ(p,r,.099),circ(q,r,.099),circ(q,rad,.099),circ(p,rad,.099))
      }else Q(tower?'wall':'plain',tower?lime:inset,[-.0001,top,.064],[.0001,top,.064],circ(q,rad,.064),circ(p,rad,.064))
      Q('wall',stone,circ(p,rad,.16),circ(q,rad,.16),circ(q,rad+.16,.16),circ(p,rad+.16,.16))
      Q('wall',tint(stone,.57),circ(p,rad,.04),circ(q,rad,.04),circ(q,rad,.16),circ(p,rad,.16))
    }
   }else rect('wall',stone,0,top+.078,.09,w+.34,.16,.21)
   if(ped){
    let b=top+rad+.16
    rect('wall',band,0,b,.11,w+.52,.105,.25)
    Q('wall',stone,[-w*.74,b,.16],[w*.74,b,.16],[.001,b+.52,.16],[-.001,b+.52,.16])
    Q('wall',lime,[-w*.5,b+.05,.17],[w*.5,b+.05,.17],[.001,b+.35,.17],[-.001,b+.35,.17])
   }
   if(!door){
    rect('wall',stone,0,foot-.07,.13,w+.42,.14,.33)
    if((grille&&!tower)||(!glazed&&w>1.18)){
     let n=grille?8:2
     for(let j=1;j<n;j++){
      let u=(j/n-.5)*w,l=top-foot+Math.sqrt(Math.max(0,rad*rad-u*u))
      rect('oak',j===n/2?dark:iron,u,foot+l/2,.093,j===n/2?.076:.026,l,.052)
     }
     for(let j=1;j<=(grille?6:2);j++)rect('oak',dark,0,foot+j*(top-foot)/(grille?6.5:2.7),.095,w,.036,.055)
    }
   }else{
    rect('oak',dark,0,y,.085,.055,h,.06)
    for(let d of [-.28,.28])rect('oak',0x725139,d*w,y,.09,w*.39,h*.81,.048)
    rect('metal',0x907442,.12,y,.15,.14,.075,.12)
   }
 }
 function spire(x,z,y,h=.95){
   D('plain',iron,x,z,y,.042,.026,h,8)
   D('metal',0xc69a54,x,z,y+h*.36,.055,.145,.108);D('metal',0xc69a54,x,z,y+h*.36+.108,.145,.034,.13)
   B('plain',iron,x,y+h*.83,z,.49,.04,.04)
 }
 function cornice(x,z,y,w,d,c=band){
  B('wall',c,x,y,z,w+.21,.155,d+.21)
  B('wall',tint(c,.74),x,y+.109,z,w+.32,.068,d+.32)
 }
 function disk(x,y,z,a,radius,col){
  const {Q}=rot(x,z,a)
  for(let j=0;j<24;j++){
   const p=j*PI/12,q=(j+1)*PI/12
   Q('plain',col,[radius*cos(p),y+radius*sin(p),.005],[radius*cos(q),y+radius*sin(q),.005],[0,y,.005],[0,y,.005])
  }
 }
 function dormer(x,y,z,w,side=false){
  B('wall',lime,x,y,z,side?2:w,1.32,side?w:2)
  B('oak',dark,x+(side?-1:0),y,z+(side?0:1),side?.09:w*.75,1.13,side?w*.75:.09)
  for(let i of [-.25,0,.25])B('plain',0x435052,x+(side?-1.06:i*w),y,z+(side?i*w:1.06),side?.04:w*.18,.96,side?w*.18:.04)
  R('metal',modern?0x9a492c:0x4a4948,x,y+.7,z,side?2.4:w+.5,side?w+.5:2.4,.54,side?2:.04,side?.04:2)
 }

 const copper=modern?0x647274:0x647778
 if(groups[0])buildSeredyManor()
 if(groups[1])buildStSophiaChurch()
 if(groups[2])buildStMargaretChurch()
 const chapel=isolated||modern?groups[3]:groups[2]
 if(chapel)buildStAnneChapel()
 if(modern){
  for(const g of new Set([groups[2],chapel]))g?.children.forEach(pigment)
  if(groups[2])parishFinish({},groups[2],2,frames[2],bodies,coats[2],dimensions)
  if(chapel)parishFinish(maps,chapel,3,frames[3],solids,coats[3])
  fitParish(groups[2],chapel,bodies,solids,record)
  if(record)parishDoors(false,record)
  if(village){
   buildParishFence()
   const doors=parishDoors(true)
   village.groups[2].add(groups[2],chapel,doors)
   village.parish={church:groups[2],chapel,doors}
   if(maps.recordFace){
    recordParish(groups[2],maps.recordFace)
    recordParish(doors,maps.recordFace)
   }
  }
 }
 return groups

 function buildSeredyManor(){
  start(0)
  const stone=modern?0xe8e3d8:0xe9e0ce,roof=modern?0xa85432:0x77756a,roofing=modern?'tile':'metal',e=modern?9.45:9.05,peak=modern?19.7:20.25
  if(!modern)B('wall',stone,0,(e-.9)/2,0,18,e+.9,18,0,true,.58,[0,1,2,3])
  B('wall',stone,-1.02,(e-.92)/2,10.66,6.24,e+.92,3.48,0,true,.64,[0,1])
  const ht=modern?12.3:11.85
  B('wall',stone,-6.5,(ht-.9)/2,10.47,5,ht+.9,3.86,0,true,.61,[0,3])
  if(!modern)for(let [x,z,w,d]of [[0,0,18,18],[-1.04,10.66,6.25,3.48],[-6.5,10.47,5,3.86]])cornice(x,z,4.85,w,d,0xe5ddc5)
  cornice(0,0,e-.18,18,18,stone)
  const shoulder=study?5.75:3.86
  R(roofing,roof,0,e,0,19.45,19.45,peak-e-(study?2.12:1.6),shoulder,shoulder)
  if(study)R(roofing,roof,0,peak-2.01,0,6.42,6.42,2.01)
  else R(roofing,roof,0,peak-1.47,0,4.41,4.41,1.47)
  spire(0,0,peak,1.29)
  R(roofing,roof,-.98,e,10.18,6.85,5.52,1.25,6.45,.03,-2.43)
  const towerTop=study?15.56:15.15
  R(roofing,roof,-6.5,ht,10.5,5.85,4.98,study?1.74:1.89,2.18,2.03)
  R(roofing,roof,-6.5,ht+(study?1.86:1.98),10.5,2.84,2.57,towerTop-ht-(study?1.86:1.98))
  spire(-6.5,10.5,towerTop)
  if(study)finish.frieze()
  else{
   for(let i=0;i<9;i++)B('wall',band,-8.72+i*.55,ht-.39,12.458,.135,.59,.15)
   for(let i=0;i<24;i++)B('wall',band,-9.047,e-.46,-8.58+i*.73,.15,.6,.125)
  }
  for(let [x,z,top]of [[-5.35,1.85,17.55],[4.9,3.6,15.15]]){
   B('wall',modern?0xb26949:0xd1c5b1,x,(top+10)/2,z,.91,top-10,1.21)
   B('stone',0x948170,x,top,z,1.15,.26,1.47)
   B('plain',dark,x,top+.15,z,.52,.05,.88)
  }
  dormer(-1.2,e+1.2,10.32,2.7)
  if(!modern)dormer(-1.25,e+3.44,6.7,1.22)
  else dormer(-7.81,11.19,-.5,3.2,true)
  if(modern){
   for(let j of [-1,1]){
    B('wall',band,9.09*j,4.78,0,.22,.23,18.18)
    B('wall',band,0,4.78,9.082*j,18.19,.23,.21)
    for(let k=0;k<31;k++){
     const a=-8.98+k*.595
     B('oak',dark,a,9.29,9.23*j,.12,.25,.65)
     B('oak',dark,9.22*j,9.29,a,.68,.23,.121)
    }
   }
  }
  for(let x of [-2.8,.2])bay(x,modern?6.61:6.9,12.4,1.94,2.69,0,true,false,false,true,modern?'':'gallery')
  bay(-6.5,7.1,12.4,1.58,2.67,0,true,false,false,true,modern?'':'paired')
  B('wall',stone,-6.5,6.97,12.554,.31,2.64,.15)
  bay(-.8,1.67,12.4,1.29,3.34,0,false,false,true)
  bay(-6.3,1.93,12.4,1.04,2.21,0,false,false,false,false,modern?'':'pale')
  for(let z of [-3.2,5.12]){
   bay(-9,modern?6.68:6.97,z,1.79,2.38,-half,false,false,false,true)
   if(z<0)bay(-9,2.4,z,1.48,2.45,-half)
  }
  // A80, S01 and S21. The west entry projects beyond the façade.
  const doorZ=5.23
  if(!modern)B('wall',stone,-9.84,1.92,doorZ,1.92,4.49,3.36,0,true)
  if(!modern)bay(-10.8,2.04,doorZ,1.87,3.45,-half,!modern,false,true)
  B('oak',dark,-10.93,2.91,doorZ,.115,.14,1.86)
  for(let i=-1;i<=1;i++)B('oak',dark,-10.93,3.23,doorZ+i*.41,.11,.6,.045)
  for(let i=0;i<3;i++)B('stone',0xb3a48e,-11.22+i*.16,.06+i*.108,doorZ,1.01-.3*i,.12,2.82-.12*i)
  for(let i=0;i<18;i++){
   const edge=(j,x,h=0)=>[x,4.16+(modern?.45:.92)*Math.sin(PI*j/18)**2+h,doorZ-1.87+j*3.74/18]
   Q(roofing,roof,edge(i,-11,.09),edge(i+1,-11,.09),edge(i+1,-8.96,.09),edge(i,-8.96,.09))
   Q('wall',stone,[-10.88,4,edge(i)[2]],[-10.88,4,edge(i+1)[2]],edge(i+1,-10.88),edge(i,-10.88))
   Q('metal',modern?0x974529:iron,edge(i,-11),edge(i+1,-11),edge(i+1,-11,.102),edge(i,-11,.102))
  }
  bay(-9,3.89,1.83,.72,.82,-half)
  for(let z of [9.96,10.65])B('wall',band,-9.06,7.57,z,.16,3.87,.135)
  B('wall',band,-9.06,9.51,10.31,.16,.145,.85)
  for(let z of [.05,1.59])B('wall',band,-9.044,7.34,z,.15,.98,.14)
  B('wall',band,-9.04,7.83,.82,.15,.15,1.69)
  for(let z of [8.46,-8.81]){
    B('metal',0x787872,-9.14,(e-.38)/2,z,.109,e-.37,.115)
    B('metal',0x66615c,-9.34,e-.335,z,.49,.107,.122)
  }
  if(!study)for(let i=0;i<6;i++)B('wall',band,-9.03,ht-.39,8.9+i*.601,.16,.62,.12)
  for(let i=0;i<3;i++)B('plain',iron,-5.822,17.14,1.49+i*.36,.06,.27,.19)
  if(modern){
    B('wall',stone,-6.5,8.14,12.514,1.55,.49,.08)
    for(let u of [-7.94,-5.06])B('wall',band,u,7.55,12.55,1.98,.15,.099)
    for(let [x,z,y] of [[0,0,20.82],[-6.5,10.5,towerTop+.86]])
      B('metal',0xb1aea4,x-.26,y,z,.55,.25,.049)
  }
  for(let z of [-5.2,1.1,6.32])for(let y of [2.35,6.93])bay(9,y,z,1.46,2,half)
  for(let x of [-5.5,0,5.5])for(let y of [2.35,6.93])bay(x,y,-9,x===0?3:1.45,1.97,PI)
  for(let x of [4.42,7.32])for(let y of [2.46,6.92])bay(x,y,9,1.13,2.04)
  brush.finish()
  panes?.finish(groups[0],null,{label:"Šerédy manor"})
  finish?.apply()
 }

 function buildStSophiaChurch(){
  start(1)
  const facade=modern?0xfaf8ef:0xd4cbbb
  if(!modern)B('wall',facade,0,5.3,-2.88,15.8,12.04,21.04,0,true,.55,[0,1,2,3])
  if(!modern)B('wall',facade,0,5.3,9.91,6.11,12.04,5.58,0,true,.57,[0,1,2,3])
  B('wall',facade,0,14.53,9.9,6.11,6.48,5.59,0,true)
  for(const z of [7.18,12.7])Q('wall',facade,[-3.05,17.7,z],[3.05,17.7,z],[0,22.5,z],[0,22.5,z])
  for(let j of [-1,1]){
    Q('metal',lead,[3.05*j,17.7,12.79],[3.05*j,17.7,7.11],[0,22.54,7.11],[0,22.54,12.79])
  }
  for(let y of [6.6,11.26,19.47])B('wall',modern?0x807b68:band,0,y,12.76,6.1,.102,.15)
  R(modern?'tile':'slate',modern?0xb72d1e:0x686561,0,11.32,-2.8,16.76,22.76,9.38,.015,14.5,3.2)
  for(let y of (modern?[11.21]:[6.6,11.21]))cornice(0,-2.88,y,15.8,21.04)
  for(let j of [-1,1]){
   let x=j*6.25
   B(modern?'wall':'worn',facade,x,modern?10.9:10.54,10.7,6.4,modern?23.5:23.48,6.4,0,true,.61,[0,1,2,3])
   for(let y of [6.6,11.32,20.08])cornice(x,10.7,y,6.4,6.4,modern?0x746e59:0x948468)
   if(modern){
    if(study){
     R('metal',0x395b51,x,22.65,10.7,7.99,7.99,.71,6.08,6.08)
     R('metal',0x283f40,x,23.34,10.7,6.1,6.1,4.86)
    }else R('metal',0x34534e,x,22.65,10.7,7.6,7.6,5.55)
    spire(x,10.7,28.2,1.45)
   }else{
    for(let i=0;i<18;i++){
     let h=.24+.49*(1+sin(i*2.84+j))*.51
     B('stone',0x968a7c,x-3.02+i*.356,22.18+h/2,13.49,.359,h,.81)
     B('stone',0x948678,x+2.79*j,22.16+h/2,7.67+i*.354,.86,h,.365)
    }
    // Broken caps are modelled. Exposed plaster below them uses a continuous
    // weathering texture rather than unobserved holes in the tower walls.
   }
   for(let y of (modern?[13.59,17.74]:[14,18.15])){
    bay(x,y,13.9,.98,2.32,0,false,true)
    bay(j*9.45,y,10.7,.98,2.32,j*half,false,true)
   }
   for(let y of [3.32,8.81])B('plain',dark,x,y,13.92,.43,.72,.07)
   disk(x,21.43,13.952,0,.352,iron);disk(j*9.49,21.43,10.7,j*half,.352,iron)
   if(modern){
    for(let y of (modern?[13.59,17.74]:[14,18.15]))for(let k=-6;k<=6;k++){
     B('oak',0x4c4d40,x,y+k*.164,14.011,.88,.051,.061)
     B('oak',0x4c4d40,j*9.56,y+k*.164,10.7,.061,.051,.88)
    }
    for(let k=0;k<10;k++)B('oak',dark,7.98*j,11,-12.92+2.2*k,.37,.29,.124)
   }
   for(let z of [-10.2,-5.75,-1.1,3.6]){
    bay(j*7.9,modern?8.2:8.65,z,1.13,2.43,j*half,false,true)
    if(z===3.6||z===-10.2)bay(j*7.9,3.64,z,1.24,1.07,j*half,false,true)
   }
  }
  if(!modern)bay(0,1.59,12.7,1.78,3.18,0,false,false,true)
  bay(0,8.35,12.7,1.12,2.47,0,false,true)
  for(let [x,y,w,h] of [[0,14,.55,1.87],[0,17.5,.84,2.01],[1.56,17.12,.39,.62],[-1.56,17.12,.39,.62]])B('plain',0x262626,x,y,12.735,w,h,.12)
  for(let x of [-4.48,4.48])bay(x,8.3,-13.4,1.15,2.48,PI,false,true)
  if(modern){
   for(let i of [-1,1]){
    for(let j of [-1,1])B('wall',0xf6f0dc,6.25*i+j*2.94,10.11,13.975,.39,20.01,.19)
    for(let j=0;j<7;j++)B('wall',band,i*6.25-2.73+.91*j,22.21,13.984,.24,.65,.22)
    for(let y of [6.61,11.24])B('wall',0x807b68,7.96*i,y,-2.88,.27,.19,21.47)
   }
   B('plain',iron,-6.15,3.71,14.006,.128,3.05,.117)
   B('plain',iron,-6.15,4.42,14.006,1.21,.138,.117)
   disk(-9.57,4.57,11.77,-half,.098,iron)
   for(let j=0;j<13;j++){
    let a=(j-6)*.19
    B('plain',0x645f51,-9.5,4.42-.94*cos(a),11.77+.98*sin(a),.063,.132,.037)
   }
   B('stone',0x8e673b,4.3,2.76,18.4,1.25,5.67,1.27,0,true);D('stone',0xbd9567,4.3,18.4,5.57,.87,.32,.42,8)
  }
  brush.finish()
  finish?.apply()
 }

 function previous(draw){
  if(!modern)draw()
 }

 function buildParishFence(){
  const brush=painter(maps,village.groups[2],solids,'St Margaret fence')
  const {block:B}=brush
  brush.trace('51103422')
  // The ironwork and brick piers define the road boundary. Leave a clear
  // opening on the mapped footpath, with each run stepped into the grade.
   const {yaw,half}=parish
   const atEdge=t=>brush.frame(...edgePoint(parish,t),yaw)
   for(let sign of [-1,1]){
    for(let i=0;i<=5;i++){
     let k=sign*(half+3.2*i)
     atEdge(k)
     let top=i===0?2.06:1.73
     for(let j=0;j<16;j++){
      let h=top/16
      B("wall",j%3?0x9e5139:0xb15d43,0,h*(j+.5),0,.46,h-.004,.48)
      B("plain",0xe4bf90,j%2?.108:-.108,h*(j+.5),.242,.013,h,.011)
     }
     B("stone",0xd8cdb0,0,top+.045,0,.59,.118,.58)
     B("stone",0xa79279,0,top+.132,0,.54,.068,.54)
     if(i===5)continue
     atEdge(k+1.6*sign)
     B("stone",0xb1a592,0,.078,0,3.204,.74,.44,0,true)
     B("wall",0xb8b299,0,.47,0,3.11,.09,.48)
     for(let y of [.59,1.28,1.41])B("metal",iron,0,y,0,2.8,.038,.059)
     for(let j=0;j<19;j++){
      let x=(j-9)*.147,h=1.51+.149*cos(j*PI/9)
      B("metal",iron,x,(h+.5)/2,0,.024,h-.5,.035)
      B("metal",iron,x,h,0,.052,.079,.056)
      B("metal",iron,x,1.31,.013,.055,.045,.053)
     }
    }
    // Open leaves point inward into the churchyard.
    atEdge(sign*(half-.24))
    for(let j=0;j<13;j++)B("metal",iron,0,.86,-j*.111,.045,1.65,.04)
    for(let y of [.19,1.35,1.58])B("metal",iron,0,y,-.667,.064,.062,1.38)
    brush.rect(0,.88,-.667,.13,1.75,1.38)
   }
  brush.finish()
 }

 function buildStMargaretChurch(){
  start(2)
  const cream=0xeee6d0
  if(!modern)B('wall',cream,0,12.4,0,8.5,27.2,8.5,0,true,.65,[0,1,2,3])
  if(modern)for(const sign of [-1,1])brush.rect(4.54*sign,6.29,4.54,1.34,13.48,2.71,sign*PI/4)
  previous(()=>{
   if(modern){
     for(let j=0;j<4;j++){
      let a=j*half
      for(let k of [-1,1]){
       const x=3.81*k*cos(a)+4.31*sin(a),z=-3.81*k*sin(a)+4.31*cos(a)
       brush.block('wall',0xc4b493,x,4.11,z,.61,8.79,.73,a,true)
       brush.block('wall',cream,x,8.52,z,.77,.26,.93,a)
      }
      for(let k=0;k<5;k++){const {B}=rot(0,0,a);B('plain',iron,0,31.8+k*.192,2.24-k*.051,.72,.094,.093)}
     }
    }
   for(let y of [10.8,15.6,21,26])cornice(0,0,y,8.5,8.5,0xa39170)
   for(let i=0;i<4;i++){
     let a=half*i
     let {B,Q}=rot(0,0,a)
     Q('wall',cream,[-3.56,25.94,4.26],[3.56,25.94,4.26],[.006,30.44,4.26],[-.006,30.44,4.26])
     B('wall',cream,0,27.06,3.85,5.24,2.02,.8)
     for(let side of [-1,1]){
      B('wall',0xc9bb9e,4.06*side,18.05,4.26,.39,15.6,.065)
      Q('metal',lead,[3.56*side,25.94,4.32],[3.56*side,25.94,2.02],[0,30.44,1.95],[0,30.44,4.32])
     }
     for(let j=0;j<12;j++)B('plain',iron,.675*sin(j*PI/6),27.34+.675*cos(j*PI/6),4.49,.066,.068,.051)
     B('metal',0x626d6f,0,27.34,4.36,1.79,1.79,.09)
     B('plain',cream,0,27.34,4.43,1.58,1.58,.06)
     B('plain',iron,0,27.64,4.51,.08,.6,.06)
     B('plain',iron,.2,27.34,4.51,.51,.075,.06)
     for(let y of [8.2,13.24,18.5,23.45])bay(4.25*sin(a),y,4.25*cos(a),y>15?1.29:.87,y>15?2.65:1.73,a,true,false,false,true)
   }
   if(!modern)bay(0,2.08,4.25,1.82,4.16,0,true,true,true)
   R('metal',copper,0,26.07,0,8.44,8.44,3.4,4.14,4.14)
   D('metal',0xc0cbcf,0,0,28,3.24,.09,11.5,8,PI/8);spire(0,0,39.5,1.44)
  })
  if(!modern)B('wall',cream,0,4.54,-13.73,13.1,10.23,19.5,0,true,.64,[0,1,2,3])
  previous(()=>R('metal',copper,0,9.72,-13.73,14.14,20.55,4,.03,16))
  if(!modern)B('wall',cream,.1,4.5,-25,10.14,10.05,8.53,0,true,.82,[0,1,2,3])
  R('metal',lead,0,9.4,-25,11,9.6,3,.15,4)
  for(let j of [-1,1])for(let z of [-6.21,-11.37,-16.53,-21.69]){
    if(modern&&z>=-16.53)continue
    bay(j*6.55,5.5,z,1.33,5,j*half,true,false,false,true)
    B('wall',cream,j*6.82,3.22,z-2.22,1.12,7.26,1.01,0,true,.82,[0,2,j>0?1:3])
  }
  previous(()=>{
   D('metal',lead,0,-17.5,13.15,1,1,2.88,8);D('metal',lead,0,-17.5,16,1.46,.045,4.82,8);spire(0,-17.5,20.79)
  })
  if(isolated||modern)brush.finish()
 }

 function buildStAnneChapel(){
  if(isolated||modern){
   groups[3].userData.lightDensity=28
   brush=painter(maps,groups[3],solids,'St Anne')
   ;({block:B,roof:R,face:Q,round:D,turned:rot}=brush)
  }
  brush.trace("51103425")
  brush.coat(coats[3])
  brush.frame(75.61,-315.94,modern?.21:-.18,-146.58);if(modern)shell(brush,3)
  if(!modern)D('facade',0xf1cf93,0,0,-.69,3.79,3.79,5.99,8,PI/8)
  if(!modern)brush.rect(0,2.23,0,6.97,6.23,6.97)
  previous(()=>{
   if(!modern)D('metal',copper,0,0,5.3,4.22,1.02,2.04,8,PI/8)
   else {
    for(let j=0;j<9;j++){
     const r=k=>1.03+3.19*cos(k*PI/18),height=k=>5.3+2.04*sin(k*PI/18)
     D('metal',0x53716b,0,0,height(j),r(j),r(j+1),height(j+1)-height(j),8,PI/8)
    }
    bay(3.51,1.18,0,1.4,2.21,half,false,true)
    for(let j of [0,1,3,4,5,7]){let a=j*PI/4;B('wall',0xf1dfad,3.51*sin(a),1.1,3.51*cos(a),1.84,.151,.16,a)}
   }
   for(let [y,r]of [[4.37,3.9],[4.55,3.99],[5.06,4.14],[5.2,4.24]])D('wall',band,0,0,y,r-.17,r,.16,8,PI/8)
   D('wall',0xe7c781,0,0,7.34,.914,.914,1.84,8)
   D('metal',lead,0,0,9.18,1.04,.05,.72);spire(0,0,9.9,.98)
   for(let i=0;i<8;i++){
     const t=i*PI/4
     B('wall',band,3.64*sin(t+PI/8),2.59,3.64*cos(t+PI/8),.46,5.3,.44,t)
     B('wall',band,3.66*sin(t+PI/8),4.29,3.66*cos(t+PI/8),.61,.19,.61,t)
     bay(.86*sin(t),8.19,.86*cos(t),.32,1.08,t,true)
     if(!(i%2)&&(!modern||i!==6&&i!==2))bay(3.51*sin(t),3.02,3.51*cos(t),1.01,.79,t,true)
   }
  })
  brush.finish()
 }
}
