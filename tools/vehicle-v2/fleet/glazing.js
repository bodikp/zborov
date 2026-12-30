import {deformSurface} from '../../../assets/vehicles/body-fit.js';
// Rounded daylight openings. All adjacent strips share the same curved surface
// so a moving door owns its glass, gasket, divider and painted returns.
export function glazing({key,p,part,surface,glass,paint,black,bright}){
  const rear=part==='rear',quarter=part==='quarter';
  const fabia=key==='fabia',scout=key==='kodiaq',van=key==='t5',cab=key==='sprinter';
  const sign=Math.sign(p[0][2]);
  const mix=(a,b,t)=>a+(b-a)*t;
  const height=p[3][1]-p[0][1];
  const at=(u,v,offset=0)=>{
    const row=i=>mix(mix(p[0][i],p[1][i],u),mix(p[3][i],p[2][i],u),v);
    return [row(0),row(1),row(2)+sign*(offset+(scout?.006:.016)*Math.sin(Math.PI*v))];
  };
  // Widths are in horizontal fractions of the local section.
  const left=quarter?(scout?.355:.125):rear?(fabia?.102:van?.021:.04):cab?.094:.046;
  const right=quarter?.038:rear?.045:cab?.077:.041;
  const lower=(cab?.056:scout?.049:van?.038:.016)/height,upper=1-(cab?.068:.032)/height;
  const corner=t=>1-Math.sqrt(Math.max(0,1-Math.max(0,1-t)**2));
  const edge=(t,end)=>{
    const radius=rear&&fabia?.134:cab?.105:.06;
    const a=corner(t/(radius/height)),b=corner((1-t)/.135);
    return end?1-right-.031*a-.02*b:left+radius*a+.027*b+(fabia&&rear?.061*(1-t):0);
  };
  const span=(u,t)=>mix(edge(t,false),edge(t,true),u);
  const level=t=>mix(lower,upper,t);
  const pane=(u,t,h=0)=>at(span(u,t),level(t),h);
  surface(glass,24,32,pane);
  for(const end of [0,1]){
    const metal=quarter?!end:rear?!end&&(fabia||van):end||cab;
    surface(metal?paint:black,6,32,(a,t)=>at(mix(edge(t,end),end,a),level(t),.004));
    surface(black,3,32,(a,t)=>pane(end+(end?-1:1)*.019*a,t,.005));
    surface(paint,28,5,(a,b)=>at(a,mix(level(end),end,b),.004));
    surface(scout?bright:black,26,3,(a,b)=>{
      const band=(end?-1:1)*(scout?.017:.012)*b/height;
      if(fabia)return pane(a,end+band,.007);
      const u=scout&&quarter?mix(edge(end,false),1,a):a;
      return at(u,level(end)+band,scout?.009:.007);
    });
  }
  if(quarter&&scout)surface(bright,4,32,(a,b)=>pane(.038*a,b,.01));
  if(rear&&(fabia||scout||van)){
    const start=fabia?.248:scout?.19:.51;
    surface(black,4,22,(u,v)=>at(start+.023*u+(scout?.098*v:0),level(v),.007));
  }
}

// The Fabia rear shut line meets the front slope of the wheel opening.
// Keep the arch stationary below its crown and blend back into the pillar.
export function rearCut(x,y,waist){
  const t=Math.max(0,Math.min(1,(y-.56)/(waist-.56)));
  const clear=Math.min(1,Math.max(0,(Math.hypot(x+1.28,y-.293)-.335)/.053));
  return x-.479*t*clear*Math.max(0,1-Math.abs(x+.99)/(x>-.99?.6:.84));
}

// Cab mirrors pivot with the front door. The painted cap and rubber lip
// meet along the same rim, with a tilted reflective face on the back.
export function mirror({key,head,waist,s,w,rod,oval,surface,black,paint,bright}){
  const van=key==='t5',large=van||key==='kodiaq';
  const x=head-(van?.236:.17),y=waist+(van?.119:.077),z=w+(large?.135:.112);
  const width=large?.133:.111,height=van?.107:large?.078:.074;
  rod([head-.046,waist+.004,s*(w-.051)],[x,y-.029,s*z],.052,black,16,.029);
  oval(head-.071,waist+.019,s*(w-.045),.082,.048,.036,black);
  const point=(u,v,h)=>[x+.036*u+h,y+v*height,s*(z+width*u)];
  for(const top of [true,false])surface(top?paint:black,24,12,(a,b)=>{
    const t=(a-.5)*Math.PI,r=b*Math.PI/2;
    return point(Math.sin(t)*Math.cos(r),(top?1:-.49)*Math.sin(r),.091*Math.cos(t)*Math.cos(r));
  });
  for(const face of [true,false])surface(face?bright:black,40,7,(a,b)=>{
    const t=2*Math.PI*a,r=face?.874*b:.875+.125*b;
    return point(r*Math.cos(t),r*Math.sin(t)*(a<.5?1:.49),face?-.009+.004*b:-.006+.006*b);
  });
}

export function straightenBelt(car){
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const adapt=deformSurface((x,y,z,out)=>{
    out.fill(0);
    const side=ease((Math.abs(z)-.62)/.17);
    if(car.name==='sprinter'){
      // The fitted shell pulls the lower pressing down near the cargo doors.
      // Ease it back to rail height without lifting the rigid guide itself.
      const tail=ease((-x-1.65)/1.13)*ease((x+2.955)/.17);
      out[1]=.114*side*tail*ease((y-1.015)/.167)*ease((2.12-y)/.75);
      return;
    }
    const tail=ease((-x-1.35)/.85)*ease((x+2.425)/.24);
    out[1]=-.118*side*tail*ease((y-1.139)/.225)*ease((1.91-y)/.57);
  });
  for(const m of car.children){
    if(car.name==='t5'&&m.userData.joint?.startsWith('Hatch:'))continue;
    if(m.geometry.boundingBox.min.x> -1.35||m.geometry.boundingBox.max.y<1.139)continue;
    adapt(m.geometry);
    m.geometry.computeBoundingBox();
    m.geometry.computeBoundingSphere();
  }
}
