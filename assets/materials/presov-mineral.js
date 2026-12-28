import {fountainTile} from './fountain.js';
// Hlavná's exposed sandstone and rendered walls. Derive colour, slope and
// roughness from the same pores, wash marks and eroded edges in both engines.
import {civicTile} from './civic.js';
import {surfaceMaps} from './mesh.js';
import {span} from './catalog.js';

import {grain,field,smooth,mineralTile,carvedLimestone,mineralRelief} from './mineral-relief.js';
export {mineralTile};

// PO-WM-62103685 and 153985168 show mixed pink, grey and buff paving.
// The repeat spans 1,200 individually shaded blocks. Warp the rows before
// rounding their corners so the sand follows the same joint on both sides.
export function squareSetts(n=1024){
  const rgb=new Uint8ClampedArray(n*n*4),normal=new Uint8ClampedArray(rgb.length);
  const ormh=new Uint8ClampedArray(rgb.length),height=new Float32Array(n*n);
  const extent=6;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const p=y*n+x,i=p*4,u=x/n,v=y/n;
    const dust=field(u,v,5,6),wear=field(u,v,37,42),chip=field(u,v,251,277);
    const grainy=grain(x,y)-.5;
    const a=40*v+.036*wear+.17*field(u,v,6,10)+.022*chip;
    const row=(Math.floor(a)+40)%40;
    const b=30*u+.5*(row%2)+.035*wear+.024*chip;
    const edge=k=>k+.214*(grain((k+30)%30,row)-.5);
    const k=Math.floor(b),block=b<edge(k)?k-1:b>edge(k+1)?k+1:k;
    const col=(block+30)%30;
    const dx=Math.min(b-edge(block),edge(block+1)-b)*.2;
    const dy=Math.min(a-Math.floor(a),1-a+Math.floor(a))*.15;
    const radius=.014;
    const dist=radius-Math.hypot(Math.max(0,radius-dx),Math.max(0,radius-dy))+.0016*grainy;
    const fillet=smooth(Math.min(1,Math.max(0,(dist-.001)/.012)));
    const joint=smooth(Math.min(1,Math.max(0,dist/.005)));
    const id=grain(col,row+42),pink=grain(col,row+108)-.41;
    const fleck=grainy*26+chip*23+wear*14;
    const c=221+49*(id-.5)+dust*24+fleck-(1-joint)*64-(1-fillet)*23;
    rgb[i]=c+pink*40;rgb[i+1]=c-pink*21;rgb[i+2]=c-pink*16+3;rgb[i+3]=255;
    const h=fillet*4.3+joint*(2+grain(col,row+152)*3)+fleck*.042;
    height[p]=h;
    ormh[i]=156+joint*98;ormh[i+1]=223-id*19+fleck;
    ormh[i+2]=65+h*14;ormh[i+3]=255;
  }
  return mineralRelief(n,rgb,normal,ormh,height,extent);
}

// Round-cut clay over staggered joints. Account for the tile in the course
// below when its upper surface is visible at the clipped corner of a tail.
export function clayCourses(n=1024){
  const rgb=new Uint8ClampedArray(n*n*4),normal=new Uint8ClampedArray(rgb.length);
  const ormh=new Uint8ClampedArray(rgb.length),height=new Float32Array(n*n);
  const extent=6;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const p=y*n+x,i=4*p,u=x/n,v=y/n;
    const soot=field(u,v,7,9),salt=field(u,v,163,182),fine=grain(x,y)-.5;
    const pitch=v*40+.022*salt+.048*field(u,v,10,34);
    let row=Math.floor(pitch),col,across,lap;
    for(let j=0;j<2;j++){
      const a=30*u+.5*(row&1)+.011*salt;
      col=(Math.floor(a)+30)%30;
      across=Math.abs(a-Math.floor(a)-.5)*2;
      lap=pitch-row-.37*(1-Math.sqrt(1-across*across));
      if(lap>=0)break;
      row--;
    }
    row=(row+40)%40;
    const fire=grain(col,row+100)-.5;
    const groove=Math.max(0,1-16*(1-across));
    const gap=Math.max(0,1-11*lap);
    const cloud=soot*19+salt*14+fine*10;
    const tone=222+fire*39+cloud-52*groove-86*gap-12*across*across;
    rgb[i]=tone;rgb[i+1]=tone-fire*29;rgb[i+2]=tone-fire*31;rgb[i+3]=255;
    height[p]=8.1-7.2*lap+2*fire-2.5*groove-3.6*gap+cloud*.018;
    ormh[i]=250-66*groove-88*gap;ormh[i+1]=201+24*fire+14*soot;
    ormh[i+2]=91+height[p]*11;ormh[i+3]=255;
  }
  return mineralRelief(n,rgb,normal,ormh,height,extent);
}

export function mineralSurfaces(){
  const cache=new Map();
  return {
    apply(group){
      for(const mesh of group.children){
        const key=mesh.name.split(' · ').at(-1);
        if(key==='castBronze'){
          // The metal's mean brown is already in each casting's pigment.
          // Retain the shared pitting and oxide variation without multiplying
          // the bronze base colour twice in the shadow of the oriels.
          if(!cache.has(key)){
            const tile=civicTile(key);
            for(let j=0;j<tile.rgb.length;j+=4)for(let i=0;i<3;i++){
              const base=[129,127,112][i];
              tile.rgb[j+i]=Math.min(255,tile.rgb[j+i]*218/base);
            }
            cache.set(key,{maps:surfaceMaps(tile)});
          }
          Object.assign(mesh.material,cache.get(key).maps);
          continue;
        }
        if(key==='basinWater'||key==='wetRock'){
          const water=key==='basinWater';
          if(!cache.has(key)){
            const tile=fountainTile(water);
            cache.set(key,{maps:surfaceMaps(tile),extent:tile.extent});
          }
          const {maps,extent}=cache.get(key);
          Object.assign(mesh.material,maps,{roughness:water?.166:.37,metalness:water?.16:.04});
          mesh.material.normalScale.setScalar(water?.82:1.06);
          const uv=mesh.geometry.attributes.uv.array;
          for(let i=0;i<uv.length;i++)uv[i]*=span/(1000*extent);
          continue;
        }
        if(!['carvedStone','clay','render','dressedCourse','graniteSetts'].includes(key))continue;
        if(!cache.has(key)){
          const tile=key==='carvedStone'?carvedLimestone():key==='clay'?clayCourses():key==='graniteSetts'?squareSetts():mineralTile(key==='dressedCourse');
          cache.set(key,{maps:surfaceMaps(tile),extent:tile.extent});
        }
        const {maps,extent}=cache.get(key);
        Object.assign(mesh.material,maps);
        mesh.material.normalScale.setScalar(key==='render'?1.44:1.06);
        // civicLibrary has already applied the 4.8 m sandstone repeat.
        if(key==='clay')mesh.material.roughness=.86;
        if(key!=='dressedCourse'&&key!=='carvedStone'){
          const uv=mesh.geometry.attributes.uv;
          for(let i=0;i<uv.array.length;i++)uv.array[i]*=span/(1000*extent);
        }
      }
    },
    dispose(){
      for(const {maps} of cache.values())for(const map of new Set(Object.values(maps)))map.dispose();
      cache.clear();
    }
  };
}
