import * as T from 'three'
import {buildWorld} from './collision.js'
import {player,support,eye} from './walker.js'
import {H,landMesh,prepareHeights} from './land.js'
import {makeCastle} from './ruin.js'
import {castle} from './fortress.js'
import {choose} from './fabric.js'
import {settlement,groundPaint} from './valley.js'
import {sectors} from './sector.js'
import {planting} from './streetTrees.js'
import {treeLayer} from '../../assets/vegetation/tree-layer.js'
import {surface} from '../renderer/materials.js'
import {turfTexture} from '../../assets/ground/turf.js'
import {groundFinish,sampling} from './streetFinish.js'
import {streetShader} from './roads.js'

// Use the village's actual road and contact fields. No archive imagery or
// studio light maps are needed for the shared daylight renderer.
function terrainMaterial(mask,aggregate){
  const turfStressMap=turfTexture()
  const material=surface(new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}),
    {turfStressMap,grit:aggregate,villagePlan:mask.map,roadField:mask.road},`
    vec2 xz=vWorldP.xz;
    vec2 coord=vec2(xz.x*1.02802445-xz.y*.01115528-717.96649,xz.x*.01115528+xz.y*1.02802445+1635.44136);
    vec2 tc=(coord+vec2(1000.,900.))/vec2(2000.,2304.);
    vec3 zmap=texture2D(villagePlan,tc).rgb;
    float thing=layer(xz*.21);
    float scuff=layer(xz*1.41+thing*.17);
    float micro=layer(xz*.08);
    float slope=1.-abs(vRawN.y);
    float canopy=layer(xz*.007)+.2*(micro-.5);
    vec3 hills=mix(vec3(.023,.051,.019),vec3(.105,.145,.042),smoothstep(.24,.7,canopy));
    hills*=.63+.54*micro+.24*thing;
    vec3 garden=mix(vec3(.056,.108,.027),vec3(.147,.153,.051),micro)*(.72+.48*thing);
    vec3 c=vec3(.26,.223,.164)*(.69+.6*scuff);
    // Keep summer stress visible as dry tips on a living lawn.
    ${groundFinish(.69)}
    ${streetShader}
    vec2 fade=smoothstep(vec2(0.),vec2(.06),min(tc,1.-tc));
    float village=fade.x*fade.y*(1.-smoothstep(.025,.19,slope));
    vec3 colour=mix(hills,town,village);
    float cliff=smoothstep(.16,.54,slope+.18*(thing-.5));
    diffuseColor.rgb=mix(colour,c*.65,cliff)*vColor.r;
  `)
  material.userData.currentSurvey={value:1}
  const compile=material.onBeforeCompile
  material.onBeforeCompile=shader=>{
    compile(shader)
    shader.uniforms.streetFinish={value:new T.Vector2(1,0)}
    shader.uniforms.aggregate={value:aggregate}
    shader.fragmentShader=shader.fragmentShader.replace('void main() {',sampling+'\nvoid main() {')
  }
  material.addEventListener('dispose',()=>turfStressMap.dispose())
  return material
}

export async function village({grids,era}){
  const arrays=await Promise.all(grids.map(async file=>{
    const response=await fetch(file)
    if(!response.ok)throw Error(file)
    return response.arrayBuffer()
  }))
  prepareHeights(arrays)
  const aggregate=await new T.TextureLoader().loadAsync('street/grain.png')
  aggregate.wrapS=aggregate.wrapT=T.RepeatWrapping
  aggregate.anisotropy=4
  const group=new T.Group()
  const stone=new T.MeshStandardMaterial({side:T.DoubleSide,color:0xb4a389})
  makeCastle(group,stone,stone)
  castle({})
  const mask=groundPaint({landcover:false})
  const hill=landMesh(T,terrainMaterial(mask,aggregate))
  sectors(hill,false,156)
  group.add(hill)
  let landscape,redraw
  const town=settlement(group,{sharedLandscape:data=>{landscape=data}},mask,()=>redraw?.())
  town.select(era)
  choose(era)
  const solid=buildWorld(hill)
  solid.setup(era)
  const body=player(solid)
  const trees=planting(landscape.treeData,'street')
  const model={group,parts:{},groundCover:{parent:group,sample:landscape.sample},trees,
    createTrees(refresh){
      redraw=refresh
      return treeLayer(trees,refresh)
    },
    dispose(){
      redraw=null
      for(const mat of [aggregate,mask.map,mask.road,hill.material])mat.dispose()
    }}
  return {compose:()=>model,shadows:{grade:H},walker:()=>({
    place(x,z){
      const y=support(x,z,H(x,z),era)
      return y!=null&&body.place(x,y,z,2)
    },
    move:body.move,
    get eye(){return [body.pos.x,body.pos.y+eye,body.pos.z]}
  })}
}
