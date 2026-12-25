import {makeTile} from './assets/materials/tile.js';
self.onmessage=({data:{id,options}})=>{
  try{
    const tile=makeTile(id,options);
    postMessage({tile},Object.values(tile).filter(ArrayBuffer.isView).map(a=>a.buffer));
  }catch(error){postMessage({error:error.message})}
};
