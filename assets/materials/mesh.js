import * as T from 'three';
import {span,getFinish} from './catalog.js';
import {grasses,random} from '../ground/catalog.js';
import {Strips,point,windSurface} from '../ground/geometry.js';
import {blade,culm,accent} from '../ground/plants.js';

const size=span/1000;
const index=(n,u,v)=>(Math.floor(v*n)&(n-1))*n+(Math.floor(u*n)&(n-1));
const level=(tile,u,v)=>(tile.ormh[index(tile.n,u,v)*4+2]-128)*.00016;
export function surfaceMaps(t){
  function map(pixels,srgb=false){
    const m=new T.DataTexture(new Uint8Array(pixels.buffer,pixels.byteOffset,pixels.length),t.n,t.n);
    m.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
    m.wrapS=m.wrapT=T.RepeatWrapping;
    m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;
    m.generateMipmaps=true;m.anisotropy=8;m.needsUpdate=true;
    return m;
  }
  const color=map(t.rgb,true),normal=map(t.normal),packed=map(t.ormh);
  return {map:color,normalMap:normal,aoMap:packed,roughnessMap:packed};
}
// Use the continuous height field for the silhouette. The tangent-space normal
// already includes its gradient. Keep a flat tangent frame to avoid counting it twice.
function bed(tile,cpu){
  const curb=tile.id==='kerb'&&!tile.partner;
  const n=cpu?80:tile.n>=1024?320:176, nx=curb?Math.floor(n/8):n;
  const w=curb?.15:size;
  const g=new T.PlaneGeometry(w,size,nx,n);g.rotateX(-Math.PI/2);
  const {position:p,uv}=g.attributes,edge=[];
  for(let i=0;i<p.count;i++){
    let u=uv.getX(i),v=uv.getY(i);
    if(curb)u=u/8+.4375;
    uv.setX(i,u);
    p.setY(i,level(tile,u,v));
  }
  for(let i=0;i<nx;i++)edge.push(i);
  for(let i=0;i<n;i++)edge.push(i*(nx+1)+nx);
  for(let i=nx;i>0;i--)edge.push(n*(nx+1)+i);
  for(let i=n;i>0;i--)edge.push(i*(nx+1));
  const sides=[],colors=[],faces=[],tex=[];
  for(let j=0;j<=edge.length;j++){
    const i=edge[j%edge.length],h=curb?.123:.043;
    const x=p.getX(i),z=p.getZ(i),y=p.getY(i),k=j*2;
    sides.push(x,y,z,x,-h,z);
    const a=.69+.09*Math.sin(j*.72);
    colors.push(a,a,a,.27,.26,.24);
    const t=j/n;
    tex.push(t,.32,t,.32-h/size);
    if(j)faces.push(k-2,k-1,k,k,k-1,k+1);
  }
  const skirt=new T.BufferGeometry();
  skirt.setAttribute('position',new T.Float32BufferAttribute(sides,3));
  skirt.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  skirt.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  skirt.setIndex(faces);skirt.computeVertexNormals();
  return {g,skirt};
}
function plants(tile,cpu){
  const primary=getFinish(tile.id),other=tile.partner&&getFinish(tile.partner);
  if(!primary.cover&&!other?.cover)return;
  const rng=random(tile.seed+316),g=new Strips();
  let count=0;
  const density=cpu?780:3050;
  for(let i=0;i<density;i++){
    const u=rng(),v=rng(),idx=index(tile.n,u,v),power=tile.cover[idx]/255;
    const f=tile.edge?.[idx]>127?other:primary;
    if(!power||rng()>power||!f.cover)continue;
    const lawn=f.cover===1,river=f.cover===4,dry=f.cover===3,clover=f.cover===5;
    const kind=lawn?0:river?(rng()>.43?5:2):dry?3:clover?1:rng()<.45?1:2;
    const s=grasses[kind],plant=dry?{...s,color:0xbda05a}:s;
    const y=level(tile,u,v)-.002,p=point((u-.5)*size,y,(.5-v)*size);
    const vigor=.84+.18*Math.sin(u*13+v*3)+.12*Math.sin(v*25-u*7);
    const length=(lawn?.061:clover?.12:river?.41:.18)*(.55+.76*rng())*vigor;
    if(clover&&rng()<.29){accent(g,rng,p,'clover',length);continue}
    if(!lawn&&!clover&&rng()<(river?.046:.019))culm(g,rng,p,plant,length*1.38,rng()*6,.48);
    if(!lawn&&!river&&!dry&&rng()<.006)accent(g,rng,p,rng()<.5?'daisy':'dandelion',length);
    const a=rng()*6.28,shoots=cpu?4:lawn?9:6;
    for(let j=0;j<shoots;j++){
      const phi=a+j*2.4;
      const base=p.clone();base.x+=Math.cos(phi)*.009;base.z+=Math.sin(phi)*.009;
      const x=base.x/size+.5,z=.5-base.z/size;
      if(x<0||z<0||x>=1||z>=1||!tile.cover[index(tile.n,x,z)])continue;
      base.y=level(tile,x,z)-.0019;
      blade(g,rng,base,plant,length*(.63+.44*rng()),phi,dry?.08:.5,lawn,j/shoots);
      count++;
    }
  }
  if(!g.xyz.length)return;
  const wind=windSurface(),mesh=new T.Mesh(g.geometry(),wind.material);
  mesh.name='Ground cover';mesh.castShadow=mesh.receiveShadow=true;
  mesh.customDepthMaterial=wind.depth;
  wind.material.color.multiplyScalar((1-.38*tile.wet)*(primary.id==='bank'?.78:.9));
  return {mesh,wind,count};
}

