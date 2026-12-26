// Makovica, winter household. Interpretive figures and transport built in metres.
// All clothing, tools and poses here are illustrations. The March store list
// describes tack and clothing, not the appearance or occupations of these people.
import * as T from 'three'
const {PI,sin,cos,abs,hypot,pow}=Math, tau=PI*2, signs=[-1,1]
const id=p=>p
const add=(p,q)=>p.map((v,i)=>v+q[i])
const sub=(p,q)=>p.map((v,i)=>v-q[i])
const mul=(p,t)=>p.map(v=>v*t)
const cross=([x,y,z],[a,b,c])=>[y*c-b*z,z*a-x*c,x*b-y*a]
const unit=p=>mul(p,1/(hypot(...p)||1))
const mix=(p,q,t)=>add(mul(p,1-t),mul(q,t))
const turn=(a,origin=[0,0,0])=>([x,y,z])=>add([cos(a)*x+sin(a)*z,y,cos(a)*z-sin(a)*x],origin)
const sides=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*tau/n,i))
const leather=0x513329, sole=0x281d1b, gold=0xc29450, iron=0x565455, silver=0x9c9689, dark=0x251b1a, linen=0xe5d9bb, brass=0x987242
const metal=new Set([gold,silver,brass,iron])
// UV carries physical response. Different finishes in one indexed draw call.
function material(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.8})
 m.name='Household • wool, leather, tin and wood'
 m.onBeforeCompile=s=>{
   const vars='varying vec3 vLifePos; varying vec2 vLifeFinish;\n'
   s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLifePos = position; vLifeFinish=uv;')
   s.fragmentShader=vars+s.fragmentShader
    .replace('#include <roughnessmap_fragment>','float roughnessFactor = vLifeFinish.x;')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor = vLifeFinish.y;')
    .replace('#include <color_fragment>',`#include <color_fragment>
    vec3 aLife=fract(floor(vLifePos*340.)*vec3(.1031,.103,.0973));
    aLife+=dot(aLife,aLife.yzx+33.33);
    float fuzz=fract((aLife.x+aLife.y)*aLife.z);
    float mask=1.-smoothstep(0.002,0.008,length(fwidth(vLifePos)));
    diffuseColor.rgb*=1.+(fuzz-.5)*.22*mask;`)
 }
 m.customProgramCacheKey=()=>'makovica-life-1'
 return m
}
function atelier(){
 const pos=[],idx=[],rgb=[],finish=[]
 let seed=517,tmp=new T.Color(),cr,cg,cb,rough,metallic
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function tint(color){
   tmp.setHex(color);cr=tmp.r;cg=tmp.g;cb=tmp.b
   metallic=metal.has(color)?.50:0
   rough=metallic?.41:color===leather||color===sole||color===0x43302a?.58:cr>cg*1.9&&cg>.14?.63:.86
 }
 function vertex(p,s=1){
   pos.push(...p)
   s*=.954+.092*random()
   rgb.push(cr*s,cg*s,cb*s)
   finish.push(rough,metallic)
   return pos.length/3-1
 }
 function link(start,n) {
   for(let j=0;j<n;j++){
     const a=start+j,b=start+(j+1)%n
     idx.push(a,b,b+n,a,b+n,a+n)
   }
 }
 function lid(start,n,top){
   let a=pos.length/3
   for(let i=0;i<n;i++) {
     const k=3*(start+i)
     vertex([pos[k],pos[k+1],pos[k+2]],top?.96:.61)
   }
   for(let i=1;i<n-1;i++)top?idx.push(a,a+i,a+i+1):idx.push(a,a+i+1,a+i)
 }
 // Loft elliptical sections with optional gathered folds in woven fabric.
 // Section [altitude, half width, half depth, forward, lateral, tone, fold amplitude]
 function loft(color,sections,n=16,map=id,detail=null,caps=true){
   tint(color)
   let a=pos.length/3
   for(let i=0;i<sections.length;i++){
     const [h,w,d,z=0,x=0,shade=1,f=0]=sections[i]
     for(let j=0;j<n;j++){
       let t=tau*j/n,pleat=f*(sin(9*t+.7*h)+.32*sin(15*t-1.5*h)+.47*cos(5*t+3*h))
       let p=[x+(w+pleat)*sin(t),h,z+(d+pleat)*cos(t)]
       vertex(map(detail?detail(p,t,i):p),shade*(1+pleat*6))
     }
     if(i)link(a+(i-1)*n,n)
   }
   if(caps){lid(a,n,false);lid(a+(sections.length-1)*n,n,true)}
 }
 function egg(color,[x,y,z],w,h=w,d=w,n=10,map=id){
   let rings=[],half=Math.max(4,Math.round(n*.57))
   for(let i=0;i<=half;i++){
     let t=PI*(i/half-.5),r=Math.max(.014,cos(t))
     rings.push([y+h*sin(t),r*w,r*d,z,x,.90+.10*sin(t)])
   }
   loft(color,rings,n,map,null,false)
 }
 function tube(color,points,width,n=7,map=id,edge=null,depth=1){
   tint(color)
   const a=pos.length/3
   let ref=edge??(abs(unit(sub(points[1],points[0]))[0])<.85?[1,0,0]:[0,0,1])
   for(let i=0;i<points.length;i++){
     let y=unit(sub(points[Math.min(points.length-1,i+1)],points[Math.max(0,i-1)])),z=unit(cross(ref,y)),x=unit(cross(y,z))
     ref=x
     let w=Array.isArray(width)?width[i]:width
     for(let j=0;j<n;j++){
       let t=tau*j/n
       vertex(map(add(points[i],add(mul(x,w*sin(t)),mul(z,w*depth*cos(t))))))
     }
     if(i)link(a+(i-1)*n,n)
   }
   lid(a,n,false); lid(a+(points.length-1)*n,n,true)
 }
 const rod=(color,a,b,r,n=7,map=id)=>tube(color,[a,b],r,n,map)
 function box(color,center,w,h,d,map=id){
   tint(color)
   for(let axis=0;axis<3;axis++)for(let s of signs){
     let a=pos.length/3
     for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       let q=[s,u,v*s]
       vertex(map(add(center,[w,h,d].map((e,i)=>e*.5*q[(i-axis+3)%3]))),axis===1&&s<0?.68:1)
     }
     idx.push(a,a+1,a+2,a,a+2,a+3)
   }
 }
 function loop(color,center,r,s,map=id,n=18){
   tube(color,Array.from({length:n+1},(_,i)=>add(center,[r*sin(tau*i/n),r*cos(tau*i/n),0])),s,6,map,[0,0,1])
 }
 function geometry(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(finish,2))
   g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g
 }
 return {loft,egg,tube,rod,box,loop,geometry,random}
}

