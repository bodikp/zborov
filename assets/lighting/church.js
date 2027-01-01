// Broad sources just inside the window line stand in for transmitted daylight
// through the opaque study lights. Coordinates are fixed in each building.
export function naveLights(site){
  const lights=[];
  const add=(at,target,size,power,warm=false)=>lights.push({
    at,target,size,power,rgb:warm?[1,.72,.47]:[.84,.92,1]
  });
  if(site==='zborov'){
    for(const z of [-5.2,-11,-17,-21]){
      for(const sign of [-1,1]){
        const power=z===-11?61:z===-21?32:46;
        add([sign*3.67,4.52,z],[0,2.15,z+.5],4.45,power*(1+.21*sign));
      }
    }
    add([2.42,3.45,-13.22],[1,1,-13.5],2.8,29,true);
    add([-.68,4.44,-21.55],[-.68,3,-25],2.5,39);
    add([-.72,2.5,3.67],[-.72,1.19,4.4],1,4.8,true);
    add([-.64,2.62,-.92],[-.64,1.3,3.48],1.85,23);
    add([1.29,3.47,-1.8],[-1.1,1.84,.99],1.68,11.6);
    add([-.7,2.8,-4.22],[1,.74,-6],2.1,10,true);
    // A little indirect spill reaches both rows of dark pew ends.
    for(const z of [-5,-11])add([0,2.83,z],[0,.48,z-1],3.24,12,true);
  }else if(site==='presov'){
    // Broad reflected light from the square beneath the north portico.
    lights.push({at:[7.3,1.84,-20.5],target:[8.5,3.8,-14.7],size:6.9,power:45,rgb:[1,.94,.84]});
    for(const x of [-10.2,-3,4.7,12.6]){
      for(const sign of [-1,1])add([x,10,sign*10.83],[x,4,0],6.2,x>0?254:370);
    }
    add([21.7,10.9,.05],[9,4,0],5,340);
    add([-5.95,4.7,2.7],[-4,.2,0],3.27,83,true);
    add([.84,5.8,-1.43],[3.69,2.4,-4.1],2.5,74,true);
    // Cool diffuse spill from the choir windows and a warm reflected band
    // below the east gallery. Keep the light locations fixed for all views.
    lights.push({at:[13.8,5.9,10.2],target:[11.9,.67,1],size:3.8,power:142,rgb:[1,.65,.37]});
    lights.push({at:[14.9,5.8,-8.4],target:[12.4,.67,-1],size:3.5,power:163,rgb:[.54,.68,1]});
    add([1.4,10.5,1.39],[4.43,9.3,0],2.4,19,true);
    add([7,8.2,.3],[19,5.9,0],5,142,true);
  }else{
    for(const x of [26.2,31,39,47,53,59]){
      for(const sign of [-1,1])add([x,18.3,-9.5+sign*4.03],[x,3,-9.5],4.5,236);
    }
    for(const sign of [-1,1]){
      for(const x of [28,38,48])add([x,7.7,-9.5+sign*12.88],[x,3,-9.5],5,185);
      add([65,11,-9.5+sign*3.7],[58,4,-9.5],4.3,288);
    }
    add([56.4,10,-9.4],[64.8,5,-9.5],5,248,true);
  }
  return lights;
}
