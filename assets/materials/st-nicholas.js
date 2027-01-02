import {fields} from './church-panels.js';
import * as T from 'three';
import {span} from './catalog.js';
import {stNicholasFrame} from '../architecture/mikulas-frame.js';

// The inner floor is made up of individual flush blocks. Resolve the checker
// within each of the ten repeats in the local frame of the hall.
function aisleStone(x,z){
  if(Math.abs(z)>.77)return 0xb7a998;
  if(Math.abs(z)>.59||x< -10.93&&x> -11.11)return 0xb7663f;
  const u=(x+10.93)%1.56-.78;
  if(x>=-10.93&&x<4.67&&Math.abs(u)<.2&&Math.abs(z)<.2&&
      (Math.abs(u)<1/15)===(Math.abs(z)<1/15))return 0x33363a;
  return 0xb49a82;
}

// H07 and H09. Assign finishes while semantic part names and the dimensions
// of each course are still available. Preserve all vertices and winding.
export function stNicholasSurfaces(batch){
  let part;
  const {toLocal}=stNicholasFrame;
  return {...batch,part(id){part=id;batch.part(id)},quad(key,colour,A,B,C,D,...rest){
    const y=(A[1]+B[1]+C[1]+D[1])/4;
    const rise=Math.max(A[1],B[1],C[1],D[1])-Math.min(A[1],B[1],C[1],D[1]);
    let picture=false;
    // D12 and D17. Map only the flat arched fields inside the gold borders.
    const south=part.endsWith('.transfiguration');
    if(key==='boards'&&(south||part.endsWith('.joseph'))){
      const z=south?4.32:-4.32;
      const points=[A,B,C,D].map(p=>toLocal(...p));
      if(points.every(([x])=>Math.abs(x-3.351)<.0001)){
        picture=true;key=south?'southPainting':'josephPainting';
        colour=0xffffff;
        const {size:[width,height],rects:[[l,r,top,bottom]]}=fields[key];
        rest[2]=points.map(([,h,u])=>{
          const t=(u-z)/1.02+.5,v=(h-1.98)/1.87;
          return [(l+(r-l)*t)/width,(height-bottom+(bottom-top)*v)/height];
        }).map(([u,v])=>[u*span/1000,v*span/1000]);
      }
    }
    if(picture)return batch.quad(key,colour,A,B,C,D,...rest);
    if(key==='clay'){
      colour=0xffffff;
    }else if(key==='patinatedSheet'&&part.endsWith('.spire')){
      // The top courses carry a darker oxide, with no sharp paint boundary.
      const row=(A[1]+C[1])/2;
      const bloom=.42+.055*Math.cos(A[2]*2+row*.8)+.07*Math.sin(A[0]*2+row*.47);
      const density=Math.max(.12,Math.min(.94,bloom+.027*(row-50)));
      rest[0]=[.912,.918,1,1];
      colour=new T.Color(0x89988a).lerp(new T.Color(0x414943),density).toArray();
    }else if(part.includes('.north.')&&key==='render'&&!part.endsWith('.pediment')){
      // The subdivided wall above the grille has many soffit heights.
      // Interpolate one shade field by world position across every joint.
      rest[0]=[A,B,C,D].map(([x,h,d])=>{
        const [localX,,localZ]=toLocal(x,h,d);
        const under=Math.max(0,Math.min(1,(17+localZ)/3.5))*
          Math.max(0,Math.min(1,(5.8-h)/1.2))*Math.max(0,Math.min(1,3.4-Math.abs(localX-8.5)));
        return .97-.32*under;
      });
      const soffit=part.endsWith('.north.arcade')&&y>=3.93&&y<4.41&&rise<.11;
      colour=soffit?0xd7cab4:0xece4d6;
    }else if(part.endsWith('.north.arcade')||part.endsWith('.north.gate')){
      if(key==='bandStone'||key==='shaftLime'){
        const round=key==='shaftLime';
        key=part.endsWith('.north.arcade')?'pierLime':'carvedStone';
        // Sample every corner in the same frame. Per-quad dirt made
        // adjacent facets read as conspicuous stripes on a round shaft.
        colour=key==='pierLime'?0xd8ccb8:0xc2ad8a;
        if(round){
          // Arc length on the four tapered shafts, with a continuous UV
          // across the wrap. The frame is still in rotated site metres.
          const local=p=>{
            const [x,h,z]=toLocal(...p);
            return [x-8.5,h,z+16.32];
          };
          const [u]=local(A);
          const centre=Math.sign(u)*(Math.abs(u)>2.365?2.69:2.04);
          const angles=[A,B,C,D].map(p=>{
            const [x,h,z]=local(p);
            return [Math.atan2(z,x-centre)/(2*Math.PI),h];
          });
          const start=angles[0][0];
          rest[2]=angles.map(([a,h])=>[(a+Math.round(start-a)+centre*.44)*span/1000,
            (h/1.93+centre*.73)*span/1000]);
        }
        rest[0]=[A,B,C,D].map(([x,h,z])=>{
          const damp=(.42+.14*Math.sin(11*z+20*x))*Math.exp(-2.95*Math.max(0,h-.4));
          return .87-damp+.076*Math.sin(2.74*x+3*z)+.043*Math.cos(6*z+x+1.5*h);
        });
      }else if(key==='render'&&y<4.6)colour=0xd1bd9c;
      else if(key==='metal')colour=rise>0&&rise<1.25?0x998f7b:0x392f2a;
    }else if(part.endsWith('.north.pediment')&&key==='render'){
      const v1=new T.Vector3().fromArray(B).sub(new T.Vector3().fromArray(A));
      const v2=new T.Vector3().fromArray(D).sub(new T.Vector3().fromArray(A));
      if(Math.abs(v1.cross(v2).normalize().y)>.18)colour=0x908878;
    }else if(part.endsWith('.porch')&&key==='dressedCourse'){
      key='sandstone';colour=0xcba985;
    }else if(key==='glass'&&colour===0x61727a){
      key='leadedLight';colour=0x90bddd;
    }else if(part.endsWith('.pavement')){
      const [x,,z]=toLocal((A[0]+C[0])/2,y,(A[2]+C[2])/2);
      key=Math.abs(z)<.77?'honed':'limestoneFlags';
      colour=aisleStone(x,z);
    }else if(part.endsWith('.sanctuary')){
      if(key==='riser')return batch.quad(key,colour,A,B,C,D,...rest);
      key=y<.7?(rise>.06?'riser':'limestoneFlags'):'carvedStone';
      colour=y<.7?0xb7afa7:rise<.06?0xb9a58b:0xe5dbc7;
    }else if(/\.(high\.altar|south\.retable|pulpit|joseph|transfiguration)$/.test(part)){
      if(key==='boards'){
        // Gilded fillets alternate with dark painted wood on the reredos.
        if(rise>.001&&rise<.132&&y>1.22){
          key='burnishedSheet';colour=0xd3a665;
        }else{
          if(y<1.98||south||part.endsWith('.pulpit')){
            key='marbledWood';colour=0xffffff;
          }else{
            key='varnishedWood';colour=0x4a3930;
          }
        }
      }else if(key==='bandStone'||colour===0x70432a){
        key='burnishedSheet';colour=y>5?0xd1ac71:0xd79e47;
      }else if(key==='carvedStone'){
        const base=0.5+0.5*Math.sin(A[2]*4.8);
        colour=new T.Color(0xa67945).lerp(new T.Color(0xe2cca8),base).toArray();
      }
    }else if(part.endsWith('.calvary')){
      // The beam, cross and separate carved parts have Blender region IDs.
      if(key==='boards')colour=0x39241e;
    }else if(key==='boards'&&/\.(pews|chairs|stalls)$/.test(part)){
      key=part.endsWith('.pews')?'pewWood':'varnishedWood';
      colour=rise<.12&&y>1?0x935a3a:0x885031;
    }else if(part.includes('.vault.')&&key==='render'){
      colour=0xc9b59f;
    }else if(part.includes('.pier.')){
      key='carvedStone';
      colour=0xc4b5a6;
    }
    batch.quad(key,colour,A,B,C,D,...rest);
  }};
}

// The paintings themselves are flat artwork. UV islands sample only these
// twelve fields of Scotch Mist's Kosice 24 (KE-WM-53025457, CC BY-SA 4.0).
