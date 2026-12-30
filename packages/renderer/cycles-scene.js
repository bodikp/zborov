// Browser adapter for indexed and instanced Three geometry. Statically sample
// procedural terrain in world space. Never project a camera image onto a mesh.
import * as T from 'three'
import {shot} from './shot.js'

function groundMap(R,land,centre,span){
 const scene=new T.Scene(),mesh=new T.Mesh(land.geometry,land.material)
 const camera=new T.OrthographicCamera(-span/2,span/2,span/2,-span/2,1,4000)
 camera.position.set(centre.x,1200,centre.z)
 camera.up.set(0,0,-1);camera.lookAt(centre.x,0,centre.z)
 const m=mesh.material,compile=m.onBeforeCompile,key=m.customProgramCacheKey,old=key.call(m)
 const n=2048,target=new T.WebGLRenderTarget(n,n,{colorSpace:T.SRGBColorSpace})
 const data=new Uint8Array(n*n*4),before=R.getRenderTarget()
 try{
   scene.add(mesh)
   m.customProgramCacheKey=()=>old+'-ground-albedo'
   m.onBeforeCompile=function(s,r){
     compile.call(this,s,r)
     s.fragmentShader=s.fragmentShader.replace(/}\s*$/, 'gl_FragColor=linearToOutputTexel(vec4(diffuseColor.rgb,1.));}')
   }
   m.needsUpdate=true
   R.setRenderTarget(target);R.render(scene,camera)
   R.readRenderTargetPixels(target,0,0,n,n,data)
 }finally{
   R.setRenderTarget(before);target.dispose()
   m.onBeforeCompile=compile;m.customProgramCacheKey=key;m.needsUpdate=true
 }
 const map=new T.DataTexture(data,n,n)
 map.colorSpace=T.SRGBColorSpace
 return map
}

function png(texture){
 const {image}=texture
 const canvas=document.createElement('canvas')
 canvas.width=image.width;canvas.height=image.height
 const ctx=canvas.getContext('2d')
 if(image.data){
   const {data,width,height}=image
   if(data.BYTES_PER_ELEMENT!==1||data.length!==width*height*4)throw Error('Expected RGBA8')
   // Preserve packed numeric channels even when the height in alpha is zero.
   const pixels=new Uint8ClampedArray(data)
   if(texture.colorSpace!==T.SRGBColorSpace)for(let j=3;j<pixels.length;j+=4)pixels[j]=255
   ctx.putImageData(new ImageData(pixels,width,height),0,0)
 }else ctx.drawImage(image,0,0)
 return canvas.toDataURL().split(',')[1]
}

// Recover the actual lens and horizon, including a parent transform,
// optical zoom and a principal point shifted to match a photograph.
export function transferView(camera){
 if(!camera.isPerspectiveCamera)throw Error('Expected a perspective camera')
 const dir=camera.getWorldDirection(new T.Vector3())
 const eye=camera.getWorldPosition(new T.Vector3())
 const right=new T.Vector3().crossVectors(dir,new T.Vector3(0,1,0)).normalize()
 if(!right.lengthSq())throw Error('Vertical views need an explicit survey bearing')
 const up=new T.Vector3().crossVectors(right,dir)
 const axis=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,0)
 const roll=Math.atan2(axis.dot(up),axis.dot(right))*180/Math.PI
 const p=camera.projectionMatrix.elements
 const view=shot({eye:eye.toArray(),target:eye.clone().addScaledVector(dir,20).toArray(),
   fov:2*Math.atan(1/p[5])*180/Math.PI,aspect:p[5]/p[0],roll,shift:p[9]/2,shiftX:-p[8]/2})
 return {...view,projection:camera.projectionMatrix.toArray(),inverse:camera.matrixWorldInverse.toArray()}
}

