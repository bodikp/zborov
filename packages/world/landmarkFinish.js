import {glazedDoor,finishFurnishings} from './parishInterior.js'
// Surface work for the two restored buildings. Vertical relief is kept separate
// from the original mesh buffers so the studio's baked chart indices stay valid.
// Trace every face through the normal aerial check. The sanctuary returns
// use the same solid bounds as their new wall faces.
import {Group} from 'three'
import {at,angle,k} from './atlas.js'
import {painter,tint} from './villageCraft.js'
const {PI,cos,sin}=Math,half=PI/2
const ivory=0xf5f1e6, reveal=0x978772, trim=0x75684c, ink=0x271c18, lead=0x454844

export function panel(brush,x,z,a=0){
 const {Q}=brush.turned(x,z,a)
 function patch(c,u,y,w,h,v,m='plain',shade=1){
  let l=u-w/2,r=u+w/2,b=y-h/2,t=y+h/2
  Q(m,c,[l,b,v],[r,b,v],[r,t,v],[l,t,v],shade)
 }
 function strip(c,left,right,low,high,depth,h){
  Q('plain',c,[left,low,depth],[right,high,depth],[right,high+h,depth],[left,low+h,depth])
 }
 function arc(c,x,y,w,r,d,thick,point=0){
  function sample(i,k){
   const t=(i/24-.5)*PI
   return [x+(w+k)*sin(t),y+(r+k)*(cos(t)-point*Math.abs(sin(2*t))),d]
  }
  for(let i=0;i<24;i++)Q('plain',c,sample(i,0),sample(i+1,0),sample(i+1,thick),sample(i,thick),.83)
 }
 return {patch,strip,arc,Q}
}

export function landmarkFinish(maps,parent,index,[u,v,h,a],solids,study=false,coat){
 const relief=new Group()
 const church=index===1
 const P=painter(maps,relief,solids,church?'St Sophia trim':'Šerédy trim')
 P.frame(u,v,a,h)
 P.coat(coat)
 P.trace(church?'50952090':'50952056')
 // S21–22. A narrow plaster return sits in front of the glass. Keep the
 // studio's original batches intact when its existing UV charts are in use.
 function casement(x,y,z,w,height,yaw,arch){
  if(church||arch)return false
  if(z===12.4)return true // the restored door and lower side opening are below
  const {B}=P.turned(x,z,yaw),wood=0x48241f,border=0x998874
  const tall=height>1.5,bar=tall?.089:.058
  B('glass',0x17212b,0,y,.037,w,height,.039)
  for(const sign of [-1,1]){
   B('oak',wood,sign*(w-bar)/2,y,.073,bar,height,.082)
   B('oak',wood,0,y+sign*(height-bar)/2,.072,w,bar,.082)
   B('wall',border,sign*(w+.139)/2,y+.022,.075,.139,height+.052,.172)
   B('wall',border,sign*(w+.227)/2,y+height/2-.139,.064,.094,.28,.143)
  }
  B('wall',border,0,y+height/2+.082,.086,w+.456,.165,.198)
  B('metal',0x736d63,0,y-height/2-.025,.091,w+.205,.052,.3)
  B('oak',wood,0,y,.079,bar,height,.094)
  if(tall)B('oak',wood,0,y+height*.196,.082,w,.127,.095)
  return true
 }
 function frieze(){
  // A continuous, shallow scalloped band beneath the eaves, and the
  // returned ends of the two rainwater pipes over the entrance.
  for(const [x,z,y,a,length,count] of [[-9,0,9.36,-half,18,32],[-6.5,12.4,12.3,0,5,9],[-9,10.47,12.3,-half,3.86,7],
    [0,-9,9.36,PI,18,32],[9,0,9.36,half,18,32]]){
   const {Q}=P.turned(x,z,a)
   const pitch=length/count
   for(let j=0;j<count;j++){
    const at=k=>{
     const t=k*PI/8
     return [(j+.5-.5*count)*pitch-Math.cos(t)*pitch*.5,y-.75+Math.sin(t)*.46,.017]
    }
    for(let k=0;k<8;k++){
     const p=at(k),q=at(k+1)
     Q('wall',0xab9d8c,p,q,[q[0],y,.017],[p[0],y,.017])
    }
   }
  }
  for(const s of [-1,1]){
   const z=5.23+s*1.51
   P.round('metal',0x7c8080,-10.88,z,.17,.057,.057,3.54,10)
   for(const y of [.56,2.92,3.66])P.round('metal',0x646865,-10.88,z,y,.07,.07,.065,10)
   P.block('metal',lead,-10.87,3.78,z+s*.114,.1,.105,.33)
   P.round('metal',0x74716d,-10.87,z+s*.253,3.76,.065,.107,.362,10)
  }
 }
 function window(x,y,z,w,height,yaw,arch,ped,grille){
  if(!church&&x===-6.3&&z===12.4)return // restored as the side door below
  const {patch,strip}=panel(P,x,z,yaw)
  const bottom=y-height/2,top=y+height/2-(arch?w/2:0)
  const clear=w-.15,rise=top-bottom,mid=(top+bottom)/2
  // Shaded stops behind the dressed stone and the returned lip of the sill.
  for(const sign of [-1,1]){
   patch(ink,sign*(clear/2-.02),mid,.04,rise,.138)
   patch(church?trim:reveal,sign*(w/2+.077),mid,.146,rise,.206)
  }
  if(!arch)patch(church?trim:reveal,0,top+.073,w+.36,.16,.208)
  patch(lead,0,bottom-.126,w+.47,.045,.363)
  patch(0xb3aa94,0,bottom-.057,w+.47,.013,.364)
  if(ped){
   for(let sign of [-1,1])strip(lead,sign*w*.76,0,top+.18,top+.7,.223,.076)
   patch(lead,0,top+.18,w+.55,.083,.257)
  }
  if(church&&!grille&&rise>1.25){
   patch(ink,0,mid,.046,rise,.103)
   patch(ink,0,bottom+rise*.66,clear,.045,.105)
  }
  if(!church&&!arch){
   // The broad panes in S21 and S22 are divided by a heavy timber transom.
   patch(0x393543,0,mid,clear,rise,.129,'plain',[.27,.46,.96,.74])
   patch(0x534856,-clear*.21,mid,clear*.036,rise,.132,'plain',[.21,.24,.56,.41])
   for(const sign of [-1,1])patch(0x47251f,sign*(clear/2-.045),mid,.094,rise,.145)
   patch(0x371d1c,0,mid,.112,rise,.151)
   patch(0x371d1c,0,bottom+rise*.69,clear,.112,.152)
   patch(0x371d1c,0,top-.055,clear,.11,.153)
   patch(0x371d1c,0,bottom+.05,clear,.1,.153)
  }
 }
 function apply(){
  if(church)sophia(P,study)
  else manor(P)
  P.finish()
  for(const mesh of [...parent.children,...relief.children])if(mesh.isMesh)surface(mesh,[u,v,h,a],church)
  parent.add(relief)
 }
 return {window,apply,casement,frieze}
}

