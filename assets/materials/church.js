// Surface recipes for the three detailed studies. Positions stay in metres.
// Reuse the town tiles, including their physical repeats and tangent direction.
import * as T from 'three';
import {stNicholasFrame} from '../architecture/mikulas-frame.js';
import {calvaryBody,drapery,medallionGroup,stoneFigure} from '../architecture/church-carving.js';
import {makeTile} from './tile.js';
import {surfaceMaps} from './mesh.js';
import {span} from './catalog.js';
import {grain,field,mineralTile} from './mineral-relief.js';
import {civicLibrary,civicTile} from './civic.js';
import {cathedralStone} from './kosice.js';

// LM-153. A woven red field, two guard stripes and a lozenge border.
// One repeat spans the strip. The weave and knots are inferred.
export function runnerTile(n=512){
  const bytes=()=>new Uint8ClampedArray(4*n*n);
  const rgb=bytes(),normal=bytes(),ormh=bytes();
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=(y*n+x)*4,u=(x+.5)/n,v=(y+.5)/n,edge=Math.min(u,1-u);
    const a=Math.abs((v*8)%1-.5),b=Math.abs(edge-.119)*8;
    const noise=grain(x,y)-.5,sheen=9*Math.cos(2*Math.PI*144*v);
    let dye=[145,32,36];
    if(edge<.185)dye=[93,26,27];
    if(Math.abs(edge-.04)<.009||Math.abs(edge-.185)<.006||Math.abs(a+b-.4)<.086)dye=[201,146,83];
    if(a+b<.188)dye=[218,179,119];
    if(Math.abs(Math.abs((u*6)%1-.5)+Math.abs((v*6)%1-.5)-.27)<.034&&edge>.22)dye=[163,53,45];
    rgb.set([...dye.map(c=>c+noise*22+sheen),255],i);
    normal.set([128+noise*28,128+sheen,254,255],i);
    ormh.set([246,241,128+noise*14,255],i);
  }
  return {rgb,normal,ormh,n};
}

// At a grazing angle the folded edge is thinner than a pixel. Retain the
// physical 600 mm spacing and vary the pans, fold and roughness together.
function seamFinish(){
  const n=256,tile=makeTile('seam',{n,wear:.32,seed:195});
  const {rgb,ormh}=tile;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=4*(y*n+x),u=(x+.5)/n,v=(y+.5)/n,d=(u*2+.5)%1-.5;
    const field=226+8*Math.sin(u*6.283)+5*Math.cos(u*56.55+Math.cos(v*6.283));
    const joint=92*Math.exp(-1800*d*d)+26*Math.exp(-320*d*d);
    const glaze=field+.5*(rgb[i]-135)-joint;
    rgb.set([glaze,glaze,glaze,255],i);
    ormh[i+1]=181+19*Math.cos(6.283*u)+36*Math.exp(-300*d*d);
  }
  return surfaceMaps(tile);
}

