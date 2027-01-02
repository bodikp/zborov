import {createScene} from './survey-scene.js'
import {buildWorld} from './collision.js'
import {player,support,eye} from './walker.js'
import {H} from './land.js'
import {Group} from 'three'

export async function survey({grids,era}){
  const arrays=await Promise.all(grids.map(async file=>{
    const response=await fetch(file)
    if(!response.ok)throw Error(file)
    return response.arrayBuffer()
  }))
  const {scene,hill,setEra}=createScene(arrays)
  setEra(era)
  const solid=buildWorld(hill)
  solid.setup(era)
  const body=player(solid)
  const group=new Group()
  group.add(...scene.children.filter(o=>!o.isLight))
  return {compose:()=>({group,parts:{},dispose(){}}),walker:()=>({
    place(x,z){
      const y=support(x,z,H(x,z),era)
      return y!=null&&body.place(x,y,z,2)
    },
    move:body.move,
    get eye(){return [body.pos.x,body.pos.y+eye,body.pos.z]}
  })}
}
