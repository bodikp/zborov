// Ground colour follows shade under mapped trees, worn grass along the path
// and irregular patches of dry turf. The planting and apron are estimates.
import {ShapeUtils,Vector2} from 'three';
import {trees,promenade} from '../../places/sk/localities/presov/plan.js';

function distance(x,z){
  let d=Infinity;
  for(let i=1;i<promenade.length;i++){
    const [a,c]=promenade[i-1],[u,v]=promenade[i],dx=u-a,dz=v-c;
    const t=Math.min(1,Math.max(0,((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz)));
    d=Math.min(d,Math.hypot(x-a-dx*t,z-c-dz*t));
  }
  return d;
}

export function lawn(b){
  const outline=[[16,63],[49,46],[51,47],[80,115],[70,120],[56,125],[15,65]];
  const apron=(x,z)=>Math.hypot(x-49.7,z-86.61);
  function shade([x,,z]){
    let d=6;
    for(const [a,c] of trees)d=Math.min(d,Math.hypot(x-a,z-c));
    return (.51+.51*Math.min(1,d/4))*(1+.16*Math.sin(x*.79+Math.cos(z))*Math.cos(z*.87)
      +.11*Math.sin(4*x+2*z)+.08*Math.cos(3*z-x)+.13*Math.sin(z*.292-x*.27));
  }
  const mid=(a,c)=>a.map((v,i)=>(v+c[i])/2);
  function patch(a,c,d,n){
    if(!n){
      b.quad('turf',0x728740,a,c,d,d,[shade(a),shade(c),shade(d),shade(d)]);
      return;
    }
    const u=mid(a,c),v=mid(c,d),w=mid(d,a);
    patch(a,u,w,n-1);patch(u,c,v,n-1);patch(w,v,d,n-1);patch(u,v,w,n-1);
  }
  const top=outline.map(([x,z])=>[x,.075,z]);
  for(const [i,j,k] of ShapeUtils.triangulateShape(outline.map(p=>new Vector2(...p)),[]))
    patch(top[i],top[k],top[j],5);

  // Stone surround and a narrow band of smaller, darker setts at the edge.
  const at=(i,r,y)=>[49.7+r*Math.cos(i*Math.PI/96),y,86.61+r*Math.sin(i*Math.PI/96)];
  for(let i=0;i<192;i++){
    const q=(r,h,s,y,m,c)=>b.quad(m,c,at(i,r,h),at(i+1,r,h),at(i+1,s,y),at(i,s,y));
    q(3.91,.103,6.67,.103,'graniteSetts',0xb3a08d);
    q(6.67,.103,6.84,.104,'bandStone',i%4?0x96877a:0x87796b);
    q(6.84,.104,6.87,.074,'bandStone',0x685444);
  }

  let state=45;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<3400;i++){
    const z=54+rand()*51,x=15+rand()*55;
    if(x<16+(z-63)*.69||x>50+(z-47)*.42||z<64-(x-16)*.515)continue;
    const r=apron(x,z),edge=distance(x,z);
    if(r<7||edge<1.4)continue;
    const t=rand(),colour=t<.15?0xb39e54:t<.51?0x63802d:0x819637;
    const size=(.025+rand()*.055)*(edge<2||r<7.4?1.5:1);
    for(let j=0;j<6;j++){
      const a=rand()*6.283,dx=Math.cos(a),dz=Math.sin(a);
      const u=x+rand()*.18-.09,v=z+rand()*.18-.09,h=size*(.55+rand()*.68);
      const p=[u,.074,v],q=[u-.013*dz,.074,v+.013*dx],tip=[u+h*dx,.075+h,v+h*dz];
      b.quad('turf',colour,p,q,tip,tip,.46);
    }
  }
}

// Clipped evergreens in PO-WM-186115445. Vary spray length around each
// leader. The core is made from overlapping boughs with open silhouettes.
export function evergreen(b,frame,id,seed){
  let state=seed+1357;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const palette=[0x424e24,0x637039,0x576527,0x435629,0x828242,0x53602c];
  for(const side of [-1,1]){
    const h=1.48+random()*1.18,x=side*.56;
    const lean=(random()-.5)*.2,spread=.51+random()*.18;
    for(let i=0;i<272;i++){
      const a=i*2.399963,t=.06+.93*random();
      const dx=Math.cos(a),dz=Math.sin(a),y=t*h;
      const r=spread*(.69+.35*random())*(1-t**1.64)**.7;
      const at=(u,v,w)=>frame(x+lean*t+dx*u-dz*w,y+v,dz*u+dx*w);
      const c=palette[Math.floor(random()*palette.length)];
      const l=.095+random()*.143;
      b.quad('leaf',0x35431e,at(.01,-.102,0),at(r*.87,-.024,-.115),
        at(r,l*.57,0),at(r*.87,-.016,.115),[.28,.61,1,.72]);
      for(let j=-2;j<=2;j++){
        const w=j*.048,v=l*(1-.135*Math.abs(j)),width=.024+.025*random();
        const tip=at(r+.09*random(),v,w);
        b.quad('leaf',c,at(r*.69,-.061,w*.42),at(r,.018,w-width),
          tip,at(r*.92,.054,w+width),[.39,.69,1.11,.78]);
      }
    }
  }
  b.placed?.({id,builder:'gardenShrub',key:'screen',transform:{position:frame(0,0,0)}});
}
