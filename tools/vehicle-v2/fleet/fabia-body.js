import * as T from 'three';
import {panelKit} from './panel-kit.js';
const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
const smooth=t=>t<0?0:t>1?1:t*t*(3-2*t);
const wave=t=>Math.sin(Math.PI*t);

const belt=x=>.71-.01*x+.037*smooth((-x-.83)/.57);

// Cut the old triangular surfaces at the belt, retaining the door handles,
// mirrors, hinge axes and the wheel openings below it.
function cut(g,mirror,door){
  const src=g.attributes.position,n=g.attributes.normal,xyz=[],norm=[];
  for(let i=0;i<src.count;i+=3){
    const tri=[0,1,2].map(j=>[src.getX(i+j),src.getY(i+j),src.getZ(i+j),
      n.getX(i+j),n.getY(i+j),n.getZ(i+j)]);
    const out=[];
    if(mirror&&tri.some(a=>Math.abs(a[2])>.753&&a[1]>1))out.push(...tri);
    else for(let j=0;j<3;j++){
      const a=tri[j],b=tri[(j+1)%3];
      if(a[1]<=.96)out.push(a);
      if((a[1]>.96)!==(b[1]>.96))out.push(blend(a,b,(.96-a[1])/(b[1]-a[1])));
    }
    for(let j=2;j<out.length;j++)for(const vertex of [out[0],out[j-1],out[j]]){
      const a=vertex.slice();
      const [x,y,z]=a;
      if(mirror&&y>1&&Math.abs(z)>.753){
        a[1]=1.08+(y-1.08)*1.08;
        a[2]=Math.sign(z)*(.75+(Math.abs(z)-.75)*1.135);
      }
      if(door&&y<=.96){
        const w=smooth((y-.82)/.14);
        a[2]=mix(z,Math.sign(z)*(belt(x)+.012),w);
      }
      if(!door&&x>.81&&Math.abs(z)>.52){
        const q=smooth((y-.71)/.18)*smooth((x-.81)/.53);
        const d=Math.hypot(x-1.18,y-.293);
        a[2]*=1-.048*q-.085*smooth((d-.382)/.06)*smooth((1.64-x)/.107)*smooth((x-.8)/.08);
        a[1]-=.051*q;
      }
      if(!door&&x>1.7){
        a[0]-=.082*smooth((x-1.7)/.16)*smooth((Math.abs(z)-.238)/.092)*smooth((y-.528)/.068);
      }
      xyz.push(...a.slice(0,3));norm.push(...a.slice(3));
    }
  }
  const dst=new T.BufferGeometry();
  dst.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  dst.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  dst.normalizeNormals();
  dst.computeBoundingBox();dst.computeBoundingSphere();
  return dst;
}

