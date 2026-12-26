import {upper,upperHouse} from './upper.js'
// Street fronts in the village survey frame. Width follows the ridge, positive
// local z is the right side of the axis. Heights are inferred in metres.
// House no, OSM way suffix, centre, w, d, angle, eave, rise, paint, roof, plinth, evidence
export const houses=[
 [27,88,352.47,-33.74,14.35,10.05,.14,4.35,3.48,0xd1aa64,0x434342,1.06,'Dark tiled roof, two skylights, raised hip on the garden side, covered entry and stone plinth. A red roof is visible in April 2012.'],
 [28,92,343.44,-4.61,11.65,10.7,.073,4.44,2.89,0xf1d3ac,0xbac0bf,1.36,'Metal roof, projecting salmon bay, clipped dormer, terrace rail and steps on the right.'],
 [29,62,322.73,21.14,17.2,6.75,.05,3.52,2.72,0xebd46c,0xc2593b,.53,'Yellow walls, red gable, five front windows, small porch and garage.'],
 [30,57,307.50,38.16,11.98,10.32,1.381,3.88,3.68,0xe2b18e,0x46454a,.55,'Two dark-trimmed roof dormers, pale peach render and a covered corner.'],
 [32,61,279.5,66.94,12.83,8.21,-.833,3.58,3.24,0xe3d8ce,0xb3795c,.37,'Gable, side addition and red-brown roof. The side facing the road is partly hidden.'],
 [33,59,258.42,57.55,12.15,8.45,.07,4.18,3.45,0xe1bd89,0x68534b,.66,'Recessed gabled house behind a line of conifers. Openings are approximate.'],
 [26,89,388.48,-49.35,20.08,10.12,-1.245,4.18,3.83,0xf6e2c6,0xc4cbd1,.89,'Cream walls, three white framed windows facing the bend, pale hipped roof and side entrance.'],
 [35,87,412.25,-69.51,12.85,12.5,1.791593,6.41,1.62,0xeee4ce,0xd58960,.65,'A red return and inset garage, shallow gable, stepped entrance and balcony. Tree cover hides part of the right side.'],
 [7,95,394.49,-11.44,12.56,8.94,.766,4.41,2.83,0xebbd4d,0xaa6951,1.06,'Ochre half of a joined pair. Projecting end room, narrow attic window and three road windows.'],
 [8,94,403.5813,-20.185,12.67,8.94,.766,4.41,2.83,0xe9bb8c,0xac362b,1.06,'Peach half, blank end gable, white shutters, dark lower cladding and red metal roof.'],
 [6,36,336.22,50.39,17.1,10.25,.157,3.39,3.62,0xe6e0d6,0x475368,.34,'Dark standing seams, two small high windows and one larger white window facing the road. The 2025 roof extends past the mapped outline.'],
 [4,33,300.98,80.87,14.41,7.92,.127,3.53,2.77,0xf3f1ed,0xaebac7,.72,'White cladding on a brick base, paired windows, sheet roof and two chimneys.'],
 [3,31,331.16,83.31,15.37,5.94,.139,3.02,2.15,0xc2b7a1,0x92897c,.33,'Low house with a mixed metal and weathered roof, two small front windows and a projecting awning. The rear is uncertain.'],
 [2,51,286.93,95.78,6.62,9.8,.705,3.33,2.74,0xcac1b1,0x94604b,.16,'Two windows in an unpainted end section, adjoining the pale façade under one continuous weathered roof.'],
 [1,52,279.387,102.199,13.19,9.8,.705,3.33,2.74,0xdaddda,0x976e54,.16,'Light façade, recessed brown door and low step. The paired roof line is clearer than the internal property boundary.']
]
houses.push(...upper)
const way=q=>typeof q[1]==='string'?q[1]:'511033'+q[1]
export const byId=new Map(houses.map(q=>[way(q),q]))
export const footprint=q=>[way(q),...q.slice(2,7),q[7]+q[8]]
// First tread centre, going, tread length, width and rise in the local
// house frame. The garden paving uses the outside edge of the same flight.
export const flights={
 27:{count:6,start:1.57,going:.33,length:.345,width:3.17,rise:.168},
 28:{count:8,start:1,going:.34,length:.35,width:1.41,rise:.174,z:6.1},
 29:{count:3,start:.23,going:.35,length:.36,width:1.72,rise:.18,x:-1.18}
}
export function renderHouse(P,q,base){
 let [n,,x,z,w,d,a,e,r,color,roof,b]=q
 P.frame(x,z,a)
 const B=P.block,F=P.face,pi=Math.PI,half=pi/2
 const tile=[27,29,30,33].includes(n),pair=[1,2,7,8].includes(n)
 const white=0xeee8d8,dark=0x483229,metal=0x524743,red=0xc17254
 const trim=[4,6,8,26,1,2,3,32].includes(n)?white:dark
 const foot=n===4?0x9e5036:n===28?0xb5674c:n===27?0xa49179:pair?0x684941:0x937968
 const main=(u,v,l,t,h,c,pl=b)=>{
  P.part?.({kind:'shell',id:way(q),color:c,plinth:P.xyz(0,pl,0)[1]})
  B('wall',c,u,(h+base)/2,v,l,h-base,t,0,true,.78)
  P.part?.({kind:'plinth'})
  B(n===27||n===26?'stone':'wall',foot,u,(pl+base)/2,v,l+.039,pl-base,t+.038,0,false,.68)
  P.part?.(null)
  B('plain',n===27?white:foot,u,pl,v,l+.12,.084,t+.12)
 }
 function pane(B,u,y,depth,W=1.48,H=1.43,door=false,c=trim,div=2){
  if(B.point)P.part?.({kind:door?'door':'window',id:way(q),center:B.point(u,y,depth),
    right:B.point(u+1,y,depth),w:W,h:H,div,color:c,trim:color})
  B('plain',0x3e332b,u,y,depth+.023,W+.14,H+.14,.079)
  B('plain',c,u,y,depth+.072,W+.05,H+.05,.086)
  if(!door){
   for(let i=0;i<div;i++){
    const k=u-W/2+W/div*(i+.5)
    B('glass',i%2?0x41535a:0x33404a,k,y,depth+.117,W/div-.084,H-.105,.017)
    B('plain',0x536266,k,y+H*.27,depth+.129,W/div-.097,H*.31,.009)
   }
   B('plain',c===dark?0x795645:white,u,y-H/2-.065,depth+.135,W+.2,.092,.24)
  }else{
   for(let i=-1;i<=1;i++)B('oak',0x67402c,u+i*W*.3,y,depth+.131,W*.28,H-.07,.036)
   B('metal',0xe3bd85,u+W*.34,y,depth+.17,.13,.055,.07)
  }
  P.part?.(null)
 }
 function ridge(u,v,l,t,y,rise,c,hip=0,material=tile?'ceramic':'metal',wall=color,attached=false,edge=.34){
  const D=t/2+edge,L=l/2+(attached?0:edge),R=L-hip
  const A=[[-L,D],[L,D],[L,-D],[-L,-D]].map(([i,j])=>[i+u,y,j+v])
  const peak=(i,j=n===35?-2.01:0)=>[u+i*R,y+rise,v+j]
  for(let s of [-1,1]){
   const j=s===1?0:2
   F(material,c,A[j],A[j+1],peak(s),peak(-s),.88)
   B('plain',metal,u,y-.06,v+s*D,2*L,.157,.129)
   if(!hip||hip<.9){
    const g=u+s*l/2
    F('wall',wall,[g,y-.02,v+s*t/2],[g,y-.02,v-s*t/2],[g,y+rise-.025,v+(n===35?-2.01:0)],[g,y+rise-.025,v+(n===35?-2.01:0)])
   }else{
    F(material,c,A[(j+1)%4],A[(j+2)%4],peak(s),peak(s),.83)
   }
   if(!hip&&!attached)for(let j of [-1,1]){
    let a=u+s*(L-.035),v0=v+j*D
    F('plain',metal,[a,y-.14,v0],[a,y+rise-.14,v+(n===35?-2.01:0)],[a,y+rise+.015,v+(n===35?-2.01:0)],[a,y+.015,v0])
   }
   if(!tile&&n!==35&&material==='metal')for(let i=-R+.54;i<R-.08;i+=.79){
     F('plain',0x696362,[u+i,y+.017,v+s*D],[u+i+.033,y+.017,v+s*D],[u+i+.033,y+rise+.017,v],[u+i,y+rise+.017,v])
   }
  }
  F('plain',0x554335,...[A[3],A[2],A[1],A[0]].map(([x,y,z])=>[x,y-.052,z]))
  B('metal',c,u,y+rise+.018,v+(n===35?-2.01:0),2*R+.025,.105,.143)
 }
 const chimney=(x,v,y)=>{
  B('wall',0xb69b7f,x,y-.71,v,.57,2.64,.64)
  B('plain',metal,x,y+.62,v,.7,.128,.77)
 }
 const drip=(u,v,h)=>{B('metal',metal,u,h*.5,v,.115,h,.125);for(let j=.51;j<h;j+=1.8)B('plain',0x443b33,u,j,v,.132,.072,.143)}
 if(typeof q[1]==='string')return upperHouse(P,q,base,{main,pane,chimney,drip,end:s=>P.turned(w*.5*s,0,s*half).B})
 main(0,0,w,d,e,color)
 if(n===32){
  main(2.3,4.72,4.63,1.86,3.17,color)
  F('metal',roof,[.02,3.15,5.96],[4.79,3.15,5.96],[4.79,4.62,2.85],[.02,4.62,2.85])
  pane(B,2.28,1.89,5.68,1.64,1.29,false,white)
 }
 let hip=n===26?4.42:n===3?2.85:0
 if(n===28){
   // Short return below each ridge end. Keep the window in the vertical gable.
   const D=d/2+.34,L=w/2+.34,A=4.18,y=7.33,t=.4
   const z=D*t,h=e+(y-e)*(1-t)
   for(const sign of [-1,1]){
    const x=sign*L,g=sign*w/2
    const v=(u,f)=>[u,e+f*(y-e),sign*D*(1-f)]
    F('metal',roof,v(-L,0),v(L,0),v(L,1-t),v(-L,1-t))
    F('metal',roof,v(-L,1-t),v(L,1-t),v(A,1),v(-A,1))
    F('metal',roof,[x,h,-z],[x,h,z],[sign*A,y,0],[sign*A,y,0])
    F('wall',color,[g,e-.01,-d/2],[g,e-.01,d/2],[g,h,z],[g,h,-z])
    B('plain',metal,0,e-.056,sign*D,2*L,.14,.129)
    B('plain',metal,x,h,0,.09,.101,2*z)
    for(let i=-L+.46;i<L;i+=.76){
      const p=(x,s)=>{let a=v(x,s);a[1]+=.02;return a}
      let k=Math.abs(i)<A?1:1-t*(Math.abs(i)-A)/(L-A)
      F('plain',0x696362,p(i,0),p(i+.026,0),p(i+.026,k),p(i,k))
    }
   }
   B('metal',roof,0,y,0,2*A,.094,.13)
 }else ridge(0,0,w,d,e,r,roof,hip,undefined,color,pair,n===4?.76:.34)
 const side=(s)=>P.turned(0,d*.5*s,s===1?0:pi).B
 const end=(s)=>P.turned(w*.5*s,0,s*half).B
 const add=(s,us,y=2.13,W=1.35,h=1.35)=>us.forEach(u=>pane(side(s),u,y,0,W,h))
 for(let s of [-1,1])drip(-w*.5+.12,s*(d*.5+.127),e)
 if(n!==8&&n!==7)chimney(-w*.16,-.64,e+r-.04)
 if(n===27){
  // Raised western bay, hipped cap and a clipped gable at the east entry.
  const cx=-4.67,cz=3.17
  main(cx,cz,4.99,5.66,6.93,color)
  P.roof('ceramic',roof,cx,6.96,cz,5.91,6.53,2.1,.025,.61)
  for(const s of [-1,1])drip(cx+s*2.445,6.106,6.97)
  for(const y of [2.67,5.58])pane(B,cx,y,6,1.63,1.42,false,dark,3)
  add(1,[-.85,3.68],2.67,1.56,1.42)
  add(-1,[-4.8,-.4,4.15],2.4)
  let E=end(1);pane(E,0,5.53,0,1.35,1.45);pane(E,-3.73,2.48,0,1.3,1.42)
  pane(E,.92,2.14,0,1.12,2.21,true)
  const f=flights[n]
  for(let j=0;j<f.count;j++)E('wall',0x9a8b7b,0,f.rise*.5*(f.count-j),f.start+j*f.going,f.width,f.rise*(f.count-j),f.length)
  E('stone',0x998979,0,.52,.82,3.96,1.04,1.68)
  E('metal',metal,0,3.55,.85,4.52,.17,2.13)
  for(let s of [-1,1]){
   E('plain',metal,1.79*s,2.26,1.58,.12,2.52,.12);E('plain',metal,s*1.79,1.9,.92,.09,.086,1.63)
   for(let j=0;j<9;j++)E('plain',metal,s*1.79,1.45,.18+j*.176,.036,.94,.034)
  }
  E('ceramic',roof,0,7.48,-.14,1.88,.105,.72)
  for(let i of [-.33,1.81]){
    let pt=(u,v,h)=>[i+u,e+r-v*r/(d/2+.34)+h,v]
    for(let [m,c,l,o]of [['metal',0xbcb7a6,.59,.035],['glass',0x72838d,.51,.06]])F(m,c,pt(-l,3.05,o),pt(l,3.05,o),pt(l,1.94,o),pt(-l,1.94,o))
  }
  chimney(3.33,-.55,7.71);drip(w/2-.07,d/2+.121,e)
  pane(end(-1),-.95,2.4,0)
 }else if(n===28){
  main(-2.05,d/2+.52,4.46,1.39,e,red)
  B('plain',metal,-2.05,e+.06,d/2+.3,4.77,.19,2.6)
  pane(B,-2.05,2.86,d/2+1.218,1.72,1.58)
  pane(B,3.71,2.88,d/2,1.71,1.59)
  pane(B,.86,2.55,d/2,1.1,2.36,true)
  // Dormer returns are buried inside the main slope.
  B('wall',color,-.74,5.68,3.21,3.63,2.14,4.47)
  P.turned(-.74,3.19,half).B('plain',metal,0,6.68,0,5.04,.12,4.08)
  const cap=[[-2.8,6.71,5.67],[1.32,6.71,5.67],[-.74,8.07,5.67]]
  F('wall',color,...cap,cap[2])
  for(let i=0;i<2;i++)F('metal',roof,cap[i],[cap[i][0],6.71,.55],[-.74,8.07,.55],cap[2])
  pane(B,-.74,5.73,5.445,1.53,1.46)
  // Keep the receiver strips. The shared guard follows the measured bay
  // width and seats on the top of the slab, with returns to the facade.
  P.part?.({kind:'guard',center:P.xyz(-2.05,e+.155,d/2+1.54),right:P.xyz(-1.05,e+.155,d/2+1.54),
    width:4.55,depth:1.54,height:1.01,color:metal})
  for(let u=-4.23;u<.39;u+=.36)B('plain',metal,u,5.14,6.9,.033,.94,.04)
  for(let y of [4.82,5.52])B('metal',metal,-2.03,y,6.91,4.64,.04,.043)
  P.part?.(null)
  const f=flights[n]
  for(let i=0;i<f.count;i++)B('wall',0xbda58e,f.start+i*f.going,f.rise*.5*(f.count-i),f.z,f.length,f.rise*(f.count-i),f.width)
  for(let i=0;i<f.count;i++)B('metal',0x7e4735,f.start+i*f.going,f.rise*(f.count-i)+.44,6.81,.037,.88,.04)
  F('plain',0x73432f,[.82,2.28,6.8],[3.62,.85,6.8],[3.62,.91,6.8],[.82,2.34,6.8])
  const E=end(1);E('wall',red,0,3.26,.02,2.46,5.72,.08);pane(E,0,5.43,.068,1.17,1.19)
  for(let v of [-2.86,2.86])pane(E,v,2.71,0,1.18,1.53)
  add(-1,[-3.4,.7,3.5],2.71)
 }else if(n===29){
  add(1,[1.43,5.76],1.91,1.72,1.56);add(-1,[-6,-3,1,5])
  main(-3.63,d*.5+.27,4.30,1.33,3.38,color)
  for(let i of [-4.91,-3.44,-2.09])pane(B,i,1.93,d/2+.936,1,1.51)
  pane(B,-.8,1.63,d/2,1.09,2.21,true)
  F('ceramic',roof,[-6.04,3.36,4.62],[-1.23,3.36,4.62],[-1.23,4.54,2.65],[-6.04,4.54,2.65])
  const f=flights[n]
  for(let i=0;i<f.count;i++)B('wall',0xb79e87,f.x,f.rise*.5*(f.count-i),d/2+f.start+i*f.going,f.width,f.rise*(f.count-i),f.length)
  drip(w/2-.05,d/2+.14,e)
 }else if(n===30){
  add(1,[-1.14,2.66],2.04,1.47,1.58)
  for(let u of [-1.14,2.66]){
   B('wall',color,u,4.68,d/2-1.54,1.99,1.72,2.73)
   pane(B,u,4.86,d/2-.175,1.46,1.21)
   let apex=[u,6.24,d/2+.04]
   F('wall',color,[u-1.0,5.47,d/2-.14],[u+1,5.47,d/2-.14],apex,apex)
   for(let s of [-1,1])F('metal',roof,[u+1.21*s,5.43,d/2+.04],[u+1.21*s,5.43,d/2-3.92],[u,6.24,d/2-3.92],apex)
  }
  add(-1,[-3,1,3]);pane(B,-4,1.71,d/2,1.22,2.26,true)
  B('metal',roof,-4.07,3.46,d/2+.46,2.86,.16,1.45)
  B('wall',color,-5.26,1.75,d/2+1.04,.3,3.47,.28)
 }else if(n===7||n===8){
  add(-1,[-3.18,-.04,3.18],2.48,1.09,1.43)
  const E=end(-1)
  if(n===7){
   P.rect(-w/2-.93,1.95,1.05,2.07,4.11,4.3);E('wall',color,1.05,1.95,.93,4.3,4.11,2.07);E('metal',metal,1.05,4.03,.93,4.64,.22,2.35)
   for(let u of [.11,1.96])pane(E,u,2.53,2,1.25,1.5)
   pane(E,0,5.81,0,.8,1.64);pane(E,-2.16,2.51,0,1.12,1.47);E('metal',metal,-2.16,3.69,.54,2.21,.1,1.3)
  }else for(let u of [-3.18,-.04,3.18])side(-1)('plain',0xd8d4c4,u,2.48,.18,1.08,1.42,.1)
  add(1,[-4.31,0,4.3])
 }else if(n===6){
  for(let [u,h,v,l] of [[-4.5,2.96,.53,.49],[-1.04,2.42,.44,.64],[.96,1.99,.96,1.21]])pane(side(-1),u,h,0,v,l,false,white,v<.8?1:2)
  add(1,[-5,-1,4]);pane(end(-1),1.43,1.92,0)
 }else if(n===4){
  add(-1,[-5.75,-1.41,3.58],1.99,1.65,1.38)
  chimney(2.09,.08,6.44);add(1,[-4.7,.55,4.7])
  for(let j=0;j<22;j++)side(-1)('plain',0xc3c2bc,0,.79+j*.119,.015,w,.012,.019)
 }else if(n===1||n===2){
  add(-1,n===2?[-1.04,2.0]:[-5.81,-1.04,3.12],1.77,1.33,1.47)
  if(n===1){pane(side(-1),-3.53,1.29,0,.99,2.28,true,dark);side(-1)('wall',0xa49786,-3.53,.13,.28,1.43,.26,.56)}
  add(1,[-2.5,2.52])
  }else if(n===3){
  for(let u of [-2.12,-4.41])pane(side(-1),u,1.87,0,1.09,1.29,false,white)
  pane(side(-1),-5.95,1.46,0,.93,2.11,true)
  B('metal',0x755847,5.11,2.83,-3.42,3.42,.19,1.47)
  pane(end(1),-.48,1.85,0,1.13,1.39)
  chimney(3.23,.09,5.16)
  const pos=(u,f)=>[u,e+r*f+.032,-3.31*(1-f)]
  F('slate',0xc8b895,pos(-7.93,0),pos(.41,0),pos(.41,1),pos(-5.17,1))
 }else if(n===35){
  const E=end(-1)
  for(let h of [2.26,5.01])pane(E,-3.75,h,0,1.99,1.46,false,white)
  pane(E,-1.08,5.12,0,1.12,.92,false,white)
  pane(E,-1.17,2.07,0,1.01,2.24,true)
  E('wall',0xa65042,1.49,4.55,.11,2.84,3.77,.27)
  E('oak',0x774222,3.1,1.19,.12,3.62,2.44,.19)
  E('wall',white,3.47,2.93,.63,5.46,.31,1.38)
  E('metal',metal,3.47,4.02,1.29,5.49,.094,.09)
  for(let i=0;i<=23;i++)E('oak',0x774530,.84+i*.229,3.54,1.28,.083,1,.077)
  for(let i=0;i<7;i++)E('stone',0x9f9585,-1.16,.077*(7-i),.36+i*.34,1.42,.154*(7-i),.35)
  for(let s of [-1,1])for(let h of [2.1,4.96])add(s,[-2.33,2.71],h)
  chimney(4.31,1.67,8.12)
  F('glass',0x293341,[1.52,e+.71,4.73],[4.07,e+.71,4.73],[4.07,e+1.49,2.51],[1.52,e+1.49,2.51])
 }else{
  add(1,[-.31*w,.06*w,.32*w]);add(-1,[-.29*w,.23*w])
  for(let s of [-1,1])for(let u of (n===26&&s===-1?[-3.28,0,3.28]:[-.23*d,.23*d]))pane(end(s),u,2.25,0,n===26?1.65:1.44,1.49)
  if(n===26){main(3.52,6.1,6.46,3.47,e,color);P.roof('metal',roof,3.52,e+.015,5.48,7.42,5.67,2.39,1.26,.09)}
 }
}
