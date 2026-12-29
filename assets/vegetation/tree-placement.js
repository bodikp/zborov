import {sizes,specimen} from './catalog.js'

// A placement has one identity and transform across all camera distances.
export function treePlacement(id,x,y,z,h,seed,{hedge=false,size,kind:specified}={}){
 const kind=specified??(h>5.7?(seed<.48?'lime':'birch'):hedge?'apple':['pear','apple','cherry'][Math.floor(seed*3)])
 const width=hedge?.68+.18*seed:.78+.27*seed
 const fit=size??sizes.reduce((a,b)=>Math.abs(specimen(kind,b).height-h)<Math.abs(specimen(kind,a).height-h)?b:a)
 return {id,x,y,z,h,kind,size:fit,asset:specimen(kind,fit).id,seed,turn:seed*6.283,width}
}
