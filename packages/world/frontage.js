import district from '../../places/sk/localities/zborov/geo/district.json' with {type:'json'}
const {sin,cos,PI,abs,hypot}=Math
const streets=district.names.slice(0,6)
const lines=streets.flatMap(n=>district.streets[n].flatMap(([width,p])=>p.slice(1).map(([X,Z],i)=>{
 let [x,z]=p[i],l=hypot(X-x,Z-z)
 return {n,x,z,l,u:(X-x)/l,v:(Z-z)/l,width}
})))
// plaster, roof, storeys, roof profile, trim, opening count
const survey={
51103420:[0xfaf8eb,0xad392d,1,.82,0xffffff,2],51103321:[0xe2c9a5,0x555455,2,0,0x463831,4],51103323:[0xe7b074,0xbcbec1,1,.84,0xffffff,2],50952278:[0xffda7e,0x854d43,2,.37,0xd67863,4],50952295:[0xefece0,0x737071,1,.7],50952294:[0xb5c696,0x4b5052,1,.8],
51103271:[0xe0caa7,0x686865,2,0,0xfaf6ec,15],50952382:[0xfffaf1,0x534f47,2,.6,0xf6f4ee,3],
50952069:[0xfffaf1,0x484853,1,1,0xb74231,2],50952462:[0xe8e3d1,0x674334,1,.36],
50952263:[0xf6e7c6,0x4c4740,1,.4],50952065:[0xe9ca99,0x714838,1,.83,0xb95338],
50952471:[0xefbeae,0xad4032,1,.42,0xfaf5e8,2],50952448:[0xe2cbab,0x775343,1,1,0x623928],
50952439:[0xf8e8c3,null,1,1,0xfff9e5,2],50952505:[0xfffbf3,0xb64435,1,1,0xfaf5e8,2],
50952428:[0xe0dcc9,0x974c37,1,.42],50952442:[0xffc199,0x533728,1,.41,0x674333],
50952507:[0xf7f3e8,0x776e6a,2,.08,0xae4134],51103294:[0xf6c498,0x65656a,1,.42,0xfff9e9,2]}
export function frontage(id,x,z,a,w,d){
 let name=district.lots[id]?.[0],best=Infinity,dir,offset
 for(let {n,x:X,z:Z,l,u,v,width} of lines){
  if(!l||streets.includes(name)&&n!==name)continue
  let j=Math.min(l,Math.max(0,(x-X)*u+(z-Z)*v)),dx=X+j*u-x,dz=Z+j*v-z,r=hypot(dx,dz)
  if(r<best){best=r;dir=Math.round((Math.atan2(dx,dz)-a)*2/PI);offset=r-width/2}
 }
 if(id==="50952069")dir=-1 // south-facing gable beneath the north–south ridge
 if(best>25&&!streets.includes(name)&&!survey[id]||!isFinite(best))return
 return {x,z,t:dir*PI/2,l:dir%2?d:w,g:dir%2?w:d,offset,s:survey[id]||[]}
}
export function dress(fine,F,id,e,rise,seed,clear){
 const {t,l,g,s,offset}=F,{B,Q,f}=fine.turned(sin(t)*g/2,cos(t)*g/2,t)
 const count=s[5]||Math.min(6,Math.max(2,Math.floor(l/2.65))),floors=s[2]||Math.max(1,Math.floor(e/2.8))
 if(id=="51103271")B("wall",0xfaf7f0,0,e*.245,.014,l,e*.49,.043)
 if(id=="50952382"){B("metal",0x373336,0,2.91,.26,l,.39,.54);for(let j=0;j<14;j++)B("plain",0xedece2,l*.16,.52+.148*j,.18,l*.59,.138,.06)}
 const trim=s[4]||(seed<.35?0x634739:0xeee9db),tin=0x504b46
 const pane=(c,u,y,v,w,h,m='plain')=>Q(m,c,[u-w/2,y-h/2,v],[u+w/2,y-h/2,v],[u+w/2,y+h/2,v],[u-w/2,y+h/2,v])
 if(s[3]!==1)B('metal',tin,0,e-.14,.39,l+.86,.145,.16)
 B('metal',tin,l*.46,e*.49,.13,.098,e,.11)
 for(let k=0;k<floors;k++)for(let j=0;j<count;j++){
  let x=l*((j+.5)/count-.5),door=!k&&count>2&&j===(id=="50952382"?0:1),level=e/floors,h=door?2.18:Math.min(1.6,level*.49),y=door?1.2:level*(k+.57),w=Math.min(l/count*.64,door?1.08:id=='51103271'?.88:1.64)
  B('wall',trim,x,y,.046,w+.24,h+.22,.124)
  pane(0x322c28,x,y,.114,w+.08,h+.08)
  pane(door?0x604535:0x253640,x,y,.126,w,h,door?'oak':'glass')
  if(door){
   pane(0x314247,x,y+.34,.14,w*.64,.85,'glass')
   B('metal',tin,x,y+h/2+.28,.51,w+.64,.11,1.1)
   B('stone',0xa2998a,x,.035,.29,w+.5,.19,.65)
   B('metal',0xbcaf92,x+w*.34,1.08,.18,.18,.038,.08)
  }else{
   pane(0xf2ede1,x,y,.14,.072,h)
   pane(0xf2ede1,x,y+.27*h,.15,w,.055)
   B('metal',0xb7b0a4,x,y-h/2-.09,.15,w+.34,.073,.33)
   if(id=='50952439'||!s.length&&seed>.78){
    B('oak',0x874634,x,y-h/2,.26,w*.84,.19,.22)
    for(let i=-2;i<=2;i++)B('leaf',i%2?0x426530:0xc33835,x+i*w*.16,y-h/2+.17,.26,.17,.19,.19)
   }
  }
 }
 if(id=="50952278"){B("plain",0xaa3023,0,e*.42,.74,l*.8,.23,1.49);B("stone",0xcb856a,0,e*.51,.57,l*.91,.21,1.2);for(let j=-12;j<=12;j++)B("metal",0x292621,j*l*.036,e*.51+.49,1.13,.046,.93,.053);B("metal",tin,0,e*.51+.94,1.13,l*.9,.07,.08)}
 fine.endFacade?.()
 const v=Math.min(4,offset-g/2-1.65)
 if(id==="50952069"||v<1.6||xDuk(F)||l<5||!clear(v))return
 const iron=id=='50952505'||id=='50952507'?0x983a33:0x49443d
 let L=l*.54,u=l*.19
 B('stone',0xa09786,u,.07,v,L,.36,.23)
 for(let y of [.39,1.06])B('metal',iron,u,y,v,L,.057,.075)
 for(let j=0;j<=Math.ceil(L/.23);j++){
  let X=u+L*(j/Math.ceil(L/.23)-.5)
  if(j%9===0)B('wall',0xc8baa4,X,.54,v,.21,1.36,.24)
  else pane(iron,X,.69,v+.016,.047,.94)
 }
}
function xDuk({x,z}){return x>165&&x<600&&z>-125&&z<165}

