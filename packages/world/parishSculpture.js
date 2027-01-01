// Two independent wall carvings on the same plaster return. Positions
// estimated jointly from LM-155 and the matching close view (14 or 15).
// Local u points right as seen from the nave, v up from the shelf top,
// and d towards the nave from the plaster. Use the same scale on all axes.
const {cos,sin,PI}=Math
const tau=2*PI,pair=[-1,1],stone=0xbeae92
const mary={
 x:-1.76114,y:1.72456,w:.32418,h:.06331,d:.19095,
 crown:[.00418,1.03411,.14822],nose:[-.03078,.93611,.21799],
 fingers:[-.04937,.86044,.24903],left:[-.19515,.74676,.17093],right:[.10075,.73868,.22532],
 rock:[-.02198,.12198,.13322],sash:[[-.141,.407,.21],[.014,.401,.211]],
}
const group={
 x:1.64882,y:1.70496,w:.36967,h:.06631,d:.25197,
 nose:[-.02066,1.02112,.21948],child:[-.0882,.94005,.25885],
 globe:[-.04444,.80474,.29049],foot:[-.06256,.63265,.30675],
 free:[.12082,.6804,.2868],support:[-.13904,.69841,.31238],
 toes:[[-.052,.043,.225],[.174,.043,.19]],
}

export function sculptureMarks(carrier){
 const f=carrier?group:mary
 const shelf=[0,-f.h].flatMap(v=>pair.map(s=>[s*f.w/2,v,f.d]))
 const marks=carrier?[f.nose,f.child,f.globe,f.foot,f.free,f.support,...f.toes]:
  [f.crown,f.nose,f.fingers,f.left,f.right,f.rock,...f.sash]
 return [...shelf,...marks].map(([u,v,d])=>[f.x-u,f.y+f.h+v,d])
}

// Smooth the sections between measurements while keeping every knot.
// The same interpolant gives the face, fingers and mantle rounded edges.
function sections(rows,n=4){
 const last=rows.length-1
 return Array.from({length:last*n+1},(_,k)=>{
  const j=Math.min(last-1,Math.floor(k/n)),t=k/n-j
  return rows[j].map((b,i)=>{
   const a=rows[Math.max(0,j-1)][i],c=rows[j+1][i],d=rows[Math.min(last,j+2)][i]
   return b+t*.5*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
  })
 })
}

function shelf(P,f){
 const {w,h,d}=f
 const corner=(i,v=0,b=0)=>[(i===1||i===2?1:-1)*(w/2-b),v,i<2?d-b:0]
 for(let i=0;i<4;i++){
  const j=(i+1)%4
  for(const [y,z,a,b] of [[-h,-h+.006,.004,0],[-h+.006,-.006,0,0],[-.006,0,0,.004]]){
   P.face('oak',P.paint(0x804222),corner(i,y,a),corner(j,y,a),corner(j,z,b),corner(i,z,b))
  }
 }
 for(const v of [0,-h])P.face('oak',P.paint(0x804222),...[0,1,2,3].map(i=>corner(i,v,.004)))
}

