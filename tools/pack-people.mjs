import {copyFile,mkdir,access} from 'node:fs/promises'
import {join} from 'node:path'
export async function packPeople(){
 const dest='dist/assets/life/people'
 const files=['guest.glb','host.glb','pedestrian.glb','neighbour.glb','farmer.glb','hen-brown.glb','hen-white.glb','rake.json','fields.webp','LICENSE.txt']
 const cache=process.env.ZBOROV_G7_CACHE
 for(const folder of ['exports/life/people',cache&&join(cache,'../assets/life/people')]){
  if(!folder)continue
  try{await Promise.all(files.map(f=>access(join(folder,f))))}
  catch(e){if(e.code==='ENOENT')continue;throw e}
  await mkdir(dest,{recursive:true})
  for(const file of files)await copyFile(join(folder,file),join(dest,file))
  console.log('Village life · five people, two hen rigs and CMU rake motion')
  return
 }
 console.warn('Village life models unavailable. See README for the Blender conversion.')
}