function manor(P){
 // S21 and S22. The door leaves in the game swing inward for walking.
 const front=panel(P,-10.87,5.23,-half)
 front.arc(reveal,0,3.12,1,.19,.007,.125)
 for(const s of [-1,1]){
  front.patch(reveal,1.06*s,1.75,.12,2.8,.01)
  front.patch(0x74412d,.939*s,1.64,.073,2.62,.053)
 }
 const side=panel(P,-9,0,-half)
 side.patch(0x9d9180,0,4.72,18.2,.104,.22)
 side.patch(0x58443a,0,9.13,18.4,.14,.57)
 side.patch(0xb9afa0,0,.34,18,.63,.016)
 for(let i=0;i<7;i++){
  side.patch(0xc4b7a4,-8.53,5.08+.55*i,.84,.54,.022)
  side.patch(0xc4b7a4,-8.42,5.08+.55*i,.02,.54,.025)
 }
 for(const z of [-8.81,8.46])for(let j=0;j<6;j++)side.patch(lead,z,.87+1.45*j,.18,.065,.205)
 // Plain plaster closes the upper half of the tower arch.
 const east=panel(P,-6.5,12.4)
 east.patch(0xe8e3d8,0,7.97,1.45,.82,.235)
 east.arc(reveal,0,7.65,.7,.77,.241,.112)
 east.patch(0x43251c,0,7.52,1.45,.13,.25)
 east.patch(0x43251c,0,6.68,.114,1.81,.252)
 east.patch(0x43251c,0,7,1.45,.1,.251)
 // The lower gallery in S21 has a narrow door below the tower and a
 // window at the far end. Keep the old mesh indices for the studio light bake.
 const face=panel(P,0,12.4)
 face.patch(0xe8e3d8,-6.3,1.97,1.62,3.78,.369,'wall',[.64,.64,.75,.75])
 face.patch(0x7e6455,-6.3,1.6,1.34,3.02,.386)
 face.patch(0x341b16,-6.3,1.54,1.06,2.87,.393)
 face.patch(0x51271b,-6.48,1.54,.12,2.87,.398)
 face.patch(0x7d6352,-4.81,.64,.68,1.15,.035)
 face.patch(ink,-4.81,.62,.51,1.04,.049)
 face.patch(0xe8e3d8,-.8,1.85,1.84,3.7,.237,'wall',[.67,.67,.80,.80])
 face.patch(0x897660,-.8,2.24,1.58,2.93,.258)
 face.patch(0x301d1e,-.8,2.24,1.26,2.69,.275)
 face.patch(0x4e3226,-.8,2.24,.089,2.69,.28)
 face.patch(0x4e3226,-.8,2.72,1.26,.12,.28)
 face.patch(lead,-.8,.79,1.71,.08,.297)
 // Framed studies on the inside of the entrance passage.
 for(const sign of [-1,1]){
  const passage=panel(P,-9.8,5.23+sign*1.055,sign<0?0:PI)
  for(const x of [-.39,.39]){
   passage.patch(0x564633,x,2.19,.72,.59,.01)
   passage.patch(0xbab3a7,x,2.19,.68,.55,.017,'stone')
   passage.patch(0x71675b,x,2.09,.67,.16,.022)
   passage.patch(0x5c5249,x+.09,2.22,.16,.21,.028)
   passage.patch(0x5c5249,x-.15,2.19,.19,.15,.028)
  }
  passage.patch(0x564633,0,.48,2,.12,.025)
 }
 // The upper flight has a timber fascia and a row of light balusters.
 const stairs=panel(P,0,2.79,PI)
 stairs.strip(0x542917,-5.42,-1,2.34,4.59,.043,.23)
 const posts=panel(P,1.06,4.03,-half)
 for(const x of [-1.17,1.17]){
  posts.patch(0x4f3323,x,2.42,.126,4.1,.005)
  for(const y of [.53,4.31])posts.patch(0x32251b,x,y,.185,.22,.014)
 }
 posts.patch(0x523324,0,4.27,2.43,.22,.023)
 const hall=panel(P,8.42,7.67,-half)
 hall.patch(ink,0,1.79,1.31,2.88,.01)
 hall.arc(ink,0,3.12,.71,.21,.016,.083)
 hall.patch(0x74452c,0,1.79,1.24,2.76,.019,'oak')
 for(let i=0;i<4;i++){
  hall.patch(0x381c10,0,.76+.66*i,1.05,.54,.027)
  hall.patch(0x5d3724,0,.76+.66*i,.99,.48,.031,'plain',.62)
 }
 hall.patch(0xb39a59,.46,1.73,.17,.037,.038)
 // The stepped plinth runs under both arched bays.
 const gallery=panel(P,-1.02,12.4)
 gallery.patch(0xb1a18f,0,4.79,6.23,.138,.186)
 const stack=panel(P,-5.81,1.85,-half)
 for(let j=0;j<23;j++){
  stack.patch(0x713822,0,13.01+j*.19,1.2,.014,.008)
  for(let u of [-.42,0,.42])stack.patch(0x834530,u+(j%2)*.16,13.10+j*.19,.015,.17,.009)
 }
}

