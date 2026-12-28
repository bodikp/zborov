// Stable objects let the renderer reuse one shadow map for a whole approach.
// The town selects its active modes. Cube captures always see the full street.
export function entranceShadows(thresholds){
  return eye=>thresholds.find(({centre:[x,y,z]})=>Math.hypot(eye.x-x,eye.y-y,eye.z-z)<10);
}
export function shadowRegion(model,eye,wide=false){
  return wide?undefined:model.shadowFocus?.(eye)||undefined;
}
