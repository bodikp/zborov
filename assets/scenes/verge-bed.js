import {sample} from '../architecture/resolve.js';
import {add,sub,mag,unit,segment,intersects} from '../architecture/site-plan.js';

// Work in plan metres, even when a fence and its opposite kerb diverge.
// A low border sits on the street side of one solid fence span. Hold back
// from both posts. Leave some spans as cut grass and keep sight lines open.
export function vergeBed(id,a,b,outward,obstacles){
  const length=mag(sub(b,a)),axis=unit(sub(b,a));
  if(length<1.55||sample(id,'open')<.24)return;
  const width=Math.min(length-.82,1.1+sample(id,'length')*2.8);
  const depth=.49+sample(id,'depth')*.29;
  const along=.41+width/2+(length-.82-width)*sample(id,'offset');
  const mid=add(add(a,axis,along),outward,.25+depth/2);
  const run=segment(add(mid,axis,-width/2),add(mid,axis,width/2),depth/2+.08,id);
  if(obstacles.some(list=>list.some(q=>intersects(run,q))))return;
  const habit=sample(id,'habit');
  const form=habit<.48?'bank':habit<.78?'spread':'round';
  const height=(form==='bank'?.23:.34)+sample(id,'height')*.25;
  return {id,run,axis,form,width,depth,height};
}
