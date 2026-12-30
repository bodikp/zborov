import {golfPanelFit} from './golf-panel-fit.js';
import {bodyFit} from './body-fit.js';
import {bodyOffsets} from './body-offsets.js';
import {golfBody} from './golf.js';
import {coachwork} from './coachwork.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {grain,wornAsh,hoodGrain} from './grain.js';
import {wheelId,roadFilm} from './fleet.js';
import {types} from './types.js';

const pi=Math.PI, sides=[-1,1], V=p=>new T.Vector3(...p);
export function buildVehicle(key,moving=false,{wheels,privacyGlass=false,rightHandDrive=false,study}={}){
  const {L,W,H,B,O,r,R,type,color}=types[key],l=L/2,w=W/2,f=l-O,b=f-B;
  const profile=study?.profiles[key];
  const root=new T.Group();root.name=key;
  function material(name,color,roughness=.46,metalness=.1){
    const props={name,color,roughness,metalness,side:T.DoubleSide};
    if(key==='golf'&&wheels==='split-five'&&name==='tyres')
      return new T.MeshPhysicalMaterial({...props,specularIntensity:.24});
    if(key==='carriage'&&name==='enamel')
      return new T.MeshPhysicalMaterial({...props,clearcoat:.62,clearcoatRoughness:.252});
    if((key==='octavia'||key==='golf')&&name==='enamel')
      return new T.MeshPhysicalMaterial({...props,roughness:.325,metalness:.36,clearcoat:.87,clearcoatRoughness:.137});
    if((key==='octavia'||key==='golf')&&name==='safety glass')
      return new T.MeshPhysicalMaterial({...props,color:0x1d303b,ior:1.52,
        clearcoat:.94,clearcoatRoughness:.038,envMapIntensity:1.38});
    if((key==='octavia'||key==='golf')&&name==='stop light')
      return new T.MeshPhysicalMaterial({...props,color:0xbb0915,metalness:.22,clearcoat:1,clearcoatRoughness:.063});
    return new T.MeshStandardMaterial(props);
  }
  const paint=material('enamel',color,.29,.23),black=material('seals',0x191f22),tyre=material('tyres',0x292929,.89),
    bright=material('chrome',0xd3d1c9,.19,.78),steel=material('steel',0x666961,.49,.56),glass=material('safety glass',0x486371,.058,.018),
    seat=material('upholstery',0x483f36,.85),wood=material('ash',0x996338,.83),canvas=material('canvas',0xd5c39b,.9),
    lamp=material('headlamp lens',0xe9ead8,.15),red=material('stop light',0x990d09),orange=material('indicator',0xe07618),
    gold=material('brass',0xdcad4b,.23,.69);
  if(key==='octavia'||key==='golf'){
    // The projector reflects the scene when the headlights are off.
    lamp.color.setHex(0x344454);
    lamp.roughness=.073;
    lamp.metalness=.56;
  }
  Object.assign(glass,{transparent:true,opacity:.408,depthWrite:false});
  const cart=['market','carriage','gig','timber'].includes(type),trailer=type==='trailer',tractor=type==='tractor',
    bike=type==='moto',bus=type==='coach',truck=['tipper','lorry'].includes(type),van=type==='van',classic=type==='saloon',tour=type==='tourer';
  const wheelWood=key==='carriage'?material('ash',0x9b9b9e,.49,.055):wood;
  if(wheelWood!==wood)wheelWood.map=wornAsh();
  if(key==='golf'){
    tyre.color.setHex(0x1c1c17);
    glass.color.setHex(0x1b2420);
    glass.opacity=.625;
    glass.clearcoat=.008;
    glass.ior=1.042;
    paint.roughness=.285;
    paint.clearcoatRoughness=.085;
    seat.color.setHex(0x25282b);
    paint.metalness=.035;
  }
  paint.map=roadFilm();
  if(cart||trailer||truck||tour)wood.map=grain();
  // Material-space colour survives export and every pose. Project grain
  // along the longest axis of a timber and keep road film in body space.
  function finishGeometry(g,m){
    const pos=g.attributes.position,norm=g.attributes.normal;
    const uv=new Float32Array(2*pos.count),rgb=new Float32Array(3*pos.count);
    const timber=m===wood;
    let axis=0;
    if(timber){
      g.computeBoundingBox();
      const span=g.boundingBox.getSize(new T.Vector3()).toArray();
      axis=span.indexOf(Math.max(...span));
    }
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
      const u=axis===1?y:axis===2?z:x;
      uv[2*i]=timber?u*.69:x*.62+z*.67;
      uv[2*i+1]=timber?(axis===1?x+z:axis===2?x+y:z+y)*2.8:y*.74+z*.08;
      if(m===wheelWood&&wheelWood!==wood){
        uv[2*i]=1.84*x+.49*z;
        uv[2*i+1]=1.84*y+.32*z;
      }
      const road=Math.max(0,1-y/.72),down=Math.max(0,-norm.getY(i));
      const mottling=.5+.5*Math.sin(x*24+y*13+z*8+Math.sin(x*33+z*13));
      const arch=Math.max(0,1-Math.min(Math.abs(x-f),Math.abs(x-b))/.68);
      const dirt=road*(.09+arch*.28)*(.62+.38*mottling);
      const wear=m===steel||timber?.128:.026;
      // The leather fades on the exposed bows, with finer grain in the
      // side gussets. Sample in model space so weathering follows the rig.
      const leather=m.name==='hood leather';
      // Creases polish the exposed grain, with broken rub marks at the
      // sewn edge. Sample the hide in metres before rig transforms.
      const wearLine=leather?Math.exp(-(((y-1.494+.108*(x+.94))/.013)**2)):0;
      const patina=leather?-.154+.087*Math.sin(12*x+9*y+6*z)*Math.cos(18*y+11*z)
        +.083*Math.sin(81*x-53*y+74*z)*Math.cos(61*y+37*x)
        +.112*Math.sin(231*x-185*y+177*z)+.21*wearLine+.16*Math.max(0,norm.getY(i)):0;
      const tone=Math.min(1,1-down*.126-wear*mottling-dirt+patina);
      rgb[i*3]=tone+dirt*.48;rgb[i*3+1]=tone+dirt*.22;rgb[i*3+2]=tone;
    }
    if(m.map)g.setAttribute('uv',g.attributes.lensUV??new T.BufferAttribute(uv,2));
    if(g.attributes.lensUV)g.deleteAttribute('lensUV');
    g.setAttribute('color',new T.BufferAttribute(rgb,3));
    m.vertexColors=true;
  }
  const batches=new Map();
  const panels=key==='golf'&&golfPanelFit();
  const offsets=profile&&study.offsets?study.offsets:bodyOffsets[key];
  const adjust=offsets&&bodyFit(types[key],offsets);
  function rearLens(s,u,v,h=0){
    const side=T.MathUtils.smoothstep(u,.35,1);
    const y=.651+.226*v+.004*u-.033*side*v;
    const x=-l-.014+.038*u+(.357+.081*v)*u**3;
    const z=.659+.053*v+(.254-.021*v)*(1-(1-u)**2.27);
    return [x-h*(1-side),y,s*(z+h*side-(.029+.024*v)*side**2)];
  }
  // Cross-section adjustment shared by the Blender pressings, glass,
  // moving panels and trim. Control stations come from Erben A–C.
  // Both displacements vanish at the centreline and the wheel lips.
  const ramp=(x,a,b)=>T.MathUtils.clamp((x-a)/(b-a),0,1);
  const ease=u=>u*u*(3-2*u);
  const slope=u=>6*u*(1-u);
  function estateSection(pos,norm,i){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),side=Math.sign(z);
    const front=x>.81;
    if((!front&&x>=-1.58)||y<=(front?.68:.39)||Math.abs(z)<=.19)return;
    const a=front?.81:-1.58,b=front?1.93:-2.14;
    const low=front?.68:.39,high=front?.916:1.03;
    const u=ramp(x,a,b),v=ramp(y,low,high),w=ramp(Math.abs(z),.19,.889);
    // Bring the wing down towards the lamps without lowering the grille.
    const tip=ramp(x,1.78,2.29),fade=1-.78*ease(tip);
    const length=ease(u)*fade,height=ease(v),lateral=ease(w);
    const dx=front?-.046:.083,dy=front?-.074:0,dz=side*(front?-.074:-.065);
    const amount=length*height*lateral;
    pos.setXYZ(i,x+amount*dx,y+amount*dy,z+amount*dz);
    // Inverse transpose of I + displacement times the ramp gradient.
    const gx=(slope(u)*fade/(b-a)-ease(u)*.78*slope(tip)/.51)*height*lateral;
    const gy=length*slope(v)/(high-low)*lateral;
    const gz=length*height*side*slope(w)/.699;
    const n=V([norm.getX(i),norm.getY(i),norm.getZ(i)]);
    const k=(n.x*dx+n.y*dy+n.z*dz)/(1+gx*dx+gy*dy+gz*dz);
    n.set(n.x-k*gx,n.y-k*gy,n.z-k*gz).normalize();
    norm.setXYZ(i,n.x,n.y,n.z);
  }
  // Both rear obliques show a much stronger return above the lamps.
  // Wrap each horizontal section around the centre of the tailgate.
  function estateReturn(pos,norm,i){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    if(x>=-1.58||y<=.18)return;
    const rake=ramp(y,1.025,1.375);
    const side=Math.sign(z);
    const u=ramp(x,-1.58,-2.09),w=ramp(Math.abs(z),.26,.82);
    const base=ramp(y,.18,.39),upper=ramp(y,.72,1.34);
    const f=ease(u)*ease(w)*ease(base);
    const dx=.022+.03*ease(upper),dz=-side*(.049+.018*ease(upper));
    // Bring the glass header forward with the hood of the spoiler.
    const hood=.066*ease(rake),run=ramp(x,-1.58,-1.92);
    pos.setXYZ(i,x+dx*f+hood*ease(run),y,z+dz*f);
    const fx=-slope(u)*ease(w)*ease(base)/.51;
    const fz=side*ease(u)*slope(w)*ease(base)/.56;
    const fy=ease(u)*ease(w)*slope(base)/.21;
    const n=V([norm.getX(i),norm.getY(i),norm.getZ(i)]);
    const ax=1+dx*fx-hood*slope(run)/.34,az=dx*fz;
    const bx=dz*fx,bz=1+dz*fz,det=ax*bz-bx*az;
    const nx=(bz*n.x-bx*n.z)/det,nz=(ax*n.z-az*n.x)/det;
    n.x=nx;
    n.z=nz;
    n.y-=(dx*nx+dz*nz)*fy+(.03*nx-.018*side*nz)*f*slope(upper)/.62
      +nx*.066*slope(rake)*ease(run)/.35;
    norm.setXYZ(i,...n.normalize().toArray());
  }
  // A short return at the corners of the pressed body. Apply to trim and
  // glazing as well so that increasing the radius doesn't expose an edge.
  function corner(g){
    const pos=g.attributes.position,norm=g.attributes.normal;
    const run=bus?.39:classic?.475:.36;
    for(let i=0;i<pos.count;i++){
      let x=pos.getX(i),z=pos.getZ(i);
      const y=pos.getY(i);
      // Roof camber in both directions and a rising belt near the tail.
      if(!bus&&!truck&&!tractor){
        const crown=Math.max(0,(y-H*.66)/(H*.34));
        const h=profile?.024:classic?.119:van?.041:key==='octavia'?.063:.068;
        const end=Math.min(1,Math.abs((x+.23)/(.392*L)));
        pos.setY(i,y-h*crown*(.61*end**3+.39*(z/w)**4));
        z*=1-(classic?.061:.029)*crown*end;
        pos.setZ(i,z);
      }
      if(key==='octavia'){
        // Belt and rear shoulder follow the estate photograph. Each panel
        // samples the same smooth taper so moving parts still meet at rest.
        const t=T.MathUtils.smoothstep(y,.46,.97)*(1-T.MathUtils.smoothstep(y,.97,1.39));
        const aft=1-T.MathUtils.smoothstep(x,-1.55,1.07);
        const tail=1-T.MathUtils.smoothstep(x,-2.38,-1.684);
        const bottom=1-T.MathUtils.smoothstep(y,.17,.56);
        const noseFall=.081*T.MathUtils.smoothstep(x,1.08,2.24)*T.MathUtils.smoothstep(y,.354,.801);
        const crownDrop=.025*T.MathUtils.smoothstep(y,1.14,1.42)*T.MathUtils.smoothstep(x,-.61,.19);
        const roofDrop=.032*T.MathUtils.smoothstep(y,1.16,1.46)*aft;
        const rearGlass=.039*T.MathUtils.smoothstep(y,.83,.978)*tail;
        pos.setY(i,pos.getY(i)+t*(.021+.067*aft)+bottom*(.068+.053*tail)-crownDrop-roofDrop-rearGlass-noseFall);
        z*=1-.085*tail*(.54+.46*T.MathUtils.smoothstep(y,.49,.956));
        // The D pillar runs forward above the shoulder. The glass,
        // roof panel, spoiler and outer skin share the same rake.
        x+=tail*(.044+.047*T.MathUtils.smoothstep(y,.53,.958)
          -.041*T.MathUtils.smoothstep(y,.83,.99)+.132*T.MathUtils.smoothstep(y,.99,1.416));
        if(x>1.91)x-=.051*T.MathUtils.smoothstep(x,1.91,2.36);
        x-=.039*T.MathUtils.smoothstep(y,1.074,1.42)*T.MathUtils.smoothstep(x,-.82,.12);
        pos.setX(i,x);
        pos.setZ(i,z);
        // Carry the front and rear skins, light housings and trim round
        // the same stamped corner. Leave the wheels and side glass alone.
        const run=x>0?.594:.47;
        const end=Math.max(0,(Math.abs(x)-l+run)/run);
        if(end>0){
          const q=Math.abs(z)/.843;
          const bumper=x<0?1-T.MathUtils.smoothstep(y,.42,.68):0;
          // The lower corner rolls under the fog lamp. The headlight
          // return sweeps farther aft, into the leading edge of the wing.
          const curve=x>0?.318+.066*T.MathUtils.smoothstep(y,.425,.776):.139+.056*bumper;
          const setBack=curve*q**4;
          if(x>0){
            const rise=.037*T.MathUtils.smoothstep(y,.585,.783)*end**2*(1-.43*q*q);
            pos.setY(i,pos.getY(i)+rise);
          }
          const tuck=x>0?.057*Math.max(0,(.276-y)/.16)**2+.064*Math.max(0,(y-.51)/.37)**2
            :.092*Math.max(0,(.39-y)/.24)**2;
          const sign=Math.sign(x);
          const amount=(setBack+tuck)*end**1.36;
          pos.setX(i,x-sign*amount);
          const n=V([norm.getX(i),norm.getY(i),norm.getZ(i)]);
          n.x/=Math.max(.23,1-amount*1.36/(end*run));
          n.z+=n.x*sign*Math.sign(z)*4*setBack*end**1.36/Math.max(.01,Math.abs(z));
          // Erben A/B and Rejha 01 show the fascia turning inboard
          // beyond the plate. Roll the trim, washer and fog aperture
          // with the bumper, leaving the plate and axle positions fixed.
          const tip=pos.getX(i);
          if(tip>1.78&&Math.abs(z)>.26){
            const u=T.MathUtils.clamp((tip-1.78)/.325,0,1);
            const v=T.MathUtils.clamp((Math.abs(z)-.26)/.42,0,1);
            const along=u*u*(3-2*u),across=v*v*(3-2*v);
            const dx=.092,dz=.045*Math.sign(z);
            pos.setX(i,tip-dx*along*across);
            pos.setZ(i,z-dz*along*across);
            // Inverse transpose for this displacement in the x,z plane.
            const a=6*u*(1-u)*across/.325;
            const b=6*v*(1-v)*along*Math.sign(z)/.42;
            const k=(n.x*dx+n.z*dz)/(1-a*dx-b*dz);
            n.x+=a*k;
            n.z+=b*k;
          }
          norm.setXYZ(i,...n.normalize().toArray());
        }
        estateSection(pos,norm,i);
        estateReturn(pos,norm,i);
        continue;
      }
      if(bus||truck||tractor){
        const rake=Math.min(1,Math.max(0,(y-H*.59)/(.41*H)));
        const front=truck&&key!=='tgs'?l-1.46:tractor?.34:l;
        const wind=Math.max(0,1-Math.abs(x-front)/1.28);
        x-=rake*wind*(bus?.168:tractor?.254:.136);
        z*=1-rake*(bus?.031:tractor?.118:.056);
        pos.setX(i,x);pos.setZ(i,z);
        if(truck||tractor)continue;
      }
      const u=Math.max(0,(Math.abs(x)-l+run)/run),v=Math.max(0,(Math.abs(z)-w+.48)/.48);
      if(!u||!v)continue;
      const k=(bus?.135:classic?.24:.185),q=k*u*u*v*v;
      pos.setX(i,x-Math.sign(x)*q);
      const n=V([norm.getX(i),norm.getY(i),norm.getZ(i)]);
      n.x/=Math.max(.25,1-2*q/(run*u));
      n.z+=n.x*Math.sign(x*z)*2*q/(.48*v);
      n.normalize();norm.setXYZ(i,n.x,n.y,n.z);
    }
  }
  let joint='';
  // Wheel geometry must stay circular even in the unrigged export, where
  // wheelId is absent and the meshes are batched with the body.
  let onAxle=false;
  function part(g,m,p=[0,0,0]){
    // Keep shared vertices on dense fitted panels. All parts in a merged
    // batch must agree on whether they supply an index.
    if(key==='golf'){
      if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
    }else if(g.index)g=g.toNonIndexed();
    if(!g.attributes.normal)g.computeVertexNormals();
    for(const attr of Object.keys(g.attributes))if(!['position','normal','reflectance','lensUV'].includes(attr))g.deleteAttribute(attr);
    g.translate(...p);
    if(key!=='golf'&&!(key==='octavia'&&onAxle)&&!cart&&!bike&&!trailer&&!tour&&m!==tyre)corner(g);
    if(profile&&!onAxle)study.shape?.(g,types[key]);
    if(adjust&&!onAxle)adjust(g);
    if(panels&&!onAxle)panels(g);
    if(m.name!=='safety glass')finishGeometry(g,m);
    if(g.attributes.reflectance){
      const {color,reflectance}=g.attributes;
      for(let i=0;i<color.array.length;i++)color.array[i]=Math.min(1,color.array[i]*reflectance.array[i]);
      g.deleteAttribute('reflectance');
    }
    if(!batches.has(joint))batches.set(joint,new Map());
    const set=batches.get(joint);if(!set.has(m))set.set(m,[]);
    set.get(m).push(g);
  }
  function box(x,y,z,a,h,d,m,c=0){
    if(study?.panels&&Math.max(a,h,d)>.47){
      part(study.panelBox(a,h,d,c),m,[x,y,z]);
    }else part(c?new RoundedBoxGeometry(a,h,d,2,c):new T.BoxGeometry(a,h,d),m,[x,y,z]);
  }
  function rod(a,b,r,m,n=12,r2=r){
    const u=V(a),v=V(b),dir=v.clone().sub(u);
    if(dir.lengthSq()<1e-12)return;
    const spans=study?.panels?Math.ceil(dir.length()/.08):1;
    const g=new T.CylinderGeometry(r2,r,dir.length(),n,spans);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));
    part(g,m,u.lerp(v,.5).toArray());
  }
  function oval(x,y,z,a,h,d,m){
    part(new T.SphereGeometry(1,24,14).scale(a,h,d),m,[x,y,z]);
  }
  // Weld each patch before deriving normals. A continuous highlight makes
  // the change of section along a pressed panel visible in grazing light.
  function surface(m,n,k,at,normal,tint,texcoord){
    const xyz=[],indices=[];
    for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
      const a=xyz.length/3,b=a+n+1;
      xyz.push(...at(i/n,j/k));
      if(i<n&&j<k)indices.push(a,b,b+1,a,b+1,a+1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setIndex(indices);
    if(texcoord){
      const uv=[];
      for(let j=0;j<=k;j++)for(let i=0;i<=n;i++)uv.push(...texcoord(i/n,j/k));
      g.setAttribute('lensUV',new T.Float32BufferAttribute(uv,2));
    }
    if(tint){
      const rgb=[];
      for(let j=0;j<=k;j++)for(let i=0;i<=n;i++)rgb.push(...tint(i/n,j/k));
      g.setAttribute('reflectance',new T.Float32BufferAttribute(rgb,3));
    }
    if(normal){
      const directions=[];
      for(let i=0;i<xyz.length;i+=3)directions.push(...normal(xyz[i],xyz[i+1]).normalize().toArray());
      g.setAttribute('normal',new T.Float32BufferAttribute(directions,3));
    }else g.computeVertexNormals();
    part(g,m);
  }
  function face(m,...points){
    if(!onAxle&&study?.panels&&points.length===4){
      const [a,b,c,d]=points.map(p=>V(p));
      return surface(m,12,24,(v,u)=>a.clone().lerp(b,u).lerp(d.clone().lerp(c,u),v).toArray());
    }
    const pos=[];
    for(let i=1;i<points.length-1;i++)pos.push(...points[0],...points[i],...points[i+1]);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));part(g,m);
  }
  function arc(cx,cy,z,a,r,m,start=0,end=pi){
    const pts=Array.from({length:33},(_,i)=>{
      const u=start+(end-start)*i/32;return new T.Vector3(cx+a*Math.cos(u),cy+a*Math.sin(u),z);
    });
    part(new T.TubeGeometry(new T.CatmullRomCurve3(pts),32,r,8),m);
  }
  // Illustrative district-format mark, independent of source-car identities.
  function estatePlate(s,x=s>0?l+.039:-l+.013,y=s>0?.511:.694,h=s>0?.154:.109,scale=1){
    const plate=material('reflective plate',0xe8e8db,.39,.12);
    const blue=material('plate band',0x183b80,.385,.11);
    box(x,y,0,.014,h,.511*scale,plate);
    box(x+s*.008,y,s*.232*scale,.003,h*.94,.034*scale,blue);
    const strokes=[
      [[0,0],[0,6],[3,6],[4,5],[4,4],[3,3],[0,3],[3,3],[4,2],[4,1],[3,0],[0,0]],
      [[0,1],[1,0],[3,0],[4,1],[4,6],[2,6]],
      [[0,6],[3,6],[4,5],[4,4],[3,3],[1,3],[3,3],[4,2],[4,1],[3,0],[0,0]],
      [[0,4],[2,6],[2,0],[0,0],[4,0]],[[3,0],[3,6],[0,2],[4,2]],
      [[0,6],[4,6],[0,0],[4,0]],[[0,6],[2,0],[4,6]]
    ];
    for(const [i,path] of strokes.entries()){
      const point=([a,b])=>[x+s*.01,y+(b-3)*h*.107,s*scale*(.191-i*.055-(i>=2?.035:0)-a*.009)];
      for(let j=1;j<path.length;j++)rod(point(path[j-1]),point(path[j]),.005,black,6);
    }
    box(x+s*.009,y,s*.073*scale,.004,h*.31,.024*scale,red,.002);
  }
  const action=(name,axis,angle,...pivot)=>joint=[name,axis,angle,...pivot].join(':');
  const tandem=key==='tatra'||key==='tgs';
  const axles=B?[[f,r],[b,R]]:[[b,R]];
  if(tandem)axles.push([b-1.33,R]);
  const alloys=key==='golf'&&wheels==='split-five';
  const satin=alloys?material('split alloy',0x898582,.34,.72):key==='golf'?material('satin wheel cover',0xa3a19a,.29,.51):null;
  if(alloys){
    tyre.roughness=.68;
    tyre.color.setHex(0x101011);
  }
  const barrel=alloys?material('alloy barrel',0x413d3b,.47,.69):null;
  const rotor=alloys?material('brake rotor',0x393637,.43,.78):null;
  const alloy=study?.coach?material('wheel alloy',0xcbcacc,.26,.54):null;
  onAxle=true;
  for(const [x,a] of axles){
    const width=bike?.085:cart?.065:tractor?a*.56:truck||bus?.285:key==='golf'?.215:.202;
    // Standard pre-facelift 5E rear track. The 4x4 and G-TEC use a
    // different axle. See LS-OCTAVIA-MY17 under Chassis.
    const track=bike?0:key==='golf'?(x===f?.765:.776):key==='octavia'&&x===b?.76:w-width/2-.024;
    if(moving&&key==='carriage'&&x===f)joint='axle';
    rod([x,a,-track-.025],[x,a,track+.025],cart?.038:.07,steel);
    for(const s of bike?[1]:sides){
      const z=s*track;
      joint=moving?wheelId(x,a,z):'';
      const disc=(rad,d,offset,m)=>rod([x,a,z+s*(offset-d/2)],[x,a,z+s*(offset+d/2)],rad,m,40);
      const ring=(rad,d,offset,m)=>part(new T.TorusGeometry(rad,d,10,48),m,[x,a,z+s*offset]);
      if(key==='octavia'){
        // Revolve one axial section about the hub. Closed cylinders across
        // the tread would cap the wheel opening and hide the brake and rim.
        const revolve=(profile,m)=>{
          const path=profile.map(([r,h])=>new T.Vector2(r,s*h));
          part(new T.LatheGeometry(path,64).rotateX(pi/2),m,[x,a,z]);
        };
        const tread=[[.199,.081],[.208,.089],[.226,.097],[.255,.101],
          [.278,.098],[.299,.092],[.311,.083],[a,.069]];
        revolve([...tread,...[.054,.018,-.018,-.054].flatMap(h=>
          [[a,h+.004],[a-.006,h+.002],[a-.006,h-.002],[a,h-.004]]),
          ...tread.slice().reverse().map(([r,h])=>[r,-h]),tread[0]],tyre);
        for(const [radius,h] of [[.218,.094],[.225,.096],[.265,.1],[.276,.098]])ring(radius,.0015,h,tyre);
        revolve([[.204,-.082],[.204,.089],[.2,.092],[.19,.09],[.186,.078],
          [.187,-.078],[.204,-.082]],bright);
        ring(.197,.003,.091,steel);
        disc(.182,.021,-.038,black);
        disc(.145,.012,.018,steel);
        ring(.139,.002,.025,bright);
        disc(.083,.038,.043,steel);
        for(let j=0;j<5;j++){
          const u=2*pi*j/5+.15;
          const p=(r,offset,h)=>[x+r*Math.cos(u+offset),a+r*Math.sin(u+offset),z+s*h];
          for(const q of sides){
            const blade=[p(.035,0,.091),p(.071,.431*q,.083),p(.19,.324*q,.072),
              p(.195,.035*q,.088),p(.117,0,.094)];
            face(bright,...blade);
            face(steel,blade[3],blade[4],p(.195,0,.089));
            for(let k=0;k<3;k++){
              const A=blade[k],D=blade[k+1],low=P=>[P[0],P[1],P[2]-s*.019];
              face(steel,A,D,low(D),low(A));
            }
          }
          rod(p(.056,.56,.082),p(.056,.56,.092),.012,black,12);
          rod(p(.056,.56,.091),p(.056,.56,.094),.007,steel,6);
        }
        disc(.042,.029,.081,bright);
        disc(.026,.009,.096,black);
        ring(.024,.002,.101,bright);
        joint='';
        continue;
      }
      if(cart||bike||tour){
        if(key==='carriage'){
          // A band shrunk over the flat outer surface of a timber felloe.
          const wheel=new T.Shape();
          wheel.absarc(0,0,a-.008,0,2*pi,false);
          const inside=new T.Path();
          inside.absarc(0,0,a-.062,0,2*pi,true);
          wheel.holes.push(inside);
          part(new T.ExtrudeGeometry(wheel,{depth:.041,curveSegments:36,
            bevelSegments:2,bevelSize:.004,bevelThickness:.004}),wheelWood,[x,a,z-.0205]);
          part(new T.CylinderGeometry(a,a,.049,72,1,true).rotateX(pi/2),steel,[x,a,z]);
        }else ring(a-(cart?.026:.044),cart?.026:.044,0,cart?wood:tyre);
        ring(a-(cart?.006:.077),.006,0,steel);
        const spokes=bike?36:key==='carriage'?(x===f?12:14):16;
        for(let j=0;j<spokes;j++){
          const t=j*2*pi/spokes;
          if(key==='carriage'){
            const spoke=(d,bow)=>[x+d*Math.cos(t),a+d*Math.sin(t),z+s*bow];
            rod(spoke(.048,.034),spoke(a-.048,0),.021,wheelWood,10,.015);
            rod(spoke(.049,.034),spoke(.086,.032),.02,steel,10,.018);
          }else rod([x,a,z],[x+(a-.036)*Math.cos(t),a+(a-.036)*Math.sin(t),z],bike?.003:.014,cart?wood:bright,7);
        }
        disc(.067,.145,0,steel);
        disc(.049,.036,.078,cart?wood:bright);
        disc(.032,.023,.102,steel);
        if(cart)for(let j=0;j<8;j++){
          const t=pi*j/4;
          const rim=(q,h)=>[x+q*Math.cos(t),a+q*Math.sin(t),z+s*h];
          rod(rim(a-.063,.022),rim(a-.012,.021),.003,steel,6);
          if(key!=='carriage')rod(rim(.069,.018),rim(a-.043,0),.021,wood,8,.013);
          rod(rim(a-.031,.021),rim(a-.031,.03),.007,steel,6);
        }
      }else{
        const off=.48*width-(key==='golf'&&!alloys?.032:0);
        if(key==='golf'){
          // One rounded radial section, with four circumferential grooves
          // and staggered lateral cuts around both shoulders.
          const sidewall=[[.199,.087],[.218,.099],[.242,.106],[.267,.107],
            [.284,.104],[.299,.098],[.309,.088],[a,.074]];
          const section=[...sidewall,...[.051,.017,-.017,-.051].flatMap(h=>
            [[a,h+.003],[a-.005,h],[a,h-.003]]),
            ...sidewall.slice().reverse().map(([r,h])=>[r,-h])];
          surface(tyre,240,section.length-1,(u,v)=>{
            const [r,h]=section[Math.round(v*(section.length-1))];
            const angle=2*pi*u+h*.46;
            const cut=Math.round(u*240)%4===0&&r>.293&&Math.abs(h)>.052?.004:0;
            return [x+(r-cut)*Math.cos(angle),a+(r-cut)*Math.sin(angle),z+s*h];
          });
          for(const radius of [.22,.226,.273])ring(radius,.0016,radius>.25?.106:.1,tyre);
        }else if(profile){
          const path=[[.59,-.095],[.8,-.102],[.94,-.093],[.992,-.081],[1,-.068],
            ...[-.044,0,.044].flatMap(t=>[[1,t-.003],[.986,t],[1,t+.003]]),
            [1,.068],[.992,.081],[.94,.093],[.8,.102],[.65,.096],[.59,.087]];
          surface(tyre,60,path.length-1,(u,v)=>{
            const [radius,h]=path[Math.round(v*(path.length-1))];
            return [x+a*radius*Math.cos(u*2*pi),a+a*radius*Math.sin(u*2*pi),z+s*h];
          });
          ring(.76*a,.0018,.102,tyre);
          if(study.coach){
            study.wheel({key,a,x,z,s,disc,ring,rod,face,surface,black,bright,steel,alloy});
            joint='';
            continue;
          }
        }else{
          disc(a*(tractor?.94:1),width*.77,0,tyre);
          for(const q of sides)ring(a*.81,a*.178,q*width*.245,tyre);
          ring(.716*a,.004,off,tyre);
          ring(.849*a,.004,off,tyre);
          if(!tractor)for(let j=-2;j<=2;j++)disc(a+.0003,width*.131,j*width*.153,tyre);
        }
        if(!alloys){
          disc(a*.645,.034,off,bright);
          disc(a*.58,.036,off+.005,tractor?paint:black);
          ring(a*.609,.011,off+.021,steel);
        }
        const heavy=tractor||truck||bus||trailer;
        const count=van?12:classic||bus||truck?8:key==='golf'?0:5;
        if(key==='golf'){
          const rim=satin;
          const cap=alloys?(x===f?.129:.096):off+.04;
          if(alloys){
            // Split arms share a cast centre. The brake sits behind the
            // open barrel. All dimensions and offsets are axle-local.
            const revolve=(profile,m)=>{
              const path=profile.map(([r,h])=>new T.Vector2(r,s*h));
              part(new T.LatheGeometry(path,80).rotateX(pi/2),m,[x,a,z]);
            };
            const phase=x===f?-.191:-.063;
            // Moulded ridges sit just proud of the tyre shoulder.
            for(const radius of [.237,.241,.277,.28])ring(radius,.0009,.106,tyre);
            revolve([[.21,-.082],[.21,.086],[.201,.093],[.19,.062],[.184,-.06],[.21,-.082]],barrel);
            revolve([[.214,.088],[.215,.095],[.211,.1],[.205,.101],[.198,.095],[.191,.07]],rim);
            // Recessed dust shield behind the brake disc.
            disc(.19,.003,-.052,black);
            disc(.159,.012,-.008,rotor);
            ring(.154,.002,0,steel);
            disc(.081,.06,.021,barrel);
            revolve([[.002,.05],[.07,.05],[.072,cap-.009],[.064,cap-.001],[.043,cap],[.002,cap]],rim);
            for(let j=0;j<5;j++){
              const angle=j*2*pi/5+phase;
              const bolt=[x+.055*Math.cos(angle),a+.055*Math.sin(angle)];
              rod([...bolt,z+s*(cap-.002)],[...bolt,z+s*(cap+.005)],.014,black,16);
              part(new T.TorusGeometry(.015,.002,6,20),rim,[...bolt,z+s*(cap+.005)]);
              for(const t of sides){
                // Rounded cast edges with thickness on the return faces.
                const section=[[-1,-.023],[-1,-.006],[-.88,-.002],[-.67,0],
                  [0,.001],[.67,0],[.88,-.002],[1,-.006],[1,-.023],[-1,-.023]];
                surface(rim,section.length-1,14,(u,v)=>{
                  const [edge,depth]=section[Math.round(u*(section.length-1))];
                  const radial=.055+.149*v;
                  const lateral=t*(.029+.011*v)+edge*(.017+.003*(1-v)**4);
                  const face=T.MathUtils.lerp(cap,.099,v**7)+.002*Math.sin(pi*v)+depth;
                  return [x+radial*Math.cos(angle)-lateral*Math.sin(angle),
                    a+radial*Math.sin(angle)+lateral*Math.cos(angle),z+s*face];
                });
              }
            }
          }else{
            // Each paired spoke forks at the dish and closes at the rim.
            disc(.188,.006,off+.014,tyre);
            const phase=x===f?-.031:-.201;
            const depth=off+(x===f?.033:.043);
            for(let j=0;j<9;j++)for(const side of sides){
              const axis=j*2*pi/9+phase;
              surface(rim,12,24,(u,v)=>{
                const radius=.051+.155*v;
                const slit=.062*Math.sin(pi*T.MathUtils.smoothstep(radius,.085,.203));
                const slot=.142*T.MathUtils.smoothstep(radius,.102,.13);
                const angle=axis+side*T.MathUtils.lerp(slit,pi/9-slot,u);
                const face=depth+.004*Math.sin(pi*v)-.01*(2*u-1)**8-.018*Math.max(0,1-v*6)**2;
                return [x+radius*Math.cos(angle),a+radius*Math.sin(angle),z+s*face];
              });
            }
            disc(.059,.021,depth-.009,rim);
            ring(.204,.005,depth-.004,rim);
            ring(.042,.003,off+.045,steel);
          }
          disc(alloys?.031:.036,.008,alloys?cap+.004:off+.04,black);
          ring(alloys?.03:.034,alloys?.0028:.003,alloys?cap+.008:off+.044,bright);
          for(const t of sides){
            const line=(p,q)=>rod([x+p[0]*t,a+p[1],z+s*(alloys?cap+.01:off+.046)],[x+q[0]*t,a+q[1],z+s*(alloys?cap+.01:off+.046)],.002,bright,6);
            line([.014,.027],[0,.001]);line([.025,.016],[.012,-.024]);line([.012,-.024],[0,-.002]);
          }
        }
        for(let i=0;i<count;i++){
          const u=i*2*pi/count;
          if(!heavy)for(const e of [-.095,.095])rod([x,a,z+s*(off+.024)],
            [x+a*.57*Math.cos(u+e),a+a*.57*Math.sin(u+e),z+s*(off+.024)],a*.048,bright,6);
          const X=x+.17*a*Math.cos(u),Y=a+.17*a*Math.sin(u);
          rod([X,Y,z+s*(off+.045)],[X,Y,z+s*(off+.067)],.011,black,6);
        }
        if(van){
          disc(a*.553,.039,off+.043,steel);
          disc(a*.277,.041,off+.068,black);
          for(let i=0;i<12;i++){
            const angle=i*pi/6;
            const X=x+a*.435*Math.cos(angle),Y=a+a*.435*Math.sin(angle);
            rod([X,Y,z+s*(off+.059)],[X,Y,z+s*(off+.066)],.026,black,9);
          }
        }
        if(heavy){
          disc(.56*a,.032,off+.021,tractor?paint:steel);
          disc(.34*a,.065,off+.055,tractor?paint:bright);
          disc(.2*a,.083,off+.082,steel);
          for(let i=0;i<8;i++){
            const u=i*pi/4,X=x+.265*a*Math.cos(u),Y=a+.265*a*Math.sin(u);
            rod([X,Y,z+s*(off+.087)],[X,Y,z+s*(off+.119)],.018,black,6);
          }
        }else if(key!=='golf')disc(a*(classic?.47:.24),.046,off+.032,bright);
        if(tractor)for(const edge of sides)ring(a*.939,a*.061,edge*width*.269,tyre);
        if(tractor)for(let j=0;j<32;j++){
          const u=j*pi/16;
          part(new T.BoxGeometry(.083,a*.072,width).rotateY(j%2?.26:-.26).rotateZ(-u),tyre,
            [x+.948*a*Math.sin(u),a+.948*a*Math.cos(u),z]);
        }
      }
      joint='';
    }
  }
  onAxle=false;
  function bed(x0,x1,y,h,rails=false){
    const mid=(x0+x1)/2,len=x1-x0,d=cart?w-.309:w-.09;
    if(type==='tipper')action('Tip bed','z',.53,x0,y,0);
    box(mid,y,0,len,.11,d*2,steel);
    for(let j=-4;j<=4;j++)box(mid,y+.068,d*j/4.55,len,.036,d*.21,wood);
    for(const s of sides){
      for(let i=0;i<5;i++)box(x0+.04+(len-.08)*i/4,y+h/2,s*d,.055,h+.12,.05,steel);
      if(!rails)for(let i=0;i<4;i++)box(mid,y+.12+h*(i+.5)/4,s*(d-.05),len,h/4-.009,.051,cart?wood:paint);
      box(mid,y-.09,s*(truck?.617:trailer?.51:cart?.369:d-.07),len,.075,.1,black);
    }
    joint='';
    if(!rails){
      action('Tailgate','z',1.56,x0,y+.1,0);
      box(x0,y+.1+h/2,0,.06,h,d*1.9,paint);joint='';
      box(x1,y+.1+h/2,0,.06,h,d*1.9,paint);
    }
    action('Load','visible',1,0,0,0);
    if(rails)for(const x of [-1.48,1.48]){
      rod([x,y+.445,-.536],[x,y+.445,.536],.024,steel);
      for(const s of sides)rod([x,y+.445,s*.536],[x,y+.036,s*(d-.026)],.024,steel);
    }
    for(let i=-1;i<=1;i++){
      if(rails){
        const start=x0-.291-i*.058,end=x1+.314-i*.061;
        const at=u=>[start+(end-start)*u,y+.249+.009*Math.sin(u*5+i),i*.348+.011*Math.cos(4*u+i)];
        for(let j=0;j<10;j++){
          const radius=u=>.153-.009*i+.011*Math.sin(i*3+u*6)-.012*u;
          rod(at(j/10),at((j+1)/10),radius(j/10),wood,18,radius((j+1)/10));
        }
        for(const u of [0,1]){
          const [x,Y,z]=at(u);
          for(const rad of [.047,.071,.11])part(new T.TorusGeometry(rad,.002,5,22).rotateY(pi/2),seat,[x+(u?.002:-.002),Y,z]);
        }
      }
      else box(mid,y+.27,i*d*.57,len*.59,.35,d*.49,wood,.025);
    }
    joint='';
  }
  function chair(x,y,z,width=.43){
    box(x,y,z,.45,.12,width,seat,.05);
    box(x-.2,y+.26,z,.11,.56,width,seat,.04);
    if(!classic&&!tour&&!cart)box(x-.2,y+.62,z,.086,.18,width*.65,seat,.035);
  }
  function steering(x,y,z){
    rod([x+.2,y-.37,z],[x,y,z],.022,steel);
    part(new T.TorusGeometry(.17,.016,7,24).rotateY(1.13),black,[x,y,z]);
    rod([x,y,z-.17],[x,y,z+.17],.014,steel);
  }
  if(cart||trailer){
    const suspension=x=>moving&&type==='carriage'&&x===f?'axle':'';
    const deck=key==='carriage'?.815:trailer?2*R+.083:R+((type==='market'||type==='timber')?.335:.22);
    for(const [x,a] of axles)for(const s of sides){
      joint=suspension(x);
      if(type==='carriage')continue;
      rod([x-.46,deck-.09,s*.36],[x,a+.023,s*.36],.034,steel);
      rod([x,a+.023,s*.36],[x+.46,deck-.09,s*.36],.034,steel);
      box(x,a+.065,s*.36,.113,.143,.105,steel);
    }
    // Bowed laminated spring leaves, eyes, clips and pole fittings.
    for(const [x,a] of axles)for(const s of sides){
      joint=suspension(x);
      const z=s*.365;
      if(type==='carriage'){
        // Elliptic laminated springs on the bolster. The first leaf runs
        // from eye to eye. Shorter leaves build up toward the axle seat.
        const half=x===f?.511:.465,eye=(a+deck)/2+.017,rise=(deck-a)/2-.052;
        for(const sign of sides)for(let j=0;j<4;j++){
          const h=half*(1-.145*j);
          const profile=new T.Shape();
          for(const edge of sides)for(let k=0;k<=20;k++){
            const u=edge*(1-k/10),height=eye+sign*(rise*(1-(h*u/half)**2)+.01*j);
            const q=[h*u,height+edge*.0043];
            if(edge===-1&&!k)profile.moveTo(...q);
            else profile.lineTo(...q);
          }
          profile.closePath();
          part(new T.ExtrudeGeometry(profile,{depth:.044,bevelEnabled:false}),steel,[x,0,z-.022]);
        }
        for(const q of sides){
          const end=x+q*half;
          part(new T.TorusGeometry(.021,.006,8,24),steel,[end,eye,z]);
          rod([end,eye,z-.032],[end,eye,z+.032],.012,black);
          oval(end,eye,z+s*.035,.012,.012,.005,bright);
          for(const sign of sides)box(x+.076*q,eye+sign*(rise+.011),z,.015,.058,.057,black,.005);
        }
        box(x,a+.019,z,.172,.044,.098,steel,.008);
        box(x,deck-.002,z,.201,.049,.087,wood,.008);
        continue;
      }
      for(let j=0;j<4;j++){
        const pts=Array.from({length:13},(_,i)=>{
          const u=(i/6-1)*(1-.117*j);
          return V([x+.465*u,a+.059+.016*j+(deck-a-.17)*u*u,z]);
        });
        part(new T.TubeGeometry(new T.CatmullRomCurve3(pts),14,.011,6),steel);
      }
      for(const q of sides){
        rod([x+.46*q,deck-.1,z-.05],[x+.46*q,deck-.1,z+.05],.024,steel);
        box(x+.053*q,a+.065,z,.015,.171,.098,black);
      }
    }
    if(trailer){
      part(new T.TorusGeometry(.234,.033,10,38).rotateX(pi/2),steel,[f,deck-.073,0]);
      rod([l+1.336,.55,-.095],[l+1.336,.55,.095],.039,steel);
      part(new T.TorusGeometry(.074,.021,9,28).rotateX(pi/2),steel,[l+1.507,.54,0]);
      for(const s of sides){
        rod([-l-.022,deck+.107,s*.397],[-l-.022,deck+.107,s*.618],.037,steel);
        box(-l-.042,deck+.413,s*.733,.048,.194,.061,steel,.013);
      }
    }
    joint='';
    if(B)rod([f,r,0],[f,deck,0],.116,steel);
    if(type==='gig'&&!moving)for(const s of sides){
      rod([.75,.036,s*.38],[.55,deck-.11,s*.43],.036,wood);
      box(.75,.018,s*.38,.149,.036,.086,steel);
    }
    if(type==='carriage'){
      for(const s of sides){
        // Slim iron reaches run beneath the well and meet the fixed
        // fifth-wheel support. Leave daylight above the lower reach.
        const reach=[[-1.32,.811],[-.857,.754],[-.626,.611],[-.285,.599],
          [.27,.592],[.591,.58],[.78,.651],[1.115,.776]];
        const web=new T.Shape();
        for(const sign of sides)for(const [x,y] of sign<0?reach:reach.slice().reverse()){
          if(sign<0&&x===reach[0][0])web.moveTo(x,y-.021);
          else web.lineTo(x,y+sign*.021);
        }
        web.closePath();
        part(new T.ExtrudeGeometry(web,{depth:.031,bevelEnabled:false}),wood,[0,0,s*.291-.0155]);
        for(const x of [-.308,.252])rod([x,.597,s*.267],[x,.597,s*.317],.012,steel);
      }
    }else box(0,R+.086,0,L-.2,.14,.64,wood);
    for(const [x,a] of axles){
      joint=suspension(x);
      if(type==='carriage'){
        box(x,deck+.006,0,.135,.066,.804,wood,.014);
        box(x,a,0,.12,.063,.908,steel,.018);
        if(x===f)part(new T.TorusGeometry(.244,.019,8,36).rotateX(pi/2),steel,[x,deck+.054,0]);
      }else box(x,(a+deck)/2,0,.17,deck-a,.71,wood);
    }
    joint=suspension(f);
    for(const s of sides){
      const end=l+(trailer?1.45:2.03);
      if(type==='carriage'){
        // Parked examples omit the shafts. Fortepan 22953 shows a rising
        // line toward the harness. Its exact working height is unknown.
        const shaft=t=>[f+(end-f)*t,.616+.527*t+.049*Math.sin(pi*t),s*(.436-.084*t+.035*Math.sin(pi*t))];
        const gauge=t=>.039-.014*t;
        for(let j=0;j<20;j++)rod(shaft(j/20),shaft((j+1)/20),gauge(j/20),wood,12,gauge((j+1)/20));
        for(const t of [0,.213,.706,.93])rod(shaft(t),shaft(t+.028),gauge(t)+.004,steel);
        rod(shaft(.962),shaft(1),.029,steel,12,.022);
        oval(...shaft(1),.025,.023,.023,steel);
        rod([f,r,s*.438],shaft(0),.027,steel);
        rod([f,deck,s*.372],shaft(.173),.016,steel);
        rod([f,.616,s*.34],[f,.616,s*.486],.023,steel);
        continue;
      }
      rod([f,deck-.12,s*.43],[end,trailer?.54:.72,s*(trailer?.04:.39)],.04,wood);
      for(const t of [.21,.68]) {
        const at=u=>[f+(end-f)*u,(deck-.12)*(1-u)+(trailer?.54:.72)*u,s*(.43*(1-u)+(trailer?.04:.39)*u)];
        rod(at(t),at(t+.023),.048,steel);
      }
      rod([end-.19,trailer?.56:.72,s*(trailer?.08:.39)],[end,trailer?.54:.72,s*(trailer?.04:.39)],.044,steel);
    }
    joint='';
    if(type==='carriage'){
      // The Cuernavaca carriage shows a single landau iron on the outside
      // and a stitched valance below it. Keep the deployed hood fixed.
      wood.color.setHex(0x30446c);
      wood.roughness=.44;
      const hide=material('hood leather',0x676f7d,.455,.014);
      hide.map=hoodGrain();
      const welt=material('corded binding',0x493e37,.508,.04);
      const nickel=material('nickel fittings',0x979fa7,.382,.69);
      const piping=(points,radius,finish)=>{
        const path=new T.CatmullRomCurve3(points.map(V));
        part(new T.TubeGeometry(path,28,radius,8),finish);
      };
      seat.color.setHex(0x494044);
      seat.roughness=.57;
      part(coachwork('victoria_tub'),paint);
      part(coachwork('victoria_hood'),hide);
      // Passenger and coach box cushions with fluted backs and piping.
      for(const [x,y,z] of [[-.774,1.061,.511],[.608,1.372,.602]]){
        const reach=x<0?.118:0;
        box(x+reach/2,y,0,.49+reach,.141,2*z,seat,.069);
        box(x-.216,y+.166,0,.096,.32,2*z,hide,.044);
        for(let i=-5;i<=5;i++){
          box(x+.017+reach/2,y+.062,i*z/5.67,.424+reach,.042,z*.18,seat,.02);
          box(x-.164,y+.206,i*z/5.67,.049,.249,z*.18,seat,.023);
        }
        rod([x+.24+reach,y+.027,-z+.046],[x+.24+reach,y+.027,z-.046],.006,welt);
      }
      // The skirt hangs directly from the leading welt of the squab.
      const skirt=material('gathered cloth',0x807789,.884,.012);
      // LS-VICTORIA-1. Tight pinches under the cushion fan out into
      // uneven gathers. Continue the cloth over a turned lower hem.
      const hanging=(u,v)=>{
        const drift=Math.sin(17*u+.4)+.63*Math.sin(38*u+1.8)+.22*Math.cos(81*u);
        const phase=38*pi*u+1.1*drift+(1-v)*1.39*Math.sin(23*u);
        const pinch=Math.pow(.5+.5*Math.cos(phase),1.2+3*v);
        const hem=(.009*Math.sin(20*u)+.005*Math.cos(48*u)+.011*pinch)*(1-v);
        return [-.322-.094*v+(.035-.017*v)*(pinch-.45)+.008*drift*(1-v),
          .843+.205*v+hem,(u-.5)*(1.04-.056*v)+.006*drift*(1-v)];
      };
      surface(skirt,174,16,hanging);
      surface(skirt,174,5,(u,v)=>{
        const [x,y,z]=hanging(u,0);
        return [x+.004*(Math.cos(v*pi)-1),y-.004*Math.sin(v*pi),z];
      });
      piping([[-.416,1.047,-.48],[-.408,1.038,0],[-.416,1.047,.48]],.009,welt);
      // Tapered coach box and pleated leather apron below the passenger seat.
      for(const s of sides){
        surface(paint,16,12,(u,v)=>[.319+.591*u+.073*v*(1-2*u),1.019+.29*v,s*(.58-.06*v)]);
        // Rolled cheek between the rear squab, hood hinge and tub.
        surface(paint,32,10,(u,v)=>[
          -1.222+.694*u+(.044+.089*u)*Math.sin(v*pi/2),
          1.254-.053*u-v*(.173+.093*u),
          s*(.537+.037*v+.012*Math.sin(v*pi))]);
        part(coachwork('victoria_fan'+s),hide);
        part(coachwork('victoria_wing'+s),paint);
        piping([[-1.234,1.274,.537],[-.891,1.238,.541],[-.61,1.21,.54],[-.466,1.02,.526],[-.322,.805,.514],[-.125,.772,.49],[.116,.788,.497],[.285,1.062,.448],[.442,1.163,.437]].map(([x,y,z])=>[x,y,s*z]),.013,paint);
        const trim=(points,r,m)=>piping(points.map(([x,y,z])=>[x,y,s*z]),r,m);
        trim([[-1.216,1.228,.556],[-.884,1.207,.557],[-.623,1.191,.559],[-.494,1.084,.572],[-.407,.933,.568]],.005,nickel);
        trim([[-.602,1.333,.591],[-.529,1.436,.587],[-.302,1.721,.572],[.035,2.139,.579]],.011,welt);
        trim([[-1.191,1.53,.577],[-.947,1.493,.59],[-.697,1.462,.593],[-.529,1.436,.576]],.007,welt);
        // Scuffed lip above the loose skirt and the short diagonal dart
        // behind the iron. The hinge stays on the outside of both layers.
        const edgeWear=material('abraded leather',0x986a48,.68,.03);
        trim([[-.929,1.491,.595],[-.774,1.473,.598],[-.677,1.459,.598],[-.53,1.436,.583]],.0034,edgeWear);
        trim([[-1.114,1.506,.588],[-1.148,1.656,.599],[-1.179,1.841,.606]],.004,welt);
        trim([[-1.206,1.489,.568],[-1.164,1.413,.579],[-1.187,1.32,.566]],.008,hide);
        // Folded edge of the forward flap and welt over the rear bow.
        trim([[-.414,2.232,.597],[-.399,2.133,.595],[-.245,2.118,.594],[-.052,2.103,.588],[-.001,2.093,.582]],.006,welt);
        trim([[-1.213,1.395,.557],[-1.19,1.632,.577],[-1.204,1.927,.588],[-1.197,2.205,.592]],.006,welt);
        trim([[-1.21,1.29,.594],[-1.121,1.377,.623],[-.985,1.51,.624],[-.857,1.647,.619]],.011,nickel);
        trim([[-.857,1.647,.619],[-.514,1.932,.615],[-.304,2.011,.604],[-.162,2.004,.608]],.010,nickel);
        // Flattened centre of the two-piece landau iron. The cap
        // stands proud of the strap in the Cuernavaca side view.
        surface(nickel,14,6,(u,v)=>{
          const a=(u-.5)*.134,h=(v-.5)*(.014+.010*Math.sin(pi*u)**.6);
          return [-.857+a-h,1.647+.934*a+h,s*(.625+.009*Math.sin(pi*v)*Math.sin(pi*u))];
        });
        // LS-VICTORIA-1. The leading edge continues the diagonal of the
        // canopy, then rolls forward again where the apron meets the tub.
        const valance=(u,v)=>{
          const turn=Math.sin(v*pi*.89);
          const crease=v-.58-.054*Math.cos(8*u)-.021*Math.sin(18*u);
          const tuck=.014*Math.exp(-((crease/.084)**2))-.011*Math.exp(-(((crease-.114)/.073)**2));
          const tension=.013*Math.sin(19*u+6*v)*Math.exp(-(((u-.87)/.18)**2));
          const inset=.071*(1-Math.max(0,1-v/.45)**1.35)-.021*Math.max(0,(v-.45)/.55);
          return [-1.191+.662*u-inset*u**4-.032*v*(1-u)**4,
            1.53-.094*u-v*(.235+.023*u)+.006*Math.sin(u*16)*v,
            s*(.571+.012*Math.sin(pi*u)+turn*(.016+.57*tuck+.68*tension)+.009*v*Math.sin(u*17+v*4))];
        };
        surface(hide,52,26,valance);
        for(const [v,r] of [[.648,.003],[1,.006]])
          piping(Array.from({length:33},(_,j)=>valance(j/32,v)),r,welt);
        piping(Array.from({length:17},(_,j)=>valance(1,j/16)),.005,welt);
        for(const [x,y,z] of [[-1.21,1.29,.573],[-.857,1.647,.619],[-.162,2.004,.608]]){
          rod([x,y,s*(z-.047)],[x,y,s*(z+.021)],.017,steel);
          oval(x,y,s*(z+.022),.010,.010,.006,nickel);
        }
        trim([[-.169,.698,.449],[-.318,.642,.522],[-.319,.492,.611],[-.226,.428,.654],[-.073,.425,.656]],.012,paint);
        // A forged strap fans out as it curves under the step.
        const strap=new T.CatmullRomCurve3([[.254,.936,.429],[.236,.708,.487],
          [.197,.531,.58],[.095,.426,.647],[-.071,.414,.659]].map(([x,y,z])=>V([x,y,z*s])));
        const edge=(t,q)=>{
          const p=strap.getPoint(t),n=strap.getTangent(t);
          const width=.012+.023*Math.sin(pi*t)**2;
          return [p.x+q*width*n.y,p.y-q*width*n.x,p.z];
        };
        surface(steel,28,5,(t,u)=>edge(t,2*u-1));
        for(const q of [-1,1])piping(Array.from({length:17},(_,i)=>edge(i/16,q)),.007,steel);
        for(const t of [.093,.18,.79]){
          const [x,y,z]=edge(t,0);
          oval(x,y,z,.011,.011,.009,nickel);
        }
        box(-.076,.426,s*.659,.225,.026,.182,paint,.012);
        for(let j=-4;j<=4;j++)box(-.076+j*.023,.442,s*.659,.008,.009,.166,steel);
        for(const x of [b,f])rod([x,deck-.03,s*.31],[x,x===b?1.043:.991,s*.36],.026,wood);
        trim([[.869,1.393,.602],[.844,1.53,.614],[.411,1.53,.614],[.362,1.36,.595]],.011,steel);
        rod([.605,1.127,s*.516],[.605,1.444,s*.772],.021,steel);
        // Glazed oil lamp, stacked ventilator, reflectors and corner posts.
        const z=s*.784;
        box(.605,1.526,z,.154,.162,.145,glass,.018);
        for(const dx of [-.075,.075])for(const dz of [-.068,.068])
          rod([.605+dx,1.445,z+dz],[.605+dx,1.607,z+dz],.009,nickel);
        for(const h of [1.436,1.614])box(.605,h,z,.183,.029,.168,steel,.012);
        oval(.568,1.615,z,.027,.076,.069,nickel);
        oval(.608,1.513,z,.018,.036,.018,lamp);
        rod([.605,1.623,z],[.605,1.72,z],.054,steel,24,.038);
        for(const h of [1.647,1.683,1.721])rod([.605,h,z],[.605,h+.012,z],.079,h===1.683?gold:steel,28,.061);
      }
      box(.609,1.171,0,.445,.269,1.023,paint,.045);
      box(-1.126,1.107,0,.152,.273,1.007,hide,.058);
      // LS-VICTORIA-1. The footboard follows the rise of the front
      // apron and its shallow outward rake. Slats sit on the inner face.
      for(let j=-9;j<=9;j++){
        rod([1.107,.962,.063*j],[1.41,1.065,.063*j],.006,black);
        rod([1.423,1.097,.063*j],[1.481,1.51,.063*j],.007,welt);
      }
      part(coachwork('victoria_bow'),hide);
      for(const s of sides){
        rod([1.462,1.085,s*.581],[1.511,1.529,s*.606],.015,steel);
        piping([[1.462,1.083,s*.581],[1.162,.987,s*.608],[.939,.993,s*.601],[.705,1.081,s*.606]],.011,steel);
        rod([-.958,.984,s*.431],[-.532,.963,s*.453],.023,paint);
        for(const x of [-.24,.089])rod([x,.594,s*.292],[x,.718,s*.389],.014,steel);
        rod([b,deck,s*.36],[-.921,.962,s*.418],.024,steel);
        joint='';
      }
      rod([1.511,1.529,-.606],[1.511,1.529,.606],.016,wood);
    }else if(type==='gig'){
      box(0,deck,0,L,.14,W-.43,paint,.05);
      chair(0,deck+.23,0,W-.58);
      for(const s of sides){
        box(0,deck+.18,s*(w-.235),L-.2,.29,.074,paint,.03);
        rod([-l+.16,deck+.33,s*(w-.235)],[l-.16,deck+.33,s*(w-.235)],.019,gold);
      }
    }else bed(-l,l,deck,type==='market'?.397:trailer?.401:.555,type==='timber');
    if(type==='market'){
      for(let i=0;i<6;i++){
        const x=-l+.048+(L-.6)*i/5;
        const pts=Array.from({length:23},(_,j)=>V([x,H-.63+.586*Math.sin(j*pi/22),.628*Math.cos(j*pi/22)]));
        part(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.019,7),wood);
        for(const s of sides){
          rod([x,deck+.13,s*.493],[x,H-.63,s*.628],.019,wood);
          rod([x,deck+.346,s*.496],[x,1.41,s*.688],.008,seat);
        }
      }
      // Canvas hangs between the six bows, with shallow diagonal wrinkles.
      surface(canvas,65,38,(u,v)=>{
        const sag=Math.sin(pi*u*5)**2;
        const t=pi*v,fold=.008*Math.sin(79*u+5*Math.sin(t))+.006*Math.cos(36*v-8*u);
        return [-l+.048+(L-.6)*u,H-.63+(.633-.053*sag+fold)*Math.sin(t),(.676-.018*sag+fold)*Math.cos(t)];
      });
      for(const s of sides)box(-.25,1.51,s*.669,L-.5,.44,.036,canvas);
    }
  }else if(bike){
    for(const s of sides){
      rod([b,r,s*.075],[.39,.72,s*.075],.026,paint);
      rod([f,r,s*.114],[.48,1,s*.114],.027,bright);
      rod([.48,1,0],[.31,1.01,s*.344],.018,bright);
      rod([-.89,.221,s*.16],[.22,.25,s*.16],.041,bright);
      rod([.22,.25,s*.16],[.22,.435,s*.069],.026,bright);
    }
    for(const [x,a] of axles)arc(x,a,0,.391,.052,paint,.46,2.81);
    rod([-.27,.43,0],[-.28,.78,0],.038,steel);
    for(const s of sides)rod([-.43,.6,s*.094],[-.22,.416,s*.061],.026,paint);
    rod([0,.24,-.224],[0,.24,.224],.023,black);
    rod([b,.4,.123],[0,.4,.123],.02,black);
    rod([b,.28,.123],[0,.28,.123],.02,steel);
    rod([b,.337,.104],[b,.337,.14],.099,steel);
    if(!moving)rod([0,.29,0],[-.23,.012,.22],.016,black);
    oval(.174,.74,0,.283,.149,.154,paint);oval(-.28,.78,0,.23,.056,.151,black);
    oval(.54,.89,0,.12,.11,.093,paint);oval(.636,.9,0,.03,.083,.085,lamp);
    for(const s of sides){
      oval(.162,.728,s*.122,.207,.094,.038,bright);
      oval(.054,.729,s*.146,.082,.064,.019,black);
      rod([.31,1.01,s*.229],[.31,1.01,s*.354],.023,black);
      rod([-.068,.245,s*.137],[-.068,.245,s*.249],.027,black);
      rod([-.89,.221,s*.16],[-.976,.221,s*.16],.024,steel);
      rod([-.23,.7,s*.072],[-.33,.578,s*.072],.024,steel);
      for(let j=0;j<7;j++)part(new T.TorusGeometry(.032,.004,6,12).rotateX(pi/2),bright,[-.29,.606+j*.014,s*.076]);
    }
    rod([.144,.883,0],[.144,.908,0],.048,bright);
    oval(-.99,.516,0,.027,.036,.029,red);
    box(0,.382,0,.357,.279,.247,steel,.069);
    for(let j=0;j<7;j++)box(.104,.49+j*.021,0,.183,.011,.233,bright);
  }else if(tractor){
    const older=key==='z25',step=b+R+.283;
    box(0,.69,0,L-.19,.32,.56,steel);
    box(b,.649,0,.61,.52,.624,steel,.109);
    for(const s of sides){
      // Rear three-point linkage and sway chains.
      rod([b,.548,s*.263],[-l-.084,.381,s*.367],.038,steel);
      rod([b,.964,s*.29],[-l+.148,.975,s*.31],.043,paint);
      rod([-l+.148,.975,s*.31],[-l+.122,.423,s*.338],.021,bright);
      part(new T.TorusGeometry(.05,.019,8,18),steel,[-l-.076,.391,s*.367]);
      box(b-.539,2*R+.156,s*.81,.076,.092,.132,red,.028);
      rod([f,.46,s*.369],[f,.46,s*.736],.068,steel);
      if(older){
        rod([.087,.724,s*.264],[.897,.724,s*.264],.096,steel);
        rod([.267,.651,s*.34],[.441,.981,s*.34],.032,bright);
      }
    }
    if(!older){
      box((-l+.436)/2,H-.036,0,l+.345,.103,1.377,paint,.044);
      for(const s of sides)box(.339,H-.124,s*.584,.115,.114,.187,lamp,.034);
    }
    const hood=older?1.25:1.53;
    box(l-.791,hood-(older?.193:.31),0,1.58,older?.411:.65,older?.73:.889,paint,.117);
    if(older)for(const s of sides){
      rod([l-.041,hood-.241,s*.312],[l-.041,hood-.241,s*.532],.041,steel);
      oval(l-.034,hood-.241,s*.511,.12,.104,.087,paint);
      oval(l+.049,hood-.241,s*.511,.04,.089,.078,lamp);
    }
    box(l-.009,hood-.34,0,.039,.45,.702,black,.018);
    for(let i=-7;i<=7;i++)box(l+.012,hood-.34,.043*i,.012,.406,.011,bright);
    rod([l-1.29,hood-.3,.295],[l-1.29,H,.295],.048,steel);
    chair(b+.31,1.02,0);steering(b+.81,1.38,0);
    for(const s of sides){
      arc(b,R,s*.746,R+.076,.045,paint,.45,2.81);
      rod([b,R,s*.406],[b,R*2+.073,s*.406],.053,steel);
      for(let j=0;j<6;j++)box(l-.25-j*.079,hood-.23,s*.445,.031,.222,.014,black);
      for(let j=0;j<3;j++)box(step,.44+j*.18,s*(.88-j*.067),.38,.04,.162,steel);
      for(const x of [step-.162,step+.162]){
        rod([x,.429,s*.884],[x,.977,s*.68],.021,steel);
        rod([x,.785,s*.751],[x,.765,s*.251],.022,steel);
      }
      box(step,.981,s*.47,.403,.048,.61,steel,.016);
      box(b,2*R+.086,s*.812,1.31,.106,.47,paint,.033);
      rod([b,2*R+.078,s*.4],[b,2*R+.078,s*.722],.029,steel);
      if(!older)box(l-.01,hood-.117,s*.339,.07,.126,.142,lamp);
    }
    if(key==='proxima'){
      // Cast transmission case, outboard floor supports and cab isolation mounts.
      box(-.654,.86,0,1.96,.453,.712,steel,.084);
      box(-.866,1.074,0,2.286,.115,1.125,black,.038);
      for(const side of sides)for(const x of [-1.637,-.087]){
        box(x,.891,side*.424,.198,.296,.285,steel,.025);
        rod([x,.951,side*.47],[x,1.08,side*.47],.082,black);
      }
      cabin(-l+.096,.34,1.11,H,.533,1);
      box(.511,1.29,0,.559,.567,.84,paint,.103);
      for(const s of sides){
        box(l-.277,1.22,s*.443,.416,.34,.035,black,.016);
        rod([.411,1.406,s*.511],[.31,2.407,s*.541],.041,black);
        box((step+.277)/2,.985,s*.663,.277-step,.055,.23,steel);
        if(s>0)for(let j=0;j<4;j++)box(l+.051,.626+j*.074,0,.264,.062,.812,steel,.021);
        surface(black,24,3,(u,v)=>[f+.621*Math.cos(.411+2.29*u),r+.637*Math.sin(.411+2.29*u),s*(.732+v*.358)]);
      }
    }
  }else if(truck){
    for(const [x,a] of axles)for(const s of sides){
      arc(x,a,s*(w-.126),a+.075,.049,black,.16,2.98);
      box(x-a-.086,a-.078,s*(w-.153),.043,.311,.293,black);
      rod([x-.44,.726,s*.411],[x,a,s*.508],.059,steel);
    }
    const start=key==='tgs'?l-2.16:l-3.07;
    bed(-l,start-.18,1.171,key==='tgs'?1.25:.68);
    box(0,.684,0,L-.1,.311,1.06,black);
    const end=key==='tgs'?l:l-1.46;
    // Chassis rails, bearer and floor. Leave room for front tyre sweep.
    const cabTop=key==='tgs'?1.184:1.05;
    for(const side of sides){
      box(0,.932,side*.456,L-.306,.266,.156,steel,.019);
      box((start+end)/2,1.016,side*.563,end-start,.152,.243,black,.027);
      for(const x of [start+.146,end-.217])rod([x,.844,side*.463],[x,cabTop,side*.463],.089,steel);
    }
    box((start+end)/2,cabTop-.054,0,end-start,.132,W-.884,steel,.039);
    cabin(start,end,cabTop,H,w-.121,1);
    if(end<l){
      box(l-.78,1.286,0,1.56,.658,1.18,paint,.122);
      for(const s of sides){
        for(let j=0;j<12;j++)box(l-.37-j*.064,1.316,s*.592,.017,.247,.017,black);
        surface(paint,42,6,(u,v)=>[f+.647*Math.cos(pi*u),r+.666*Math.sin(pi*u),s*(.48+v*(w-.521))]);
        box(f-.964,.589,s*.864,.443,.092,.43,steel,.039);
        rod([l-1.39,1.546,s*.571],[l-1.39,1.137,s*.61],.014,steel);
      }
      rod([end+.035,1.62,0],[end+.035,H-.071,0],.034,paint);
    }else{
      box(l+.036,1.452,0,.091,.845,1.81,black,.043);
      for(let j=0;j<5;j++)box(l+.086,1.16+j*.128,0,.033,.029,1.64,steel);
      box(l+.086,1.885,0,.04,.059,1.81,bright);
      for(const s of sides){
        for(let j=0;j<3;j++)box(l-.384,.481+.183*j,s*1.087,.612,.069,.363,steel,.021);
        for(let i=0;i<7;i++)box(-l+.144+i*(start+l-.458)/6,1.801,s*(w-.041),.095,1.274,.088,paint,.021);
      }
    }
    for(const s of sides){
      box(start-.683,.736,s*.83,1.044,.542,.59,steel,.122);
      for(const j of sides)box(start-.683+j*.309,.736,s*.83,.049,.557,.611,black,.021);
      rod([end-.054,H-.17,s*.78],[end+.074,H-.741,s*.17],.018,black);
    }
    if(end<l){
      const tatra=key==='tatra',width=tatra?.979:.818;
      box(l,1.18,0,.071,.721,width,black,.035);
      for(let j=-9;j<=9;j++)box(l+.039,1.18,width*j/20,.017,.676,.009,steel);
      box(l+.047,1.18,0,.027,.706,.045,paint);
      for(const s of sides){
        const wing=tatra?1.196:1.04,lightY=wing+.203;
        box(l-.48,wing,s*.862,1.046,.134,.571,paint,.063);
        rod([l-.292,wing+.052,s*.891],[l-.292,lightY,s*.891],.052,paint);
        rod([l-.37,lightY,s*.891],[l-.094,lightY,s*.891],.123,paint);
        oval(l-.094,lightY,s*.891,.044,.107,.107,lamp);
        box(end+.07,1.416,s*.665,.107,.387,.086,paint,.027);
        box(start+.231,1.431,s*(w-.082),.193,.03,.031,bright,.013);
      }
    }
    chair(start+.498,1.314,-.563);steering(start+.95,1.63,-.563);
  }else if(bus){
    box(0,.63,0,L-.09,.46,W-1.112,steel,.09);
    cabin(-l,l,1.04,H-.22,w,11);
    for(const s of sides){
      for(const x of [f,b])arc(x,r,s*(w-.045),r+.056,.036,black);
      for(let i=0;i<11;i++){
        if(s>0&&(i===5||i===10))continue;
        const a=L/11,x=-l+(i+.5)*a;
        box(x,1.254,s*(w+.034),a,.094,.016,steel);
        box(x,1.166,s*(w+.036),a,.047,.016,red);
        if(Math.min(Math.abs(x-b),Math.abs(x-f))<1.07){
          surface(paint,52,4,(u,v)=>{
            const X=x+a*(u-.5),gap=Math.min(Math.abs(X-b),Math.abs(X-f));
            const low=gap<.584?r+Math.sqrt(.584**2-gap*gap):.448;
            return [X,low+v*(1.126-low),s*(w+.01)];
          });
          continue;
        }
        box(x,.748,s*(w-.006),a-.016,.604,.072,paint,.027);
        box(x,.966,s*(w+.036),.145,.051,.017,black);
        box(x,.966,s*(w+.048),.107,.015,.019,bright);
      }
    }
    box(l+.017,1.42,0,.043,.635,2.29,black,.021);
    box(l+.044,1.511,0,.019,.46,2.22,glass);
    box(l+.041,1.112,0,.03,.086,2.324,red);
    chair(l-.821,1.187,-.661);steering(l-.397,1.604,-.661);
    for(let i=0;i<6;i++)box(l+.043,.702+i*.054,0,.021,.019,1.49,bright);
    for(const s of sides)rod([l+.05,1.76,s*.33],[l+.093,2.69,s*.923],.023,black);
    box(-1,H-.136,0,4,.264,1.58,canvas,.106);
    for(let row=-5;row<=4;row++)for(const z of [-.91,-.48,.48,.91])chair(row*.97,1.22,z);
    for(let i=0;i<10;i++)box(-l-.012,.935+.049*i,0,.03,.021,1.42,black);
  }else if(tour){
    // High-bodied open runabout. Wheels and steel wings are outboard of
    // the narrow frame, with a brass radiator and a separate rear tub.
    const toe=.571,deck=.643;
    box(0,deck,0,L-.241,.105,.785,wood,.027);
    box(-.531,.768,0,2.233,.17,1.161,paint,.067);
    box(-1.554,1.056,0,.31,.589,1.149,paint,.118);
    for(const x of [-1.004,.103])chair(x,.924,0,1.047);
    steering(.436,1.246,-.297);
    box(toe,.973,0,.081,.73,1.095,wood,.036);
    box(1.239,.869,0,1.165,.409,.652,black,.065);
    box(1.31,.972,0,.613,.292,.426,steel,.045);
    action('Bonnet','z',1.17,toe,1.289,0);
    box(1.222,1.206,0,1.277,.176,.801,paint,.082);
    for(const s of sides){
      box(1.222,1.024,s*.382,1.277,.313,.043,paint,.021);
      for(let j=0;j<11;j++)box(.746+.047*j,1.017,s*.409,.012,.188,.012,black);
    }
    joint='';
    box(l-.077,.947,0,.125,.719,.827,gold,.06);
    box(l-.01,.927,0,.024,.584,.722,black,.012);
    for(let i=-9;i<=9;i++)box(l+.004,.927,i*.037,.009,.569,.006,steel);
    rod([l-.082,1.261,0],[l-.082,1.372,0],.036,gold);
    rod([l-.082,1.357,0],[l-.082,1.389,0],.063,gold);
    for(const s of sides){
      box((f+b)/2,.339,s*.658,B-.943,.054,.342,black,.017);
      for(const x of [-.495,.454]){
        rod([x,.516,s*.418],[x,.311,s*.73],.026,steel);
        box(x,.308,s*.661,.046,.028,.302,steel);
      }
      box(0,.51,s*.335,3.232,.142,.112,steel,.014);
      for(const x of [b,f]){
        surface(black,32,6,(u,v)=>[x+.556*Math.cos(pi*u),r+.542*Math.sin(pi*u),s*(.507+.329*v)]);
        for(const q of sides)rod([x,r,s*.398],[x+q*.323,.793,s*.419],.013,steel);
      }
      for(const x of [-1.011,.11]){
        action(x<0?'Rear doors':'Front doors','y',s*.94,x+.463,0,s*.566);
        box(x,.921,s*.566,.881,.366,.071,paint,.035);
        box(x-.277,1.044,s*.61,.096,.027,.031,gold,.01);
        joint='';
        box(x-.493,1.021,s*.552,.211,.57,.105,paint,.046);
      }
      rod([toe,1.203,s*.513],[toe,H-.029,s*.513],.024,gold);
      rod([l-.411,.688,s*.382],[l-.23,1.048,s*.558],.024,steel);
      rod([l-.364,1.031,s*.558],[l-.187,1.031,s*.558],.118,gold);
      oval(l-.18,1.031,s*.558,.025,.098,.098,lamp);
      rod([-1.643,.872,s*.567],[-1.759,.872,s*.567],.064,gold);
      oval(-1.759,.872,s*.567,.022,.049,.049,red);
    }
    box(toe,1.544,0,.022,.385,1.013,glass);
    for(const y of [1.344,H-.027])rod([toe,y,-.513],[toe,y,.513],.024,gold);
    part(new T.TorusGeometry(.308,.056,10,36).rotateY(pi/2),tyre,[-1.804,.823,0]);
  }else if(key==='golf'){
    golfBody({privacyGlass,rightHandDrive,estatePlate,material,surface,box,oval,rod,action,release:()=>{joint=''},chair,steering,
      paint,glass,black,bright,steel,lamp,red,orange,canvas,seat,f,b,r});
  }else car();

  function cabin(x0,x1,y,h,d,n){
    const mid=(x1+x0)/2,len=x1-x0,belt=y+(h-y)*.381;
    box(mid,h-.073,0,len,.146,2*d,paint,.069);
    if(truck||tractor){
      for(const side of sides){
        const x=side===1?x1:x0;
        box(x,(belt+h)/2,-d,.092,h-belt,.098,paint,.042);
        box(x,(belt+h)/2,d,.092,h-belt,.098,paint,.042);
        box(x,h-.106,0,.15,.102,d*2,black,.037);
        box(x,belt,0,.087,.055,2*d,black,.023);
        if(key==='tgs'){
          box(mid,h-.282,side*d,len-.02,.293,.081,paint,.038);
          box(x,h-.27,0,.077,.341,2*d,paint,.035);
          box(x1+.101,h-.471,0,.235,.045,2*d,black,.021);
          box(mid-.721,(belt+h)/2,side*d,.525,h-belt,.071,paint,.034);
          box(x1-.205,h-.028,side*.412,.297,.056,.311,black,.026);
        }
      }
    }
    for(const s of sides){
      for(let i=0;i<n;i++){
        const x=x0+len*(i+.5)/n,a=len/n;
        const door=bus?s===1&&(i===5||i===10):true;
        if(door)action('Doors','y',s*1.15,x+a/2,0,s*d);
        if(bus&&door){
          const base=.344;
          box(x,(h+base)/2,d+.023,a-.019,h-base,.067,black,.024);
          for(const q of sides){
            box(x+q*a*.24,1.844,d+.061,a*.428,2.196,.024,glass);
            rod([x+q*.058,.671,d+.074],[x+q*.058,h-.123,d+.074],.014,steel);
          }
          box(x,.604,d+.079,a-.086,.044,.021,bright);
          joint='';
          for(let j=0;j<3;j++)box(x,.344+j*.258,d-.156-j*.231,a-.074,.063,.261,steel);
          continue;
        }
        box(x,(belt+y)/2,s*d,a-.011,belt-y,.058,paint);
        box(x,(belt+h)/2,s*d,a-.059,h-belt-.077,.034,glass);
        box(x-a/2+.024,(belt+h)/2,s*d,.053,h-belt,.053,black);
        if(door)for(const edge of [-1,1]){
          const X=x+edge*(a/2-.05);
          box(X,(h+y)/2,s*(d+.031),.015,h-y-.033,.013,black);
          box(X,belt-.094,s*(d+.044),.057,.031,.03,steel);
        }
        if(door)box(x-a*.31,belt-.08,s*(d+.043),.123,.031,.037,bright);
        joint='';
      }
      box(x1-.036,(belt+h)/2,s*d,.076,h-belt,.072,paint);
      box(s>0?x1:x0,(y+belt)/2,0,.056,belt-y,d*2,paint);
      box(s>0?x1:x0,(h+belt)/2,0,.042,h-belt-.065,d*1.97,glass);
      rod([x1-.105,belt+.214,s*d],[x1-.09,belt+.321,s*(d+.247)],.026,steel);
      box(x1-.09,belt+.32,s*(d+.26),.083,.327,.142,black,.038);
    }
  }
  function car(){
    const suv=type==='suv',hatch=type==='hatch',sprinter=key==='sprinter';
    const estate=key==='octavia';
    const y0=suv?.246:van?.218:.163;
    const waist=H*(profile?profile.waist:sprinter?.452:van?.549:classic?.601:key==='duster'?.624:key==='fabia'?.609:.642),d=w-.045;
    // Front glass foot, rake, rear glass foot and rake, roof half-width.
    // Fractions are design choices from the profile comparisons.
    const [nose,rake,stern,lean,taper]=profile?[profile.nose,profile.rake,profile.stern,profile.lean,profile.taper]:{
      octavia:[.298,.832,.136,.316,.811],fabia:[.268,.628,.134,.262,.881],
      duster:[.326,.642,.142,.311,.854],
      kodiaq:[.285,.776,.149,.473,.868],t5:[.162,.545,.09,.13,.954],
      sprinter:[.176,.728,.084,.07,.928],tudor:[.343,.295,.68,.599,.78],
      sk1200:[.346,.503,.819,.68,.807]
    }[key];
    const hood=l-L*nose,back=-l+stern,roofF=hood-rake,roofB=back+lean,highZ=d*taper;
    const belt=sprinter?H-.51:H-.078;
    const inset=x=>(estate?.049:.094)*(Math.max(0,Math.abs(x)-l+.324)/.324)**2;
    function shoulder(x,y){
      const v=Math.min(1,Math.max(0,(y-y0)/(waist-y0)));
      const ridge=estate?.021*Math.exp(-((v-.831)**2)*650)-.016*Math.exp(-((v-.463)**2)*38)
        :(suv?.024:.012)*Math.exp(-((v-.815)**2)*280);
      const press=d-inset(x)+ridge+(classic?.069:van?.024:.039)*Math.sin(pi*v)-.059*(1-v)**4;
      const front=estate?T.MathUtils.smoothstep(x,1.812,2.241):0;
      return press+(.842-press)*front;
    }
    // Compensate for the rise of the belt at the rear arch. The front
    // must retain its swept volume at full steering lock.
    const opening=ax=>r+(estate&&ax===b?.027:.041);
    const lower=x=>Math.max(y0+(estate?(x<0?.069:-.024)*Math.max(0,(Math.abs(x)-1.841)/.489):0),...[f,b].map(v=>Math.abs(x-v)<opening(v)?r+Math.sqrt(opening(v)**2-(x-v)**2):y0));
    const crown=classic?.089:van?.04:.056;
    // The rear door edge runs forward of the wheel arch as it approaches the sill.
    // The shoulder moves forward at the C pillar. Keep the lower cut
    // fixed at the wheel opening (LS-OCTAVIA-DIESEL-2014 and AMBITION).
    const postAdvance=.035,rearPostTop=-1.204;
    const tailCut=(x,v)=>estate&&Math.abs(x-tail)<.009
      ?x+.659*(1-v)**.984-postAdvance*(1-T.MathUtils.smoothstep(v,.53,1)):x;
    const atHeight=(x,t,v)=>lower(x)*(1-v)+t*v;
    function skin(s,x0,x1,top){
      // Sample the continuous pressing across the arch cut and door
      // boundaries. Triangle averages there create ripples in grazing light.
      const normal=(x,y)=>V([s*(shoulder(x+.001,y)-shoulder(x-.001,y)),
        s*(shoulder(x,y+.001)-shoulder(x,y-.001)),-.002]);
      if(study?.arches){
        const cut=study.rearCut;
        if(cut&&Math.abs(x0-tail)<.01)x0=-.986;
        if(cut&&Math.abs(x1-tail)<.01)x1=-.99;
        study.arches.skin({s,x0,x1,top,paint,surface,shoulder,normal,y0,f,b,r,cut,waist});
        return;
      }
      const tip=estate&&x1===l;
      const limit=tip?2.257:x1;
      surface(paint,Math.ceil(45*(limit-x0)),estate?32:18,(u,v)=>{
        const edge=estate&&Math.abs(x1-tail)<.009;
        // Anchor the rear half of the arch. Moving the entire grid with
        // the door cut folds narrow triangles over the back of the wheel.
        const x=edge
          ? x0+(limit-x0)*u+(tailCut(limit,v)-limit)*u**6
          : (1-u)*tailCut(x0,v)+u*tailCut(limit,v);
        const y=edge?Math.max(lower(x),atHeight(x,top(x),v)-(lower(x)-y0)*(1-v)*u**4)
          :estate&&Math.abs(x0-tail)<.009?Math.max(lower(x),y0+(top(x)-y0)*v):atHeight(x,top(x),v);
        // Follow the raked forward edge of the rear lens. A vertical
        // relief lets the shoulder ridge protrude through its upper tip.
        const tipX=-l+.381+.081*T.MathUtils.clamp((y-.655)/.193,0,1);
        const relief=estate&&x<0?.068*(1-T.MathUtils.smoothstep(x,tipX-.066,tipX+.012))
          *T.MathUtils.smoothstep(y,.603,.647)*(1-T.MathUtils.smoothstep(y,.879,.925)):0;
        const recess=estate&&x<0?.12*(1-T.MathUtils.smoothstep(x,-l+.19,-l+.347))
          *(1-T.MathUtils.smoothstep(y,.598,.651)):0;
        return [x,y,s*(shoulder(x,y)-relief-recess)];
      },estate?normal:null);
    }
    // Keep the passenger cell open between the sills and the roof.
    box(0,y0+.078,0,L-.32,.142,W-.87,black,.067);
    if(!estate)box(0,waist-.287,0,L-.216,.17,W-.87,seat,.079);
    else{
      // Retain a fixed loading lip and a closed well below the cargo floor.
      box(-1.658,.542,0,1.207,.099,1.302,black,.034);
      box(-2.233,.424,0,.071,.326,1.355,black,.023);
      box(-2.248,.566,0,.084,.052,1.26,steel,.019);
      for(const s of sides){
        box(-1.677,.689,s*.601,1.083,.282,.11,black,.037);
        box(-2.154,.664,s*.704,.139,.467,.159,black,.031);
        rod([-2.127,.898,s*.688],[-1.749,1.335,s*.601],.019,black);
      }
      // LS-OCTAVIA-CAB. The dashboard top spans the screen. A recessed
      // central display sits below the vents and above three control dials.
      const trim=material('cabin trim',0x85796a,.68,.024);
      box(.879,.738,0,.312,.289,1.482,trim,.064);
      box(.87,.886,0,.345,.098,1.514,black,.042);
      oval(.752,.881,-.432,.151,.104,.198,black);
      box(.712,.753,0,.077,.263,.343,black,.027);
      box(.668,.784,0,.021,.126,.241,steel,.008);
      box(.655,.784,0,.008,.108,.223,black);
      for(const z of [-.661,-.109,.109,.661]){
        box(.703,.878,z,.038,.065,.158,black,.012);
        for(const y of [.868,.887])box(.682,y,z,.006,.005,.137,steel);
      }
      for(const z of [-.09,0,.09]){
        rod([.68,.661,z],[.65,.661,z],.031,bright,20);
        rod([.65,.661,z],[.645,.661,z],.026,black,20);
      }
      box(.192,.386,0,1.046,.251,.212,black,.044);
      box(.428,.519,0,.484,.029,.196,trim,.014);
      box(.396,.538,0,.184,.026,.147,black,.012);
      rod([.411,.541,0],[.388,.641,0],.048,black,14,.013);
      oval(.388,.646,0,.035,.041,.034,steel);
      box(.083,.543,0,.226,.085,.182,seat,.032);
      box(.049,.233,0,1.693,.064,1.48,black,.029);
      for(const side of sides){
        // Sill and B pillar stay with the shell when both leaves swing out.
        box(.04,.239,side*.76,1.615,.126,.136,paint,.031);
        box(.04,.309,side*.738,1.585,.027,.119,black,.01);
        box(-.17,.608,side*.74,.122,.654,.084,black,.023);
        rod([-.17,.921,side*.742],[-.348,1.362,side*.663],.052,black);
        rod([-.359,1.355,side*.666],[.14,1.356,side*.666],.037,black);
        rod([-.338,1.355,side*.666],[-1.214,1.357,side*.668],.037,black);
        box(-1.681,.846,side*.677,.997,.243,.083,black,.038);
        box(-1.082,.679,side*.597,.218,.325,.122,black,.042);
      }
    }
    box(0,y0+.054,0,L-.25,.072,W-.87,steel);
    const tail=estate?-1.319+postAdvance:van?(study?.cargoCut??-.25*L):Math.max(back+.134,b+(hatch?-.189:type==='estate'?.191:.067));
    const head=estate?.877:van?hood-.08:Math.min(hood-.046,f-.15);
    for(const s of sides){
      const n=key==='tudor'?1:2;
      const point=(x,y,z=d)=>[x,y,s*z];
      for(let j=0;j<n;j++){
        const split=estate?-.167:van?head-1.32:(tail+head)/2;
        const x=j?split:tail,q=n===1||j?head:split;
        const rear=j===0&&n===2;
        const X=estate?(rear?rearPostTop:-.306):j===0?Math.max(roofB,x+.091):x+.02,Q=estate?(rear?-.389:roofF):j===n-1?roofF:q-.026;

        if(van&&rear)action('Sliding door','slide',-.87,0,0,s);
        else action(rear?'Rear doors':'Front doors','y',s*1.16,q,0,s*d);
        const width=q-x;
        const reveal=estate?.002:.004;
        skin(s,x+reveal,q-reveal,()=>waist);
        const top=estate?1.37:belt;
        const p=[point(x,waist),point(q,waist),point(Q,top,highZ),point(X,top,highZ)];
        if(study?.glazing&&!(sprinter&&rear)){
          study.glazing({key,p,part:rear?'rear':'front',surface,glass,paint,black,bright});
        }else{
          if(estate){
            const at=(u,v)=>point((x+(q-x)*u)*(1-v)+(X+(Q-X)*u)*v+(rear?0:.151*u*v*(1-v)),
              waist+(top-waist)*v,d+(highZ-d)*v+.018*Math.sin(pi*v)+.004*Math.sin(pi*u));
            surface(glass,20,9,at);
            for(const t of [0,1]){
              const inner=t===0?.045:.954;
              surface(black,3,15,(u,v)=>at(t+(inner-t)*u,v));
            }
            if(rear){
              for(let i=0;i<10;i++)rod(at(.329,i/10),at(.329,(i+1)/10),.012,black);
            }
          }else if(sprinter&&rear&&study?.pressings)study.pressings.sideBlank(surface,paint,p);
          else face(van&&rear&&key==='sprinter'?paint:glass,...p);
          if(estate&&!rear){
            const bar=v=>point(q+(Q-q)*v+.151*v*(1-v),waist+(top-waist)*v,d+(highZ-d)*v+.018*Math.sin(pi*v));
            for(let j=0;j<16;j++)rod(bar(j/16),bar((j+1)/16),.009,black);
          }
          for(let i=0;i<4;i++)if(sprinter&&rear&&study?.pressings)rod(p[i],p[(i+1)%4],.014,paint);
          else if(!estate||rear||i!==1)rod(p[i],p[(i+1)%4],estate?(i===0?.009:.019):i===0?.018:.029,i===0?bright:black);
        }
        const divisions=estate||study?.rearCut?64:9;
        const seam=i=>{
          const v=i/divisions,X=tailCut(x,v);
          if(study?.rearCut&&rear){
            const y=atHeight(-.99,waist,v),a=study.rearCut(-.99,y,waist);
            return point(a,y,shoulder(a,y)+.001);
          }
          const y=estate&&rear?Math.max(lower(X),y0+(waist-y0)*v):atHeight(X,waist,v);
          return point(X,y,shoulder(X,y)+(estate?.0014:0));
        };
        for(let j=0;j<divisions;j++)rod(seam(j),seam(j+1),estate?.002:.0046,black);
        if(estate){
          // Recess the lining so the hinge edge clears the fixed post.
          const card=(u,v,h=0)=>{
            const start=tailCut(x,v)+.03;
            const a=start+(q-.053-start)*u;
            const y=Math.max(lower(a)+.007,.255+v*(waist-.273));
            // Leave clearance behind the outer skin to prevent the return
            // on the inner card from drawing a second shut line.
            return point(a,y,shoulder(a,y)-.017-h);
          };
          surface(seat,24,14,(u,v)=>card(u,v,.084));
          for(const edge of [0,1]){
            surface(black,24,3,(u,t)=>card(u,edge,.084*t));
            surface(black,18,3,(v,t)=>card(edge,v,.084*t));
          }
          const arm=q-(rear?.346:.499);
          box(arm,.61,s*.772,rear?.421:.633,.064,.089,black,.026);
          box(arm+.119,.752,s*.777,.157,.068,.045,black,.019);
          rod([arm+.078,.758,s*.749],[arm+.17,.752,s*.751],.011,bright);
          const handle=x+(rear?.302:.241);
          const h=waist-.121;
          const z=shoulder(handle,h);
          oval(handle,h,s*z,.11,.038,.006,steel);
          box(handle,h+.008,s*(z+.022),.188,.028,.042,paint,.012);
          for(const k of sides)rod([handle+.078*k,h+.008,s*z],[handle+.078*k,h+.008,s*(z+.023)],.012,paint);
          const from=rear?-.741:x+.01;
          rod(point(from,.347,shoulder(from,.347)),point(q-.009,.347,shoulder(q,.347)),.004,paint);
          box((from+q)/2,.266,s*.842,q-from,.018,.039,paint,.008);
        }else{
          // Sliding door pulls sit at the leading edge, next to the cab pull.
          const handle=study?.rearCut&&rear?x+.456:study?.cargoCut&&rear?q-.161:x+.161;
          const grip=shoulder(handle,waist-.083);
          oval(handle,waist-.083,s*grip,.107,.032,.009,black);
          box(handle,waist-.083,s*(grip+.019),.153,.031,.039,classic?bright:paint,.012);
          if(study?.cargoCut){
            // The rub strip moves with the leaf. Stop short of the wheel lips.
            const a=Math.max(x,b+r+.102),end=Math.min(q,f-r-.115);
            const h=sprinter?.81:.644;
            if(end>a+.026)box((a+end)/2,h,s*(shoulder((a+end)/2,h)+.009),
              end-a-.021,sprinter?.026:.088,.026,paint,.011);
          }else if(!study?.rearCut){
            const lineY=waist-(van?.315:.147);
            box((x+q)/2,lineY,s*shoulder((x+q)/2,lineY),width-.011,.016,.019,van?black:paint);
          }
        }
        const start=estate&&rear?tailCut(x,0):Math.max(x,b+r+.068),end=Math.min(q,f-r-.068);
        if(!estate&&end>start+.03)box((start+end)/2,y0+.026,s*(d-.032),end-start-.011,.058,.062,suv?black:paint,.018);
        joint='';
      }
      // Quarter panels follow both wheel openings and taper into the fascias.
      for(const [start,end,ax] of [[-l,tail,b],[head,l,f]]){
        const top=u=>waist-(estate&&u<0?.047:.116)*(Math.max(0,Math.abs(u)-l+.521)/.521)**2;
        skin(s,start,end,top);
        if(study?.arches){
          study.arches.rim({key,ax,s,r,w,y0,shoulder,surface,black,paint});
          continue;
        }
        // Rolled lip, dark liner and the return into the wheel well.
        surface(black,44,2,(u,v)=>[ax+(opening(ax)-.001)*Math.cos(pi*u),r+(opening(ax)-.001)*Math.sin(pi*u),s*(d+.018-.239*v)]);
        surface(suv?black:paint,48,6,(u,v)=>{
          const radius=opening(ax)-.005+(suv?.069:.032)*v;
          return [ax+radius*Math.cos(pi*u),r+radius*Math.sin(pi*u),s*(d+.024+.021*Math.sin(pi*v))];
        });
      }
      {
        const quarter=[point(back,waist),point(tail,waist),point(Math.max(roofB,tail+.091),belt,highZ),point(roofB,belt,highZ)];
        if(estate){
          // Curved fixed quarter light with a rolled reveal. Both the opening
          // and the surround use the same boundary, including the rear elbow.
          const shell=(x,y,off=0)=>{
            const t=Math.max(0,Math.min(1,(y-waist)/(1.37-waist)));
            // Keep the base of the D pillar tangent to the shoulder.
            const drop=T.MathUtils.smoothstep(x,back,back+.236);
            return point(x,y,d+(highZ-d)*t+.01*Math.sin(pi*t)*drop+off);
          };
          surface(paint,28,7,(u,v)=>{
            const x=back-.108+u*(tail-back+.108);
            const y=waist-.062+(.069-.011*T.MathUtils.smoothstep(back-x,0,.108))*v;
            return point(x,y,shoulder(x,y)+.001);
          });
          const outline=new T.Shape();
          outline.moveTo(back,waist);
          outline.lineTo(tail,waist);
          outline.lineTo(rearPostTop,1.37);
          outline.lineTo(roofB,1.417);
          // Sample the pillar along the curved edge of the hatch flange.
          for(let j=1;j<=18;j++){
            const t=1-j/18;
            outline.lineTo(back-.012+(lean+.012)*t,waist+(1.417-waist)*t);
          }
          outline.closePath();
          const opening=new T.Path();
          opening.moveTo(-1.327,.952);
          opening.lineTo(-1.78,.952);
          opening.bezierCurveTo(-1.811,.952,-1.866,.978,-1.908,1.002);
          opening.quadraticCurveTo(-1.973,1.023,-1.922,1.078);
          opening.lineTo(-1.684,1.29);
          opening.bezierCurveTo(-1.631,1.335,-1.571,1.354,-1.51,1.356);
          opening.lineTo(-1.263,1.356);
          opening.lineTo(-1.327,.952);
          outline.holes.push(opening);
          for(const [shape,mat] of [[outline,paint],[new T.Shape(opening.getPoints(12)),glass]]){
            const panel=new T.ShapeGeometry(shape,12);
            const pos=panel.attributes.position;
            for(let k=0;k<pos.count;k++)pos.setXYZ(k,...shell(pos.getX(k),pos.getY(k)));
            panel.computeVertexNormals();
            part(panel,mat);
          }
          const edge=opening.getPoints(12);
          for(let k=1;k<edge.length;k++){
            const at=i=>shell(edge[i].x,edge[i].y,.003);
            rod(at(k-1),at(k),.014,black);
          }
          rod(shell(-1.319,.949),shell(-1.251,1.362),.025,black);
          // Fuel flap on the right rear flank.
          if(s>0){
            const ring=new T.Shape();
            ring.moveTo(-1.562,.879);
            ring.lineTo(-1.433,.879);
            ring.quadraticCurveTo(-1.405,.879,-1.401,.85);
            ring.lineTo(-1.393,.745);
            ring.quadraticCurveTo(-1.389,.72,-1.414,.72);
            ring.lineTo(-1.55,.72);
            ring.quadraticCurveTo(-1.58,.72,-1.581,.754);
            ring.lineTo(-1.589,.85);
            ring.quadraticCurveTo(-1.591,.879,-1.562,.879);
            const pts=ring.getSpacedPoints(90);
            for(let k=1;k<pts.length;k++){
              const at=t=>{
                const x=pts[t].x+.05+.142*(.879-pts[t].y),y=.91+.743*(pts[t].y-.879);
                return point(x,y,shoulder(x,y)+.002);
              };
              rod(at(k-1),at(k),.0022,black,6);
            }
          }
        }else if(study?.glazing&&(suv||key==='t5')){
          study.glazing({key,p:quarter,part:'quarter',surface,glass,paint,black,bright});
        }else if(sprinter&&study?.pressings)study.pressings.sideBlank(surface,paint,quarter);
        else face(classic||hatch||sprinter?paint:glass,...quarter);
        if(!estate&&!(study?.glazing&&(suv||key==='t5')))for(let i=0;i<4;i++)rod(quarter[i],quarter[(i+1)%4],.025,paint);
        if(suv){
          box((b+f)/2,.264,s*(w-.04),B-2*(r+.082),.119,.076,black,.032);
          if(!study?.arches)for(const cx of [f,b])for(const q of sides){
            box(cx+q*(r+.069),r-.044,s*(w-.013),.096,.199,.049,black,.02);
          }
          if(key==='duster'){
            box(f-.465,.897,s*(w-.006),.105,.279,.033,black,.015);
            box((b+f)/2,.306,s*w,B-.872,.035,.048,bright,.014);
          }
        }
        if(key==='sprinter')box((roofF+roofB)/2,(H+belt)/2,s*highZ,roofF-roofB,H-belt,.078,paint,.036);
        if(!classic&&!van&&!hatch){
          const x=roofB+(key==='fabia'?.32:.156);
          face(paint,point(back,waist),point(roofB,belt,highZ),point(x,belt,highZ),point(back+.182,waist));
        }
        face(paint,point(head,waist),point(hood,waist),point(roofF,belt,highZ));
      }
      if(estate){
        part(coachwork('octavia_pillar'+s),paint);
        const jamb=u=>point(hood-rake*u,waist+(belt-waist+.003)*u+.14*u*(1-u),d+(highZ-d)*u-.031);
        for(let j=0;j<24;j++)rod(jamb(j/24),jamb((j+1)/24),.007,black);
      }else rod(point(hood,waist),point(roofF,belt,highZ),.043,paint);
      if(estate){
        // Mirror base sits on the moving sail panel. Keep the lower return
        // in black plastic and recess the glass into the back of the cap.
        action('Front doors','y',s*1.16,head,0,s*d);
        const cx=head-.149,cy=waist+.077,cz=.927;
        face(black,point(head-.166,waist),point(head-.01,waist),point(head-.181,waist+.124,.815));
        rod(point(head-.062,waist+.018,.831),point(cx,cy-.036,cz),.03,black,16,.044);
        for(const upper of [true,false]){
          surface(upper?paint:black,26,10,(u,v)=>{
            const t=(u-.5)*pi,r=(upper?1:-1)*v*pi/2;
            return point(cx+.079*Math.cos(t)*Math.cos(r)-.015*Math.sin(t),
              cy+(upper?.063:.045)*Math.sin(r),cz+.107*Math.sin(t)*Math.cos(r));
          });
        }
        oval(cx-.01,cy+.005,s*cz,.019,.055,.103,black);
        oval(cx-.022,cy+.006,s*cz,.011,.049,.094,bright);
        surface(bright,14,3,(u,v)=>point(cx+.079*Math.cos(1.115*u)-.015*Math.sin(1.115*u),
          cy-.012+.009*v,cz+.108*Math.sin(1.115*u)));
        joint='';
      }else if(study?.mirror&&!sprinter){
        action('Front doors','y',s*1.16,head,0,s*d);
        study.mirror({key,head,waist,s,w,rod,oval,surface,black,paint,bright});
        joint='';
      }else{
        rod(point(head-.05,waist),point(head-.15,waist+.076,w+.082),.019,black);
        if(profile&&study.wrap&&sprinter)box(head-.148,waist+.115,s*(w+.095),study.coach?.158:.12,study.coach?.354:.288,study.coach?.223:.174,black,.044);
        else oval(head-.148,waist+.083,s*(w+.095),.083,.061,.112,paint);
      }
      if(study?.coach&&hatch){
        box((b+f)/2,waist-.399,s*(w-.006),B-.826,.048,.032,black,.013);
      }
      if(van){
        if(!study?.cargoCut&&!(study?.pressings&&sprinter))box(-.5,waist-.367,s*(w-.001),L*.694,.084,.032,study?.coach&&!sprinter?paint:black,.015);
        if(!study?.pressings)box(-l+.981,waist-.056,s*(w-.029),1.776,.035,.044,steel,.014);
      }
      if(estate){
        // Taper the rail into its two feet. Keep the upper edge continuous
        // across the pads instead of projecting box corners past the rail.
        const rail=u=>[roofB+.096+u*(roofF-roofB-.145),
          H+.016-.023*(2*u-1)**2-.048*(2*u-1)**14-.023*u**6,s*.595];
        const foot=u=>[rail(u)[0],rail(u)[1]-.019,s*.595];
        for(let j=0;j<36;j++){
          const a=j/36,b=(j+1)/36;
          rod(rail(a),rail(b),.016,bright,14);
          if(j<4||j>=32)rod(foot(a),foot(b),.015,black,12);
        }
      }else if(study?.coach&&suv){
        const at=t=>[roofB+.108+t*(roofF-roofB-.21),H+.009-.036*(2*t-1)**8,s*.658];
        for(let i=0;i<30;i++)rod(at(i/30),at((i+1)/30),.015,bright);
      }else if(suv)rod([roofB+.17,H,s*.595],[roofF-.147,H,s*.595],.018,bright);
      if(classic){
        for(const a of [b,f]){
          const span=classic?.631:.554;
          surface(paint,36,12,(u,v)=>{
            const theta=pi*u;
            const rad=r+.075+.066*Math.sin(v*pi);
            return [a+span*Math.cos(theta),r+rad*Math.sin(theta),s*(w-.346+.351*v)];
          });
          arc(a,r,s*(w-.01),r+.056,.023,classic?bright:black);
        }
        box((b+f)/2,y0+.052,s*(w-.03),B-.71,.07,.207,black,.032);
      }
    }
    if(estate)part(coachwork('octavia_screen'),glass);
    else surface(glass,28,8,(u,v)=>{
      const z=2*u-1;
      return [hood-rake*v+.079*(1-z*z),waist+(belt-waist)*v,z*(d+(highZ-d)*v)];
    });
    if(key==='sprinter')box(roofF,(belt+H)/2,0,.134,H-belt,highZ*2,paint,.065);
    for(const s of sides){
      if(estate){
        // Park both blades against the curved foot of the windscreen.
        const pivot=s>0?.683:-.023;
        // Solve the curved screen section at the height of each wiper.
        const blade=(z,h)=>{
          let t=h/(belt-waist),u=z/d;
          for(let j=0;j<3;j++){
            u=z/(d+(highZ-d)*t);
            t=h/(belt-waist+.012-.009*u**4+.14*(1-t));
          }
          return [hood+.013-rake*t+.079*(1-u*u),waist+h,z];
        };
        action('Wipers','screen',1.24,...blade(pivot,.012));
        rod(blade(pivot,.012),blade(pivot-.345,.039),.007,black);
        for(let i=0;i<12;i++){
          const p=j=>blade(pivot-.052-.572*j/12,.038+.007*Math.sin(pi*j/12));
          rod(p(i),p(i+1),.0055,black);
        }
        joint='';
        continue;
      }
      action('Wipers','x',s*.45,hood,waist,s*d*.46);
      const blade=z=>[hood+.103-rake*.072/(belt-waist)-.079*(z/d)**2,waist+.072,z];
      rod([hood+.094,waist+.008,s*d*.41],blade(s*d*.41-.124),.009,black);
      rod(blade(s*d*.41+.105),blade(s*d*.41-.398),.012,black);
      joint='';
    }
    {
      const span=roofF-roofB;
      if(estate){
        part(coachwork('octavia_roof'),paint);
        for(const s of sides){
          rod([roofB,1.353,s*highZ],[roofF,1.353,s*highZ],.011,black);
        }
      }else{
        surface(paint,28,28,(u,v)=>{
          const z=2*v-1;
          return [roofB+span*u+.078*(2*u-1)*(1-z*z),H-crown*(.59*z**4+.41*(2*u-1)**4),z*(highZ+.033)];
        });
        for(const s of sides){
          rod([roofB,H-.048,s*highZ],[roofF,H-.048,s*highZ],.044,paint);
          rod([roofB+.05,H-.016,s*(highZ-.023)],[roofF-.05,H-.016,s*(highZ-.023)],.009,black);
        }
        for(const x of [roofB,roofF]){
          if(study?.panels)surface(paint,40,14,(u,v)=>{
            const z=2*u-1,a=Math.PI*v;
            return [x+.086*Math.cos(a),H-.092+.072*Math.sin(a)-.034*z**4,highZ*z];
          });
          else box(x,H-.051,0,.176,.085,highZ*2,paint,.042);
        }
      }
      if(estate){
        // Short roof aerial ahead of the spoiler in both Rejha views.
        oval(-1.473,1.456,0,.079,.024,.043,black);
        rod([-1.477,1.464,0],[-1.522,1.505,0],.024,black,10,.009);
      }
      if(type==='hatch'&&!study?.panels)box(roofB+.019,H-.025,0,.25,.051,highZ*2,paint,.025);
      action('Hatch','z',-1.225,estate?roofB+.052:roofB,estate?1.346:H-.067,0);
      const rearPane=(q,v,offset=0)=>[back+lean*v-.043*(1-q*q)-offset,
        waist+(belt-waist)*v,q*(d+v*(highZ-d))];
      if(sprinter&&study?.pressings)study.pressings.rearBlank(surface,paint,rearPane);
      else surface(sprinter?paint:glass,24,12,(u,v)=>rearPane(u*2-1,v));
      if(estate){
        for(const s of sides){
          surface(black,32,3,(u,v)=>rearPane(u*2-1,s<0?.046*v:1-.081*v,.006));
          surface(black,5,16,(u,v)=>rearPane(s*(.828+.058*u),v,.005));
        }
        const trace=material('heated rear glass',0x584535,.46,.22);
        Object.assign(trace,{transparent:true,opacity:.29,depthWrite:false});
        for(let j=0;j<9;j++){
          surface(trace,64,1,(u,t)=>rearPane((u-.5)*1.675,.121+j*.089+.005*(t-.5),.003));
        }
      }
      if(sprinter){
        box(roofB,(belt+H)/2,0,.152,H-belt,highZ*2,paint,.066);
        rod([back-.064,waist-.646,0],[roofB-.071,H-.049,0],.011,black);
        for(const z of sides)for(const y of [.667,1.834])box(back-.117,y,z*(d-.101),.116,.084,.207,steel,.024);
      }
      for(const s of sides){
        if(estate){
          surface(paint,18,8,(u,v)=>[back+lean*u-.102*(1-v),
            waist+(H-.057-waist)*u,s*(d+(highZ-d)*u-.103*(1-v)**2+.021*Math.sin(pi*v))]);
        }else if(profile){
          if(study.wrap){
            surface(paint,18,8,(u,v)=>[back+lean*u-.064+.14*v,waist+(belt-waist)*u,
              s*(d+(highZ-d)*u+.009*Math.sin(pi*v))]);
            surface(paint,12,9,(u,v)=>[back-.058+.125*u,waist-.081*v,s*(d+.014*v)]);
          }
          surface(paint,18,8,(u,v)=>[back+lean*u-.058*(1-v),waist+(belt-waist)*u,
            s*(d+(highZ-d)*u-.071*(1-v)**2)]);
          surface(paint,18,8,(u,v)=>[-l+stern*u,waist-.116*(1-u)**2-.141*(1-v),s*(d-inset(-l+stern*u))]);
        }else rod([back,waist,s*d],[roofB,H-.063,s*highZ],.071,paint);
      }
      if(estate){
        surface(paint,26,24,(u,v)=>{
          const t=2*v-1;
          return [-l+u*stern,.89+.048*u+.018*(1-t*t),t*(.683+.129*u)];
        });
        // Chamfered license recess, pressed lip and lower tailgate shut line.
        const hatch=(u,v)=>{
          const y=.294+(.596+.018*(1-u*u))*v;
          const z=u*(.529+.103*T.MathUtils.smoothstep(y,.524,.65)+.045*T.MathUtils.smoothstep(y,.65,.901));
          const pocket=Math.min(1,Math.max(0,(.614-.219*T.MathUtils.smoothstep(y,.605,.79)-Math.abs(z))/.085))
            *Math.max(0,Math.min(1,(y-.591)/.021,(.783-y)/.024));
          const lip=.015*Math.exp(-(((y-.794)/.014)**2));
          return [-l+.005+.034*(1-v)**3-.016*(1-u*u)+.042*pocket-lip,y,z];
        };
        // The ledge below the shut line belongs to the fixed bumper.
        // Stop the moving lid at the sill and fold the fixed sides round
        // the light housings. They used to cross when the hatch lifted.
        surface(paint,60,36,(u,v)=>hatch(2*u-1,.39+.61*v));
        // Fold a flange from the outer pressing into a recessed liner.
        // Both sides of the lid are visible when the tailgate opens.
        const liner=(u,v)=>{
          const [x,y,z]=hatch(u,.39+.61*v);
          return [-l+.096+.028*(1-u*u),y+.018*(1-2*v),z*.944];
        };
        surface(black,32,14,(u,v)=>liner(2*u-1,v));
        const fold=(u,v,t)=>V(hatch(u,.39+.61*v)).lerp(V(liner(u,v)),t).toArray();
        for(const s of sides){
          surface(paint,18,3,(v,t)=>fold(s,v,t));
          surface(paint,30,3,(u,t)=>fold(2*u-1,s<0?0:1,t));
        }
        const lid=joint;
        joint='';
        surface(paint,50,8,(u,v)=>{
          const t=2*u-1;
          const [x,y,z]=hatch(t,.39);
          return [x-.02*Math.sin(pi*v),y-.086*(1-v),z];
        });
        for(const s of sides){
          // Blend the bumper into the quarter with a tangent return. The
          // two strips share a section at the base of the hatch.
          const wrap=(u,y,z)=>{
            const bend=Math.max(0,(u-.53)/.47);
            const x=-l+.33;
            const width=shoulder(x,y);
            return [.33*bend**3,z+s*((width-Math.abs(z))*(u+.47*(bend**2-bend**3)))];
          };
          surface(paint,48,12,(u,v)=>{
            const [x,y,z]=hatch(s,.39+.211*v);
            const [dx,wz]=wrap(u,y,z);
            return [x+dx-.018*u*v,y-.012*u*(1-v)+.008*v,wz];
          });
          surface(paint,48,8,(u,v)=>{
            const [x,y,z]=hatch(s,.39);
            const [dx,wz]=wrap(u,y-.086*(1-v),z);
            return [x+dx-.02*Math.sin(pi*v),y-.012*u-.086*(1-v),wz];
          });
          // Carry the same section through the painted apron and valance.
          // Parameter zero is the centre, one the join to the side panel.
          const apron=(u,v,lift=0)=>{
            const bend=Math.max(0,(u-.5)*2);
            const [x,y,z]=hatch(s*Math.min(1,2*u),.39);
            const h=y-.086-.012*bend;
            const level=.212+v*(h-.212);
            const [dx,wz]=wrap(bend,level,z);
            const swell=.036*Math.sin(pi*v)+.016*(1-v);
            return [x+dx-(swell+lift)*(1-bend**4),level,wz+s*lift*bend**4];
          };
          // Rejha 02, Erben C and the diesel flank. The black insert
          // slopes down to meet the painted corner before the wheel.
          const insert=u=>.316*(1-T.MathUtils.smoothstep(u,.551,.714));
          surface(paint,112,15,(u,v)=>apron(u,insert(u)+(1-insert(u))*v));
          surface(black,80,6,(u,v)=>{
            const t=.714*u;
            return apron(t,insert(t)*v,.005*(1-v)*(1-u**10));
          });
          // The reflector widens towards the outboard end and sweeps up
          // into the paint. Taper the inboard point below the lid.
          surface(red,52,6,(u,v)=>apron(.401+.031*v+(.479-.043*v)*u,
            .641+.042*u**5+(.134+.069*u)*v,.006+.005*Math.sin(pi*v)));
          surface(black,16,6,(u,v)=>[-l+.037+.09*u,.635+.26*v,s*(.626+.053*v)]);
          // Carry the painted shoulder round the exact upper rim, including
          // the narrow strip between the inboard optic and the moving lid.
          surface(paint,54,8,(u,v)=>{
            const t=Math.max(0,(54*u-6)/48);
            const [x,y,z]=rearLens(s,t,1,.005);
            const lead=Math.max(0,1-9*u);
            return [x+.012*lead+.018*v*(1-t),y+(.055-.014*lead)*v,
              z-s*(.039*lead+(.013-.006*t)*v)];
          });
        }
        joint=lid;
        for(const s of sides){
          const seam=v=>hatch(s,.39+.599*v);
          for(let i=0;i<19;i++)rod(seam(i/19),seam((i+1)/19),.004,black,6);
          for(let i=0;i<12;i++)rod(hatch(s*i/12,.39),hatch(s*(i+1)/12,.39),.004,black,6);
        }
        oval(-l-.038,.842,0,.014,.044,.044,bright);
        oval(-l-.049,.842,0,.008,.034,.034,black);
      }else{
        surface(paint,16,18,(u,v)=>{
          const z=v*2-1;
          return [-l+u*stern,waist-.116*(1-u)**3+.032*(1-z*z),z*(d-inset(-l+u*stern))];
        });
        if(profile&&study.tailgate){
          const fixed=draw=>{
            const previous=joint;
            joint='';
            try{draw()}finally{joint=previous}
          };
          study.tailgate({surface,paint,l,d,waist,y0,key,black,bright,material,fixed,rod,oval,panels:study.panels});
        }
        else box(-l+.055,(waist+y0-.116)/2,0,.123,waist-y0-.116,2*d-.164,paint,.06);
      }
      if(!classic){
        if(estate){
          box(-l+.022,.694,0,.015,.114,.533,black,.006);
          estatePlate(-1);
        }else if(!study?.bare){
          box(-l-.014,waist-.229,0,.024,.148,.594,black,.011);
          box(-l-.031,waist-.226,0,.017,.111,.519,canvas);
        }
        if(estate){
          const blade=q=>rearPane(q,.088+.014*q,.018);
          rod(rearPane(0,.037,.009),rearPane(0,.037,.044),.024,black,16);
          rod(rearPane(0,.037,.036),rearPane(.342,.096,.027),.013,black,10,.009);
          for(let j=0;j<14;j++)rod(blade(.045+j*.042),blade(.045+(j+1)*.042),.008,black);
        }else if(!sprinter){
          box(back-.049,waist+.027,0,.046,.033,.079,black);
          rod([back-.061,waist+.034,0],[back-.043,waist+.058,.477],.012,black);
        }
        box(roofB-.082,H-.076,0,.027,.037,.354,red);
      }
      joint='';
    }
    action('Bonnet','z',.93,hood,waist,0);
    if(key==='octavia')part(coachwork('octavia_bonnet'),paint);
    else surface(paint,26,36,(u,v)=>{
      const x=hood+(l-hood)*u,z=v*2-1;
      const ridge=Math.exp(-620*(Math.abs(z)-.62-.14*u)**2);
      return [x,waist-.116*u**3+(1-z*z)*(classic?.117:.042)*(1-u*.68)+.011*ridge,z*(d-inset(x))];
    });
    joint='';
    box(f,waist-.281,0,.69,.313,W-.838,black,.069);
    box(f,waist-.141,0,.453,.088,.49,steel,.031);
    if(profile){
      study.ends({coach:study.coach,bare:study.bare,wrap:study.wrap,focus:study.focus,key,l,w,y0,waist,d,paint,steel,black,bright,red,canvas,lamp,orange,material,surface,rod,oval,box});
    }else if(key==='octavia'){
      part(coachwork('octavia_fascia'),paint);
      glass.opacity=.57;
    }else box(l-.063,(waist+y0-.114)/2,0,.12,waist-y0-.114,2*d-.165,paint,.059);
    const gh=classic?.437:van?.268:suv?.214:.157;
    const gw=classic?.466:key==='duster'?W*.517:van?.881:W*.41;
    if(estate){
      // The grille steps down below the badge, then fans outward at each end.
      const grille=(u,v,t=0)=>[l+.009+t-.018*u*u,
        .622+v*(.18-.047*Math.exp(-54*u*u))+.012*u*u,
        u*(.296+.078*v+.019*Math.sin(pi*v))];
      surface(black,54,10,(u,v)=>grille(2*u-1,v));
      for(let i=-9;i<=9;i++){
        const z=i/10;
        surface(steel,6,8,(u,v)=>grille(z+.026*(2*u-1),.04+.916*v,.005+.008*Math.sin(pi*u)));
      }
      for(const s of sides){
        const edge=(u,v)=>grille(s*u,v,.013);
        for(let j=0;j<32;j++){
          for(const y of [0,1])rod(edge(j/32,y),edge((j+1)/32,y),.008,bright,6);
          rod(edge(1,j/32),edge(1,(j+1)/32),.009,bright,6);
        }
      }
      oval(l+.016,.8,0,.019,.048,.048,bright);
      oval(l+.031,.8,0,.012,.038,.038,black);
    }else if(!profile){
      box(l+.003,waist-.132-gh/2,0,.018,gh,gw,black);
      for(let j=-6;j<=6;j++){
        if(['t5','tudor','sk1200','sprinter','duster'].includes(key))box(l+.016,waist-.13-gh*(j+6)/12,0,.018,.006,gw,steel);
        else box(l+.016,waist-.132-gh/2,gw*j/13,.016,gh,.009,bright);
      }
    }
    if(!profile&&!classic&&!tour){
      if(!estate)for(const s of sides){
        rod([l+.011,waist-.137,s*gw*.49],[l+.011,waist-.131-gh,s*gw*.413],.013,bright);
        rod([l+.011,waist-.131-gh,s*gw*.413],[l+.011,waist-.131-gh,0],.013,bright);
        box(l-.091,waist-.385,s*(w-.258),.26,.129,.402,paint,.064);
        box(l-.079,waist-.37,s*(w-.239),.259,.084,.266,black,.037);
      }
      const intake=estate?.856:suv?1.03:.742;
      if(key==='duster')for(let i=-3;i<=3;i++){
        box(l+.027,waist-.233,i*.114,.036,.106,.091,steel,.017);
        box(l+.049,waist-.233,i*.114,.014,.079,.067,black,.006);
      }
      if(van){
        box(l+.004,.443,0,.123,.226,W-.191,black,.061);
      }
      if(estate){
        surface(black,52,8,(u,v)=>[l+.016,.221+.21*v,(2*u-1)*(.419+.044*v)]);
        for(let i=0;i<4;i++){
          const y=.242+i*.051;
          surface(steel,32,2,(u,v)=>[l+.023,y+.006*v,(2*u-1)*(.411+.011*i)]);
        }
      }else{
        box(l+.009,.397,0,.042,.168,intake,black,.019);
        for(let i=-1;i<=1;i++)box(l+.035,.391+i*.043,0,.012,.009,intake*.946,steel);
      }
      if(!estate)box(l+.021,waist-.136,0,.018,.012,gw,bright);
      if(!estate)oval(l+.043,waist-.138,0,.018,.041,.041,bright);
      if(suv)box(l+.009,.26,0,.073,.089,.912,steel,.032);
      for(const s of sides){
        box(-l+.021,.386,s*w*.688,.066,.04,.186,red,.019);
        if(van&&s===1)rod([-l-.023,.314,0],[-l-.023,waist-.087,0],.009,black);
      }
    }
    if(estate){
      box(-.682,.445,0,.461,.148,1.238,seat,.061);
      box(-.914,.689,0,.137,.524,1.241,seat,.053);
      for(const s of sides){
        box(-.918,1.024,s*.433,.114,.171,.237,seat,.049);
        chair(.179,.454,s*.427,.452);
        for(const t of sides)box(.18,.505,s*.427+t*.197,.422,.097,.079,seat,.039);
      }
    }else for(const x of [head-.668,tail+.186])for(const s of sides)chair(x,y0+.296,s*Math.min(w*.49,w-.462),.394);
    steering(head-.231,waist-.037,-w*.49);
    if(estate){
      for(const s of sides){
        // Metal return behind each headlight, under the bonnet shut line.
        surface(paint,36,8,(u,v)=>{
          const x=l-.522*u,y=.938-.116*(1-u)**2;
          return [x,y-.006-.116*v,s*((d-inset(x))*(1-v)+shoulder(x,y-.122)*v-.003)];
        });
        // Under the bonnet the side return meets the rolled tip.
        surface(paint,24,8,(u,v)=>[l-.103*u,.784+.039*v,s*(.811+.031*u)]);
        surface(paint,20,9,(u,v)=>[l-.095*u,.571+.092*v,s*(.394+.42*u)]);
      }
      box(hood-.192,.818,-.443,.239,.164,.415,black,.076);
      box(hood-.249,.798,0,.157,.26,.325,steel,.048);
      box(hood-.332,.779,0,.014,.133,.237,black,.006);
      for(const z of [-.076,0,.076])rod([hood-.291,.645,z],[hood-.34,.645,z],.024,bright);
    }
    box(hood-.115,waist-.117,0,.23,.21,W-.269,black,.054);
  }
  if(!profile&&key!=='golf'&&!cart&&!bike&&!tractor&&!tour){
    for(const s of sides){
      const y=bus?.761:truck?.784:key==='sprinter'?.944:H*(van?.448:.472);
      if(!trailer){
        if(truck&&key!=='tgs'){
          box(l-.177,1.134,s*1.065,.072,.06,.057,orange,.017);
        }else if(classic||tour){
          rod([l-.176,y,s*w*.653],[l+.021,y,s*w*.653],.131,tour?gold:bright);
          oval(l+.026,y,s*w*.653,.038,.115,.115,lamp);
        }else{
          const x=l-.008;
          if(key==='octavia'){
            const lens=material('headlamp glass',0xe4eded,.076,.05);
            Object.assign(lens,{opacity:.18,transparent:true,depthWrite:false});
            const optic=(u,v,t=0)=>[l+.023-.016*u*u+t,.633+.044*u+v*(.146-.009*u),s*(.349+.414*u+.063*v)];
            surface(black,24,7,optic);
            // Small flush washer caps below the main lenses.
            const washer=(u,v)=>[l+.025,.523+.058*v,s*(.521+.119*u+.014*v)];
            for(const t of [0,1]){
              rod(washer(t,0),washer(t,1),.002,steel);
              rod(washer(0,t),washer(1,t),.002,steel);
            }
            for(const q of [0,1])for(let j=0;j<20;j++){
              rod(optic(j/20,q,.008),optic((j+1)/20,q,.008),.006,black);
              rod(optic(q,j/20,.008),optic(q,(j+1)/20,.008),.005,black);
            }
            for(const [center,width] of [[.301,.207],[.741,.194]]){
              const bowl=(u,v)=>{
                const r=2*u-1,h=2*v-1;
                const sweep=.072*(1-h*h);
                return optic(center+width*r*(1-.17*h*h)+sweep,.49+.412*h,
                  .004+.019*(r*r+h*h)*.5+.002*Math.sin(44*r));
              };
              surface(bright,32,12,bowl);
              for(const q of [0,1])for(let j=0;j<12;j++){
                rod(bowl(j/12,q),bowl((j+1)/12,q),.003,steel,6);
                rod(bowl(q,j/12),bowl(q,(j+1)/12),.003,steel,6);
              }
              surface(lamp,12,4,(u,v)=>optic(center+.053+.116*(u-.5),.483+.114*(v-.5),.023));
            }
            surface(lens,24,9,(u,v)=>optic(u,v,.033+.005*Math.sin(pi*v)));
            // Keep the projector upright within the sloping cover.
            // Erben A shows a narrow bright rim and a dark convex centre.
            const lensEdge=(t,r,depth)=>{
              const v=.547+.379*r*Math.sin(t);
              return optic(.738+.087*r*Math.cos(t)-.16*(v-.547),v,depth);
            };
            surface(black,44,4,(u,v)=>lensEdge(2*pi*u,.66+.52*v,.025));
            surface(bright,44,6,(u,v)=>lensEdge(2*pi*u,.69+.128*v,.027+.004*Math.sin(pi*v)));
            surface(lamp,44,12,(u,v)=>lensEdge(2*pi*u,.696*v,.026+.01*(1-v*v)));
            // Unsplit pre-facelift lamp and swept lower surround.
            // The aperture follows the pressed lip under the plate.
            const fog=(u,v,t)=>[l+.018+t,.222+v*.209,s*(.393+.057*v+u*(.357+.005*v)-.046*u**5*(1-v)**6)];
            surface(black,32,12,(u,v)=>fog(u,v,0));
            surface(steel,24,8,(u,v)=>fog(.078+.828*u,.135+.748*v,.009));
            surface(black,24,8,(u,v)=>fog(.099+.786*u,.154+.678*v,.014));
            const reflector=(u,v,t)=>{
              const a=2*pi*u;
              return [l+.032+t,.328+.066*v*Math.sin(a),s*(.695+.055*v*Math.cos(a))];
            };
            surface(steel,40,8,(u,v)=>reflector(u,v,.011*v*v));
            for(let i=0;i<12;i++){
              surface(bright,5,3,(u,v)=>reflector((i+.7*u)/12,.51+.42*v,.006+.011*v));
            }
            surface(lamp,32,5,(u,v)=>reflector(u,v*.31,.015));
            surface(lens,40,8,(u,v)=>reflector(u,v,.022-.007*v*v));
            for(let j=0;j<36;j++)rod(reflector(j/36,1,.012),reflector((j+1)/36,1,.012),.006,steel,6);
          }else if(!truck&&!bus){
            const rise=key==='fabia'?.076:key==='octavia'?.033:.048;
            const tall=van?.108:type==='suv'?.083:.062;
            const point=(u,v)=>[l+.021-.016*u,y+rise*u+tall*v*(1-.26*u),s*w*(.431+.409*u)];
            surface(lamp,10,3,(u,v)=>point(u,2*v-1));
            for(const j of sides){
              rod(point(0,j),point(1,j),.009,black);
              oval(l+.032,y+.024,s*w*.625+j*.068,.013,tall*.632,.054,bright);
            }
            rod(point(1,-1),point(1,1),.009,black);
            rod(point(0,-1),point(0,1),.009,black);
            box(l-.014,.324,s*w*.614,.112,.104,.279,steel,.042);
            oval(l+.046,.327,s*w*.624,.012,.044,.054,lamp);
          }
          if(truck||bus){
          box(x,y,s*w*.666,.109,bus?.19:.131,W*.208,black,.044);
          box(x+.044,y,s*w*.666,.038,bus?.148:.106,W*.181,lamp,.018);
          for(const j of [-1,1])oval(x+.067,y,s*w*.666+j*.061,.01,.043,.044,bright);
          }
        }
        if(key!=='octavia')box(l+.017,y,s*w*.855,.03,.088,.05,orange);
      }
      const [lampW,lampH,lampY]=({
        fabia:[.193,.261,.812],octavia:[.348,.177,.851],
        duster:[.223,.24,.887],kodiaq:[.452,.128,.929],sprinter:[.145,.464,.919],t5:[.193,.302,.887]
      })[key]??[.205,bus?.415:.16,y];
      const lampZ=w-.125-lampW/2;
      if(key==='octavia'){
        // LS-OCTAVIA-REJHA-02 and LS-PH-OCTAVIA-2. The clear optic
        // reaches the outer bend. A single shell follows the return to
        // the shoulder with a rising upper edge and a raked leading tip.
        const ruby=material('rear reflector ribs',0x790817,.22,.21);
        const clear=material('reversing optic',0xb7bcbf,.18,.47);
        const lens=(u,v,h)=>rearLens(s,u,v,h);
        surface(red,48,14,(u,v)=>lens(u,v,.009));
        for(const q of [0,1]){
          surface(ruby,48,4,(u,t)=>lens(u,q,.009-.084*t));
          surface(ruby,14,4,(v,t)=>lens(q,v,.009-.067*t));
        }
        // Moulded C guides and a recessed array of sloped reflector
        // facets. Keep the reversing optic separate from the headlights.
        for(const [low,high] of [[.069,.148],[.822,.937]]){
          surface(ruby,36,3,(u,v)=>lens(.018+.798*u,low+(high-low)*v,.011));
        }
        for(const v of [.176,.783]){
          surface(red,24,4,(u,t)=>lens(.035+.542*u,v+.052*t,.013+.006*Math.sin(pi*t)));
        }
        surface(ruby,18,4,(u,v)=>lens(.376+.151*u,.145+.69*v,.012));
        surface(steel,22,6,(u,v)=>lens(.014+.348*u,.25+.477*v,.012));
        surface(clear,22,6,(u,v)=>lens(.021+.322*u,.273+.424*v,.014));
        for(let i=0;i<9;i++)for(let j=0;j<3;j++){
          const corner=(u,v)=>lens(.025+.035*(i+u),.282+.136*(j+v),
            .015+.004*(i%2?u:1-u)+.002*v);
          face((i+j)%3===0?bright:clear,corner(0,0),corner(0,1),corner(1,1),corner(1,0));
        }
        // The return has a dark lower chamber and a bright, stepped
        // upper reflector. Round the guides around the reversing bowl.
        const prism=material('ruby prisms',0xc21b26,.16,.31);
        const garnet=material('tail lamp backing',0x520813,.231,.24);
        const glint=material('tail lamp guide',0xea3843,.138,.27);
        surface(garnet,36,8,(u,v)=>lens(.368+.586*u,.127+.57*v,.013));
        for(let i=0;i<13;i++){
          surface(i%3?ruby:prism,6,8,(u,v)=>lens(.514+.034*(i+u),.179+.453*v,
            .014+.0028*Math.sin(pi*u)+.0015*Math.cos(8*pi*v)));
        }
        surface(prism,42,6,(u,v)=>lens(.021+.934*u,.675+.229*v,.016+.003*Math.sin(pi*v)));
        for(const [a,b] of [[.352,.275],[.51,.107]]){
          const hi=.913-.04*a;
          for(const v of [b,hi]){
            surface(glint,28,5,(u,t)=>lens(.016+(a-.016)*u,v+.041*t,.018+.004*Math.sin(pi*t)));
          }
          surface(glint,5,12,(u,v)=>lens(a-.026+.026*u,b+(hi+.041-b)*v,.018+.004*Math.sin(pi*u)));
        }
        // A continuous bed of fine paired prisms. The earlier two rows
        // of different metals produced a dark stripe across the clear lens.
        const crystal=material('clear lens flutes',0xe2e3de,.236,.214);
        for(let i=0;i<19;i++){
          surface(crystal,6,25,(u,v)=>{
            const facet=1-Math.abs(2*u-1);
            const cut=1-Math.abs(2*((v*6+i*.5)%1)-1);
            return lens(.021+.322*(i+u)/19,.278+.412*v,
              .021+.0027*facet+.0019*cut+.0012*Math.sin(pi*v));
          });
        }
        for(const q of [0,1]){
          surface(black,48,2,(u,v)=>lens(u,q+.014*(2*q-1)*v,.009));
          surface(black,14,2,(u,v)=>lens(q-.006*(2*q-1)*v,u,.012));
        }
        if(s>0){
          box(l+.026,.511,0,.023,.173,.54,black,.01);
          estatePlate(1);
        }
        continue;
      }
      box(-l+.011,lampY,s*lampZ,.093,lampH,lampW,red,.032);
      box(-l-.039,lampY+.009,s*lampZ,.014,.034,lampW*.83,classic?orange:lamp);
      for(const j of [-1,1])box(-l-.039,lampY+lampH*.278*j,s*lampZ,.009,.012,lampW*.81,red);
      const by=truck||bus?.523:trailer?.571:van&&s===1?.443:.291;
      box(s*(l-.045),by,0,.158,.17,W-.165,classic||tour?bright:black,.064);
      if(s===-1&&!classic&&!tour&&!truck&&!bus&&!trailer)continue;
      box(s*(l+(van?.074:.042)),by+.04,0,.014,.108,.495,canvas);
      for(let i=-3;i<=3;i++)box(s*(l+(van?.083:.051)),by+.04,i*.057,.005,.057,.026,black);
    }
  }
  for(const [name,materials] of batches)for(const [m,parts] of materials){
    const mesh=new T.Mesh(mergeGeometries(parts),m);
    mesh.castShadow=mesh.receiveShadow=true;
    if(name)mesh.userData.joint=name;
    root.add(mesh);
  }
  return root;
}