export function fabiaBody(car){
  const find=name=>car.children.find(o=>o.material.name===name).material;
  const paint=find('enamel'),glass=find('safety glass'),rubber=find('seals');
  const fixed=panelKit(car);
  const door=[];
  const bonnet=car.children.find(m=>m.userData.joint?.startsWith('Bonnet:'));
  const hood=panelKit(car,bonnet.userData.joint);
  car.remove(bonnet);
  for(const m of [...car.children]){
    const joint=m.userData.joint||'',name=m.material.name;
    const front=joint.startsWith('Front doors'),rear=joint.startsWith('Rear doors');
    if(joint&&!front&&!rear)continue;
    if(name==='safety glass'){
      if(joint)door.push([joint,front,Math.sign(m.geometry.boundingBox.max.z)]);
      car.remove(m);continue;
    }
    const g=m.geometry;
    if((!(front&&name==='chrome')&&!['enamel','seals'].includes(name))||g.boundingBox.max.y<=.96||g.index)continue;
    m.geometry=cut(g,front,front||rear);
    if(!m.geometry.attributes.position.count)car.remove(m);
  }

  // Shared stations of the windscreen, door tops, roof and hatch.
  const brow=t=>[.163-.105*t*t,1.448-.024*t**4,.615*t];
  const cowl=t=>[1.009-.206*t*t,.988-.02*t*t,.68*t];
  function screen(t,v){
    const p=blend(cowl(t),brow(t),v);
    p[0]+=.028*wave(v);p[1]+=.017*wave(v);
    return p;
  }
  // The leading edge sweeps back to the outer headlamp. Both wings
  // meet the bonnet on the same rail, with a rolled return below it.
  // Read the perimeter of the 32 by 18 optical net after fitting. The
  // first half is the negative flank with two triangles per grid cell.
  const cover=car.children.find(m=>m.material.name==='lamp cover');
  const optics=['lamp cover','headlamp lens','clear optic','specular cup','indicator','optic gasket'];
  for(const m of car.children){
    const g=m.geometry;
    if(!optics.includes(m.material.name)||g.boundingBox.min.x<0)continue;
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i);
      p.setX(i,x-.024*smooth((x-1.63)/.31));
    }
    g.computeBoundingBox();g.computeBoundingSphere();
    const mat=m.material;
    if(mat.name==='lamp cover')mat.opacity=.085;
    if(['specular cup','clear optic'].includes(mat.name)){
      mat.metalness=.24;mat.color.setHex(0xf8f8f8);
    }
  }
  const net=cover.geometry.attributes.position;
  if(net.count!==32*18*12)throw Error('Unexpected Fabia headlight grid');
  function lens(s,u,top=false){
    const index=k=>6*((top?17:0)*32+Math.min(31,k))+(top?(k===32?2:5):(k===32?1:0));
    const vertex=i=>[net.getX(i),net.getY(i),s*Math.abs(net.getZ(i))];
    const j=Math.min(31,Math.floor(u*32));
    return blend(vertex(index(j)),vertex(index(j+1)),u*32-j);
  }
  const leading=t=>{
    const a=Math.abs(t),s=Math.sign(t);
    if(a<.6)return [1.935-.023*(a/.6)**2,.807-.013*(a/.6)**2,.646*t];
    const u=(a-.6)/.4;
    const p=lens(s,u,true);
    p[1]+=.005+.048*(1-u)**9+.013*u**6;
    return p;
  };
  const lid=(t,v)=>{
    const p=blend(cowl(t),leading(t),v);
    p[1]+=(.041-.018*t*t)*wave(v)+.006*wave(v)*smooth((Math.abs(t)-.53)/.12);
    return p;
  };
  hood.patch(paint,96,56,(u,v)=>lid(2*u-1,v),true);
  hood.patch(paint,96,6,(u,v)=>{
    const p=leading(2*u-1);p[0]-=.007*v;p[1]-=.02*v;return p;
  },true);
  for(const s of [-1,1]){
    hood.tube(rubber,.0024,v=>lid(s,v),true);
    const wing=(u,v)=>{
      const p=lid(s,v);
      const x=mix(p[0],.718+.846*v,u);
      const d=(x-1.18)/.397;
      const arc=Math.sqrt(Math.max(0,1-d*d));
      const w=.786+.032*arc-.034*smooth((v-.90)/.10);
      const low=.649-.212*d*d+.258*smooth((.13-v)/.13);
      const z=mix(Math.abs(p[2]),w,1-(1-u)**2.2)-.012*u**18;
      const q=[x,mix(p[1],low,u**1.46),s*z];
      const r=lens(s,1-.125*u);
      r[1]+=.018*(1-u)-.203*u**2;
      r[2]+=s*.073*u;
      return blend(q,r,smooth((v-.81)/.19));
    };
    fixed.patch(paint,40,76,wing);
    fixed.patch(paint,80,32,(u,v)=>{
      const a=lens(s,u);
      const b=[1.954-.119*u-.326*u**2,.521,s*(.309+.454*(1-(1-u)**1.72))];
      const p=blend(a,b,v);
      p[2]+=s*.001*wave(v);
      return blend(p,wing(v,1),smooth((u-.89)/.11));
    });
    for(const top of [false,true])fixed.tube(rubber,.003,u=>lens(s,u,top));
    fixed.patch(paint,16,16,(u,v)=>{
      const p=leading(s*(.48+.12*u));
      return blend(p,[1.946-.022*u,.746,s*(.303+.098*u)],v);
    });
  }
  hood.finish();
  for(const m of [...car.children]){
    if(!m.userData.joint?.startsWith('Wipers:'))continue;
    const kit=panelKit(car,m.userData.joint);
    const left=m.geometry.boundingBox.max.z<0;
    const blade=t=>{
      const p=screen((left?-.91:-.11)+.824*t,.086+.022*wave(t));
      p[1]+=.006;return p;
    };
    kit.tube(rubber,.0065,blade,true);
    kit.tube(rubber,.006,t=>blend(screen(left?-.29:.59,.019),blade(.46),t),true);
    kit.finish();car.remove(m);
  }
  const roof=(t,v)=>{
    const p=blend(brow(t),[-1.285,1.483-.03*t**4,.68*t],v);
    p[1]+=.03045*wave(v);
    return p;
  };
  fixed.patch(glass,80,40,(u,v)=>screen(2*u-1,v));
  fixed.patch(paint,80,64,(u,v)=>roof(2*u-1,v));
  for(const j of [0,1]){
    fixed.patch(rubber,80,6,(u,v)=>screen(2*u-1,j+(1-2*j)*(j?.041:.073)*v).map((a,i)=>a+(i<2?.002:0)));
  }

  const flank=(s,x,v,h=0)=>[x,.995+.417*v+(.012+.019*(1-v))*smooth((-x-.34)/.9),s*(belt(x)-.086*v+.012*wave(v)+h)];
  const ahead=v=>.698-.705*v+.013*wave(v);
  const behind=v=>-1.353+.141*v;
  const middle=v=>-.34-.023*v;
  for(const s of [-1,1]){
    const rail=v=>flank(s,mix(ahead(1),behind(1),v),1,.006);
    fixed.patch(paint,14,48,(u,v)=>{
      const p=blend(roof(s,v),rail(v),u);
      p[1]+=.013*wave(u);p[2]+=s*.009*wave(u);
      return p;
    });
    fixed.patch(paint,14,40,(u,v)=>{
      const p=blend(screen(s,v),flank(s,ahead(v),v,.006),u);
      p[2]+=s*.018*wave(u);p[1]+=.008*wave(u);
      return p;
    });
    fixed.patch(paint,12,40,(u,v)=>blend([-1.47+.19*v,1.025+.414*v,s*(.783-.096*v)],flank(s,behind(v),v,.006),u));
    fixed.patch(rubber,8,40,(u,v)=>flank(s,middle(v)+.082*(u-.5),v,-.02));
    fixed.patch(rubber,4,40,(u,v)=>screen(s*(1-.024*u),v).map((a,i)=>a+(i<2?.002:0)));
    fixed.patch(paint,18,6,(u,v)=>blend([mix(.69,.84,u),.946,s*(.703-.017*u)],
      blend(flank(s,ahead(0),0,.006),cowl(s),u),v));
    fixed.patch(paint,18,6,(u,v)=>blend([mix(-1.47,-1.33,u),.94,s*(.78-.021*u)],
      blend([-1.47,1.025,s*.783],flank(s,behind(0),0,.006),u),v));
  }
  for(const [joint,front,s] of door){
    const kit=panelKit(car,joint);
    const edge=(i,v)=>front?(i?ahead(v):middle(v)):(i?middle(v):behind(v));
    const round=t=>1-Math.sqrt(1-Math.max(0,1-t)**2);
    const opening=(i,v)=>{
      const curve=round(v/(front?.13:.32))+.48*round((1-v)/.16);
      return edge(i,v)+(i?-1:1)*(front?(i?.038+.068*curve:.052):i?.052:.105+.129*curve);
    };
    const pane=(u,v,h)=>flank(s,mix(opening(0,v),opening(1,v),u),v,h);
    kit.patch(glass,40,48,(u,v)=>pane(u,v,0),true);
    for(const i of [0,1]){
      kit.patch(i===Number(front)?paint:rubber,12,48,(u,v)=>flank(s,mix(edge(i,v),opening(i,v),u),v,.006),true);
      kit.patch(rubber,4,48,(u,v)=>pane(i+(1-2*i)*.02*u,v,.007),true);
      kit.patch(rubber,48,4,(u,v)=>pane(u,i+(1-2*i)*.026*v,.005),true);
      kit.tube(rubber,.002,v=>flank(s,edge(i,v),v,.007),true);
    }
    if(!front)kit.patch(rubber,4,48,(u,v)=>flank(s,-1.084+.018*u+.032*v,v,.005),true);
    kit.patch(paint,64,8,(u,v)=>{
      const x=mix(edge(0,0),edge(1,0),u);
      return [x,mix(.96,flank(s,x,0)[1],v),s*(belt(x)+.012-.006*v+.002*wave(v))];
    },true);
    kit.finish();
  }
  fixed.finish();
}
