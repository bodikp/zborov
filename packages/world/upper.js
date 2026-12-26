// Dimensions in the registered village grid. Each house owns its half of
// the roof. Local +x is uphill, -z faces the road on the southern side.
import {station} from './roads.js'
export const upper=[]
function lot(n,id,s,l,w,d,e,r,c,roof,b,info){
 upper.push([n,'51103'+id,...station(s,l),w,d,s<420?.455:.4795,e,r,c,roof,b,info])
}
lot(9,590,368.35,34.3,25.1,27.8,5.89,2.38,0xeace9d,0x938e85,.4,'Dom smútku · Raised terrace, open canopy, entrance stairs, service wing and high glazed hall. The interior is unverified.')
let pair=(n,a,b,x,d,e,r,left,right)=>{for(let i=0;i<2;i++)lot(n+i,i?b:a,x+(i?4.7:-4.7),d,9.4,10.42,e,r,...(i?right:left))}
pair(10,593,594,519.86,20.63,3.94,3.51,
 [0xe6d1c5,0x634c41,.63,'Brown roof, skylight, dark frames, side porch and radiating iron gate.'],
 [0xc7d4aa,0x466855,.6,'Green tiled slope with a skylight. Pale walls behind apple trees and a timber fence.'])
pair(12,573,571,553.42,21.26,3.97,3.18,
 [0xded7bb,0x92806b,.64,'An older mottled hip roof and iron gate. Tall spruces hide most of the windows.'],
 [0xe1b99d,0x98816c,.64,'Peach plaster, high narrow window and raised entrance behind mature spruces.'])
pair(14,619,616,587.21,20.7,3.96,3.47,
 [0xe6c999,0xbc6748,.57,'Red tile and roof light over a pale yellow front screened by blue spruce.'],
 [0xeeeae3,0x43515c,.57,'Slate blue roof, off-white walls and graphite window frames.'])
pair(16,617,620,620.35,20.95,3.82,3.62,
 [0xdf9b76,0x805340,.46,'Ochre render, plain brown roof, stepped eaves and a front hedge.'],
 [0xe9aa85,0x664a41,.46,'A narrow red entrance is visible from uphill. Conifers hide the window spacing.'])
pair(18,621,615,654.32,20.84,3.95,3.64,
 [0xc2d466,0x49423a,.47,'Lime front, arched entrance, dark horizontal gate and covered drive.'],
 [0xd4a151,0x4c4238,.47,'Ochre return, recessed porch, high side light and sloping carport beside the end field.'])