function sophia(P,study){
 for(const s of [-1,1]){
  const flank=panel(P,s*7.9,0,s*half)
  flank.patch(0xb5ad95,2.88*s,.4,21.04,.55,.022)
  flank.patch(0x383839,2.88*s,11.14,21.18,.18,.44)
  flank.patch(0x54504a,2.88*s,6.62,21.1,.066,.205)
  // R36 shows four low openings on the north side. R38 shows two opposite.
  if(s===1)for(const u of [1.1,5.75]){
   flank.patch(trim,u,3.64,1.54,1.32,.04)
   flank.patch(0x212124,u,3.64,1.18,1.04,.052)
   flank.patch(lead,u,4.36,1.8,.094,.063)
   for(const sign of [-1,1])flank.strip(lead,u+sign*.89,u,4.38,4.92,.066,.08)
  }
  for(const u of [-3.05,-.42,2.56,7.22,8.35])flank.patch(0x393632,u*s,4.98,.25,.28,.024)
  const tower=panel(P,s*6.25,13.9)
  tower.patch(0xb1a487,0,.43,6.4,.34,.145)
  tower.patch(0x5d574a,0,22.42,6.53,.109,.255)
  const outer=panel(P,s*9.45,10.7,s*half)
  outer.patch(0x5d574a,0,22.42,6.54,.109,.255)
  outer.patch(ink,.6,5.39,.46,.62,.031)
  outer.patch(ink,-.55,10.23,.55,.64,.03)
 }
 // Freestanding wayside shrine in front of the towers.
 for(const side of [panel(P,4.3,19.04),panel(P,3.67,18.4,-half)]){
  for(let j=0;j<29;j++){
   const y=.11+.186*j
   side.patch(0x674028,0,y,1.25,.016,.008)
   for(let n=-1;n<=1;n++)side.patch(0x68412a,.38*n+.18*(j%2),y+.09,.018,.17,.009)
  }
  side.patch(0x67402b,0,3.79,.79,1.82,.019)
  side.patch(0x391d12,0,3.77,.64,1.65,.024)
  side.arc(0xa77c50,0,4.63,.39,.51,.026,.16)
  side.patch(trim,0,2.85,1.08,.096,.034)
 }
 const entry=panel(P,0,12.7)
 entry.patch(trim,0,3.37,2.59,.29,.225)
 entry.patch(lead,0,3.52,2.88,.083,.233)
 for(const s of [-1,1])entry.patch(trim,1.13*s,1.66,.19,3.26,.232)
 // R55: the choir gallery sits above the entry. Leave the open passage intact.
 const loft=panel(P,0,7.06,PI)
 loft.patch(ivory,0,6.48,6.98,2.09,.055)
 loft.patch(0x38271c,0,7.53,6.98,.093,.076)
 loft.patch(ivory,0,9.36,6.98,3.65,.014)
 loft.patch(0x8f877b,0,8.7,1.67,2.34,.061)
 loft.patch(0xf6fafc,0,8.65,1.46,2.23,.065,'lumen')
 loft.patch(0x736654,0,8.65,.078,2.23,.075)
 loft.patch(0x736654,0,8.77,1.46,.072,.077)
 for(let i=0;i<32;i++){
  const pt=j=>[3.5*sin((j/32-.5)*PI),3.14+2.56*cos((j/32-.5)*PI),.083]
  const l=pt(i),r=pt(i+1)
  loft.Q('wall',ivory,l,r,[r[0],6.33,.083],[l[0],6.33,.083],.79)
 }
 loft.arc(0xc9bcac,0,3.14,3.5,2.56,.091,.086)
 for(const sign of [-1,1]){
  // Gallery rail, marble skirting and the lower row of inward-looking lights.
  const side=panel(P,3.86*sign,0,-sign*half)
  side.patch(0x634730,-1.39*sign,7.21,15.34,.075,.46)
  for(let j=0;j<4;j++){
   const z=(5.85-4.83*j)*sign
   side.patch(0x706961,z,.44,1.16,.57,.589)
   side.patch(0xcfc9ba,z,.76,1.21,.09,.602)
   if(j<3)side.patch(0xffe6ad,z,4.22,.29,.074,.68,'lumen')
  }
  aisle(P,sign)
  const wall=panel(P,7.22*sign,0,-sign*half)
  for(const z of sign===1?[-6.34,.05]:[-6.34,3.19]){
   wall.patch(0x998b79,z*sign,3.75,1.78,1.42,.04)
   wall.patch(0xc8e8f1,z*sign,3.76,1.42,1.12,.053,'lumen')
   wall.patch(lead,z*sign,3.76,.064,1.12,.057)
   wall.patch(ivory,z*sign,3.12,1.69,.12,.09)
  }
  if(sign<0){
   wall.patch(0xa39179,0,1.63,2.22,3.22,.19)
   wall.arc(0xa39179,0,3.22,.97,.33,.194,.15)
   wall.patch(0x352319,0,1.67,1.98,3.11,.197)
   wall.patch(0x160e0a,.21,1.67,1.56,3.11,.201)
  }
  const end=panel(P,sign*5.76,7.06,PI)
  for(let i=-1;i<=1;i++){
   end.patch(lead,i*.82,2,.74,.48,.014)
   end.patch(i===0?0x695246:0x574d49,i*.82,2,.64,.4,.018)
   end.patch(0xffedbf,i*.24,3.12,.09,.08,.024,'lumen')
  }
 }
 // R52, R54 and R59 put the sanctuary walls just inside the final piers.
 // Return the plaster to the existing aisle walls at the step.
 const width=3.25,front=-8.55,back=-12.93,outer=5.37,top=8.86
 for(const sign of [-1,1]){
  const side=panel(P,sign*width,(front+back)/2,-sign*half)
  const end=panel(P,sign*(width+outer)/2,front)
  side.patch(ivory,0,top/2,front-back,top,0,'wall',.79)
  end.patch(ivory,0,top/2,outer-width,top,0,'wall',.82)
  side.patch(0x817e7d,sign*1.92,.49,.53,.54,.04,'marble')
  end.patch(0x817e7d,0,.49,outer-width,.54,.03,'marble')
  P.rect(sign*(width+outer)/2,top/2,(front+back)/2,outer-width,top,front-back)
 }
 memorial(panel(P,width,-10.76,-half))
 const portal=panel(P,-width,-10.76,half)
 portal.patch(0x777471,0,1.68,1.97,3.07,.03,'marble')
 portal.patch(0x393a42,0,1.58,1.42,2.7,.042,'plain',[.48,.73,1,.96])
 portal.patch(0x171618,-.15,1.37,1.02,2.26,.046,'plain',.84)
 for(const sign of [-1,1]){
  portal.patch(0x454444,sign*.765,1.58,.084,2.7,.05,'marble')
  portal.patch(0xa29d97,sign*.946,1.58,.046,2.7,.052,'marble')
  portal.strip(0x8d8b8a,sign*.95,sign*.69,3.14,2.96,.054,.07)
 }
 portal.patch(0xa6a19c,0,3.28,2.19,.17,.061,'marble')
 portal.patch(0x4d4947,0,3.13,2.01,.084,.066)
 portal.patch(0xa8a19a,0,.27,1.46,.095,.068,'marble')
 if(study)return // The isolated shell has complete upholstered chairs.
 // Upholstery and rounded brass crest, visible from both ends of the aisle.
 for(const s of [-1,1])for(let row=0;row<10;row++){
  const z=4.95-row*1.18
  for(const side of [-1,1]){
   const back=panel(P,0,z+(side===1?.261:.165),side===1?0:PI)
   for(let j=0;j<5;j++){
    const x=s*side*(.98+j*.518)
    back.patch(0x69151b,x,.89,.428,.568,.001,'plain',.63)
    back.arc(0xbb9658,x,1.168,.219,.074,.006,.017)
    for(let k=-2;k<=2;k++)back.patch(0x75171f,x+.081*k,1.17,.082,.132-.019*k*k,.003)
   }
  }
 }
}