export function buildSurface(tile,{cpu=false}={}){
  const root=new T.Group(),maps=surfaceMaps(tile),{g,skirt}=bed(tile,cpu);
  root.name='Material · '+tile.id+(tile.partner?' + '+tile.partner:'');
  const mat=new T.MeshStandardMaterial({...maps,roughness:1,metalness:0});
  mat.normalScale.setScalar(.87);
  const top=new T.Mesh(g,mat),sides=new T.Mesh(skirt,new T.MeshStandardMaterial({
    map:maps.map,roughness:.93,vertexColors:true,side:T.DoubleSide}));
  top.name='Surface';sides.name='Sample edge';
  top.receiveShadow=top.castShadow=sides.receiveShadow=sides.castShadow=true;
  root.add(top,sides);
  const cover=plants(tile,cpu);
  if(cover)root.add(cover.mesh);
  const preview=new T.MeshBasicMaterial({map:maps.map});
  const inspect=new T.DataTexture(new Uint8Array(tile.rgb.length),tile.n,tile.n);
  inspect.colorSpace=T.SRGBColorSpace;inspect.magFilter=T.LinearFilter;
  inspect.minFilter=T.LinearMipmapLinearFilter;inspect.generateMipmaps=true;
  function channel(key){
    const lit=key==='lit';
    sides.visible=lit;if(cover)cover.mesh.visible=lit;
    top.material=lit?mat:preview;
    if(lit)return;
    if(key==='color')preview.map=maps.map;
    else{
      const data=inspect.image.data,k={ao:0,roughness:1,height:2}[key];
      if(key==='normal')data.set(tile.normal);
      else for(let i=0;i<data.length;i+=4){
        const a=key==='edge'?tile.edge[i/4]:key==='roots'?tile.cover[i/4]:tile.ormh[i+k];
        data[i]=data[i+1]=data[i+2]=a;data[i+3]=255;
      }
      inspect.needsUpdate=true;preview.map=inspect;
    }
    preview.toneMapped=false;preview.needsUpdate=true;
  }
  const bounds=new T.Box3().setFromObject(root);
  return {root,tile,bounds,height:bounds.max.y,count:cover?.count??0,channel,
    update(t,w){cover?.wind.update(t,w)},
    dispose(){
      root.removeFromParent();top.geometry.dispose();skirt.dispose();mat.dispose();sides.material.dispose();
      preview.dispose();inspect.dispose();
      for(const m of new Set(Object.values(maps)))m.dispose();
      if(cover){cover.mesh.geometry.dispose();cover.wind.dispose()}
    }};
}
