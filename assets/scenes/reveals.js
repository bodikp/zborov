// G7 façade finishes, registered to one unshared wall. All distances in
// survey metres. Changes the dressing only, never the prism or roof planes.
import {random} from '../vegetation/geometry.js';

export function finishFor(record){
 const {seed,fit,reference}=record,rand=random(seed),old=fit.style===1,blinds=!fit.style;
 const wall=old?0xb99773:blinds?0xe6c6ad:[0xe3b06e,0xf0e6ce,0xe4c590][seed%5%3];
 const plinth=old?0xe2dace:blinds?0x916452:0x887569;
 const trim=old?0x47372c:0xf1ebdc,iron=old?0x584d46:0x443d38;
 function dress({B,Q},{l,e,base,terrain}){
  const top=Math.max(...terrain),low=Math.min(...terrain);
  if(!Number.isFinite(top)||top>e-1.95||low<base-.1)throw Error('Invalid façade elevation '+record.id);
  const band=reference?.27:Math.min(e-2.25,Math.max(old?.44:.53,top+.26));
  const width=l-.3;
  const patch=(m,c,x,y,z,w,h,s=1)=>Q(m,c,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],
    [x+w/2,y+h/2,z],[x-w/2,y+h/2,z],s);
  B('plain',plinth,0,(base+band)/2,.024,width,band-base,.03);
  if(!old&&!blinds){
   // Short, broken running bond. Mortar is exposed between the courses.
   for(let y=low-.24,r=0;y<band-.115;y+=.122,r++){
    for(let x=-width/2-(r%2)*.177;x<width/2;x+=.354){
     const a=Math.max(-width/2,x),b=Math.min(width/2,x+.346);
     if(b>a)patch('plain',[0x705748,0x826756,0x917767,0x655247][Math.floor(rand(0,4))],
       (a+b)/2,y+.057,.041,b-a,.113,rand(.68,.91));
    }
   }
  }
  if(old)for(let x=-width/2;x<width/2-.09;x+=.087)
   patch('plain',plinth,x+.0435,band-.081,.055,.089,rand(.19,.29),.94);
  const floors=e>=5.45?2:1;
  const bays=reference?2:Math.max(2,Math.min(6,Math.round(l/(blinds?4.5:3.52))));
  const span=Math.min(reference?2.62:3.2,l/(bays+.09));
  for(let j=0;j<bays;j++)for(let k=0;k<floors;k++){
   const door=k===0&&old&&j===0;
   const x=(j-(bays-1)/2)*span+(reference?-.45:0);
   const bottom=door?Math.max(0,top+.09):Math.max(band+.26,old?.89:1.02)+k*(e-.3)/floors;
   const h=Math.min(e-.42-bottom,door?2.27:blinds?1.49:1.39);
   const y=bottom+h/2,w=Math.min(span-.65,door?1.04:blinds?1.15:old?1.47:1.88);
   // Dark return behind the light frame, stepped lintel and projecting sill.
   patch('plain',0x342e27,x,y,.045,w+.13,h+.13);
   const reveal=old?0x976f55:blinds?0xba866b:0xf2dbc0;
   if(blinds){
    for(let r=0;r<14;r++)for(const s of [-1,1]){
     const t=rand(.235,.53);
     patch('plain',[0xe4d5bc,0xc5ab8d,0xd8c2a4][r%3],x+s*(w/2+t/2+.08),bottom+(r+.5)*h/14,.035,t,h/14-.008);
    }
   }
   for(const s of [-1,1]){
    B('plain',reveal,x+s*(w/2+.07),y,.093,.14,h+.21,.164);
    B('plain',trim,x+s*(w/2-.032),y,.082,.067,h,.059);
    B('plain',trim,x,y+s*(h/2-.035),.08,w,.07,.057);
   }
   B('plain',reveal,x,bottom+h+.045,.091,w+.28,.094,.16);
   if(door){
    B('oak',0x563b2b,x,y-.146,.067,w-.124,h-.35,.039);
    for(const s of [-1,1])for(const level of [.46,1.36]){
     B('oak',0x3c2c24,x+s*.19,bottom+level,.09,.305,.66,.033);
     B('oak',0x684732,x+s*.19,bottom+level,.109,.252,.595,.02);
    }
    B('metal',0xbaa377,x+.32,bottom+1,.15,.138,.032,.067);
    patch('glass',0x263435,x,bottom+h-.167,.075,w-.13,.186);
    // Carry the sill down past terrain on the falling side of the yard.
    B('stone',0x8b8273,x,(bottom+base)/2,.132,w+.33,bottom-base,.25);
    B('plain',0xcac1af,x,bottom-.042,.143,w+.37,.083,.248);
   }else{
    patch('glass',old?0x273333:0x415457,x,y,.067,w-.122,h-.12,[.47,.62,1,.88]);
    if(blinds)for(let r=0;r<9;r++)
     patch('plain',0xa8b2ac,x,bottom+h-.108-r*.134,.073,w-.15,.081,.69);
    else{
     for(const s of [-1,1])B('plain',trim,x+s*w/6,y,.092,.047,h-.09,.054);
     B('plain',trim,x,y+.22,.092,w-.09,.052,.056);
     for(let p=0;p<10;p++)patch('plain',0xa99d8b,x-w*.37+p*.016,y-.12,.069,.014,h-.43,rand(.32,.68));
    }
    B('plain',old?0x756858:0xe3d9ca,x,bottom-.041,.131,w+.34,.086,.251);
    B('metal',old?iron:0xc5c3bc,x,bottom-.069,.247,w+.35,.051,.018);
   }
  }
  if(e>4.45&&floors===1){
   // Ventilated loft. Do not drop the observed ridge to suit a one-storey recipe.
   const y=e-.92;
   B('plain',old?0xb9997b:0xd9c5ab,0,e-1.51,.045,width,.054,.093);
   for(const sign of [-1,1]){
    const x=sign*l*.245;
    B('plain',old?0xa27b60:0xd4bda5,x,y,.038,.81,.46,.076);
    B('plain',0x302923,x,y,.084,.69,.334,.067);
    for(let i=0;i<5;i++)B('oak',old?0x6a4c38:0x8d7460,x,y+.065*(i-2),.122,.674,.032,.095);
   }
  }
  // Bent sheet-metal eaves and a round, strapped downpipe with rain collars.
  const X=width/2-.143;
  B('oak',iron,0,e-.257,.099,width,.127,.19);
  B('metal',iron,0,e-.296,.207,width,.103,.098);
  const arc=(t,y,r)=>[X+r*Math.sin(t),y,.125+r*Math.cos(t)];
  for(let i=0;i<10;i++){
   const u=i*Math.PI/5,v=u+Math.PI/5;
   for(const [a,b,r] of [[low-.025,e-.245,.054],[.21,.29,.062],[1.7,1.79,.062],[e-.44,e-.27,.081]])
    Q('metal',iron,arc(u,a,r),arc(v,a,r),arc(v,b,r),arc(u,b,r));
  }
  for(let y=.45;y<e-.6;y+=1.35)B('metal',0x655c52,X,y,.096,.132,.032,.192);
 }
 // Diamond courses on the photographed longitudinal slope. Keep within
 // the existing Šarišská eave projection, with no change to its silhouette.
 function tiles(P,{w,d,e,h}){
  const len=Math.hypot(d/2+.321,h),width=w+.45;
  const {Q}=P.turned(0,0,0);
  const point=(x,t)=>[x,e+.009+h*t/len,d/2+.335-(d/2+.321)*t/len];
  const n=Math.round(width/.38),m=Math.round(len/.185),u=width/n,v=len/m;
  for(let j=1;j<m;j++)for(let i=0;i<=n;i++){
   const x=(i-n/2+(j%2)*.5)*u,t=j*v;
   if(Math.abs(x)>width/2-u*.5)continue;
   Q('plain',[0x8a8780,0x959187,0x898780,0x87857f][Math.floor(rand(0,4))],
    point(x-u*.493,t),point(x,t-v*.975),point(x+u*.493,t),point(x,t+v*.975),.75);
  }
 }
 return {edge:fit.edge,wall,plinth,band:reference?.27:null,dress,tiles};
}