// Rotate the skull, hair and facial relief round the same nose. Angular
// measurements are estimated. Hidden sides of the heads are inferred.
function portrait(P,nose,size,yaw,pitch,lean,kind){
 const adult=kind==='adult',child=kind==='child'
 const at=(x,y,z)=>{
  y+=.12
  z-=1.02
  const Y=y*cos(pitch)+z*sin(pitch),Z=z*cos(pitch)-y*sin(pitch)
  const X=x*cos(yaw)+Z*sin(yaw)
  return [nose[0]+size*(X*cos(lean)+Y*sin(lean)),nose[1]+size*(Y*cos(lean)-X*sin(lean)),
   nose[2]+size*(Z*cos(yaw)-x*sin(yaw))]
 }
 const skin=0xca9773,hair=child?0x906240:0x513126
 let pigment=skin
 const sweep=(n,m,point)=>P.sweep('plain',P.paint(pigment),n,m,(j,i)=>at(...point(j,i*tau/m)))
 function oval(x,y,z,w,h,d,twist=0){
  sweep(7,12,(j,t)=>{
   const a=(j/7-.5)*3.09,A=w*cos(a)*sin(t),B=h*sin(a)
   return [x+A*cos(twist)+B*sin(twist),y+B*cos(twist)-A*sin(twist),z+d*cos(a)*cos(t)]
  })
 }
 const profile=sections([[-.954,.007,.012,.318],[-.946,.119,.163,.315],[-.89,.34,.378,.204],[-.68,.555,.626,.057],
  [-.39,.72,.707,.022],[-.09,.79,.795,0],[.22,.81,.798,0],[.57,.81,.78,-.019],
  [.84,.707,.68,-.058],[1.07,.45,.48,-.062],[1.17,.025,.034,-.053]],3)
 sweep(profile.length-1,32,(j,t)=>{
  const [y,w,d,z]=profile[j]
  return [(child?1.06:1)*w*sin(t),y,z+d*cos(t)]
 })
 // Taper from the root to the nose, cheeks, lips and eyelid folds.
 const bridge=sections([[.34,.077,.71,.063],[.17,.092,.79,.061],[-.05,.1,.857,.09],
  [-.12,.129,.895,.125],[-.208,.127,.833,.081],[-.251,.056,.79,.061]],2)
 sweep(bridge.length-1,16,(j,t)=>{
  const [y,w,z,d]=bridge[j]
  return [w*sin(t),y,z+d*cos(t)]
 })
 for(const s of pair){
  oval(s*.802,-.13,0,.095,.216,.147)
  oval(s*.117,-.163,.864,.073,.056,.073)
  pigment=0xe2bc94
  oval(s*.299,.12,.731,.205,.079,.052,-s*.095)
  pigment=0x342928
  oval(s*.306,.116,.777,.052,.053,.014)
  pigment=skin
  oval(s*.286,.184,.733,.219,.026,.045,s*.014)
  pigment=hair
  oval(s*.306,.3,.714,.232,.035,.05,-s*.154)
  pigment=0x984d3e
  oval(s*.081,-.387,.76,.108,.037,.051,-s*.17)
  pigment=skin
 }
 pigment=0xa75b49
 oval(0,-.449,.755,.161,.041,.059)
 pigment=hair
 if(!adult&&!child){
  // Hair sweeps diagonally across the forehead under the cowl.
  for(let i=0;i<5;i++){
   const w=i*.059
   sweep(12,9,(j,t)=>{
    const a=j/12*1.62-.32,k=.902-.059*w+.055*cos(t)
    return [-sin(a)*k,.838-.338*sin(a)+w+.062*sin(t),.834*cos(a)-.163]
   })
  }
  return
 }
 oval(0,.32,-.37,.96,1.029,.71)
 for(let i=0;i<15;i++){
  const a=(i-7)*.24
  oval(.802*sin(a),.751+.112*cos(3*a)+.044*sin(i*7),.699*cos(a)-.078,.251,.298,.207,.54*cos(i*2))
 }
 for(const s of pair)for(let i=0;i<(adult?6:4);i++){
  oval(s*(.799+.057*cos(3*i)),.64-.26*i,-.042+.091*sin(i*3),.212,.277,.306,.32*sin(i))
 }
 if(adult){
  for(const s of pair){
   oval(s*.193,-.349,.778,.244,.089,.131,-s*.505)
   for(let i=0;i<8;i++){
    const a=i/7
    oval(s*(.647-.596*a),-.421-.573*a+.03*sin(i*4),.403+.271*sin(a*2),.154,.264,.168,-s*.37)
    oval(s*(.651-.597*a),-.524-.56*a,.421+.204*sin(a*2),.159,.267,.146,-s*.23)
   }
  }
 }
}

function toes(bead,tip,sign,small=false){
 const [x,y,d]=tip,k=small?.76:1
 bead(stone,x,y+.01*k,d-.025*k,.029*k,.016*k,.026*k,16)
 for(let i=0;i<5;i++){
  const r=(.0077-.00061*i)*k
  bead(stone,x+sign*(i-2)*.011*k,y+.003*k,d-(i*.003-.002)*k,r,r,.013*k)
 }
}