// R48–50. Arched spandrels run from each nave pier to its wall pilaster.
// The gallery floor, ceiling height and walkable aisle are unchanged.
function aisle(P,sign){
 for(let j=0;j<4;j++){
  const z=5.85-4.83*j
  const wall=panel(P,sign*7.22,z,-sign*half)
  wall.patch(ivory,0,2.02,.61,3.91,.27,'wall')
  for(const y of [2.91,3.97])wall.patch(0x766e66,0,y,.78,.14,.34,'marble')
  for(const side of [-1,1]){
   const edge=panel(P,sign*7.22,z+.305*side)
   edge.patch(ivory,-sign*.135,2.02,.27,3.91,0,'wall',.77)
   for(const y of [2.91,3.97])edge.patch(0x766e66,-sign*.17,y,.34,.14,.085*side,'marble')
   const rib=panel(P,sign*5.58,z+side*.23)
   const point=i=>[1.58*sin((i/24-.5)*PI),3.97+1.5*cos((i/24-.5)*PI),0]
   for(let i=0;i<24;i++){
    const a=point(i),b=point(i+1)
    rib.Q('wall',ivory,a,b,[b[0],5.75,0],[a[0],5.75,0],.86)
   }
   rib.arc(0xd3ccbf,0,3.97,1.58,1.5,.012*side,.07)
  }
 }
}

