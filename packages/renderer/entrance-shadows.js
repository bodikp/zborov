// Stable objects let the renderer reuse one shadow map for a whole approach.
export function entranceShadows(thresholds){
  return eye=>thresholds.find(({centre:[x,y,z]})=>Math.hypot(eye.x-x,eye.y-y,eye.z-z)<10);
}

// A survey may specify entrance centres, a long axis or the terrain grade.
// Cache only the active region so revisiting a block costs no extra memory.
export function streetShadows({entrances=[],axis,grade}={}){
  const threshold=entranceShadows(entrances);
  let region;
  return (eye,wide=false)=>{
    if(wide)return;
    const door=threshold(eye);
    if(door)return door;
    if((!axis&&!grade)||eye.y-(grade?.(eye.x,eye.z)??axis?.height??0)>90)return;
    const z=Math.round(eye.z/(axis?60:36))*(axis?60:36);
    const x=axis?axis.offset+axis.slope*z:Math.round(eye.x/36)*36;
    if(region?.centre[0]!==x||region?.centre[2]!==z)
      region={centre:[x,grade?.(x,z)??axis?.height??0,z],radius:axis?105:65};
    return region;
  };
}