// A strip of folded fabric. The two selvages have independent depths and
// the folds roll across the fabric instead of appearing in the material.
function drape(P,rows,relief=.009){
 const steps=32
 rows=sections(rows.map(row=>row.flat()),4).map(v=>[v.slice(0,3),v.slice(3)])
 P.sweep('plain',P.paint(relief>.01?0x427598:0xcaa052),rows.length-1,steps,(j,i)=>{
  const [left,right]=rows[j],u=i/steps
  const ripple=relief*sin(PI*u)*(sin(PI*(4*u+.041*j))+
   (P.pigments?.52*sin(PI*(7*u-.062*j))+.24*sin(PI*(13*u+.013*j)):0))
  return left.map((v,k)=>v+u*(right[k]-v)+(k===2?ripple:0))
 },false)
}

function madonna(P,{limb,cloth,bead}){
 const f=mary
 // Rectilinear ogee pedestal with a lipped foot below the irregular rock.
 const base=sections([[0,.139],[.009,.143],[.019,.136],[.036,.122],[.065,.112],
  [.082,.117],[.091,.13],[.098,.138],[.106,.136],[.109,.127],[.125,.127]],3)
 P.sweep('plain',stone,base.length-1,32,(j,i)=>{
  const [v,w]=base[j],a=i*PI/16
  const k=1/Math.max(Math.abs(cos(a)),Math.abs(sin(a)))
  return [w*k*sin(a),v,.092+.09*w/.14*k*cos(a)]
 })
 const rock=[[0,.103],[.021,.128],[.04,.145],[.061,.133],[.079,.114],[.092,.056]]
 P.sweep('plain',stone,rock.length-1,32,(j,i)=>{
  const [v,w]=rock[j],a=i*PI/16,k=w+.009*sin(7*a+j*2)+.005*cos(11*a-j)
  return [f.rock[0]+k*sin(a),f.rock[1]+v+.005*sin(4*a+j),f.rock[2]+.769*k*cos(a)]
 })
 // Close the pedestal seat with the rock datum on its lower face.
 const underside=i=>{
  const a=i*PI/16,k=.103+.009*sin(7*a)+.005*cos(11*a)
  return [f.rock[0]+k*sin(a),f.rock[1]+.005*sin(4*a),f.rock[2]+.769*k*cos(a)]
 }
 for(let i=0;i<32;i+=2)P.face('plain',stone,f.rock,underside(i+2),underside(i+1),underside(i))
 for(let i=0;i<10;i++){
  const a=(i-4.5)*.3
  bead(stone,f.rock[0]+.108*sin(a),.178+.013*sin(i*1.86),.128+.084*cos(a),.03,.021,.024)
 }
 toes(bead,[-.123,.208,.197],-1)
 toes(bead,[.014,.201,.206],1)
 cloth(P.paint(0x314b65),[[.183,.129,.083,-.022,.113,-.011],[.254,.116,.079,-.027,.115],
  [.35,.096,.079,-.027,.115],[.488,.086,.072,-.022,.126,0,.19],
  [.625,.076,.057,-.021,.132,.009,.06],[.726,.055,.052,-.025,.144],
  [.773,.082,.058,-.024,.136],[.855,.083,.05,-.026,.122],[.891,.037,.043,-.024,.135]],.142,0,48)
 // Deep mantle opens onto both forearms and sweeps behind the veil.
 cloth(P.paint(0xac3a31),[[.285,.112,.082,-.016,.118,.021],[.397,.148,.112,-.02,.12,-.026],
  [.57,.143,.109,-.02,.121,-.025,.104],[.718,.151,.098,-.028,.119],
  [.809,.128,.082,-.032,.119],[.877,.077,.071,-.028,.122],
  [.965,.062,.065,-.012,.119],[1.017,.049,.055,.001,.131],[1.034,.004,.009,.004,.14]],.072,.852,48)
 limb(stone,[[-.024,.859,.135,.041],[-.019,.903,.139,.033],[-.016,.938,.129,.028]])
 portrait(P,f.nose,.048,-.057,.215,.234,'mary')
 const rim=[[-.095,.799,.194],[-.079,.869,.175],[-.078,.934,.189],[-.06,.979,.213],
  [-.021,1.003,.204],[.006,1.013,.2],[.022,.998,.199],[.028,.961,.2],[.031,.914,.19],[.016,.846,.189],[.033,.785,.194]]
 drape(P,rim.map(([x,y,z],i)=>[[x,y,z],[x+(i<4?-.021:i>5?.015:0),Math.min(1.034,y+.017),z-.047]]),.004)
 limb(P.paint(0xc69530),rim.map(pt=>[...pt,.004]))
 bead(stone,.002,1.003,.147,.043,.031,.038,20)
 bead(stone,...f.crown,.009,.003,.011)
 bead(stone,-.046,.749,.21,.018,.024,.028,20)
 for(const s of pair){
  const left=s<0,elbow=left?f.left:f.right,tip=f.sash[left?0:1]
  const x=-.045+s*.023
  limb(stone,[[x,.735,.198,.035],[x+s*.022,.768,.221,.034],[x,.784,.234,.02]])
  // Individual cuffs, palms, joined fingertips and thumbs.
  const wrist=-.049+s*.024
  limb(stone,[[wrist,.775,.23,.013],[wrist,.791,.237,.015],[-.049+s*.009,.819,.24,.012],[-.049+s*.007,.837,.24,.008]])
  for(let i=0;i<4;i++){
   const z=.251-i*.006
   limb(stone,[[-.049+s*.011,.808,z,.0047],[-.049+s*.006,.832,z+.001,.0043],
    [f.fingers[0]+s*.003,f.fingers[1]-.004*i,z-.002,.0029]],8)
  }
  limb(stone,[[wrist,.795,.25,.006],[-.049+s*.009,.816,.257,.004]])
  // Flaring sleeve below each wrist and a turned-back hem.
  const cuff=[[x,.775,.231],[x+s*.022,.753,.232],[x+s*.017,.717,.221]]
  cloth(P.paint(0x9a2d25),[[.699,.032,.027,x+s*.012,.19,-s*.014],[.721,.033,.026,x+s*.013,.208],
   [.746,.031,.026,x+s*.011,.219],[.774,.021,.021,wrist,.228,-s*.009]],.062)
  limb(stone,cuff.map(([u,y,d])=>[u-s*.013,y,d+.008,.0035]))
  const e=elbow[0]
  drape(P,[
   [[x,.805,.22],[x+s*.032,.856,.171]],
   [[x+s*.01,.796,.238],[x+s*.068,.812,.209]],
   [[x+s*.022,.766,.254],elbow],
   [[x+s*.036,.721,.249],[e-s*.007,.665,elbow[2]-.002]],
   [[x+s*.032,.644,.233],[e-s*.016,.542,.176]],
   [[x+s*.024,.592,.239],[e-s*.009,.513,.182]],
   [[x+s*.045,.556,.219],[e-s*.003,.491,.186]],
   [[x+s*.037,.516,.239],[e-s*.012,.407,.172]],
   [[x+s*.052,.481,.221],[e-s*.002,.394,.167]],
   [[x+s*.065,.411,.213],[e-s*.004,.357,.161]],
   [[x+s*.066,.335,.219],[e-s*.035,.305,.172]],
  ],.018)
  const inner=-.046+s*.013
  drape(P,[[[inner,.733,.237],[inner+s*.014,.731,.219]],
   [[inner,.665,.245],[inner+s*.034,.656,.244]],
   [[inner+s*.024,.571,.24],[inner+s*.061,.549,.231]],
   [[tip[0]-s*.029,.464,tip[2]+.026],[tip[0]+s*.013,.46,tip[2]+.004]],
   [[tip[0]-s*.024,tip[1]-.011,tip[2]+.004],[tip[0]+s*.017,tip[1],tip[2]+.014]],
   [[tip[0]-s*.016,tip[1]-.02,tip[2]-.018],[tip[0]+s*.009,tip[1]-.017,tip[2]+.005]]],.005)
 }
}

