// Makovica, winter household. Interpretive figures and transport built in metres.
// All clothing, tools and poses here are illustrations. The March store list
// describes tack and clothing, not the appearance or occupations of these people.
import * as T from 'three'
import {household as baseline} from './life.js'
const {PI,sin,cos,abs,hypot}=Math, tau=PI*2, signs=[-1,1]
const id=p=>p
const add=(p,q)=>p.map((v,i)=>v+q[i])
const sub=(p,q)=>p.map((v,i)=>v-q[i])
const mul=(p,t)=>p.map(v=>v*t)
const cross=([x,y,z],[a,b,c])=>[y*c-b*z,z*a-x*c,x*b-y*a]
const unit=p=>mul(p,1/(hypot(...p)||1))
const mix=(p,q,t)=>add(mul(p,1-t),mul(q,t))
const turn=(a,origin=[0,0,0])=>([x,y,z])=>add([cos(a)*x+sin(a)*z,y,cos(a)*z-sin(a)*x],origin)
const leather=0x513329, sole=0x281d1b, gold=0xc29450, iron=0x565455, silver=0x9c9689, dark=0x251b1a, linen=0xe5d9bb, brass=0x987242
const metal=new Set([gold,silver,brass,iron])
// The second finish channel encodes either metal content or a negative
// surface class. Each patch has one class, so the value never interpolates
// across a seam. Fine fibres fade below pixel size before they shimmer.
function material(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.8})
 m.name='Household • woven wool, skin, tin and hide'
 m.onBeforeCompile=s=>{
   const vars='varying vec3 vLifePos; varying vec2 vLifeFinish;\n'
   s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLifePos = position; vLifeFinish=uv;')
   s.fragmentShader=vars+s.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
    float wool=1.-step(.25,abs(vLifeFinish.y+1.));
    float skin=1.-step(.25,abs(vLifeFinish.y+2.));
    float hair=1.-step(.25,abs(vLifeFinish.y+3.));
    float pixelLife=length(fwidth(vLifePos));
    float closeLife=1.-smoothstep(.001,.004,pixelLife);
    vec3 aLife=fract(floor(vLifePos*440.)*vec3(.1031,.103,.0973));
    aLife+=dot(aLife,aLife.yzx+33.33);
    vec2 fuzz=fract((aLife.xy+aLife.yz)*aLife.zx)-.5;
    float warp=vLifePos.x+.69*vLifePos.z+.17*vLifePos.y;
    vec2 yarn=sin(vec2(warp,vLifePos.y-.22*warp)*1460.);
    float thread=sin((warp-.08*vLifePos.y)*2350.)*.16*hair;
    float twill=(yarn.x*yarn.y*.14+yarn.y*.045)*wool;
    float dye=sin(warp*77.+vLifePos.y*32.)*sin(warp*38.-vLifePos.y*83.);
    diffuseColor.rgb*=1.+.035*dye*wool+closeLife*(fuzz.x*(.18+.12*wool)+twill+thread);`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor = vLifeFinish.x+.07*fuzz.y*closeLife;')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor = max(vLifeFinish.y,0.);')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 lint=vec3(fuzz.x,fuzz.y,fuzz.x*fuzz.y)+vec3(yarn,.0)*.38*wool;
    normal=normalize(normal+lint*closeLife*(.04+.14*wool+.12*hair));`)
    .replace('#include <opaque_fragment>',`
    float edgeLife=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.);
    outgoingLight+=totalDiffuse*edgeLife*(.36*wool+.22*hair);
    outgoingLight+=reflectedLight.indirectDiffuse*skin*vec3(.15,.051,.026);
    #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'makovica-life-fine-2'
 return m
}
const complexion=new Set([0xd69572,0xbf815f,0xd49d7a,0xbf8464,0xcf9474,0xb77a57,0xb67556,0x9e5f48,0x8c493d,0xb96b58])
const tresses=new Set([0x39261e,0x593727,0x30231d,0x654330,0x49332a,0x4c3527,0x3d3932])
const woven=new Set([0x663127,0x28443c,0x4b3f55,0x82503b,0x53634b,0x73412c,0x395362,0x7d3935,0x494273,0x695043,0x655638,0x484d42,linen,0xece1c9,0x994b34,0xab8d5c,0xd2c4a4])
function atelier(){
 const pos=[],idx=[],rgb=[],finish=[]
 let seed=517,tmp=new T.Color(),cr,cg,cb,rough,metallic
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function tint(color){
   tmp.setHex(color);cr=tmp.r;cg=tmp.g;cb=tmp.b
   metallic=metal.has(color)?.63:complexion.has(color)?-2:tresses.has(color)?-3:woven.has(color)?-1:0
   rough=metallic>0?.34:metallic===-2?.59:metallic===-3?.67:
     color===leather||color===sole?.55:color===0x231914||color===0xe2d4be?.28:.87
 }
 function vertex(p,s=1,flush=0){
   pos.push(...p)
   s*=1+(metallic===-2?.038:.082)*(random()-.5)
   rgb.push(cr*s*(1+flush*.08),cg*s*(1-flush*.22),cb*s*(1-flush*.21))
   finish.push(rough,metallic)
   return pos.length/3-1
 }
 // Open parametric patch with explicit face orientation. Used for eyelids,
 // lips and the apron, which follows the outer dress rather than a second skirt.
 function patch(color,u,v,map,fn,reverse=false){
   tint(color)
   for(let j=0;j<=v;j++)for(let i=0;i<=u;i++){
     const [p,tone=1,flush=0]=fn(i/u,j/v,i,j)
     let a=vertex(map(p),tone,flush)
     if(i&&j){
       let b=a-u-1
       if(reverse)idx.push(b-1,a,b,b-1,a-1,a)
       else idx.push(b-1,b,a,b-1,a,a-1)
     }
   }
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
       if(detail)p=detail(p,t,i)
       vertex(map(p),shade*(1+pleat*6)*(p.tone??1),p.flush??0)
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
 function tube(color,points,width,n=7,map=id,edge=null,depth=1,detail=null){
   tint(color)
   const a=pos.length/3
   let ref=edge??(abs(unit(sub(points[1],points[0]))[0])<.85?[1,0,0]:[0,0,1])
   for(let i=0;i<points.length;i++){
     let y=unit(sub(points[Math.min(points.length-1,i+1)],points[Math.max(0,i-1)])),z=unit(cross(ref,y)),x=unit(cross(y,z))
     ref=x
     let w=Array.isArray(width)?width[i]:width
     for(let j=0;j<n;j++){
       let t=tau*j/n
       const [inc,slide,tone]=detail?detail(t,i):[0,0,1]
       let p=slide?add(points[i],mul(y,slide)):points[i]
       vertex(map(add(p,add(mul(x,(w+inc)*sin(t)),mul(z,(w+inc)*depth*cos(t))))),tone)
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
 function geometry(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(finish,2))
   g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g
 }
 return {loft,egg,tube,rod,box,patch,geometry}
}

// A portrait assembled around the bridge of the nose. Small departures from
// bilateral symmetry keep adjacent people from reading as identical copies.
function portrait(A,kind,v,costume,pitch,yaw,neck){
 const {loft,tube,egg,rod}=A
 const guard=kind==='guard',woman=kind==='servant'||kind==='cook'
 const [cloth,edge,flesh,hair]=costume
 const shade=woman?0xb67556:0x9e5f48
 const yawMap=turn(yaw,neck)
 const map=([x,y,z])=>yawMap([x,y*cos(pitch)-z*sin(pitch),z*cos(pitch)+y*sin(pitch)])
 // One continuous head surface based on an illustrative facial profile.
 // Sample densely beneath the eyes and along the bridge, sparsely at the back.
 const {patch}=A
 const jaw=woman?.94:v%3===1?1.06:1, cheek=woman?.003:.001,
       nose=(woman?.014:.018)+(v%3-1)*.0014, eyes=.030+(v%3-1)*.001
 const head=[
 [.008,.014,.018,.033,.58],[.014,.027,.030,.033,.78],[.022,.039*jaw,.045,.024,.94],
 [.032,.047*jaw,.054,.015],[.042,.056*jaw,.061,.006],[.049,.059*jaw,.064,.005],
 [.056,.062*jaw,.066,.005],[.065,.066,.069,.001],[.073,.069,.070,.000],
 [.078,.071,.073,.000],[.083,.073,.075,-.001],[.092,.074,.078,-.001],
 [.099,.075,.079,-.002],[.106,.075,.079,-.003],[.114,.075,.080,-.003],
 [.122,.076,.083,-.003],[.132,.076,.084,-.004],[.150,.077,.085,-.006],
 [.188,.072,.081,-.010],[.214,.052,.062,-.013],[.229,.018,.034,-.014]]
 const bell=(t,r)=>Math.exp(-(t*t)/(r*r))
 function section(y){
   let i=1
   while(i<head.length-1&&head[i][0]<y)i++
   return mix(head[i-1].slice(0,4),head[i].slice(0,4),(y-head[i-1][0])/(head[i][0]-head[i-1][0]))
 }
 function surface(x,y,ring=section(y)){
   const [,w,d,z]=ring, u=abs(x), a=Math.sqrt(Math.max(0,1-(x/w)**2))
   const eye=bell(u-eyes,.018),noseRoot=bell(x,.010),alar=bell(u-.010,.006)
   const brow=.120+.003*bell(u-.034,.019)+(v%2?.001:-.001)*Math.sign(x)
   return z+d*a+a*(.019*(x/w)**2
     +(.002+cheek)*bell(u-.039,.024)*bell(y-.088,.021)
     +eye*(.004*bell(y-brow,.007)-.006*bell(y-.106,.010))
     +noseRoot*(nose*bell(y-.082,.009)+.009*bell(y-.100,.023))
     +.009*alar*bell(y-.078,.005)
     +.003*bell(u,.024)*bell(y-.054,.012)
     +.002*bell(u,.016)*bell(y-.024,.008))
 }
 const sample=[0,.052,.107,.171,.247,.327,.420,.514,.621,.750,.899,1.08,1.31,1.57,1.92,2.29,2.73,PI]
 loft(flesh,head.map(([h,w,d,z,tone=1])=>[h,w,d,z,0,tone]),34,map,(p,t,i)=>{
   let j=Math.round(t*34/tau),a=j>17?-sample[34-j]:sample[j]
   const [y,w,d,z]=head[i],x=w*sin(a),u=abs(x)
   p[0]=x
   p[2]=cos(a)>0?surface(x,y,head[i]):z+d*cos(a)
   if(cos(a)>0){
     p.flush=.82*bell(u-.041,.023)*bell(y-.081,.016)+.58*bell(x,.018)*bell(y-.078,.009)
     p.tone=1-.21*bell(u-eyes,.020)*bell(y-.107,.010)-.12*bell(x,.014)*bell(y-.072,.004)-.13*bell(y-.15,.026)
   }
   return p
 })
 const at=(x,y,d=0)=>[x,y,surface(x,y)+d]
 for(let s of signs){
   egg(flesh,[s*.074,.092,-.013],.014,.028,.016,9,map)
   egg(shade,[s*.085,.096,-.010],.005,.017,.010,7,map)
   tube(flesh,[[s*.084,.080,-.019],[s*.087,.103,-.024],[s*.084,.112,-.008],[s*.082,.098,.002]],[.002,.003,.003,.0015],5,map)
   const a=eyes*s, rise=(s>0?.00045:-.00045)*(v%2?1:-1)
   // Eyelids share the limbus curve. Cut the iris to the opening so there
   // is no marble sitting on the face, even in profile.
   const eye=(q,b,depth=0)=>{
     const x=a+q*.013, f=1-.973*q*q
     return at(x,.105+rise+.0009*s*q+f*(b*(woman?.0073:.0066)-.0031),.001+.0034*f+depth)
   }
   patch(0xe2d4be,10,3,map,(u,b)=>[eye(2*u-1,b),.83-.34*b])
   const shift=guard?-.04:.04
   patch(v%3===1?0x544431:0x423425,6,3,map,(u,b)=>{
     const q=shift+.341*(u*2-1)
     return [eye(q,b,.00047),.58+.28*(1-b)]
   })
   patch(0x231914,4,2,map,(u,b)=>[eye(shift+.188*(u*2-1),.17+.7*b,.00075)])
   egg(0xe0d8c8,eye(shift-.11,.64,.001),.00068,.00062,.00044,5,map)
   const curve=(b,d)=>Array.from({length:9},(_,k)=>eye(.25*k-1,b,d))
   tube(flesh,curve(0,.00048),[.0003,.001,.0013,.0015,.0015,.0014,.0011,.0008,.0003],5,map)
   tube(shade,curve(1.27,.00026),[.0003,.0014,.002,.002,.002,.002,.0017,.0014,.0005],6,map)
   tube(dark,curve(1,.001),.00063,5,map)
   const brow=[[.012,.118],[.022,.120],[.033,.122],[.043,.121],[.053,.116]]
   tube(hair,brow.map(([x,y])=>at(x*s,y+2*rise,.001)),[.0017,.0029,.0026,.0018,.00044],6,map)
   tube(0x784536,[at(.004*s,.075,.001),at(.008*s,.075,.0015),at(.011*s,.076,.001)],[.0009,.0017,.00055],5,map)
 }
 function lips(q,b,upper){
   const x=.021*q,corner=.052+.0009*q+.0014*q*q
   const h=upper?.0031+.0022*bell(abs(q)-.33,.24):-.0053
   return at(x,corner+h*(1-.96*q*q)*b,.0009+(1-q*q)*(.0012+.001*sin(b*PI)))
 }
 patch(0x8c493d,12,3,map,(u,b)=>[lips(2*u-1,b,true),.8+.16*b])
 patch(0xb96b58,12,3,map,(u,b)=>[lips(2*u-1,b,false),1-.2*b],true)
 tube(0x68382d,Array.from({length:11},(_,i)=>lips(i*.2-1,0,true)),.00061,5,map)
 // Hair at the nape, temples and eyebrows, visible under the cap
 egg(hair,[0,.126,-.054],.078,.099,.059,12,map)
 for(let s of signs){
   tube(hair,[[s*.06,.17,.029],[s*.073,.139,.026],[s*.072,.104,.022],[s*.07,.087,.02]],[.023,.017,.010,.003],7,map)
   if(!woman)for(let i=0;i<4;i++){
     let x=s*(.067-.017*i),z=-.043-.014*i
     tube(hair,[[x,.116,z],[x*1.15,.071,z-.002],[x,.036,z],[x+s*.006,.013,z-.006]],[.020,.018,.016,.004],7,map)
   }
   // Shorter locks over the nape, parted tendrils over the temple.
   const glint=v%3===1?0x654330:0x49332a
   if(!woman)for(let k=0;k<8;k++){
     let t=1.45+k*.21,a=s*sin(t),b=cos(t),p=.009*sin(k*8+s+v)
     const curl=(w,d,y,z=0)=>[a*w+p,y,b*d+z-.010]
     tube(k%3?hair:glint,[curl(.072,.094,.153),curl(.084,.113,.113),
       curl(.090,.113,.087,p),curl(.088,.101,.068+p),curl(.079,.092,.044+p,.008)],
       [.006,.008,.006,.004,.0007],5,map)
   }
   if(!woman){
     for(let j=0;j<3;j++){
       let y=.066-.002*j
       tube(j===1?glint:hair,[[s*.001,y,.076],[s*.011,y-.002,.078],[s*.022,y-.006,.075],
         [s*.033,y-.011,.069],[s*.045,y-.012,.059]],[.002,.004,.0036,.002,.0004],5,map)
     }
     if(!guard||v%2){
       for(let j=0;j<8;j++){
         let u=(j+.4)/8,a=u*1.46,dy=.005*cos(4*j+v+s)
         tube(j===3?glint:hair,[[s*.062*sin(a),.044+.042*u**3+dy,.061*cos(a)],
           [s*.065*sin(a),.034+.029*u**2,.063*cos(a)+.003],
           [s*.060*sin(a),.020+.026*u**2,.062*cos(a)+.006],
           [s*.048*sin(a),.003+.027*u**2,.054*cos(a)+.006],
           [s*.039*sin(a)+dy,-.012+.033*u**2+dy,.049*cos(a)]],[.005,.011,.012,.009,.001],5,map)
       }
     }
   }
 }
 if(woman){
   egg(hair,[0,.11,-.126],.058,.058,.048,10,map)
   loft(linen,[[.121,.085,.094,-.019,0,.72],[.126,.094,.111,-.014],[.136,.097,.115,-.018],[.14,.093,.113,-.014,0,.79],[.159,.098,.111,-.022],[.18,.094,.120,-.031],[.211,.090,.119,-.039],[.233,.061,.094,-.051],[.244,.023,.046,-.047]],32,map,
      (p,t,i)=>{
        const pleat=.004*sin(t*9+i*.45)+.003*cos(4*t-i*.31)
        p[1]+=(i<4?.046:i<6?.036:.013)*cos(t)+.007*sin(2*t+v)
        p[2]+=pleat*cos(t)
        p[0]+=pleat*sin(t)
        p.tone=1+pleat*21
        return p
      })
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
       tube(i?0xd8bc83:0x46372a,[[.066+i*.003,.194,.084-i*.004],[.090+i*.012,.261,.058-i*.026],[.107+i*.022,.300-i*.017,.031-i*.025],[tip[0]-.013,tip[1],-.019],tip],[.002,.011,.014,.010,.0009],7,map,[1,0,0],.21)
     }
   }
 }
}
function person(A,kind,v){
 const {egg,loft,tube,rod,box}=A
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
 // Gravity pulls the hem towards the leading knee. The pleats run from
 // gathers at the waist to the ground and widen irregularly over the hips.
 const hem=guard?.63:woman?.127:.70
 function drape(t,b){
   const phase=t+.044*sin(5*t+v)+.12*b*b*direction
   const folds=sin(9*phase+.77*b)+.36*sin(14*phase-1.3*b)+.44*cos(5*phase+.28)
   const wave=sin(4*t+v*.78)+.4*cos(7*t)
   const f=(woman?.017:.009)*(1-.46*b)*folds
   const w=woman?.301+.013*sin(PI*b)-.137*b*b:.243-.076*b
   const d=woman?.259-.129*b+.021*sin(PI*b):.198-.082*b
   let y=hem+(1.02-hem)*b+.013*wave*(1-b)**3
   let z=(d+f)*cos(t)+.018*(1-b)*direction*sin(t)+.004*sin(PI*b)
   return [[(w+f)*sin(t),y,z],(.91+.12*sin(PI*b)+.14*folds)*(b===0?.72:1)]
 }
 const blevels=[0,.018,.093,.29,.52,.72,.84,.92,.976,1]
 loft(cloth,blevels.map(b=>[b,1,1]),40,id,(_,t,i)=>{
   let [p,tone]=drape(t,blevels[i]);p.tone=tone;return p
 })
 function edgeLine(color,b,width){
   let path=Array.from({length:41},(_,k)=>drape(tau*k/40,b)[0])
   tube(color,path,width,5,id,[0,1,0])
 }
 edgeLine(woman?cloth:guard?edge:0x504032,woman?.018:.044,woman?.003:.005)
 if(woman){
   // The apron follows the underlying skirt. Its woven trim and side hems
   // use the same parameterization so they stay on the fabric at any pose.
   const apron=(u,b)=>{
     let t=(u-.5)*(1.97-.28*b)+.032*sin(4*b+v)
     let [p,tone]=drape(t,.102+.873*b)
     const stand=.020+.005*sin(12*t+2*b)-.011*b**9
     p[0]+=stand*sin(t)
     p[1]+=.009*(1-b)*sin(5*t+v)
     p[2]+=stand*cos(t)
     return [p,tone]
   }
   const U=24,bands=[0,.022,.03,.046,.054,.16,.34,.58,.76,.87,.96,1]
   for(let j=0;j<4;j++)A.patch(j===1||j===3?0x994b34:linen,U,1,id,(u,b)=>apron(u,bands[j+b]))
   A.patch(linen,U,bands.length-5,id,(u,b,i,j)=>apron(u,bands[j+4]))
   for(let x of [0,1])tube(0xd2c4a4,bands.map(b=>apron(x,b)[0]),.0028,5)
   const hemline=Array.from({length:U+1},(_,k)=>apron(k/U,0)[0])
   tube(0xd2c4a4,hemline,.003,5)
 }else if(guard){
   for(let s of signs){
     let points=blevels.map(b=>drape(s*.55,b)[0])
     tube(edge,points,.0032,5)
   }
 }
 // Extra fullness just over the belt, puckers at the seam and a slight
 // twist between shoulders and hips, while keeping the original hand marks.
 loft(cloth,[[.912,.181,.127],[1.017,.158,.116,0,0,.67],[1.046,.161,.121,0,0,.77],[1.061,.182,.128],[1.077,.172,.124],[1.122,.177,.124],[1.156,.184,.130],[1.222,.198,.14,.007],[1.292,.209,.146,.010],[1.366,.216,.13,.002],[1.393,.219,.124],[1.427,.195,.102],[1.456,.135,.094],[1.463,.096,.088]],32,offset,(p,t)=>{
   const b=(p[1]-1.01)/.45
   const tension=(.011*(1-b)**2+.003)*(sin(8*t+1.6*b)+.34*sin(13*t-b))
   const grain=.003*sin(6*t+b*17)*(1-b)
   p[0]+=tension*sin(t)
   p[1]+=.014*sin(3*t+v)*sin(b*PI)+.009*cos(5*t+b)*Math.max(0,1-b)
   p[2]+=(tension+grain)*cos(t)
   p.tone=1+tension*10+grain*15
   return p
 })
 loft(woman?linen:leather,[[.958,.203,.173],[.965,.204,.175],[.98,.196,.165],[1.001,.184,.152],[1.032,.175,.14],[1.042,.176,.14]],20,offset)
 if(woman){
   loft(0xd2c4a4,[[.956,.206,.176],[.961,.206,.177],[.966,.205,.176]],32,offset,null,false)
 }
 if(!woman){
   box(brass,[0,1.01,.152],.087,.052,.01,offset)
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
     for(let i=0;i<5;i++){
       let y=1.057+i*.039,z=.138+.005*i
       rod(edge,[s*.037,y,z],[-s*.037,y+.035,z+.005],.0029,5,offset)
       egg(brass,[s*.037,y,z],.005,.005,.004,5,offset)
     }
   }
 }
 egg(flesh,[0,1.483,.006],.060,.101,.061,14,offset)
 loft(guard?0x4a3324:linen,[[1.438,.154,.11],[1.448,.152,.112],[1.459,.14,.11],[1.467,.112,.098],[1.479,.073,.075]],26,offset,(p,t,i)=>{p[1]+=.003*cos(t*3+v);p[2]+=.002*sin(5*t+i);return p})
 portrait(A,kind,v,[cloth,edge,flesh,hair],guard?-.024:carry?.132:cook?.252:.148,guard?(v%2?-.47:.37):servant?.21:-.146,offset([0,1.475,.029]))
 for(let s of signs){
   let q=[s*.186,1.361,shift(1.361)],mid=[s*(guard?.246:.253),1.117,guard?(s<0?.054:.024):.142],p=hands[s<0?0:1],wrist=mix(mid,p,.805)
   // A tailored sleeve cap and bias folds concentrated at the bent elbow.
   const fore=[mix(q,mid,-.26),mix(q,mid,-.20),q,mix(q,mid,.24),mix(q,mid,.48),mix(q,mid,.63),
     mix(q,mid,.69),mix(q,mid,.78),mix(q,mid,.87),mid,mix(mid,p,.107),mix(mid,p,.16),
     mix(mid,p,.23),mix(mid,p,.34),mix(mid,p,.52),mix(mid,p,.61),mix(mid,p,.67),wrist]
   tube(dress,fore,[.018,.055,.085,.083,.081,.074,.078,.068,.073,.069,.066,.075,.069,.070,.059,.061,.053,.045],16,id,[1,0,0],1,(t,i)=>{
     const fold=i>=5&&i<=13,phase=t+s*v*.43
     let d=(fold?.006:.003)*sin(5*phase+i*.33)+.003*cos(3*phase-i*.56)
     return [d,(fold?.008:.003)*cos(2*phase+.52*i),1+11*d]
   })
   const cuff=guard?0x472e23:woman?0xd2c4a4:0x533b2e
   tube(cuff,[mix(mid,p,.625),mix(mid,p,.67),mix(mid,p,.766),wrist],[.064,.062,.053,.051],14)
   if(guard||woman)tube(guard?gold:0x984d34,[mix(mid,p,.654),mix(mid,p,.682)],[.065,.064],14)
   tube(cuff,[mix(mid,p,.782),mix(mid,p,.808)],[.054,.052],14)
   tube(flesh,[mix(mid,p,.74),mix(mid,p,.834),p],[.032,.026,.028],10)
   const [x,y,z]=p, grip=guard||carry||(cook&&s>0)
   egg(flesh,p,.035,.037,.037,10)
   for(let k=0;k<4;k++){
     const l=[.78,.93,1,.93][k],r=[.0073,.0087,.009,.0086][k]
     const finger=grip?[
       [x+s*.020,y+.016*k-.025,z-.004],
       [x+s*.031,y+.016*k-.025,z+.017*l],
       [x+s*.021,y+.016*k-.027,z+.040*l],
       [x-s*.006,y+.016*k-.026,z+.047*l],
       [x-s*.023,y+.016*k-.026,z+.040*l]
     ]:[
       [x+s*(1.5-k)*.016,y-.013,z+.003],
       [x+s*(1.5-k)*.017,y-.017,z+.022*l],
       [x+s*(1.4-k)*.017,y-.012,z+.048*l],
       [x+s*(1.3-k)*.018,y-.004,z+.073*l],
       [x+s*(1.2-k)*.018,y+.006,z+.080*l]
     ]
     tube(flesh,finger,[r*1.12,r*1.18,r,r*.96,r*.72],6)
   }
   if(grip)tube(flesh,[[x-s*.021,y,z-.004],[x-s*.026,y+.022,z+.004],[x-s*.02,y+.035,z+.024],[x-s*.006,y+.036,z+.038]],[.018,.014,.012,.009],8)
   else tube(flesh,[[x-s*.02,y,z],[x-s*.035,y+.014,z+.012],[x-s*.042,y+.027,z+.03],[x-s*.043,y+.029,z+.049]],[.017,.014,.012,.009],8)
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

// Broad occlusion from the brim, garment hems, work bags and harness.
// These contact shadows are smaller than a texel in the landscape shadow map.
function patina(g,kind){
 const P=g.attributes.position.array,C=g.attributes.color.array,N=g.attributes.normal.array
 const apron=kind==='cook'||kind==='servant'
 for(let i=0;i<P.length;i+=3){
   const x=abs(P[i]),y=P[i+1],z=P[i+2]
   let f=.99-.23*Math.max(0,-N[i+1])**1.5
   if(y<.14)f*=.55+3*y
   if(y<.67&&!apron&&x<.2&&abs(z)<.2)f*=.7
   if(y>1.004&&y<1.4&&x<.21&&x>.112)f*=.80
   if((kind==='carrier'||apron)&&y>.86&&y<1.25&&z>.005&&z<.18)f*=.66
   if(y>1.39&&y<1.58&&x<.143)f*=1.-.29*Math.exp(-(((y-1.466)/.053)**2))
   if(y>1.531&&y<1.696&&x<.118)f*=1.-.20*Math.exp(-(((y-1.633)/.039)**2))
   C[i]*=f;C[i+1]*=f;C[i+2]*=f
 }
}
export function household(maps){
 const cache=new Map(),materialForPeople=material(),transport=baseline(maps)
 return function place(root,kind,variant=0){
   if(kind==='horse'||kind==='cart'){
     const mesh=transport(root,kind,variant)
     mesh.material=materialForPeople
     return mesh
   }
   const v=Math.abs(Math.floor(variant))%6, key=kind+v
   let g=cache.get(key)
   if(!g){
     const a=atelier()
     person(a,kind,v)
     g=a.geometry()
     patina(g,kind)
     cache.set(key,g)
   }
   const mesh=new T.Mesh(g,materialForPeople)
   mesh.name='Household • '+kind+' '+(v+1)
   mesh.userData.illustrative=true
   mesh.castShadow=mesh.receiveShadow=true
   const h=kind==='guard'?1:kind==='carrier'?.968:kind==='cook'?.923:.94
   mesh.scale.set(1,h+(v%3)*.013,1)
   root.add(mesh)
   return mesh
 }
}
