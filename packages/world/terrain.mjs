import {dmrGrid} from './atlas.js'
// Survey grids in row order, with local binary caches supported by the studio.
// The open build uses only decimal integer elevations. Reject missing rows.
import {existsSync,readFileSync} from 'node:fs'
const grids=new URL('../../places/sk/localities/zborov/terrain/',import.meta.url)
const shapes={dmr:[dmrGrid.width,dmrGrid.height],ground:[341,341],valley:[269,403],relief:[561,561]}
export function elevation(key){
 const [w,h]=shapes[key],arr=new Int16Array(w*h)
 if(existsSync(new URL(key+'-000.csv',grids))){
  for(let j=0;j<h;j+=40){
   const file=new URL(key+'-'+String(j).padStart(3,'0')+'.csv',grids)
   const rows=readFileSync(file,'utf8').trimEnd().split(/\r?\n/)
   if(rows.length!==Math.min(40,h-j))throw Error(file+' height')
   for(const [i,row] of rows.entries()){
    const fields=row.split(',')
    if(fields.length!==w||!fields.every(x=>/^-?\d+$/.test(x)&&Number(x)>=-32768&&Number(x)<=32767))throw Error(file+' cell')
    arr.set(fields.map(Number),(j+i)*w)
   }
  }
  return Buffer.from(arr.buffer)
 }
 const bytes=readFileSync('data/'+key+'.bin')
 if(bytes.length!==w*h*2)throw Error('Bad elevation grid '+key)
 return bytes
}