function memorial({patch,arc,strip}){
 // R27 / R54. Three lancets and uninscribed shields, no inferred text.
 patch(ivory,0,1.81,3.14,3.19,.02)
 patch(0xa6977c,0,.72,3.2,.94,.06,'stone')
 for(const y of [.33,1.16])patch(trim,0,y,3.3,.12,.091)
 for(const sign of [-1,1]){
  patch(0xa68f6c,sign*1.63,1.73,.27,3.14,.084)
  patch(trim,sign*1.55,1.73,.07,3.14,.111)
  patch(trim,sign*1.64,.38,.4,.29,.118)
 }
 arc(0xaa9474,0,3.28,1.51,1.72,.082,.25,.18)
 arc(trim,0,3.28,1.52,1.72,.094,.057,.18)
 arc(0xd4be99,0,3.28,1.65,1.86,.097,.034,.18)
 arc(0x645247,0,3.28,1.71,1.92,.098,.047,.18)
 arc(ink,0,4.24,.015,.015,.13,.246)
 arc(ink,0,4.24,-.015,-.015,.13,-.246)
 for(let k=0;k<8;k++){
  const x=.148*sin(k*PI/4),y=4.24+.148*cos(k*PI/4)
  strip(0x474341,0,x,4.24,y,.144,.024)
 }
 for(let x of [-.98,0,.98]){
  arc(trim,x,2.99,.43,.73,.109,.095,.16)
  for(let side of [-1,1]){
   patch(trim,x+side*.47,2.08,.09,1.84,.109)
   strip(trim,x,x+.098*side,3.86,3.7,.113,.055)
  }
  patch(0x2c2522,x,1.89,.52,.54,.13)
  arc(0x2c2522,x,1.61,.01,.01,.131,-.25)
  for(const sign of [-1,1])strip(0x2c2522,x,x+sign*.26,2.19,2.1,.135,.056)
  patch(trim,x,2.79,.062,.35,.136)
  patch(trim,x,2.84,.28,.06,.137)
 }
}