function parishTones(mesh,key){
  const {position:p,uv,normal,color}=mesh.geometry.attributes;
  const m=mesh.material;
  if(key==='panRoof'){
    // One tangent per hip, including the nearly coincident ridge vertices.
    // Place a fold at each end of the eave and continue it up the slope.
    for(let i=0;i<p.count;i+=4){
      const x=p.getX(i),z=p.getZ(i);
      const dx=p.getX(i+1)-x,dz=p.getZ(i+1)-z,run=Math.hypot(dx,dz);
      const pans=Math.round(run/.6);
      for(let j=i;j<i+4;j++){
        const along=(p.getX(j)-x)*dx+(p.getZ(j)-z)*dz;
        uv.setX(j,.5*pans*along/(run*run));
      }
    }
  }
  if(key==='votivePainting'){
    // LM-153 shows two side paintings and the top panel of the retable.
    // Bound each in metres independently so the gilded surround stays 3D.
    const zones=[[],[],[]];
    for(let i=0;i<p.count;i++)zones[Math.abs(p.getX(i))<1?2:Number(p.getZ(i)<-23)].push(i);
    for(const [j,indices] of zones.entries()){
      const [left,right,top,base]=
        [[53,70,194,225],[107,118,190,205],[169,179,133,147]][j];
      const xs=indices.map(i=>p.getX(i)),ys=indices.map(i=>p.getY(i));
      const l=Math.min(...xs),r=Math.max(...xs),b=Math.min(...ys),t=Math.max(...ys);
      if(!(r>l&&t>b))throw Error('Missing votive panel');
      for(const i of indices){
        uv.setXY(i,(left+(right-left)*(p.getX(i)-l)/(r-l))/322.5,
          1-(base-(base-top)*(p.getY(i)-b)/(t-b))/430);
        color.setXYZ(i,1,1,1);
      }
    }
    m.roughness=.67;
  }
  if(key==='glass'&&mesh.name.includes('outer leaf')){
    m.opacity=.946;
    m.transparent=true;
    m.roughness=.34;
    m.emissive.setScalar(.005);
  }
  if(key==='glass'&&mesh.name.includes('side entrance')){
    m.roughness=.16;
    m.metalness=.27;
    m.emissive.setRGB(.017,.02,.023);
    for(let i=0;i<p.count;i++){
      const y=p.getY(i),upper=y>2.8;
      const t=Math.max(0,Math.min(1,upper?(y-3)/3.26:(y-.77)/1.65));
      const f=upper?.67:1;
      color.setXYZ(i,f*(.044+.103*t),f*(.051+.128*t),f*(.058+.15*t));
    }
  }
  if(key==='glass'&&mesh.name.includes('inner leaves')){
    m.opacity=.51;
    m.transparent=true;
    m.roughness=.19;
    m.metalness=.035;
    m.emissive.setScalar(.007);
  }
  if(key==='polychrome'){
    // Thin warm ground visible through the paint on the two wall carvings.
    m.roughness=.75;
    m.normalScale.setScalar(.1);
    for(let i=0;i<p.count;i++){
      const variation=.76+.067*Math.cos(p.getY(i)*23)+.22*Math.abs(normal.getY(i));
      color.setXYZ(i,color.getX(i)*variation+.024,color.getY(i)*variation+.016,
        color.getZ(i)*variation+.013);
    }
  }
  if(key==='opal'){
    // Opaque cream diffuser, switched off, under the gallery.
    m.roughness=.42;
    m.emissive.setRGB(.047,.031,.023);
  }
  if(key==='gilt'){
    m.roughness=.62;
    m.metalness=.52;
  }
  if(key==='wall'){
    // Mellow the lime render on the tight curvature of the vestibule.
    m.normalScale.multiplyScalar(.48);
    for(let i=0;i<p.count;i++){
      uv.setXY(i,uv.getX(i)*.68,uv.getY(i)*.68);
      if(mesh.name.includes('side entrance')){
        const damp=Math.max(0,Math.min(.36,(.47-p.getY(i))*.68));
        color.setXYZ(i,color.getX(i)*(1-damp),color.getY(i)*(1-damp),color.getZ(i)*(1-damp));
      }
    }
  }
  if(key==='oak'||key==='wood'){
    // Long grain rises on stiles and runs along the rail on crosspieces.
    for(let start=0;start<p.count;start+=4){
      let rise=0,width=0;
      for(let i=start+1;i<start+4;i++){
        rise=Math.max(rise,Math.abs(p.getY(i)-p.getY(start)));
        width=Math.max(width,Math.hypot(p.getX(i)-p.getX(start),p.getZ(i)-p.getZ(start)));
      }
      const variant=1+.11*Math.sin(start*32.42);
      for(let i=start;i<start+4;i++){
        if(rise>width)uv.setXY(i,uv.getY(i),-uv.getX(i));
        const pew=p.getZ(i)<-3&&p.getZ(i)>-19&&p.getY(i)<1.5;
        // A paler worn edge and a richer, less reflective end post.
        const f=variant*(pew?1.32+.16*Math.cos(3.17*p.getZ(i))-.12*Math.abs(normal.getY(i)):1.18);
        const lift=pew?Math.max(0,.4-color.getX(i))*.45:0;
        color.setXYZ(i,color.getX(i)*f*(pew?.89:1)+lift,color.getY(i)*f+.38*lift,
          color.getZ(i)*f*(pew?1.23:1)+.14*lift);
      }
    }
  }
}