function carrierAndChild(P,{limb,cloth,bead}){
 const f=group
 const platform=[[0,.164,.11],[.008,.174,.122],[.027,.17,.12],[.035,.158,.113]]
 P.sweep('plain',stone,platform.length-1,12,(j,i)=>{
  const [y,a,b]=platform[j],t=i*PI/6
  return [a*sin(t),y,.124+b*cos(t)]
 })
 bead(stone,0,.026,.12,.158,.014,.107,24)
 for(const s of pair){
  const foot=f.toes[s<0?0:1]
  toes(bead,foot,s)
  limb(stone,[[foot[0],.05,foot[2]-.02,.027],[s*.102,.08,.146,.04],[s*.087,.191,.141,.039]])
 }
 // A low tunic shows between the feet. The edge of the outer mantle
 // descends diagonally from the left knee to the opposite ankle.
 cloth(P.paint(0x566542),[[.032,.15,.093,-.008,.112],[.097,.135,.09,-.02,.118,.007,.19],
  [.244,.112,.074,-.017,.114],[.414,.122,.076,-.013,.11,.011,.3],
  [.577,.126,.082,-.009,.128]],.124,0,44)
 // Folds follow the diagonal hem and narrow toward the belt behind
 // the over-tunic. Do not carry the rear panel through the front.
 const hem=sections([[-.145,.437,.122],[-.16,.341,.163],[-.156,.287,.193],[-.131,.268,.204],
  [-.072,.224,.232],[-.018,.161,.244],[.056,.097,.228],[.11,.08,.202],[.163,.095,.156]],5)
 const front=(i,t)=>{
  const u=i/(hem.length-1),[x,y,z]=hem[i]
  const fold=.019*sin(PI*u)*sin(PI*(9*u-.77*t))
  return [x+.036*(u-.5)*(1-t)-.068*sin(PI*u)*t+.026*t*(1-u),y+(.507-.051*u-y)*t,
   z+(.129+.065*sin(PI*u)-z)*Math.pow(t,3)+fold]
 }
 P.sweep('plain',P.paint(0x82301f),18,hem.length-1,(j,i)=>front(i,j/18),false)
 limb(stone,hem.map((_,i)=>[...front(i,0),.0045]),10)
 cloth(P.paint(0x652722),[[.081,.154,.097,-.008,.12,-.035],[.326,.173,.101,-.012,.115,.034,.141],
  [.52,.171,.099,-.009,.116,-.035],[.769,.155,.101,-.009,.12],
  [.885,.14,.092,.006,.125],[.934,.086,.052,.014,.132]],.084,1.29)
 cloth(P.paint(0x45582f),[[.416,.169,.116,-.018,.128,-.038],[.486,.15,.108,-.021,.128,-.018],
  [.61,.11,.1,-.019,.134,.016,.24],[.698,.114,.091,-.016,.13,.014,.44],
  [.796,.114,.088,-.014,.136,.016],[.886,.096,.074,.003,.135],[.94,.049,.048,.012,.139]],.093)
 const sash=sections([[-.183,.469,.171],[-.084,.46,.248],[.016,.45,.264],[.104,.428,.233],[.148,.394,.188]])
 P.sweep('plain',P.paint(0x5c7239),32,sash.length-1,(j,i)=>{
  const [x,y,z]=sash[i],u=i/(sash.length-1),t=j/32,k=sin(u*PI)
  const fold=.018*sin(PI*t)*cos((8*t-1.35*k-1.4*u)*PI)
  return [x*(1-t*.62)-.017*t,y+t*(.811+.119*u-y)-k*.089*sin(PI*t),
   z*(1-t)+(.185+.036*k)*t+.027*sin(PI*t)+fold]
 },false)
 limb(stone,sash.map(p=>[...p,.004]))
 limb(stone,[[.014,.89,.117,.036],[.015,.944,.124,.03],[-.013,1.021,.117,.026]])
 portrait(P,f.nose,.064,.153,-.206,-.34,'adult')
 limb(stone,[[.059,.877,.118,.056],[.117,.86,.14,.06],[.145,.757,.156,.055],
  [.145,.668,.171,.06],[.118,.624,.195,.039]])
 limb(stone,[[.139,.684,.168,.049],[.129,.617,.199,.043],[.122,.636,.245,.035],[.12,.665,.277,.021]])
 drape(P,[[[.088,.888,.171],[.139,.879,.15]],[[.077,.782,.196],[.19,.776,.154]],
  [[.102,.695,.25],[.188,.672,.193]],[[.141,.641,.271],[.191,.597,.192]],
  [[.12,.502,.231],[.178,.473,.17]],[[.142,.408,.211],[.177,.36,.151]]],.008)
 limb(stone,[[-.119,.797,.12,.045],[-.174,.689,.16,.05],[-.166,.604,.176,.044],
  [-.138,.671,.258,.032],[-.137,.71,.298,.021]])
 // Both adult hands wrap across the front of the adjacent fabric.
 for(const s of pair){
  const [x,y,d]=s<0?f.support:f.free
  bead(stone,x,y,d-.013,.022,.031,.018,16)
  for(let i=0;i<4;i++){
   const h=y+.016-i*.01
   limb(stone,[[x+s*.012,h,d-.004,.007],[x-s*.007,h+.004,d+.007,.0067],
    [x-s*.021,h-.001,d+.007,.0045],[x-s*.023,h-.005,d+.005,.001]],8)
  }
  limb(stone,[[x+s*.007,y+.015,d,.011],[x-s*.012,y+.029,d-.003,.009],
   [x-s*.029,y+.021,d-.008,.006]])
 }
 // The knee comes forward below the sphere. The foot projects through
 // the draped hem, which hangs on the supporting arm.
 const [a,b,z]=f.foot
 cloth(P.paint(0xd4c6a8),[[.568,.036,.03,-.111,.229],[.609,.043,.036,-.099,.235,.01],
  [.65,.05,.043,-.083,.249,.025],[.719,.071,.052,-.088,.238],
  [.783,.062,.046,-.096,.217],[.863,.066,.052,-.097,.204],[.901,.042,.038,-.104,.205]],.115)
 limb(stone,[[-.052,.766,.222,.031],[-.036,.733,.265,.034],[a,.683,.274,.026],[a,b+.012,z-.015,.017]])
 limb(stone,[[-.137,.708,.213,.035],[-.112,.738,.254,.049],[a-.009,.676,.276,.036],[a,.653,.294,.024]])
 drape(P,[[[-.141,.768,.244],[-.038,.779,.253]],[[-.148,.742,.277],[-.006,.756,.271]],
  [[-.126,.693,.307],[-.009,.702,.291]],[[a-.025,.645,.312],[a+.032,.672,.31]]],.006)
 toes(bead,f.foot,-1,true)
 limb(stone,[[-.11,.867,.188,.032],[-.1,.921,.191,.026]])
 portrait(P,f.child,.051,.499,.012,.061,'child')
 const [gx,gy,gz]=f.globe
 bead(P.paint(0x426885),gx,gy,gz,.038,.038,.038,24)
 for(const angle of [0,PI/2]){
  P.sweep('plain',stone,32,6,(i,j)=>{
   const t=i*PI/16,u=j*PI/3,k=.038+.002*cos(u)
   return [gx+k*sin(t)*cos(angle)-.006*sin(u)*sin(angle),
    gy+k*sin(t)*sin(angle)+.006*sin(u)*cos(angle),gz+k*cos(t)]
  })
 }
 for(const s of pair){
  const x=gx+s*.018
  limb(stone,[[-.101+s*.041,.866,.211,.028],[-.091+s*.063,.823,.225,.028],
   [x+s*.023,.839,.249,.023],[x+s*.009,.855,.27,.016]])
  bead(stone,x,.848,.278,.015,.016,.013)
  for(let i=0;i<4;i++){
   const u=x+s*(i-1.5)*.006
   limb(stone,[[u,.854,.278,.004],[u-s*.005,.847,.288,.004],[u-s*.006,.836,.291,.003]],7)
  }
 }
}

