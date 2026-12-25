// Only the survey and visitor engines share this coordinate system. The scene
// id binds each handoff to its period even if the fragment is changed later.
export function cameraLink(href,id,pose,base=location.href){
  const url=new URL(href,base);
  if(pose){
    const {eye,target,fov,light,profile}=pose;
    url.searchParams.set('pose',JSON.stringify([id,...eye,...target,fov,light,profile]));
  }
  return url.href;
}
export function readCamera(search,id){
  const value=new URLSearchParams(search).get('pose');
  if(!value||value.length>480)return;
  try{
    const a=JSON.parse(value);
    if(!Array.isArray(a)||a.length!==10||a[0]!==id)return;
    const eye=a.slice(1,4),target=a.slice(4,7),[fov,light,profile]=a.slice(7);
    if(![...eye,...target,fov].every(n=>Number.isFinite(n)&&Math.abs(n)<50000)||
      fov<1||fov>150||Math.hypot(...eye.map((n,i)=>target[i]-n))<.01)return;
    return {eye,target,fov,light:[0,1,2].includes(light)?light:undefined,
      profile:['light','balanced','crisp'].includes(profile)?profile:undefined};
  }catch{return}
}
// Update at activation, after the last drag or movement. Keep a plain href
// available for devices without 3D and links opened before the engine loads.
export function connectCamera(link,path,id,read){
  link.href=path;
  link.onpointerdown=link.onclick=()=>{link.href=cameraLink(path,id,read())};
}