// Painted marble on the retables, legible under both a warm lamp and cool
// daylight. All three properties follow the same warped, periodic field.
export function scagliola(n=512){
  const tile=makeTile('smooth',{n,seed:114});
  const {rgb,ormh}=tile;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x/n,v=y/n,i=4*(y*n+x);
    const cloud=field(u,v,7,9)+.6*field(u,v,13,20)+.3*field(u,v,40,37);
    const vein=field(u+.11*cloud,v,6,6)+.11*field(v,u,57,47);
    const calcite=Math.exp(-Math.abs(vein)*53);
    const t=cloud*45+calcite*83+grain(x,y)*7;
    rgb.set([42+t,76+t,69+t*.86,255],i);
    ormh[i+1]=177+37*cloud-39*calcite;
  }
  return tile;
}

// Small interlocking tiles in half bond. Each course has a lip, dark return
// and worn shoulder. The fired tone changes over groups of tiles.
export function firedClay(n=512){
  const tile=makeTile('smooth',{n,seed:249});
  const {rgb,normal,ormh}=tile;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=(y*n+x)*4,u=(x+.5)/n,v=(y+.5)/n;
    const row=Math.floor(12*v),a=u*14+.5*(row%2),j=Math.floor(a);
    const t=a-j,b=v*12-row,k=Math.min(t,1-t);
    const lip=b-.143*(2*t-1)**2;
    const r=(lip+1)%1,edge=Math.min(1-r,r);
    const irregular=grain(j%14,row)-.5,stain=field(u,v,6,4);
    const clay=1+irregular*.17+.25*stain+(grain(x,y)-.5)*.15;
    const relief=clay*(edge<.06?.46:r>.83?.74:k<.044?.68:r<.156?1.12:1);
    rgb.set([134*relief,(66+19*irregular)*relief,(51+11*irregular)*relief,255],i);
    normal.set([128+24*(2*t-1)+(k<.045?(t>.5?38:-38):0),r<.13?61:r>.87?167:135,243,255],i);
    ormh.set([edge<.06?142:246,195+39*irregular,Math.round(177-69*r),255],i);
  }
  return tile;
}

function wornMasonry(mesh){
  const {position:p,color:t}=mesh.geometry.attributes;
  const c=new T.Color();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const stain=.16*field(x/8,z/8,6,5)+.17*field(x/17,z/17,4,4);
    // Splashback at grade and mineral variation between the dressed blocks.
    const damp=Math.exp(-Math.max(0,y-.14)*3);
    c.fromBufferAttribute(t,i).multiplyScalar(1+stain-(.33+stain)*damp);
    t.setXYZ(i,Math.min(1,c.r),Math.min(1,c.g),Math.min(1,c.b));
  }
}