export function sculpture(P,study,carrier,carving){
 const f=carrier?group:mary
 const toLocal=([u,v,d])=>{
  const y=f.y+f.h+v
  return [study.vaultX(f.x-u,y),y,study.entrance.front-d*study.local[0]/study.local[1]]
 }
 // LM-155 gives the broad vestment colours. The details remain estimates.
 const draw={
  pigments:study.pigments,
  paint:colour=>study.pigments?colour:stone,
  sweep:(m,c,n,k,point,closed)=>P.sweep(m,c,n,k,(i,j)=>toLocal(point(i,j)),closed),
  strip:(m,c,n,edge)=>P.strip(m,c,n,(i,j)=>toLocal(edge(i,j))),
  face:(m,c,...points)=>P.face(m,c,...points.map(toLocal)),
 }
 shelf(draw,f)
 // Keep the original neutral comparison mesh. For the colour study the
 // painted layers catch softer highlights than bare timber and plaster.
 if(study.pigments){
  for(const method of ['face','sweep','strip']){
   const emit=draw[method]
   draw[method]=(m,c,...args)=>emit(m==='plain'?'polychrome':m,c,...args)
  }
 }
 const forms=carving(draw,0,0,0,1,1)
 const {limb}=forms
 forms.limb=(c,path,n=16)=>limb(c,sections(path,path.length>2?4:2),n)
 if(carrier)carrierAndChild(draw,forms)
 else madonna(draw,forms)
}