// Undo the coarse village texture gain before applying metric surface maps.
// This also gives the offline light baker the untextured pigment.
export function pigment(mesh){
 const key=mesh.name.split(' · ').pop(),mat=mesh.material
 const gain={wall:3.35,worn:2.96,metal:2.05,stone:1.62,oak:1.65,wood:1.25,tile:1.33}[key]??1
 mat.color.setScalar(1/gain)
 if(mat.map&&['wall','worn','metal'].includes(key)){
  mat.onBeforeCompile=()=>{}
  mat.customProgramCacheKey=()=>'architectural-'+key
 }
}
function surface(mesh,[u,v,h,a],church){
 pigment(mesh)
 const key=mesh.name.split(' · ').pop(),mat=mesh.material
 const roles=!!mesh.geometry.attributes.surfaceRole
 if(!['tile','metal','oak','stone','marble'].includes(key))return
 const [X,Z]=at(u,v),ca=cos(a+angle)*Math.sqrt(k),sa=sin(a+angle)*Math.sqrt(k)
 const decl=(roles?'varying float role; ':'')+'varying vec3 finishAt; varying vec2 finishUV;\n'
 mat.customProgramCacheKey=()=>'landmark-26-'+key+'-'+h+'-'+roles
 mat.onBeforeCompile=shader=>{
  shader.vertexShader=(roles?'attribute float surfaceRole; ':'')+decl+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   ${roles?'role=surfaceRole;':''}
   finishAt=position-vec3(${X},${h},${Z});
   finishAt.xz=mat2(${ca},${sa},${-sa},${ca})*finishAt.xz;
   finishUV=uv;`)
  if(key==='marble'&&church||key==='metal'||key==='tile'){
   shader.fragmentShader=`
    float finishHash(vec2 p){
     vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
     a+=dot(a,a.yzx+33.33);
     return fract((a.x+a.y)*a.z);
    }
    float finishCloud(vec2 p){
     vec2 i=floor(p),f=fract(p);
     f=f*f*(3.-2.*f);
     return mix(mix(finishHash(i),finishHash(i+vec2(1.,0.)),f.x),
                mix(finishHash(i+vec2(0.,1.)),finishHash(i+vec2(1.)),f.x),f.y)-.5;
    }
   `+shader.fragmentShader
  }
  const pattern={
   marble:!church&&mat.map?'diffuseColor.rgb*=.96+.08*grain;':!church?`
    // Irregular stone flags in the entrance hall. Distances to the nearest
    // two cell centres determine joint width, smoothed in screen space.
    vec2 stone=finishAt.xz*3.65;
    vec2 dist=vec2(10.);
    float tint=0.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
     vec2 tile=floor(stone)+vec2(i,j);
     vec2 seed=fract(sin(vec2(dot(tile,vec2(127.1,311.7)),dot(tile,vec2(269.5,183.3))))*4368.);
     vec2 rel=tile+.2+.6*seed-stone;
     float len=dot(rel,rel);
     if(len<dist.x){dist.y=dist.x;dist.x=len;tint=seed.x;}
     else dist.y=min(dist.y,len);
    }
    float fw=length(fwidth(stone));
    float joint=1.-smoothstep(.0,.048+fw*.55,dist.y-dist.x);
    diffuseColor.rgb*=.87+.24*tint+.24*grain+.37*joint*(1.-smoothstep(.16,.84,fw));`:`
    // Floor, plastered gallery and stone share one batch in the village atlas.
    if(${roles?'role==1.':'false'}){
     vec2 p=mat2(.707107,-.707107,.707107,.707107)*finishAt.xz*6.65;
     float body=finishCloud(p*.72),fleck=finishCloud(p*4.);
     float grit=finishCloud(p*12.)*(1.-smoothstep(.012,.085,length(fwidth(p))));
     p+=.014*vec2(fleck,body)+.006*grit;
     float q=mod(floor(p.x)-floor(p.y),4.);
     vec2 local=fract(p)+vec2(q==1.?1.:0.,q==2.?1.:0.);
     vec2 size=q>1.?vec2(1.,2.):vec2(2.,1.);
     vec2 d=min(local,size-local);
     float fw=max(.001,length(fwidth(p))*.44);
     float h=finishHash(floor(p-local+.5))-.5;
     float gap=clamp(.010+.021*fleck+.009*grit,.003,.024);
     float edge=min(d.x,d.y);
     float joint=(1.-smoothstep(.0,gap+fw,edge))*(2.*gap)/(2.*gap+fw);
     float bevel=(1.-smoothstep(.006,.043+fw,edge))*max(.0,.5+fleck);
     float level=1.-smoothstep(.17,.97,fw);
     diffuseColor.rgb*=vec3(1.16,1.10,1.02)*(1.+(.16*h-.85*joint-.15*bevel+.037*grain+
      .15*body+.064*fleck+.051*grit)*level);
    }else if(${roles?'role==2.':'false'}){
     diffuseColor.rgb*=vec3(1.5,1.54,1.56)*(.92+.08*cos((finishAt.z-1.02)*1.3));
    }else{
     vec2 uv=vec2(finishAt.x+finishAt.z,finishAt.y);
     float chip=finishCloud(uv*61.);
     vec2 stratum=vec2(uv.x+.82*uv.y,uv.y-uv.x*.85);
     float drift=finishCloud(uv*2.2)+.26*finishCloud(uv*9.)+.086*finishCloud(uv*22.)+.027*chip;
     stratum.y+=drift*.26;
     float vein=finishCloud(stratum*vec2(1.64,6.3));
     float fine=finishCloud(stratum*vec2(8.,34.));
     float hair=1.-smoothstep(.0,.036+fwidth(vein),abs(vein-.04+.081*fine));
     diffuseColor.rgb*=vec3(1.18,1.46,1.95)*(1.06+1.16*vein+.41*fine+.26*hair+.26*drift+.27*chip+.17*grain);
    }`,
   tile:`
    #ifndef USE_MAP
    vec2 st=vec2(finishUV.x*15.,finishAt.y*4.8);
    vec2 fw=max(fwidth(st),vec2(.012));
    st.x+=.5*mod(floor(st.y),2.);
    vec2 gap=(1.-smoothstep(vec2(.0),fw+.04,abs(fract(st)-.5)))*(1.-smoothstep(vec2(.12),vec2(.55),fw));
    float cell=fract(sin(dot(floor(st),vec2(31.32,7.81)))*7693.);
    float detail=1.-smoothstep(.2,.85,length(fw));
    diffuseColor.rgb*=vec3(.87,.9,.98)*(.95-.32*gap.y-.14*gap.x+(.11*(cell-.5)+.045*cos(st.x*6.283))*detail+.045*grain);
    #else
    // Roll the lower edge of each 150 mm course. Integrating the shadow
    // over its projected width keeps it stable at oblique angles.
    float rows=finishUV.y*8.;
    float footprint=max(fwidth(rows),.001);
    // Integrate the overlap over one pixel so that the courses fade at a distance.
    vec2 rowBox=rows+vec2(-.5,.5)*footprint+.067;
    vec2 band=floor(rowBox)*.134+min(fract(rowBox),vec2(.134));
    float ridge=(band.y-band.x)/footprint;
    float column=floor(finishUV.x*6.+.5*mod(floor(rows),2.));
    float tileTint=finishHash(vec2(column,floor(rows)))-.5;
    diffuseColor.rgb*=vec3(.93,.81,.74)*(.99-.73*ridge+.17*tileTint*(1.-smoothstep(.2,.85,footprint))+.04*grain);
    #endif
    ${church?`
    // Three roof lights on the long pitch in R38.
    if(finishAt.x<0. && abs(finishAt.z+.65)<.34 && finishAt.y>12.4 && finishAt.y<20.45){
      float y=mod(finishAt.y-12.36,3.)-1.5;
      float edge=max(abs(y)*1.42,abs(finishAt.z+.65));
      if(edge<.31)diffuseColor.rgb=edge<.21?vec3(.21,.27,.28):vec3(.063,.047,.038);
      if(edge<.29&&y<-.13)diffuseColor.rgb=vec3(.49,.51,.52);
    }`:''}`,
   metal:mat.map?`
    float patina=sin(2.8*finishAt.x+sin(5.*finishAt.z))+cos(3.7*finishAt.y+finishAt.z);
    diffuseColor.rgb*=1.+.085*patina+.06*grain;
    if(${church?'finishAt.y>22.4':'false'}){
      float spots=finishCloud(finishAt.xz*2.4)+.47*finishCloud(finishAt.xz*7.9);
      float bloom=1.-smoothstep(22.7,26.7,finishAt.y+.42*patina+grain+2.9*spots);
      diffuseColor.rgb*=1.+.58*spots;
      diffuseColor.rgb*=mix(vec3(.32,.43,.66),vec3(.71,1.23,.60),bloom);
    }`:`
    float line=abs(fract(finishUV.x*6.)-.5);
    diffuseColor.rgb*=.93+.11*grain-.25*(1.-smoothstep(.005,.05+fwidth(line),line));`,
   oak:mat.map?'diffuseColor.rgb*=.95+.08*grain;':'diffuseColor.rgb*=.86+.12*grain+.063*sin(finishUV.x*346.+grain);',
   stone:'diffuseColor.rgb*=.93+.24*grain;'
  }[key]
  shader.fragmentShader=decl+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 grainCoord=(finishAt.xz+finishAt.y*vec2(.42,.81))*105.;
   float grain=(fract(52.982*fract(dot(floor(grainCoord),vec2(.06711,.005837))))-.5)
     *(1.-smoothstep(.5,5.,length(fwidth(grainCoord))));
   ${pattern}`)
 }
}

