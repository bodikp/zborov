import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {MeshletDrawingPipeline} from 'three/addons/pipelines/MeshletDrawingPipeline.js'
import {createMeshlets,ready} from 'three/addons/utils/MeshletGeometryUtils.js'
import {panelDraw,panelSource,fullMeshes} from '../packages/renderer/streetPanels.js'
import {painter} from '../packages/world/villageCraft.js'
import {selectFaces} from '../packages/world/streetLayer.js'
import {pilot,extent,nearest,approach} from '../packages/world/streetRoute.js'
import {houses} from '../packages/world/duklianska.js'
import {station} from '../packages/world/roads.js'
function fixture(){
 const group=new T.Group(),p=painter({},group,[],'Farmsteads')
 p.world(0,0,0,0)
 for(const number of [27,30,35,0]){
   p.zone(number)
   p.block('wall',0xabcdef,(number-30)*.12,0,0,1,2,1)
 }
 p.finish()
 const mesh=group.children[0]
 return {mesh,faces:selectFaces([mesh],pilot)}
}
test('five registered fronts, thirty houses and continuous stationing',()=>{
 assert.equal(houses.filter(([n])=>pilot(n)).length,5)
 assert.equal(new Set(houses.map(q=>q[0])).size,30)
 assert.equal(extent.pilot[1]-extent.pilot[0],120)
 assert(approach>850&&approach<852)
 for(let i=0;i<approach;i++)assert(Math.abs(nearest(...station(i)).s-i)<1e-4)
})
test('split only the render list and keep flight, survey and chart indices',()=>{
 const {mesh,faces}=fixture(),original=mesh.geometry.index
 assert.deepEqual([...faces.numbers],[27,30])
 faces.toggle(true)
 assert.equal(mesh.geometry.index,original)
 const child=mesh.children[0]
 assert.equal(child.geometry.attributes.position,mesh.geometry.attributes.position)
 assert.equal(child.geometry.index.count,original.count/2)
 assert(child.geometry.index.array.every(n=>n>=48))
 faces.toggle(false)
 assert.equal(child.geometry.index,original)
})
test('native meshlets and full reference share every panel and pinned boundary',async()=>{
 const {faces}=fixture()
 const s=panelSource(faces.records),mat={wall:new T.MeshStandardMaterial()}
 const m=fullMeshes(s,mat).children[0]
 assert.equal(m.geometry.index.count,s.count*54)
 const first=s.base.slice(0,3)
 assert.deepEqual(m.geometry.attributes.position.array.slice(0,3),first)
 assert(m.geometry.attributes.normal.array.every(Number.isFinite))
 const cam=new T.PerspectiveCamera(66,1.6,.01,100);cam.position.z=6;cam.updateMatrixWorld()
 const draw=panelDraw(s,mat,()=>{},0)
 const coarse=draw.update(cam,{pixels:1,focal:500})
 assert.equal(coarse.reserved,0)
 assert.equal(coarse.triangles,s.count*2)
 const full=draw.update(cam,{pixels:1,focal:500,full:true})
 assert.equal(full.triangles,m.geometry.index.count/3)
 assert.equal(draw.update(cam,{pixels:1,focal:500,full:true}).uploaded,0)
 await ready
 const pipeline=new MeshletDrawingPipeline({dag:true})
 const dag=createMeshlets(m.geometry,null,{hierarchy:pipeline.dag})
 assert(dag.chunkCount>0&&dag.chunkArray.every(Number.isFinite))
})
