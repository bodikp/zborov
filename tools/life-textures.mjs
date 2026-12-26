// Poly Haven CC0. Keep downloaded media outside source control.
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const sources={
 soil:['rocky_terrain_02','d570c10b1d5302f4fde9e0e94f4cbab0d5e112fc3fe2b3b91c38a98bd3ddaf4b'],
 paving:['cobblestone_floor_01','7630d6a59501cab4d2295b2be47bad892b8dae49895b4bee6bc26fd45c423e05']
}
export async function packLife(){
 const maps={}
 for(const [key,[id,hash]] of Object.entries(sources)){
  const url='https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/'+id+'/'+id+'_diff_1k.jpg'
  const file=key+'.jpg'
  let bytes
  for(const path of ['exports/life/',process.env.ZBOROV_G7_CACHE && process.env.ZBOROV_G7_CACHE+'/../assets/life/']){
   if(!path)continue
   try{bytes=await readFile(path+file);break}catch(e){if(e.code!=='ENOENT')throw e}
  }
  if(!bytes){maps[key]=url;continue}
  if(createHash('sha256').update(bytes).digest('hex')!==hash)throw Error('Unexpected texture '+file)
  await writeFile('dist/assets/life/'+file,bytes)
  maps[key]='assets/life/'+file
 }
 await writeFile('dist/life-maps.js','export default '+JSON.stringify(maps))
}
