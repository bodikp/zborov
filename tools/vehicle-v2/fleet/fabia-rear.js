import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {panelBox} from './geometry.js';

const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const pi=Math.PI;

// Final metre-space sections, after the shared shell deformation. The
// fold below the glass, licence pocket and sill have distinct tangents.
export function fabiaRear(car){
  const find=name=>car.children.find(o=>o.material.name===name).material;
  const paint=find('enamel'),glass=find('safety glass');
  const joint=car.children.find(o=>o.userData.joint?.startsWith('Hatch:')).userData.joint;
  for(const m of [...car.children])if(m.userData.joint===joint)car.remove(m);

  // Turn the generic quarter skin inwards behind the lamp buckets.
  for(const m of [...car.children]){
    if(m.userData.joint)continue;
    const g=m.geometry,p=g.attributes.position;
    g.computeBoundingBox();
    if(g.boundingBox.min.x> -1.4)continue;
    if(m.material.name==='stop light'&&g.boundingBox.max.x<0){
      car.remove(m);
      continue;
    }
    if(m.material.name!=='enamel')continue;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const clear=ease((Math.hypot(x+1.28,Math.max(0,y-.293))-.383)/.092);
      const q=clear*ease((-x-1.48)/.23)*ease((Math.abs(z)-.51)/.19);
      const side=ease((y-.5)/.135)*(1-ease((y-1.07)/.18));
      const roof=ease((y-1.27)/.1)*ease((-x-1.19)/.21);
      p.setX(i,x+q*(.097+.12*side)+.123*roof);
      p.setZ(i,z*(1-q*(.065+.084*side)));
    }
    g.computeBoundingBox();
    g.computeBoundingSphere();
  }

  const material=(name,color,roughness=.34,metalness=.1)=>new T.MeshStandardMaterial({
    name,color,roughness,metalness,side:T.DoubleSide
  });
  const black=material('seals',0x12151a),chrome=material('chrome',0xd8d9d7,.21,.82);
  const red=material('stop light',0x840011,.24,.34);
  const ruby=material('ribbed acrylic',0xa20013,.3,.28);
  const crystal=material('clear optic',0xe2e4ec,.24,.32);
  const smoke=material('reflector cells',0xa6a1a3,.24,.54);
  const groups=[new Map(),new Map()];
  function mesh(g,m,moving=false){
    const group=groups[Number(moving)];
    if(!group.has(m))group.set(m,[]);
    g.deleteAttribute('uv');
    group.get(m).push(g);
  }
  function emit(g,m,moving){
    g.computeBoundingBox();
    g.computeBoundingSphere();
    const o=new T.Mesh(g,m);
    if(moving)o.userData.joint=joint;
    o.castShadow=o.receiveShadow=true;
    car.add(o);
  }
  function patch(m,w,h,point,moving=false){
    const g=new T.BufferGeometry(),xyz=[],indices=[];
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      xyz.push(...point(i/w,j/h));
      const a=j*(w+1)+i;
      if(i<w&&j<h)indices.push(a,a+1,a+w+1,a+1,a+w+2,a+w+1);
    }
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    mesh(g,m,moving);
  }
  function tube(m,r,point,moving=false){
    const path=new T.CatmullRomCurve3(Array.from({length:33},(_,i)=>new T.Vector3(...point(i/32))));
    mesh(new T.TubeGeometry(path,48,r,8),m,moving);
  }

  // Each transverse station follows the same wrap around the rear wheel.
  // The lower valance rolls inward. A narrow shoulder catches light at
  // the top without the previous stacked bars.
  const sections=[
    [.304,-1.83,.728],[.322,-1.904,.765],[.353,-1.947,.787],
    [.397,-1.98,.803],[.415,-1.991,.807],[.429,-1.996,.808],
    [.508,-2,.813],[.55,-1.998,.814],[.566,-1.991,.815],
    [.577,-1.974,.815],[.592,-1.938,.814],[.61,-1.922,.812],
    [.642,-1.911,.81],[.729,-1.886,.808]
  ];
  const baseLens=u=>[-1.878+.145*u,.728+.041*u+.045*u**4,.535+.28*(1-(1-u)**2)];
  const sill=t=>[-1.88+.019*t*t,.638+.016*t*t,.535*t];
  // The last row joins the hatch, lamp and quarter respectively. The
  // diagonal between the lamp and wheel follows the real bumper cut.
  function shoulder(t){
    if(t<=.53)return sill(t/.53);
    if(t<=.88)return baseLens((t-.53)/.35);
    return blend(baseLens(1),[-1.474,.674,.818],(t-.88)/.12);
  }
  const bumper=(t,row)=>{
    const [y,x,w]=sections[row],a=Math.abs(t);
    const corner=Math.max(0,(a-.57)/.43);
    const arch=Math.sqrt(Math.max(.169**2,.365**2-(y-.26)**2));
    const end=-1.28-arch;
    const z=a<.57?w*a/.808:w*(1-(1-.57/.808)*(1-corner)**2);
    const raw=[mix(x+.129*a*a,end,corner**2.33),
      y+.017*a*a+.049*corner**2*ease((y-.36)/.17),z];
    const r=blend(raw,shoulder(a),ease((y-.568)/.161));
    r[2]-=ease((a-.917)/.083)*(.032-.02*ease((y-.35)/.22));
    r[2]*=Math.sign(t);
    return r;
  };
  patch(paint,200,sections.length-1,(u,v)=>bumper(2*u-1,Math.round(v*(sections.length-1))));
  patch(black,100,4,(u,v)=>{
    const [x,y,z]=bumper(2*u-1,0);
    return [mix(x,Math.min(x+.22,-1.63),v),y+.028*v,z];
  });
  for(const s of [-1,1])patch(paint,10,sections.length-1,(u,v)=>{
    const [x,y,z]=bumper(s,Math.round(v*(sections.length-1)));
    const ax=-1.28-Math.sqrt(Math.max(.12**2,.378**2-(y-.285)**2));
    return [mix(x,ax,u),y+.017*u,z-s*.043*u];
  });
  const bottom=z=>.626+.012*(z/.54)**2+.018*(z/.54)**16;
  patch(paint,104,5,(u,v)=>{
    const z=.538*(2*u-1);
    return [-1.907+.044*(z/.54)**2+.03*v,.61+.012*(z/.54)**2+.094*v,z];
  });
  const skin=(z,y)=>{
    const a=Math.abs(z),side=a/.55;
    const d=Math.hypot(Math.max(0,a-.25),Math.max(0,Math.abs(y-.798)-.049))-.013;
    const pocket=1-ease((d-.003)/.048);
    const lip=ease((y-.893)/.009);
    return [-1.895+.044*side**2+.098*(y-.8)+.037*pocket-.021*lip+.008*ease((y-.957)/.023),y,z];
  };
  const lid=(u,v)=>{
    const z=(2*u-1)*(.522+.013*v-.008*(1-v)**18);
    return skin(z,mix(bottom(z),.98,v));
  };
  patch(paint,130,68,lid,true);
  patch(paint,96,8,(u,v)=>{
    const [x,y,z]=lid(u,0);
    return [x+.04*v,y-.005*Math.sin(v*pi),z];
  },true);
  tube(black,.0031,u=>lid(u,0),true);
  for(const s of [-1,1])tube(black,.0028,u=>lid(s>0?1:0,u),true);
  const ledge=z=>skin(z,.98);
  const window=(u,v)=>{
    const t=2*u-1;
    return [-1.764+.122*t*t+.323*v-.027*Math.sin(pi*v),1.067+.362*v+.009*t*t,t*(.696-.082*v)];
  };
  patch(paint,80,12,(u,v)=>{
    const t=2*u-1;
    const a=ledge(t*.535),b=window(u,0);
    return blend(a,b,v**1.35);
  },true);
  patch(glass,64,24,window,true);
  for(const v of [0,1])tube(black,.009,u=>window(u,v),true);
  for(const s of [-1,1]){
    const i=s>0?1:0;
    tube(black,.01,v=>window(i,v),true);
    patch(paint,14,32,(u,v)=>{
      const a=window(i,v);
      return blend(a,[-1.47+.19*v,1.025+.414*v,s*(.783-.096*v)],u);
    });
  }
  // Roof lip with a rounded leading edge and a dark undercut.
  patch(paint,72,24,(u,v)=>{
    const t=2*u-1,a=2*pi*v;
    const r=Math.sqrt(Math.max(0,1-Math.max(0,(Math.abs(t)-.89)/.11)**2));
    return [-1.392-.077*r*Math.cos(a)+.032*t*t,1.448+.044*r*Math.sin(a)-.017*t**4,.622*t];
  },true);
  patch(paint,48,10,(u,v)=>blend(window(u,1),[-1.285,1.483-.03*(2*u-1)**4,.68*(2*u-1)],v),true);
  tube(black,.012,u=>{
    const p=window(.5+.295*u,.135+.009*u);
    p[0]-=.019;
    return p;
  },true);
  mesh(panelBox(.045,.029,.238,.011).translate(-1.785,1.134,.119),black,true);
  // Thin frame inside the pressed pocket, following the slope of the panel.
  for(const face of [false,true]){
    const g=panelBox(face?.003:.012,face?.11:.127,face?.52:.538,.003);
    g.rotateZ(-.098).translate(face?-1.871:-1.864,.798,0);
    mesh(g,material(face?'plate':'frame',face?0x252832:0x0e1117),true);
  }
  // Raised perimeter of the dark display plate.
  const lettering=material('registration lettering',0xe5e9e5,.28,.27);
  const onPlate=(z,y)=>[-1.873+.098*y,.798+y,z];
  for(const side of [-1,1]){
    tube(lettering,.0016,u=>onPlate(.5*(u-.5),side*.047),true);
    tube(lettering,.0016,u=>onPlate(side*.25,.094*(u-.5)),true);
  }
  for(const [r,x,m] of [[.05,-1.919,chrome],[.042,-1.924,black],[.029,-1.928,material('badge',0x174431)]]){
    mesh(new T.CylinderGeometry(r,r,.009,48).rotateZ(pi/2).translate(x,.935,0),m,true);
  }

  // Small geometric nameplates stay attached to the moving metal.
  const glyphs=[
    [[0,0,0,1,.68,1],[0,.54,.52,.54]],
    [[0,.66,.55,.66,.55,0,.02,0,.02,.36,.53,.36]],
    [[0,1,0,0,.56,0,.56,.65,0,.65]],
    [[0,0,0,.68],[0,.87,0,1]],
    [[0,.66,.55,.66,.55,0,.02,0,.02,.36,.53,.36]]
  ];
  for(const label of [true,false]){
    const size=label?.055:.027;
    for(const [i,strokes] of glyphs.entries())for(const line of strokes){
      for(let k=2;k<line.length;k+=2){
        const at=(j)=>{
          const z=(label?-.083:.333)+size*([0,.78,1.5,2.24,2.48][i]+line[j]);
          if(label)return onPlate(z,size*(line[j+1]-.5));
          const p=skin(z,.918+size*line[j+1]);
          p[0]-=.004;
          return p;
        };
        const a=at(k-2),b=at(k);
        const g=new T.CylinderGeometry(size*.073,size*.073,new T.Vector3(...a).distanceTo(new T.Vector3(...b)),6);
        const direction=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
        g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),direction));
        mesh(g.translate(...blend(a,b,.5)),label?lettering:chrome,true);
      }
    }
  }

  for(const s of [-1,1]){
    // Lamp and adjacent steel use the same lower and inner rails.
    const lens=(u,v,h=0)=>{
      const lo=baseLens(u);
      const hi=[-1.873+.261*u,.885+.154*(1-(1-u)**4)-.015*u**5,.535+.266*(1-(1-u)**1.39)];
      const p=blend(lo,hi,v);
      const r=h+.012*Math.sin(pi*u)*Math.sin(pi*v);
      p[0]-=r*(1-u);
      p[2]=s*(p[2]+r*u);
      return p;
    };
    patch(paint,12,12,(u,v)=>blend([-1.861,.654,s*.535],blend(lens(0,0),[-1.832,.664,s*.494],u),v));
    tube(black,.0017,u=>{
      const [x,y,z]=shoulder(.88+.12*u);
      return [x,y,s*(z+.001)];
    });
    patch(paint,24,12,(u,v)=>blend(blend(window(s>0?1:0,0),[-1.47,1.025,s*.783],u),
      blend(lens(1,1),[-1.426,1.064,s*.803],u),v));
    patch(paint,52,12,(u,v)=>blend(lens(u,1),blend(ledge(.535*s),window(s>0?1:0,0),u),v));
    patch(paint,8,32,(u,v)=>blend(lid(s>0?1:0,v),lens(0,v),u));
    patch(paint,28,24,(u,v)=>{
      const p=lens(1,v);
      return blend(p,[-1.426,.82+.244*v,s*(.803-.025*v)],u);
    });
    patch(paint,26,18,(u,v)=>{
      const a=blend(lens(1,0),[-1.426,.82,s*.803],u);
      const b=blend(lens(1,0),[-1.474,.674,s*.798],u);
      return blend(a,b,v);
    });
    patch(paint,10,16,(u,v)=>{
      const a=blend([-1.474,.674,s*.798],[-1.426,.82,s*.803],v);
      return blend(a,[-1.352,.687+.15*v,s*.797],u);
    });
    patch(red,60,24,(u,v)=>lens(u,v,.003));
    for(const j of [0,1]){
      tube(ruby,.0035,u=>lens(u,j,.004));
      tube(ruby,.0035,v=>lens(j,v,.004));
    }
    // Two clear optics at different heights with separate fluted returns.
    for(const [u0,u1,y0,y1,m] of [[.012,.357,.85,.91,crystal],[.102,.312,.765,.799,smoke]]){
      patch(m,64,12,(t,b)=>{
        const u=mix(u0,u1,t)-.032*(1-b)**4*t**5;
        const low=lens(u,0)[1],high=lens(u,1)[1];
        const v=(mix(y0,y1,b)+.019*t-low)/(high-low);
        return lens(u,Math.min(.99,v),.007+.001*Math.cos(t*32*pi)+.00068*Math.cos(b*8*pi)+.00043*Math.sin(16*pi*t)*Math.cos(6*pi*b));
      });
      // Alternate polished and recessed prisms under the clear cover.
      for(let i=0;i<11;i++){
        patch(i%3===0?smoke:chrome,4,8,(a,b)=>{
          const t=(i+.15+.48*a)/11;
          const u=mix(u0,u1,t)-.032*(1-b)**4*t**5;
          const low=lens(u,0)[1],high=lens(u,1)[1];
          const v=(mix(y0,y1,b)+.019*t-low)/(high-low);
          return lens(u,Math.min(.99,v),.0095+.0013*Math.sin(pi*a));
        });
      }
    }
    // Horizontal reflector banks follow the wrap of the red cover.
    for(const [start,end,y,h] of [[.19,.93,.941,.048],[.39,.94,.875,.052],[.046,.83,.805,.042]]){
      patch(ruby,96,12,(a,b)=>{
        const u=mix(start,end,a),low=lens(u,0)[1],high=lens(u,1)[1];
        const v=(y+.021*a+b*h*Math.sin(pi*a)**.35-low)/(high-low);
        return lens(u,Math.min(.98,v),.0039+.00032*Math.cos(24*pi*a)*Math.cos(8*pi*b)
          +.00023*Math.sin(16*pi*a+4*b));
      });
    }
    if(s===1)tube(black,.0016,t=>{
      const u=.57+.365*Math.cos(t*2*pi);
      const v=.56+.27*Math.sin(t*2*pi);
      return blend(lens(1,v),[-1.426,.82+.244*v,.803-.025*v],u);
    });
  }
  for(const [moving,batch] of groups.entries())for(const [m,parts] of batch){
    emit(parts.length===1?parts[0]:mergeGeometries(parts),m,moving);
  }
}