// The village painter originally compensates for darker texture maps. Remove
// this boost before adding measured-scale variation to its actual pigments.
const gain={wall:3.35,stone:1.62,metal:2.05,wood:1.25,oak:1.65};
const timber={wear:.16,contrast:.77,roughness:.65,bump:.42};
const byName={
  standing:['standing'],clay:['clay'],skim:['skim'],joinery:['joinery',timber],
  lampCase:['enamel',{roughness:.57,metalness:.25,contrast:.14,bump:.1}],
  polychrome:['skim',{roughness:.55,bump:.18,contrast:.14}],
  hipCap:['enamel',{roughness:.68,metalness:.32,contrast:.26}],
  wall:['limewash',{contrast:.22,wear:.2,bump:.19}],
  stone:['ashlar',{contrast:.59,bump:.54}],wood:['joinery',timber],oak:['joinery',timber],
  marble:['flags',{roughness:.63}],boards:['joinery',timber],
  gilt:['enamel',{roughness:.49,metalness:.62,contrast:.35}],
  wroughtIron:['enamel',{roughness:.61,metalness:.41,contrast:.22,bump:.14}],
  riser:['skim',{roughness:.74,contrast:.23,wear:.07,bump:.18}],
  metal:['enamel',{roughness:.69,metalness:.42,contrast:.42}],
  glass:['enamel',{roughness:.34,metalness:.08,contrast:.16,bump:.08}],
  render:['render',{contrast:.45,bump:.42}],grade:['gravel',{contrast:.7}],
};
// Retain the cut and grain in the pews. The deep raw pores of the
// workshop tile are filled in this polished, high-contact surface.
export function pewTile(n=512){
  const tile=civicTile('varnishedWood',n);
  const {rgb,normal,ormh}=tile;
  for(let i=0;i<rgb.length;i+=4){
    if(ormh[i]<204){
      for(let j=0;j<3;j++)rgb[i+j]+=44;
      normal[i+1]+=21;
      ormh[i]=247;
    }
    ormh[i+1]=175+.4*(ormh[i+1]-155);
  }
  return tile;
}
// Reuse the local carved stone. A broad mineral wash and runoff vary
// around each column independently of the mesh facets.
export function pierTile(n=512){
  const tile=mineralTile(false,n,true);
  const {rgb}=tile;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=4*(y*n+x),u=x/n,v=y/n;
    const rock=field(u,v,6,7)+.48*field(u,v,31,35);
    const streak=field(u+.012*rock,v,41,6)+.58*rock;
    const dark=15+17*rock+Math.max(0,streak-.22)*55;
    rgb[i]-=dark;rgb[i+1]-=dark*1.06;rgb[i+2]-=dark*1.08;
  }
  return tile;
}
export function churchFinishes(site,group){
  const library=civicLibrary();
  if(site==='kosice')cathedralStone(group);
  const green=site==='presov'?surfaceMaps(scagliola()):null;
  const tiles=green?surfaceMaps(firedClay()):null;
  const pew=green?surfaceMaps(pewTile()):null;
  const pier=green?surfaceMaps(pierTile()):null;
  const seams=site==='zborov'?seamFinish():null;
  const carpet=site==='zborov'?surfaceMaps(runnerTile()):null;
  const oak=site==='zborov'?surfaceMaps(civicTile('varnishedWood',512)):null;
  for(const mesh of group.children){
    const key=mesh.name.split(' · ').at(-1),m=mesh.material;
    if(site==='zborov'&&gain[key])m.color.setScalar(1/(gain[key]??1));
    if(tiles&&key==='clay'){
      Object.assign(m,tiles);
      m.roughness=.97;m.normalScale.setScalar(.43);
      const {uv}=mesh.geometry.attributes;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2.42,uv.getY(i)/2.42);
    }else if(pier&&key==='pierLime'){
      Object.assign(m,pier);
      m.roughness=.95;m.normalScale.setScalar(.62);
    }else if(pew&&key==='pewWood'){
      Object.assign(m,pew);
      m.roughness=.64;m.normalScale.setScalar(.21);
    }else if(green&&key==='marbledWood'){
      Object.assign(m,green);
      m.roughness=.53;
    }else if(key==='honed'){
      library.regular.apply(mesh,'skim',{contrast:.17,wear:.08,roughness:.38,bump:.07});
    }else if(key==='sandstone'){
      library.regular.apply(mesh,'ashlar',{contrast:.3,wear:.21,bump:.33});
    }else if(seams&&(key==='panRoof'||(key==='metal'&&!mesh.name.includes('side entrance')))){
      Object.assign(m,seams);
      m.roughness=.91;m.metalness=.3;m.normalScale.setScalar(.68);
    }else if(oak&&key==='oak'){
      Object.assign(m,oak);
      m.roughness=.82;m.normalScale.setScalar(.34);
    }else if(key==='runner'){
      Object.assign(m,carpet);
      m.roughness=.96;
      m.metalness=0;
    }else if(byName[key]&&!(site==='kosice'&&key==='glass')){
      library.regular.apply(mesh,...byName[key]);
    }
    if(green&&['carvedStone','sandstone','bandStone','render','pierLime'].includes(key))wornMasonry(mesh);
    if(key.endsWith('Painting'))m.roughness=.68;
    if(site==='zborov')parishTones(mesh,key);
    if(key==='panelPainting'){
      if(mesh.geometry.attributes.position.count!==48)throw Error('Expected twelve altar fields');
      m.roughness=.64;
    }
    if(key==='lumen'){
      m.emissive.setRGB(1,.92,.79);
      m.emissiveIntensity=1.8;
    }
    if(key==='glazing'){
      m.transparent=true;
      m.opacity=.17;
    }
  }
  library.apply(group);
  if(site==='kosice')for(const mesh of group.children){
    const key=mesh.name.split(' · ').at(-1),m=mesh.material;
    if(key==='diagonalFlags'){
      m.color.setRGB(1.21,1.16,1.08);
      m.roughness=.91;
    }
    if(key==='varnishedWood'){
      m.color.setRGB(1.5,1.34,1.24);
      m.roughness=.57;
    }
    if(key==='glazedScale')m.color.setRGB(.63,.65,.66);
    if(key==='paintedLight')m.emissiveIntensity=1.84;
    if(key==='burnishedSheet'){
      m.roughness=.56;
      m.metalness=.48;
    }
    if(key==='bandStone'||key==='dressedCourse'){
      m.normalScale.multiplyScalar(.53);
      const uv=mesh.geometry.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.79,uv.getY(i)*.79);
    }
  }
  if(green)for(const mesh of group.children){
    const key=mesh.name.split(' · ').at(-1),m=mesh.material;
    const {uv}=mesh.geometry.attributes;
    if(key==='patinatedSheet'){
      m.color.multiplyScalar(1.26);
      m.roughness=.94;
      m.roughnessMap=null;
      m.metalness=.14;
      m.normalScale.setScalar(.14);
    }
    if(key==='glass'){
      m.roughness=.19;
      m.normalScale.setScalar(.036);
      m.metalness=.19;
    }
    if(key==='burnishedSheet'){
      m.metalness=.57;
      m.roughness=.59;
    }
    if(key==='bandStone'||key==='carvedStone'){
      for(let i=0;i<uv.count;i++)uv.setXY(i,.57*uv.getX(i),.57*uv.getY(i));
      m.normalScale.multiplyScalar(.58);
    }
    if(key==='leadedLight'){
      m.emissive.setRGB(.61,.73,1);
      m.emissiveIntensity=1.18;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.86,uv.getY(i)*.56);
    }
  }
  return ()=>{
    library.dispose();
    for(const tile of [carpet,seams,green,tiles,oak,pew,pier])if(tile)for(const t of new Set(Object.values(tile)))t.dispose();
  };
}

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
  return {...batch,drapery,calvaryBody,part(id){part=id;batch.part(id)},quad(key,colour,A,B,C,D,...rest){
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
        rest[2]=points.map(([,h,u])=>{
          const t=(u-z)/1.02+.5,v=(h-1.98)/1.87;
          return south?[(115+52*t)/300,(160+79*v)/400]:[(119+77*t)/323,(119+121*v)/430];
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
// Coordinates measured on the 620 × 412 proof, from the top left. Physical
// frames, figures, background, gilding and open space remain separate.
export function stElisabethSurfaces(batch){
  let altar=false,portal=false,doors=false,pews=false;
  const columns=[[98,148],[157,206],[474,522],[534,581]];
  const rows=[[278,328],[196,245],[111,162]];
  const tint=new T.Color();
  return {...batch,drapery,medallionGroup,stoneFigure,part(id){
    portal=id.includes('.exterior.transept.north.portal');
    doors=portal&&id.endsWith('.doors');
    pews=id.includes('.interior.nave.pews');
    altar=id.endsWith('.interior.choir.high-altar');
    batch.part(id);
  },quad(key,colour,A,B,C,D,shade,along,metric,...rest){
    // The portal blocks are already separate solids with recessed joints.
    // Keep mineral structure in the faces without a second masonry grid.
    if(portal&&key==='bandStone'){
      key='carvedStone';
      const h=(A[1]+C[1])/2;
      const v=.94+.092*Math.cos(.98*A[0]+2.71*h);
      colour=tint.set(colour).lerp(new T.Color(0xbbaa99),.19).multiplyScalar(v).toArray();
    }else if(doors&&key==='joinery'){
      key='varnishedWood';
      colour=tint.set(colour).multiplyScalar(1.23).toArray();
    }else if(pews&&key==='varnishedWood'){
      colour=tint.set(colour).multiplyScalar(1.49+.21*Math.sin(4*A[0])).toArray();
    }else if(key==='skim'&&colour===0xe7b65d)colour=0xe4c580;
    if(altar&&key==='boards'&&(colour===0x963d22||colour===0x51291b)){
      const x=(A[2]+C[2])/2+9.5;
      const [l,r]=columns[x< -3.3?0:x<0?1:x<3.3?2:3];
      const [top,bottom]=rows[Math.round(((A[1]+C[1])/2-4.4)/1.68)];
      metric=[[l,bottom],[r,bottom],[r,top],[l,top]].map(([u,v])=>
        [u/620*span/1000,(1-v/412)*span/1000]);
      key='panelPainting';colour=0xffffff;
    }else if(altar&&key==='joinery'&&colour===0xf6b846){
      key='burnishedSheet';colour=0xefac44;
    }
    batch.quad(key,colour,A,B,C,D,shade,along,metric,...rest);
  }};
}