// Follow the grade at both edges. Leave intersecting roads and bridge decks clear.
export function sidewalks(painter,point,clear,register){
 for(const {n,x,z,l,u,v,width} of lines){
  if(n===streets[0]||n===streets[1]||width<4)continue
  let N=Math.ceil(l/1.55)
  for(let sign of [-1,1])for(let j=0;j<N;j++){
   const xy=(k,r)=>[x+u*l*k/N-sign*v*(width/2+r),z+v*l*k/N+sign*u*(width/2+r)]
   let [X,Z]=xy(j+.5,.85)
   if(n==="SNP"&&X>45&&X<70&&Z>-369&&Z< -291&&sign===-1)continue
   if(n==="Obrancov mieru"&&X<77&&X>39&&Z>-49&&Z< -9&&width<6)continue
   if(!clear({x:X,z:Z,a:Math.atan2(-v,u),w:l/N,d:1.25}))continue
   register?.(xy(j,.85),xy(j+1,.85))
   const p=(k,r,h)=>point(...xy(k,r),h)
   const strip=(m,c,r,h,s,t)=>painter.quad(m,c,p(j,r,h),p(j+1,r,h),p(j+1,s,t),p(j,s,t))
   strip('plain',0x978e7f,.09,-.08,.09,.124)
   strip('stone',0xbfb5a4,.09,.124,.26,.124)
   strip('paving',0xb1a795,.26,.124,1.55,.092)
   strip('plain',0x736757,1.55,.092,1.55,-.07)
  }
 }
}