// Optional reference state. Door panels span the portals only in the comparison
// studio. Walk mode always retains its actual open doors and their collisions.
export function closedDoors(frame,index){
 const church=index===1
 const group=new Group(),brush=painter({},group,[],'Door study')
 const [u,v,h,a]=frame
 brush.frame(u,v,a,h)
 if(index>=2){
  // Close in front of the octagonal floor edge at 3.55 cos(π/8).
  // Otherwise the marble pokes through the first joint at 16 cm.
  const small=index===3,r=small?.603:1.031,y=small?2.017:2.516,d=small?3.289:4.154
  const {Q,patch}=panel(brush,0,d)
  const col=small?0x311e16:0x6b3f22
  patch(small?0x140f0d:ink,0,y/2,2*r,y,.001)
  for(let j=0;j<24;j++){
   const p=k=>[r*sin((k/24-.5)*PI),y+r*cos((k/24-.5)*PI),.002]
   Q(small?'oak':'plain',col,p(j),p(j+1),[0,y,.002],[0,y,.002])
  }
  const rows=small?13:14
  for(let i=0;i<rows;i++)patch(col,0,(i+.5)*y/rows,2*r-.036,y/rows-.009,.008,small?'oak':'plain')
  patch(ink,0,y*.64,small?.817:r,1.061,.012)
  // LM-ANNE-05 and -38 show a deeply shaded inset behind the rails.
  if(small){
   patch(0x24211e,0,y*.64,.587,.812,.015,'glass')
   for(const sign of [-1,1]){
    patch(col,sign*.31,y*.64,.043,.843,.022)
    patch(col,0,y*.64+sign*.421,.659,.039,.026)
   }
  }else patch(0x1b1a19,0,y*.64,r-.153,.927,.015)
  if(small){
   patch(col,0,y+.116,.059,.683,.026)
   patch(col,0,y+.197,.986,.058,.026)
  }
  for(const sign of [-1,1])for(let j=0;j<3;j++){
   const dx=sign*(r-.092-j*.067),h=r*(.77-j*.218)
   const start=small?1.872:y-.221,top=y+h
   Q('plain',0x221918,[dx,start,.016],[dx,start+.018,.016],[0,top+.018,.016],[0,top,.016])
  }
  patch(0x916e43,small?-.467:.42,y*.46,.031,.213,.02)
  if(small)patch(0x846846,-.411,y*.493,.135,.028,.039)
  if(!small){
   // The outer leaves have a second, darker face seen through the inner glass.
   for(const s of [-1,1]){
    for(const u of [.065,.922])patch(0x432820,s*u,1.344,.112,2.626,-.074,'oak')
    for(const h of [.352,1.245,2.224])patch(0x57321c,s*.5,h,.869,.12,-.072,'oak')
   }
   glazedDoor(brush)
  }
  brush.finish()
  if(!small){group.children.forEach(pigment);finishFurnishings(group)}
  // Thin panes over a recessed opening. Keep a clear path to the outer
  // leaves and let the studio supply the local specular environment.
  for(const o of group.children)if(o.name.endsWith(' · glass')){
   o.material.userData.clearPane=!small
   Object.assign(o.material,{transparent:true,opacity:small?.27:.19,depthWrite:false,roughness:small?.103:.061})
   o.material.onBeforeCompile=()=>{}
  }
  return group
 }
 const {patch,arc}=church?panel(brush,0,12.76):panel(brush,-10.99,5.23,-half)
 const base=church?.1:.36,top=church?3.23:2.55,c=church?0x39241e:0x5c241c
 for(const s of [-1,1]){
  const x=.477*s
  patch(ink,x,(top+base)*.5,.959,top-base,.002)
  for(const side of [-1,1]){
   const q=(top+base)*.5+side*(top-base)*.248
   patch(c,x,q,.925,(top-base)*.49,.008)
   patch(tint(c,.65),x,q,.779,(top-base)*.41,.014)
   patch(c,x,q,.726,(top-base)*.39,.021,'plain',.6)
  }
  patch(0x967943,s*.109,1.46,.032,.219,.038)
 }
 if(!church){
  patch(0x212029,0,2.97,1.91,.85,.003)
  for(let k=-2;k<=2;k++)patch(c,.37*k,2.96,.065,.84,.021)
  arc(0x8c7964,0,3.28,.975,.16,.025,.086)
 }
 brush.finish()
 return group
}