lot(21,609,527.57,-18.52,8.51,18.47,4.55,3.58,0xe1ded9,0x40434c,.32,'Tall gable with four white-framed windows, two roof lights and a narrow clipped hedge.')
lot(22,612,509.7,-21.26,9.19,18.28,3.52,3.58,0xdfae88,0xaaa196,.41,'Weathered sheet-metal hip, peach front with two windows, stairs and a small side lobby.')
lot(23,596,451.77,-22.98,9.03,14.69,3.67,3.21,0xe5b194,0xaa3734,.54,'Red hipped roof, paired six-pane windows and a wire fence with pale posts among conifers.')
lot(36,599,487.41,27.96,10.31,12.47,4.01,4.61,0xedd69d,0xa44a32,.4,'Cream two-storey front, projecting balcony, clipped red gable and ornamental fence with a long flowering bank.')
export function upperHouse(P,q,base,helpers){
 const [n,id,x,z,w,d,a,e,r,c,roof,b]=q,{main,pane,chimney,drip,side,end}=helpers
 const B=P.block,F=P.face,white=0xf0ece3,brown=0x49342c,iron=0x363b40,clay=0xac6744
 const box=(x,z,l,t,h,col=c)=>main(x,z,l,t,h,col)
 function window(X,Y,V,L,H,div=2,col=white,reverse=false,door=false){
  pane(P.turned(0,V,reverse?Math.PI:0).B,reverse?-X:X,Y,0,L,H,door,col,div)
 }
 function step(X,V,sign,count,width){
  for(let i=0;i<count;i++)B('stone',0xada699,X,.082*(count-i),V+sign*(.17+i*.34),width,.164*(count-i),.345)
 }
 function eaves(X,V,L,h){B('plain',iron,X,h-.075,V,L,.15,.147);B('plain',brown,X,h-.15,V,L,.078,.105)}
 function slope(u,x,v,y,z,h,m='ceramic',col=roof){F(m,col,[u,e,v],[x,e,v],[z,h,0],[y,h,0],.87)}
 function glass(x,y,z,l,h,N,M){
  B('glass',0x65757b,x,y,z,l,h,.08)
  for(let j=0;j<=N;j++)B('plain',white,x+l*(j/N-.5),y,z-.05,.067,h,.06)
  for(let j=0;j<=M;j++)B('plain',white,x,y+h*(j/M-.5),z-.05,l,.076,.056)
 }
 if(n===9){
  // The irregular return at the cemetery is traced independently from the porch.
  box(-9.04,0,7.04,27.8,5.83)
  box(-.32,1.04,10.57,14.66,8.64)
  box(3.13,-8.43,17.77,3.99,5.02,0xd4a36b)
  box(10.86,-11.79,3.46,4.05,5.04)
  for(const [u,v,h,W,D]of [[-9.04,0,5.83,7.48,28.17],[-.32,1.04,8.64,10.99,15.03],[3.2,-8.48,5.05,18.16,4.26],[10.85,-11.75,5.05,3.88,4.41]]){
   B('metal',roof,u,h+.045,v,W,.144,D);B('plain',iron,u,h+.14,v-D/2,W,.063,.14)
  }
  glass(-.39,7.15,-6.35,8.62,2.51,9,3)
  glass(-.83,3.28,-10.49,8.39,2.25,8,2)
  B('plain',0x634c41,-9.13,1.15,-13.95,2.38,2.31,.13)
  B('plain',0x322925,-9.13,1.15,-14.04,.036,2.3,.08)
  B('wall',0x92897b,4.55,.82,-12.17,14.65,2.34,3.73,0,true)
  B('stone',0x97968b,4.55,1.99,-12.17,14.82,.136,3.83)
  B('metal',iron,3.51,4.79,-12.34,16.93,.165,4.34)
  B('wall',0xd1a67d,-4.11,5.31,-12.94,3.4,.24,4.9)
  for(let i=0;i<5;i++)B('metal',iron,-2.67+3.49*i,3.36,-13.86,.09,2.66,.11)
  B('metal',iron,4.56,3.01,-13.96,14.57,.075,.062)
  for(let i=0;i<69;i++)B('plain',iron,-2.47+i*.208,2.56,-13.97,.031,.91,.03)
  B('stone',0x918979,-4.13,.91,-11.82,2.9,2.26,2.44,0,true)
  step(-4.13,-13.04,-1,12,2.91)
  for(let j of [-1,1])for(let i=0;i<13;i++)B('metal',iron,-4.13+j*1.44,2.78-.164*i,-13.05-.34*i,.056,1.64,.063)
  return
 }
 if(n>=10&&n<=19){
  const s=n%2?1:-1,g=s*w/2,L=g+s*.48,A=-g,R=g-s*(n===15?5.46:n===10?4.54:n===18?4.25:4.72),D=d/2+.62
  box(0,0,w,d,e)
  const h=e+r
  for(let k of [-1,1]){
   slope(A,L,k*D,A,R,h)
   eaves((A+L)/2,k*D,Math.abs(A-L),e)
  }
  F('ceramic',roof,[L,e,D],[L,e,-D],[R,h,0],[R,h,0])
  B('metal',roof,(A+R)/2,h,0,Math.abs(R-A),.13,.2)
  if(s===1)for(let j of [-1,1]){
   F('metal',brown,[A-.07,e+.06,j*D],[A+.07,e+.06,j*D],[A+.07,h+.07,0],[A-.07,h+.07,0])
  }
  chimney(s*1.58,.06,h-.02);drip(g-s*.09,-d/2-.13,e)
  if(n<12||n===14||n===15||n>=18){
   for(let [m,col,T,o]of [['metal',0x343234,.5,.052],['glass',0x71848b,.422,.081]]){
    const pt=(u,v)=>[u+s*(n===15?-1.71:1.13),h+v*r/D+o,v]
    F(m,col,pt(-T,-3.01),pt(T,-3.01),pt(T,-1.69),pt(-T,-1.69))
   }
  }
  // The low annex has a stepped roof along the west side of the pair.
  if(n===16){
   box(-6.24,-2.02,3.12,8.25,3.41)
   B('metal',0x92847e,-6.36,3.52,-2.17,3.55,.18,9.19)
   B('metal',0x736455,-6.42,3.52,-6.81,3.63,.24,.15)
   window(-6.29,1.77,-6.16,1.16,2.18,1,brown,true,true)
   step(-6.29,-6.14,-1,4,1.63)
  }
  const trim=n===15?iron:n<12?brown:white
  const stepOut=n===16||n===18||n===19
  if(stepOut){
   const u=s*1.01
   box(u,-5.67,7.25,1.38,3.28)
   F('ceramic',roof,[u-3.99,3.34,-6.77],[u+3.99,3.34,-6.77],[u+3.99,4.57,-4.84],[u-3.99,4.57,-4.84])
   eaves(u,-6.78,7.94,3.34)
   for(let k of [-1,1])F('wall',c,[u+k*3.62,3.22,-6.36],[u+k*3.62,3.22,-5.21],[u+k*3.62,4.23,-5.21],[u+k*3.62,3.22,-6.36])
   window(-s*.87,2.55,-6.36,n===19?.89:1.68,n===19?.7:1.04,n===19?1:2,white,true)
   let cx=s*3.42
   P.part?.({kind:'arch',center:P.xyz(cx,0,-6.42),right:P.xyz(cx-1,0,-6.42),width:1.18,spring:2.27,color:c})
   B('plain',0x33291d,cx,1.14,-6.378,1.18,2.28,.062)
   for(let j=0;j<15;j++){
    const p=i=>[cx+.59*Math.cos(i*Math.PI/15),2.27+.59*Math.sin(i*Math.PI/15),-6.42]
    F('plain',0x33291d,p(j),p(j+1),[cx,2.27,-6.42],[cx,2.27,-6.42])
   }
   P.part?.(null)
   if(n>=18){
    F('metal',iron,[g,3.21,-5.62],[g+s*3.87,2.52,-5.62],[g+s*3.87,2.52,3.9],[g,3.21,3.9])
    for(let v of [-5.51,3.84])B('metal',iron,g+s*3.78,1.2,v,.15,2.66,.15)
   }
  }else{
   const v=-d*.5
   for(let [u,W,H]of [[-1.73,1.55,1.34],[.94,n===10?.98:1.42,1.34]])window(s*u,2.28,v,W,H,2,trim,true)
   if(n===13||n===12){
    window(s*2.8,2.68,v,.83,.63,1,white,true)
    window(s*.05,1.72,v,.96,2.26,1,brown,true,true)
    step(s*.07,v,-1,4,2.06)
   }
  }
  if(n===10||n===11){
   B('plain',brown,g+s*.46,3.13,-4.25,1.75,.141,2.35)
   pane(end(s),-4.04*s,1.72,0,1.15,2.39,true,brown)
   step(g+s*.74,-5.31,-1,4,1.53)
  }
  for(let u of [-2.3,2.35]){window(u,2.19,d*.5,1.55,1.47);pane(end(s),u,2.39,0,1.12,1.17)}
  return
 }
 const V=-d/2,hip=(u,v,W,D,y,h,m='ceramic',color=roof)=>P.roof(m,color,u,y,v,W,D,h,.035,Math.max(.02,D-W))
 box(0,0,w,d,e)
 if(n===36){
  hip(0,0,w+1,d+1,e,r)
  box(6.62,.07,3.26,8.83,3.61)
  hip(6.46,.07,4.53,9.66,3.66,2.27)
  B('oak',brown,6.62,1.49,-4.42,2.96,3.19,.1)
  const Y=6.46,L=2.54
  F('wall',c,[-w/2,e-.14,V],[w/2,e-.14,V],[L,Y,V],[-L,Y,V])
  for(let s of [-1,1]){
   F('ceramic',roof,[5.71*s,e,V-.59],[5.71*s,e,-.32],[L*s,Y,0],[L*s,Y,V-.59])
   F('plain',brown,[5.71*s,e,V-.61],[L*s,Y,V-.61],[L*s,Y-.18,V-.61],[5.71*s,e-.18,V-.61])
  }
  F('ceramic',roof,[-2.87,Y,V-.62],[2.87,Y,V-.62],[0,e+r,.39],[0,e+r,.39])
  window(-2.55,1.42,V,1.1,2.29,1,brown,true,true)
  for(let u of [0,2.93,-4.11])window(u,2.18,V,u<0?.69:.94,u<0?.82:1.52,1,brown,true)
  for(let u of [-2.01,-.35,2.09])window(u,4.96,V,.83,u<0?1.88:1.42,1,brown,true)
  B('wall',0xb69a74,0,3.73,V-.79,5.84,.27,1.67)
  for(let i=0;i<28;i++)B('plain',brown,-2.81+.207*i,4.3,V-1.6,.076,1.09,.083)
  for(let h of [3.95,4.83])B('metal',brown,0,h,V-1.6,5.86,.074,.083)
  for(let u of [-2.9,2.9])B('plain',brown,u,4.34,V-.81,.09,1.05,1.59)
  step(-2.58,V,-1,3,1.7)
 }else if(n===21){
  for(let s of [-1,1]){
   const X=s*(w/2+.52),Z=d/2+.43
   F('ceramic',roof,[X,e,Z],[X,e,-Z],[0,e+r,-Z],[0,e+r,Z])
   F('wall',c,[-w/2,e-.03,s*d/2],[w/2,e-.03,s*d/2],[0,e+r,s*d/2],[0,e+r,s*d/2])
   F('plain',iron,[X,e,Z],[X,e-.21,Z],[0,e+r-.21,Z],[0,e+r,Z])
   B('metal',iron,X,e,0,.15,.17,d+.9)
   for(let j=0;j<9;j++)B('oak',brown,X*(j+.5)/9,e+r*(1-(j+.5)/9)-.14,Z-.2,.14,.25,.34)
   window(s*1.87,1.91,d/2,1.43,1.54)
   window(s*1.14,5.13,d/2,1.11,1.53,1)
  }
 }else{
  hip(0,0,w+1,d+1,e,r,n===22?'metal':'ceramic')
  for(let u of [-1,1]){
   let x=u*(n===22?2.15:1.91)
   window(x,2.04,d/2,1.64,1.71,n===23?3:2,n===23?brown:white)
   if(n===23)B('plain',brown,x,2.35,d/2+.153,1.64,.061,.034)
  }
  if(n===22){
   box(-5.13,6.42,1.63,2.71,3.03,0xf0e8d3)
   B('metal',roof,-5.18,3.13,6.43,2.05,.15,3.1)
   window(-5.06,1.77,7.79,1.06,2.18,1,white,false,true)
   step(-5.03,7.81,1,4,1.36)
   for(let i=0;i<13;i++){
    let u=i/13-.5
    const pt=(a,b)=>[a*w*(1.-b),e+.025+b*r,(d/2+.5)-b*(w+1)/2]
    F('plain',i%4===0?0x8e644a:0x8e8275,pt(u,0),pt(u+.01,0),pt(u+.01,1),pt(u,1))
   }
  }
  chimney(-1.2,-1.56,e+r)
 }
 for(let s of [-1,1]){
  drip(s*(w/2-.03),n===36?V-.14:-V+.14,e)
  for(let u of [-.22*d,.18*d])pane(end(s),u,2.15,0,1.05,1.14)
 }
}
