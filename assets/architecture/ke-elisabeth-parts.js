// A subject survives a change of state, mesh, material, language or camera.
// Keep the public model key for old links and give integral parts stable paths.
export const cathedralId='landmark.sk.kosice.ke-elisabeth';
export const partId=path=>cathedralId+'.'+path;
export function identify(batch,path){
  batch.part(partId(path));
}