export async function exportScene({scene,camera:c,land,sky,renderer:R,groundSpan},write){
 const parts=[],groups=[],lights=[],maps=new Map(),skipped=new Set()
 const view=transferView(c)
 const dir=c.getWorldDirection(new T.Vector3()),center=c.getWorldPosition(new T.Vector3())
 // A close street view needs a smaller patch to resolve a paint edge or
 // gravel lip. Retain the second terrain sample outside that patch.
 const span=groundSpan??Math.max(320,Math.abs(dir.y)*3200)
 if(!Number.isFinite(span)||span<=0)throw Error('Invalid ground span')
 const ground=land&&groundMap(R,land,center,span)
 // Keep the local texel density and sample the complete terrain at a lower
 // density beyond it. Clamping a single tile smears its edge to the horizon.
 let background
 if(land){
   if(!land.geometry.boundingBox)land.geometry.computeBoundingBox()
   const {min,max}=land.geometry.boundingBox
   const reach=2*Math.max(center.x-min.x,max.x-center.x,center.z-min.z,max.z-center.z)
   if(reach>span){
     background=groundMap(R,land,center,reach)
     background.center.set(.5,.5)
     background.repeat.setScalar(span/reach)
   }
 }
 function texture(t){
   if(!t?.image)return null
   if(!maps.has(t))maps.set(t,maps.size)
   if(t.matrixAutoUpdate)t.updateMatrix()
   return {id:maps.get(t),flip:t.flipY,matrix:t.matrix.toArray(),srgb:t.colorSpace===T.SRGBColorSpace}
 }
 const M=new T.Matrix4(),V=new T.Vector3(),C=new T.Color()
 const fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
 scene.traverseVisible(o=>{
   if(!o.layers.test(c.layers))return
   if(o.isDirectionalLight&&o.intensity>0)lights.push({strength:o.intensity,rgb:o.color.toArray(),
     direction:o.position.clone().sub(o.target.position).normalize().toArray()})
   if(!o.isMesh)return
   const g=o.geometry,m=o.material,a=g.attributes
   if(!m||!a.position||!m.visible||m.opacity<.08)return
   if(m.isShaderMaterial||Array.isArray(m)){skipped.add(o.name||m.type||'material groups');return}
   if(m.userData?.contactDecal)return
   const terrain=land&&(o===land||o.parent===land)
   const inst=o.isInstancedMesh?o.count:g.isInstancedBufferGeometry?g.instanceCount:1
   const n=a.position.count,start=g.drawRange.start,k=Math.min(g.drawRange.count,(g.index?.count??n)-start)
   if(!n||k<=0||!inst||!Number.isFinite(inst))return
   if(!o.isInstancedMesh&&!a.blockBase&&o.frustumCulled){
     if(!g.boundingSphere)g.computeBoundingSphere()
     const ball=g.boundingSphere.clone().applyMatrix4(o.matrixWorld)
     if(!fr.intersectsSphere(ball)&&ball.distanceToPoint(center)>80)return
   }
   const ids=new Uint32Array(k),remap=new Map()
   for(let j=0;j<k;j++){
     const idx=g.index?g.index.getX(j+start):j+start
     if(!remap.has(idx))remap.set(idx,remap.size)
     ids[j]=remap.get(idx)
   }
   const verts=new Float32Array(remap.size*11)
   const tint=new T.Vector3(...(m.color?.toArray()??[1,1,1]))
   for(const [j,out] of remap){
     V.fromBufferAttribute(a.position,j).toArray(verts,out*11)
     if(terrain){
       verts[out*11+6]=(V.x-center.x)/span+.5
       verts[out*11+7]=.5-(V.z-center.z)/span
     }else if(a.uv){
       verts[out*11+6]=a.uv.getX(j);verts[out*11+7]=a.uv.getY(j)
     }
     if(m.vertexColors&&a.color&&!terrain)V.fromBufferAttribute(a.color,j)
     else V.set(1,1,1)
     V.multiply(tint).toArray(verts,out*11+3)
     if(a.normal)V.fromBufferAttribute(a.normal,j).toArray(verts,out*11+8)
   }
   const trans=new Float32Array(inst*19)
   for(let j=0;j<inst;j++){
     C.setRGB(1,1,1)
     if(o.isInstancedMesh){
       o.getMatrixAt(j,M);M.premultiply(o.matrixWorld)
       if(o.instanceColor)o.getColorAt(j,C)
     }else if(a.blockBase){
       const b=m.userData.poses.image.data.subarray((a.blockBase.getX(j>>6)+j%64)*16)
       M.set(...b.subarray(0,12),0,0,0,1).premultiply(o.matrixWorld);C.fromArray(b,12)
     }else M.copy(o.matrixWorld)
     M.toArray(trans,j*19);C.toArray(trans,j*19+16)
   }
   const material={rough:m.roughness??.88,metal:m.metalness??0,opacity:m.opacity,cut:m.alphaTest,
     color:texture(terrain?ground:m.map),distant:terrain?texture(background):null,
     normal:terrain?null:texture(m.normalMap),
     roughness:texture(m.roughnessMap),metalness:texture(m.metalnessMap),
     bump:m.normalScale?.toArray(),emission:m.emissive?.clone().multiplyScalar(m.emissiveIntensity).toArray(),
     terrain:!!terrain}
   // Preserve per-instance UV windows on sliced foliage. Do not duplicate
   // a texture or material for every tree.
   const {cols,rows,atlasInset}=o.userData
   const atlas=a.corner&&cols&&rows&&atlasInset!=null
     ? {cols,rows,inset:atlasInset,corners:Array.from(a.corner.array.subarray(0,inst*2))}:undefined
   groups.push({n:remap.size,k,inst,atlas,name:o.name,smooth:!!a.normal&&!m.flatShading,material})
   parts.push(verts,ids,trans)
 })
 const info={view,lights,groups,exposure:R.toneMappingExposure,sky:texture(sky??scene.environment),
   rotation:scene.environmentRotation.y,skipped:[...skipped]}
 const blob=new Blob(parts)
 for(let x=0;x<blob.size;x+=1500000){
   const str=await new Promise((ok,fail)=>{
     const reader=new FileReader()
     reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=fail
     reader.readAsDataURL(blob.slice(x,x+1500000))
   })
   await write('scene.bin',str)
 }
 for(const [map,id] of maps)await write(id+'.png',png(map))
 return info
}