// A portrait assembled around the bridge of the nose. Small departures from
// bilateral symmetry keep adjacent people from reading as identical copies.
function portrait(A,kind,v,costume,pitch,yaw,neck,bare=false){
 const {loft,tube,egg,rod}=A
 const guard=kind==='guard',woman=kind==='servant'||kind==='cook'
 const [cloth,edge,flesh,hair]=costume
 const shade=woman?0xb67556:0x9e5f48
 const yawMap=turn(yaw,neck)
 const map=([x,y,z])=>yawMap([x,y*cos(pitch)-z*sin(pitch),z*cos(pitch)+y*sin(pitch)])
 const head=[
 [.010,.020,.018,.041,0,.59],[.018,.030,.037,.033,0,.72],[.033,.048,.055,.015],
 [.050,.059,.064,.006],[.065,.068,.071,0],[.085,.074,.079,-.001],
 [.103,.075,.080,-.003],[.115,.074,.079,-.004,0,.83],
 [.130,.076,.084,-.003],[.152,.077,.086,-.006],[.188,.072,.081,-.010],
 [.214,.052,.062,-.013],[.229,.018,.034,-.014]]
 loft(flesh,head,22,map,(p,t,i)=>{
   const side=Math.abs(sin(t))
   if(cos(t)>0){
     p[2]+=side*side*.018*cos(t)
     if(i===7)p[2]-=.006*Math.sin(side*PI)
     if(i===5)p[2]+=.003*Math.sin(side*PI)
   }
   return p
 })
 for(let s of signs){
   egg(flesh,[s*.075,.092,-.013],.014,.028,.016,9,map)
   egg(shade,[s*.085,.096,-.010],.006,.017,.010,8,map)
   // Narrow eyelids and cheek shadows
   let a=s*.030
   egg(shade,[a,.105,.073],.018,.008,.004,9,map)
   egg(0xd8c7ac,[a,.106,.076],.0123,.0041,.0025,10,map)
   egg(dark,[a,.106,.078],.0043,.004,.0016,8,map)
   tube(hair,[[a-.013,.107,.074],[a,.110,.079],[a+.013,.107,.073]],.0014,5,map)
   egg(linen,[a-.001,.108,.0797],.0008,.0008,.0004,6,map)
   tube(hair,[[s*.011,.118,.079],[a,.122,.073],[s*.047,.120,.062],[s*.054,.116,.054]],[.0032,.0043,.0033,.0007],6,map)
   egg(flesh,[s*.009,.078,.080],.007,.006,.008,8,map)
   egg(0x784536,[s*.008,.075,.086],.004,.002,.002,7,map)
 }
 loft(flesh,[[.074,.004,.005,.082],[.080,.011,.012,.084],[.090,.008,.010,.082],[.117,.007,.007,.076],[.130,.010,.006,.074]],10,map)
 tube(0x994e40,[[-.020,.052,.068],[-.008,.053,.071],[0,.052,.072],[.008,.054,.071],[.019,.052,.068]],[.001,.003,.0026,.003,.001],7,map)
 egg(0xb96b58,[0,.048,.071],.015,.003,.003,8,map)
 // Hair at the nape, temples and eyebrows, visible under the cap
 egg(hair,[0,.126,-.054],.078,.099,.059,12,map)
 for(let s of signs){
   tube(hair,[[s*.06,.17,.029],[s*.073,.139,.026],[s*.072,.104,.022],[s*.07,.087,.02]],[.023,.017,.010,.003],7,map)
   if(!bare)for(let i=0;i<4;i++){
     let x=s*(.067-.017*i),z=-.043-.014*i
     tube(hair,[[x,.116,z],[x*1.15,.071,z-.002],[x,.036,z],[x+s*.006,.013,z-.006]],[.020,.018,.016,.004],7,map)
   }
   if(!woman){
     tube(hair,[[s*.004,.066,.075],[s*.016,.062,.078],[s*.030,.055,.073],[s*.043,.056,.066],[s*.055,.067,.061]],[.004,.008,.007,.004,.0008],7,map)
     if(!guard||v%2)tube(hair,[[s*.070,.088,.018],[s*.059,.049,.044],[s*.042,.025,.055],[s*.020,.013,.058],[0,.007,.054]],[.005,.010,.014,.015,.014],8,map)
   }
 }
 if(bare){
   egg(hair,[0,.137,-.058],.081,.093,.061,18,map)
   for(let i=-9;i<=9;i++){
     const x=i*.0078,y=.181-.032*(i/9)**2
     tube(hair,[[x,y,.063-.037*(i/9)**2],[x*.88,y+.036,.041],[x*.84,y+.049,-.016],[x*.92,y+.026,-.071]],[.009,.013,.012,.009],8,map)
   }
   egg(hair,[0,.184,-.019],.084,.059,.096,20,map)
   if(woman)egg(hair,[0,.182,-.122],.061,.067,.061,15,map)
   return
 }
 if(woman){
   egg(hair,[0,.11,-.126],.058,.058,.048,10,map)
   loft(linen,[[.128,.086,.093,-.021,0,.77],[.145,.090,.107,-.016],[.185,.096,.116,-.033],[.221,.090,.119,-.039],[.245,.061,.094,-.051],[.255,.023,.046,-.047]],22,map,
      (p,t,i)=>{p[1]+=(i<3?.043:.015)*cos(t);p[2]+=.003*sin(t*10);return p})
   tube(linen,[[0,.104,-.13],[.013,.067,-.135],[-.022,.022,-.13],[-.008,-.025,-.11]],[.036,.029,.033,.013],8,map,[1,0,0],.40)
   for(let s of signs)tube(linen,[[s*.075,.145,.023],[s*.082,.105,-.04],[s*.071,.087,-.089],[0,.103,-.139]],[.012,.018,.023,.024],8,map)
 }else{
   const fur=guard?0x4c3527:0x3d3932
   loft(cloth,[[.162,.095,.103,-.009],[.215,.094,.106,-.008],[.251,.076,.091,-.009,.012],[.271,.052,.064,-.007,.029],[.286,.018,.023,0,.044]],18,map)
   loft(fur,[[.143,.097,.111,-.008,0,.66],[.151,.109,.116,-.008],[.192,.112,.12,-.006],[.205,.098,.108,-.008]],32,map,
     (p,t,i)=>{let k=1+.015*sin(t*11+i)+.026*cos(t*7-i);p[0]*=k;p[2]*=k;p[1]+=.013*cos(t)+.004*sin(t*4);return p})
   if(guard){
     egg(gold,[.069,.196,.082],.015,.024,.009,9,map)
     egg(0x843d2b,[.070,.196,.090],.008,.013,.005,8,map)
     for(let i=0;i<2;i++){
       const tip=[.140+i*.021,.352-i*.041,-.059-i*.007]
       tube(i?0xd8bc83:0x46372a,[[.066,.194,.084],[.090,.261,.058],[.107,.300,.031],[tip[0]-.013,tip[1],-.019],tip],[.002,.011,.014,.010,.0009],7,map,[1,0,0],.21)
     }
   }
 }
}
function person(A,kind,v){
 const {egg,loft,tube,loop,rod,box}=A
 const guard=kind==='guard',cook=kind==='cook',servant=kind==='servant',carry=kind==='carrier',woman=servant||cook
 const cloth=(guard?[0x663127,0x28443c,0x4b3f55]:cook?[0x82503b,0x53634b,0x73412c]:servant?[0x395362,0x7d3935,0x494273]:[0x695043,0x655638,0x484d42])[v%3]
 const edge=guard?0xb1884c:0x95724c,flesh=(woman?[0xd69572,0xbf815f,0xd49d7a]:[0xbf8464,0xcf9474,0xb77a57])[v%3],hair=[0x39261e,0x593727,0x30231d][v%3]
 const dress=woman?linen:cloth,lean=carry?.094:cook?.078:servant?.031:.008
 const shift=(y)=>lean*(y-.94)*1.9
 const offset=([x,y,z])=>[x,y,z+shift(y)]
 const hands=guard?[[ -.109,1.00,.202],[.345,1.151,.252]]:cook?[[-.100,1.026,.401],[.228,1.069,.432]]:servant?[[-.224,1.047,.389],[.224,1.047,.389]]:[[-.201,1.073,.38],[.198,1.088,.395]]
 const direction=(carry||servant?1:-1)*(v%2?-1:1)
 for(let s of signs){
   const hip=[s*.081,.800,0], knee=[s*.123,.510,s*.047*direction+.028],a=[s*(guard?.167:.128),.104,s*direction*(carry?.194:guard?.092:.116)]
   const foot=turn(s*(guard?.33:.18),[a[0],0,a[2]])
   tube(guard?0x49382c:0x554339,[hip,mix(hip,knee,.48),mix(hip,knee,.88),knee,mix(knee,a,.37)],[.087,.091,.079,.069,.058],11,id,[1,0,0],1.14)
   loft(sole,[[.008,.059,.135,.055],[.031,.061,.137,.055],[.04,.058,.135,.056]],13,foot)
   loft(leather,[[.033,.059,.135,.055],[.067,.061,.132,.057],[.092,.056,.102,.031],[.141,.054,.067,0]],14,foot)
   tube(leather,[a,mix(a,knee,.13),mix(a,knee,.18),mix(a,knee,.31),mix(a,knee,.6),mix(a,knee,.87)],[.056,.052,.063,.055,.069,.070],11,id,[1,0,0],1.17)
   tube(0x633d2b,[mix(a,knee,.77),mix(a,knee,.893)],[.077,.082],11,id,[1,0,0],1.16)
 }
 if(woman){
   loft(cloth,[[.127,.305,.267,-.009,0,.60,.016],[.163,.306,.265,-.007,0,.83,.017],[.58,.279,.219,0,0,1,.019],[.822,.222,.160,0,0,1,.013],[1.05,.151,.12,0,0,.66,.007]],36)
   loft(linen,[[.22,.259,.159,.15,0,.87,.006],[.395,.246,.162,.128,0,.97,.006],[.73,.215,.135,.094,0,.97,.006],[.946,.164,.103,.080,0,1,.003],[1.007,.146,.071,.067,0,.9,.003]],32)
 }else{
   let end=guard?.63:.70
   loft(cloth,[[end,.249,.20,0,0,.76,.008],[end+.026,.242,.197,0,0,.91,.006],[.846,.212,.152],[1.044,.165,.125]],32)
   loft(guard?edge:0x504032,[[end+.011,.249,.203,0,0,1,.008],[end+.026,.249,.202,0,0,1,.008]],32)
 }
 loft(cloth,[[.912,.181,.127],[1.035,.158,.12,0,0,.75],[1.158,.184,.128],[1.292,.209,.146,.010],[1.384,.219,.124],[1.427,.196,.099],[1.463,.096,.088]],24,offset)
 loft(woman?linen:leather,[[.974,.193,.157],[1.001,.182,.148],[1.042,.174,.135]],20,offset)
 if(!woman){
   box(brass,[0,1.01,.151],.087,.052,.01,offset)
   box(leather,[0,1.01,.158],.064,.031,.01,offset)
   tube(0x684733,[[.141,1.429,.069],[.080,1.315,.149],[0,1.177,.149],[-.148,.966,.096],[-.184,.86,.08]],.027,6,offset,[1,0,0],.16)
   egg(leather,[-.175,.907,.133],.07,.093,.042,10)
   egg(brass,[-.17,.925,.176],.009,.009,.005,7)
   if(guard)for(let i=0;i<7;i++){
     let y=1.09+i*.050,z=.130+.027*sin(i*.48)
     tube(edge,[[-.104,y,z-.024],[-.061,y+.006,z-.007],[0,y,z],[.060,y+.005,z-.006],[.103,y,z-.024]],.004,5,offset)
     egg(gold,[.012,y,z+.004],.008,.008,.007,7,offset)
   }
 }else{
   // Linen fichu and a front-laced bodice.
   for(let s of signs){
     tube(0xece1c9,[[s*.054,1.421,-.117],[s*.128,1.46,-.033],[s*.134,1.454,.072],[s*.103,1.401,.126],[s*.091,1.364,.148],[0,1.26,.162]],[.066,.059,.053,.05,.042,.007],10,offset,[1,0,0],.25)
     for(let i=0;i<5;i++)rod(edge,[s*.037,1.057+i*.039,.141],[-s*.037,1.092+i*.039,.151],.0029,5,offset)
   }
 }
 egg(flesh,[0,1.483,.006],.060,.101,.061,14,offset)
 if(guard){
   for(let s of signs)tube(edge,[[s*.138,.646,.181],[s*.132,.826,.128],[s*.102,.976,.108]],.003,5)
 }else if(woman){
   for(let dy of [0,.017])loft(0x994b34,[.24+dy,.245+dy].map(y=>{
     const q=(y-.22)/.175
     return [y,.261-.013*q,.161+.003*q,.15-.022*q,0,1,.006]
   }),32,id,null,false)
 }
 loft(guard?0x4a3324:linen,[[1.432,.103,.110],[1.449,.106,.110],[1.482,.078,.082]],18,offset)
 portrait(A,kind,v,[cloth,edge,flesh,hair],guard?-.024:carry?.132:cook?.252:.148,guard?(v%2?-.47:.37):servant?.21:-.146,offset([0,1.475,.029]))
 for(let s of signs){
   let q=[s*.186,1.361,shift(1.361)],mid=[s*(guard?.246:.253),1.117,guard?(s<0?.054:.024):.142],p=hands[s<0?0:1],wrist=mix(mid,p,.805)
   const fore=[mix(q,mid,-.182),q,mix(q,mid,.21),mix(q,mid,.66),mid,mix(mid,p,.22),mix(mid,p,.58),wrist]
   tube(dress,fore,[.035,.087,.083,.069,.067,.074,.057,.046],13)
   tube(guard?0x472e23:woman?0xd2c4a4:0x533b2e,[mix(mid,p,.627),wrist],[.065,.053],11)
   if(guard||woman)tube(guard?gold:0x984d34,[mix(mid,p,.658),mix(mid,p,.686)],[.065,.064],11)
   tube(flesh,[mix(mid,p,.74),p],[.032,.030],9)
   egg(flesh,p,.038,.042,.044,9)
   for(let k=0;k<4;k++){
     const [x,y,z]=p
     if(guard||carry)tube(flesh,[[x+s*.023,y+k*.014-.024,z],[x+s*.018,y+k*.014-.024,z+.039],[x-s*.015,y+k*.014-.028,z+.043]],[.011,.010,.007],5)
     else tube(flesh,[[x+s*(k-.5)*.010,y,z+.018],[x+s*(k-.6)*.013,y+.006,z+.053],[x+s*(k-.7)*.014,y+.016,z+.073]],[.009,.008,.005],5)
   }
   egg(flesh,[p[0]-s*.021,p[1]+.026,p[2]+.022],.013,.022,.025,8)
 }
 if(guard){
   // Upright spear held by the sentry, sheathed curved sabre at the opposite hip.
   const spear=([x,y,z])=>[x+.295+y*.044,y,z+.182+y*.077]
   rod(0x71422a,[0,0,0],[0,2.267,0],.017,9,spear)
   loft(iron,[[2.12,.023,.023],[2.246,.019,.019],[2.277,.054,.014],[2.355,.043,.012],[2.54,.002,.002]],8,spear)
   rod(silver,[0,2.267,.014],[0,2.520,.002],.004,5,spear)
   tube(sole,[[-.21,.92,.099],[-.254,.704,-.062],[-.279,.44,-.316],[-.277,.286,-.53]],[.031,.027,.024,.015],8,id,[1,0,0],1.36)
   rod(brass,[-.210,.88,.059],[-.200,.957,.136],.027)
   rod(brass,[-.269,.899,.181],[-.123,.963,.027],.009)
   rod(leather,[-.202,.919,.102],hands[0],.018)
 }else if(carry){
   // A tied, coarse linen sack supported in the crook of both arms.
   loft(0xab8d5c,[[.94,.132,.112,.332],[1.004,.199,.157,.326],[1.164,.207,.161,.331],[1.266,.138,.117,.34],[1.323,.056,.060,.369,.067],[1.391,.074,.081,.368,.088]],24,id,
     (p,t,i)=>{p[1]+=.013*cos(t*5)-.055*p[0];p[2]+=.009*sin(7*t+i*.2);return p})
   egg(leather,[.07,1.324,.37],.079,.017,.075,13)
   tube(0x6d5028,[[-.10,.968,.421],[-.12,1.08,.47],[-.119,1.204,.455],[.01,1.315,.424]],.004,5)
 }else if(cook){
   tube(0x775035,[[.274,1.222,.343],[.218,1.065,.432],[.069,.795,.612]],[.016,.013,.019],9)
   egg(0x805839,[.055,.786,.629],.044,.038,.069,10)
   egg(0x78412a,[-.09,1.073,.428],.111,.049,.077,13)
 }else{
   loft(0xa36b3f,[[1.065,.216,.163,.424],[1.079,.254,.168,.424],[1.103,.262,.171,.424],[1.107,.239,.156,.424],[1.089,.226,.141,.424]],24)
   for(let j=-1;j<=1;j++){
     egg(0xad6525,[j*.112,1.125,.435],.068,.045,.108,12)
     for(let k=0;k<3;k++)rod(0xe0a967,[j*.112-.029,1.163,.397+k*.032],[j*.112+.023,1.164,.417+k*.032],.005,5)
   }
 }
}

