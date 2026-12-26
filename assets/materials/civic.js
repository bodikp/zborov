// Additional metric finishes for urban and ecclesiastical architecture.
// Keep asset-specific pigment in the geometry, except for the glazed mosaic.
import {makeTile} from './tile.js';
import {span} from './catalog.js';
import {surfaceMaps} from './mesh.js';
import {finishLibrary} from './architecture.js';

export const civicFinishes={
  glazedScale:{en:'Glazed scale tiles',sk:'Glazovaná bobrovka',base:'beaver',repeat:4.8,rough:.46,bump:.85},
  bandStone:{en:'Coursed pale limestone',sk:'Riadkové vápencové murivo',base:'sandstone',repeat:1.2,rough:1,bump:.64},
  patinatedSheet:{en:'Oxidised sheet metal',sk:'Patinovaný plech',base:'seam',repeat:1.2,rough:.75,bump:.48},
  graniteSetts:{en:'Granite street setts',sk:'Žulová dlažba',base:'setts',repeat:1.2,rough:.94,bump:.8}
};
const fract=x=>x-Math.floor(x);
const rand=(i,j)=>fract(Math.sin(17.11*i+85.31*j)*13037.7);
export function civicTile(key,n=256){
  const def=civicFinishes[key];
  const tile=makeTile(def.base,{n,wear:.21,seed:317});
  const {rgb,ormh,normal}=tile;
  // A 24 × 24 field of overlapping scales. Staggered courses meet across
  // tile boundaries. The coloured lozenges repeat every twelve columns.
  const glaze=[0xa1492f,0x82341e,0xbe633d,0xc49031,0x36565a,0xe4cfa2];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x/n,v=y/n,i=(x+n*y)*4;
    const grain=.91+rand(x,y)*.14;
    let base=0xffffff,light=grain;
    if(key==='glazedScale'){
      const row=Math.floor(v*24),a=u*24+(row%2)*.5;
      const f=fract(a)-.5,curve=.32*Math.sqrt(1-4*f*f);
      const j=Math.floor(v*24+curve),k=Math.floor(u*24+(j%2)*.5);
      const d=Math.abs((k+.5-.5*(j%2))%12-6)+Math.abs((j+.5)%12-6);
      base=glaze[d<1.7?5:d<3?4:d<4.4?3:d<5.6?4:Math.floor(rand(k,j)*3)];
      const t=fract(v*24+curve),rim=t>.90||Math.abs(f)>.46;
      light*=rim?.54:.86+.14*t;
      normal[i]=128+18*f;normal[i+1]=rim?63:137;normal[i+2]=rim?237:254;
      ormh[i]=rim?128:247;ormh[i+1]=189;ormh[i+2]=rim?103:141;
    }else if(key==='patinatedSheet'){
      const bloom=Math.sin(31.42*u+2*Math.sin(v*6.283))*Math.sin(12.566*v+Math.sin(u*25.13));
      base=bloom>.24?0x689789:0x3d706d;
      light*=.85+rgb[i]/700;
    }else{
      light*=.91+(rgb[i]-132)*.0027;
      if(key==='bandStone'){
        const row=Math.floor(v*4),a=fract(u*2+row*.5),b=fract(v*4);
        light*=.92+.15*rand(Math.floor(u*2+row*.5),row);
        if(a<.018||b<.031){light*=.64;ormh[i+2]=101;normal[i+1]=76;}
      }
    }
    for(let c=0;c<3;c++)rgb[i+c]=((base>>(16-8*c))&255)*light;
  }
  return tile;
}

export function civicLibrary(){
  const regular=finishLibrary(),cache=new Map();
  function apply(group){
    for(const mesh of group.children){
      const key=mesh.name.split(' · ').at(-1),def=civicFinishes[key];
      if(!def)continue;
      if(!cache.has(key))cache.set(key,surfaceMaps(civicTile(key,key==='glazedScale'?512:256)));
      const uv=mesh.geometry.attributes.uv;
      if(def.repeat!==span/1000)for(let i=0;i<uv.array.length;i++)uv.array[i]*=span/(1000*def.repeat);
      const m=mesh.material;
      Object.assign(m,cache.get(key));
      m.normalScale.setScalar(def.bump);
      m.roughness=def.rough;m.metalness=key==='patinatedSheet'?.44:0;
    }
    return group;
  }
  return {regular,apply,dispose(){
    regular.dispose();
    for(const textures of cache.values())for(const t of new Set(Object.values(textures)))t.dispose();
    cache.clear();
  }};
}
