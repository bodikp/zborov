import {createCanvas} from '@napi-rs/canvas'
import {mkdir,writeFile} from 'node:fs/promises'
// Derive the distant crown from the same Lab specimen. Draw the branch
// triangles and the actual terminal leaf positions in orthographic projection.
import {orchardMaps,streetSpecies} from './orchard-maps.mjs'
import {specimen} from '../assets/vegetation/catalog.js'
import {packTree} from '../assets/vegetation/transfer.js'
import {Color} from 'three'

export async function treeMaps(dir,sizes=['small','medium','large']){
 await mkdir(dir,{recursive:true})
 if(sizes.includes('small'))await orchardMaps(dir)
 for(const size of sizes)for(const kind of streetSpecies){
   const info=specimen(kind,size),name=size==='small'?kind:info.id
   const {packet:p}=packTree(info,true)
   const c=createCanvas(384,384),g=c.getContext('2d'),scale=355/p.bounds[4]
   g.translate(192,373);g.scale(scale,-scale)
   for(const part of p.parts){
     if(!['bark','wood'].includes(part.material))continue
     g.fillStyle=part.material==='bark'?'#675642':'#544332'
     const a=part.attributes.position.array
     for(let j=0;j<part.index.length;j+=3){
       g.beginPath()
       for(let k=0;k<3;k++){const i=part.index[j+k]*3;g.lineTo(a[i],a[i+1])}
       g.closePath();g.fill()
     }
   }
   const order=Array.from({length:p.colors.length/3},(_,i)=>i).sort((a,b)=>p.matrices[16*a+14]-p.matrices[16*b+14])
   for(const i of order){
     const m=p.matrices,t=i*16
     g.fillStyle=new Color().fromArray(p.colors,3*i).multiply(new Color(info.color)).multiplyScalar(.84+.42*m[t+14]+.27*m[t+13]).getStyle()
     const length=info.conifer?Math.hypot(m[t+4],m[t+5],m[t+6]):0
     g.beginPath()
     g.ellipse(m[t+12]+.43*m[t+4],m[t+13]+.43*m[t+5],
       length ? .52*length : .048,length ? .14*length : .022,Math.atan2(m[t+5],m[t+4]),0,2*Math.PI)
     g.fill()
   }
   await writeFile(dir+'/'+name+'-crown.webp',c.toBuffer('image/webp',91))
 }
}