// Pack animal. Local +X points towards the muzzle, +Z towards its right side.
function horse(A,v){
 const {egg,tube,rod,loop,loft}=A
 const bay=[0x7e4028,0x674532,0x924c29][v%3], muzzle=0x43302a, mane=0x2d211d
 const sock=0xd3c6ac
 const axis=([x,y,z])=>[y,-x,z]
 // Hips, saddle, withers, breast.
 loft(bay,[[-.991,.081,.092,0,-1.206],[-.934,.213,.212,0,-1.165],[-.81,.314,.298,0,-1.166],[-.65,.341,.328,0,-1.159],[-.470,.324,.314,0,-1.143],[-.228,.356,.345,0,-1.082],[.021,.343,.323,0,-1.102],[.198,.34,.301,0,-1.125],[.350,.351,.284,0,-1.139],[.479,.284,.237,0,-1.130],[.549,.167,.152,0,-1.096],[.566,.117,.106,0,-1.05]],20,axis,
   ([x,y,z],t)=>[x+.038*abs(cos(t))*cos(t)**2,y,z])
 for(let s of signs){
   // The hock sits behind the stifle. The carpus of the foreleg is forward.
   let ha=-.721+s*.113,fa=.305-s*.09
   egg(bay,[-.718,1.051,s*.177],.244,.365,.146,13)
   tube(bay,[[-.723,1.241,s*.178],[-.611,.890,s*.185],[-.679,.748,s*.184],[ha-.100,.512,s*.18],[ha-.103,.483,s*.180]],[.183,.158,.104,.063,.051],12,id,[1,0,0],.78)
   tube(bay,[[.18,1.287,s*.164],[.282,1.112,s*.170],[.241,.923,s*.177],[fa-.065,.718,s*.166],[fa,.493,s*.156]],[.182,.158,.115,.073,.052],12,id,[1,0,0],.81)
   for(let front of [false,true]){
     let x=front?fa:ha-.064,z=s*(front?.155:.178),step=front?0:-.042
     let inc=step+.012
     loft(!front&&s>0?sock:muzzle,[
       [.087,.050,.039,z,x+.063],[.137,.040,.037,z,x+.034],[.171,.051,.047,z,x],[.219,.037,.034,z,x-.001],[.352,.039,.033,z,x+inc*.59],[.432,.047,.039,z,x+inc],[.486,.058,.048,z,x+step],[.523,.046,.041,z,x+step]],11)
     loft(0x3b302a,[[.008,.08,.061,z,x+.091, .59],[.025,.082,.061,z,x+.087],[.098,.056,.048,z,x+.063]],12)
   }
 }
 // Neck, sloping face, mane following the crest, ears and eyelids.
 loft(bay,[[1.043,.198,.18,0,.348],[1.25,.262,.212,0,.392],[1.407,.250,.178,0,.47],[1.554,.210,.136,0,.561],[1.693,.177,.114,0,.663],[1.789,.132,.092,0,.765],[1.818,.084,.071,0,.78]],16)
 const angle=v%2?.136:0
 const head=([x,y,z])=>[.801+cos(angle)*(x-.801)+sin(angle)*(y-1.763),1.763+cos(angle)*(y-1.763)-sin(angle)*(x-.801),z]
 loft(bay,[[.702,.077,.059,0,-1.70],[.758,.143,.112,0,-1.663],[.829,.174,.125,0,-1.644],[.933,.155,.117,0,-1.631],[1.014,.132,.090,0,-1.563],[1.097,.124,.079,0,-1.464],[1.157,.093,.077,0,-1.427]],16,p=>head(axis(p)))
 loft(muzzle,[[1.094,.093,.075,0,-1.423],[1.145,.104,.083,0,-1.413],[1.204,.083,.076,0,-1.401],[1.23,.036,.053,0,-1.390]],14,p=>head(axis(p)))
 for(let s of signs){
   egg(bay,[.819,1.612,s*.079],.112,.128,.065,13,head)
   tube(bay,[[.787,1.746,s*.066],[.774,1.84,s*.079],[.741,1.949,s*.096]],[.034,.044,.003],10,head,[1,0,0],.69)
   tube(muzzle,[[.806,1.817,s*.074],[.804,1.844,s*.079],[.752,1.934,s*.09]],[.014,.021,.001],8,head,[0,0,1],.5)
   egg(0x44241b,[.927,1.668,s*.112],.038,.025,.013,9,head)
   egg(0x170e0c,[.932,1.666,s*.118],.019,.014,.011,10,head)
   egg(0xaaa29a,[.939,1.671,s*.128],.003,.003,.002,6,head)
   egg(0x211a17,[1.197,1.435,s*.061],.024,.021,.013,9,head)
   tube(0x231715,[[1.105,1.361,s*.055],[1.172,1.359,s*.072],[1.216,1.36,s*.050]],.004,5,head)
   // Leather cheek pieces, throat latch, bit rings and traces
   loop(brass,[1.11,1.363,s*.086],.038,.006,head)
   tube(leather,[[.723,1.763,s*.016],[.741,1.755,s*.088],[.809,1.69,s*.15],[.935,1.557,s*.126],[1.11,1.384,s*.093]],.017,7,head,[0,1,0],.4)
   tube(leather,[[.825,1.693,s*.144],[.754,1.549,s*.155],[.860,1.467,s*.097],[.932,1.505,s*.112]],.010,6,head)
   tube(leather,[[1.145,1.546,0],[1.134,1.52,s*.066],[1.084,1.474,s*.099],[1.005,1.397,s*.083],[.965,1.371,0]],.015,8,head,[1,0,0],.35)
   tube(0x3f281d,[head([1.109,1.36,s*.107]),[.747,1.218,s*.193],[.411,1.212,s*.274],[.198,1.393,s*.213]],.008,6)
   tube(leather,[[.213,1.471,s*.122],[.302,1.436,s*.218],[.511,1.236,s*.236],[.599,1.074,s*.15],[.491,.937,s*.137],[.301,.956,s*.315],[.111,1.105,s*.322]],[.048,.051,.049,.051,.046,.042,.044],10)
   tube(0x37261f,[[.18,1.449,0],[.16,1.418,s*.19],[.10,1.185,s*.337],[.091,.968,s*.310],[.082,.791,s*.152],[.084,.748,0]],.043,8,id,[1,0,0],.33)
   egg(brass,[.117,1.115,s*.342],.03,.031,.018,8)
   for(let j=0;j<6;j++)egg(gold,[.471-.029*j,1.244+.034*j,s*(.28-j*.004)],.010,.010,.008,6)
 }
 if(v%2===0){
   tube(0xc6a784,[[.905,1.79,0],[.967,1.744,0],[1.025,1.684,.005],[1.066,1.632,-.003],[1.117,1.562,.006],[1.145,1.525,0]],[.012,.031,.021,.015,.015,.010],8,head,[0,0,1],.37)
 }
 tube(mane,[[.24,1.452,0],[.335,1.563,0],[.468,1.69,0],[.634,1.796,0],[.761,1.826,0],[.924,1.778,0]],[.022,.044,.058,.067,.050,.009],10)
 for(let j=0;j<14;j++){
   const s=j%4?-1:1, x=.290+j*.036,y=1.488+sin(j*.126)*.293,z=.136-.0015*j
   tube(mane,[[x,y,.0],[x-.026,y-.012,s*.091],[x-.067,y-.11,s*z],[x-.087,y-.20,s*(z+.042)]],[.033,.039,.026,.003],7)
 }
 tube(mane,[[-.87,1.351,0],[-1.039,1.188,0],[-1.085,.891,0],[-1.132,.663,0],[-1.202,.445,.043],[-1.229,.221,.022]],[.056,.069,.061,.085,.076,.024],11)
 for(let k=0;k<7;k++)tube(k%3?mane:0x432d22,[[-1.074,1.092,0],[-1.157,.666,(k-3)*.024],[-1.239,.437,(k-3)*.024],[-1.245+.054*cos(k*2),.218+.074*sin(3*k),(k-3)*.015]],[.023,.033,.024,.002],6)
}
function cart(A,v){
 const {box,tube,rod,egg,loft,loop,random}=A
 const wood=[0x74472b,0x8a5f3d,0x915f39,0x855437,0x69402a],axle=.519
 // A mortised two-wheel farm cart. Axle, stepped hubs, oak spokes and hot-shrunk tyres.
 rod(0x462f20,[0,axle,-.93],[0,axle,.93],.081,10)
 for(let s of signs){
   const z=s*.746
   let rim=([x,y,z0])=>[x,axle-z0,z+y]
   loft(wood[4],[[-.053,.493,.493],[.052,.493,.493],[.053,.426,.426],[-.053,.426,.426],[-.054,.493,.493]],36,rim,null,false)
   loft(iron,[[-.056,.492,.492],[-.051,.516,.516],[.051,.516,.516],[.056,.492,.492]],36,rim,null,false)
   for(let k=0;k<12;k++){
     let t=tau*k/12+.103, radial=r=>[r*cos(t),axle+r*sin(t),z]
     tube(wood[(k+1)%4],[radial(.089),radial(.16),radial(.342),radial(.456)],[.037,.028,.021,.026],7)
     egg(iron,[.463*cos(t),axle+.463*sin(t),z+s*.053],.009,.009,.004,7)
   }
   loft(wood[1],[[-.127,.089,.089],[-.050,.127,.127],[.042,.122,.122],[.103,.101,.101],[.134,.089,.089]],15,rim)
   for(let k of signs)rod(iron,[0,axle,z+k*.109],[0,axle,z+k*.138],.105,14)
   box(iron,[0,axle,s*.897],.048,.227,.025)
   // Shafts, handles, boards and rail stakes. Cart supports on +X side.
   tube(wood[3],[[-1.08,.632,z*.58],[.695,.633,z*.586],[2.046,.724,z*.622],[3.508,.859,z*.594]],[.082,.074,.046,.035],7)
   rod(iron,[3.42,.851,z*.597],[3.51,.859,z*.594],.041,8)
   rod(leather,[2.345,.763,z*.616],[2.417,.763,z*.612],.055,8)
   for(let i=0;i<3;i++){
     let b=(.524+.033*i)*s,h=.811+i*.139
     box(wood[(i+v)%4],[0,h,b],2.02,.133,.046)
     box(wood[(i+2)%4],[s*.976,h,0],.043,.133,1.035+i*.066)
   }
   for(let x of [-.873,-.147,.72]){
     tube(wood[0],[[x,.652,s*.517],[x,1.215,s*.657]],.044,5)
     for(let k=0;k<3;k++)egg(iron,[x,.807+.141*k,s*(.598+.035*k)],.014,.014,.011,7)
   }
 }
 // The tugs loop under the shafts at the hitch station. Breast straps are on the horse.
 for(let s of signs){
   const z=.458*s
   tube(leather,[[2.409,1.105,.341*s],[2.36,1.019,.387*s],[2.350,.732,.411*s],[2.342,.679,.455*s],[2.352,.719,.512*s],[2.381,.900,.479*s],[2.416,1.114,.337*s]],.029,8,id,[1,0,0],.37)
   tube(leather,[[2.367,.805,z],[1.58,.74,.465*s],[.862,.728,.528*s]],.024,7,id,[0,1,0],.42)
   egg(brass,[2.382,.906,.481*s],.028,.028,.012,8)
 }
 for(let j=0;j<7;j++)box(wood[j%4],[0,.706,(j-3)*.145],2.02,.071,.139)
 for(let x of [-.625,.649])box(wood[4],[x,.647,0],.083,.11,1.154)
 function cask(x,z,sc){
   const map=p=>add(mul(p,sc),[x,.74,z])
   const sections=[[0,.25,.25],[.164,.276,.276],[.425,.313,.313],[.648,.279,.279],[.834,.25,.25]]
   loft(wood[3],sections,20,map)
   for(let t of sides(20,t=>t)){
     tube(0x583b2b,sections.map(([y,r])=>[r*sin(t),y,r*cos(t)]),.004,4,map)
   }
   for(let [y,r] of [[.067,.27],[.241,.297],[.615,.294],[.789,.267]])loft(iron,[[y-.022,r,r],[y+.022,r,r]],20,map,null,false)
   loft(wood[1],[[.835,.229,.229],[.842,.229,.229]],20,map)
   for(let i=-2;i<=2;i++){
     let r=i*.076,d=Math.sqrt(.221**2-r*r)
     rod(0x543825,[-d,.842,r],[d,.842,r],.003,4,map)
   }
 }
 cask(-.63,-.151,1);cask(-.06,.153,.86)
 for(let i=0;i<3;i++){
   const x=.534+.032*i,z=i===2?.076:i===1?.25:-.248,h=i===2?1.11:.739
   loft(i===2?0xbba47b:0x9b855e,[[h,.233,.14,z,x],[h+.084,.363,.241,z,x],[h+.237,.354,.239,z,x],[h+.348,.269,.154,z,x],[h+.38,.08,.089,z,x]],22,id,(p,t,j)=>{p[1]+=.011*sin(5*t+j*.22);return p})
   tube(0x70522f,[[x-.308,h+.275,z-.12],[x-.236,h+.352,z-.132],[x,h+.384,z-.105],[x+.248,h+.356,z-.105],[x+.302,h+.227,z-.128]],.008,5)
 }
 // Loose hay and binding cord
 for(let k=0;k<34;k++){
   let x=-.934+random()*.78,z=.335+random()*.128,y=1.14+random()*.13
   rod(k%3?0xbe8b44:0xd9bf7d,[x,1.03,z],[x-.19+random()*.4,y,z+.28*random()],.004,4)
 }
}
// Broad occlusion from the brim, garment hems, work bags and harness.
// These contact shadows are smaller than a texel in the landscape shadow map.
function patina(g,kind){
 const P=g.attributes.position.array,C=g.attributes.color.array,N=g.attributes.normal.array
 const cart=kind==='cart',horse=kind==='horse',apron=kind==='cook'||kind==='servant'
 for(let i=0;i<P.length;i+=3){
   const x=abs(P[i]),y=P[i+1],z=P[i+2]
   let f=.99-.23*Math.max(0,-N[i+1])**1.5
   if(y<.14)f*=.55+3*y
   if(horse){
     if(abs(z)<.125&&y<.81)f*=.8
     if(y>.91&&y<1.45&&abs(z)<.14&&x<.45)f*=.77
     if(P[i]>.69&&y>1.33&&y<1.64&&abs(z)<.1)f*=.76
   }else if(cart){
     if(y<.73&&abs(z)<.65&&x<1.03)f*=.66
     if(y>.73&&y<1.14&&abs(z)<.48&&x<.9)f*=.64+.36*(y-.73)/.41
   }else{
     if(y<.67&&!apron&&x<.2&&abs(z)<.2)f*=.7
     if(y>1.004&&y<1.4&&x<.21&&x>.112)f*=.80
     if((kind==='carrier'||apron)&&y>.86&&y<1.25&&z>.005&&z<.18)f*=.66
     if(y>1.405&&y<1.534&&x<.108)f*=.73
     if(y>1.547&&y<1.642&&x<.078&&z<.18)f*=1.-.32*(y-1.547)/.095
   }
   C[i]*=f;C[i+1]*=f;C[i+2]*=f
 }
}
export function household(maps){
 const cache=new Map(),materialForPeople=material()
 return function place(root,kind,variant=0){
   const v=Math.abs(Math.floor(variant))%6, key=kind+v
   let g=cache.get(key)
   if(!g){
     const a=atelier()
     if(kind==='horse')horse(a,v)
     else if(kind==='cart')cart(a,v)
     else person(a,kind,v)
     g=a.geometry()
     patina(g,kind)
     cache.set(key,g)
   }
   const mesh=new T.Mesh(g,materialForPeople)
   mesh.name='Household • '+kind+' '+(v+1)
   mesh.userData.illustrative=true
   mesh.castShadow=mesh.receiveShadow=true
   if(kind!=='horse'&&kind!=='cart'){
     const h=kind==='guard'?1:kind==='carrier'?.968:kind==='cook'?.923:.94
     mesh.scale.set(1,h+(v%3)*.013,1)
   }
   root.add(mesh)
   return mesh
 }
}

// Separate pivot at the neck for animated Lab studies.
export function studyHead(woman,skin,hair,scarf=false){
 const a=atelier()
 portrait(a,woman?'servant':'carrier',0,[linen,brass,skin,hair],0,0,[0,0,0],!scarf)
 return new T.Mesh(a.geometry(),material())
}
