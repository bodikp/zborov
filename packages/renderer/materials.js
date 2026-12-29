import * as T from 'three'
export const dust={value:0}
const shaderNoise=`
float hash2(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float wobble(vec2 p){vec2 i=floor(p),t=fract(p);t=t*t*(3.-2.*t);return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),t.x),mix(hash2(i+vec2(0.,1.)),hash2(i+1.),t.x),t.y);}
float layer(vec2 p){return .53*wobble(p)+.28*wobble(p*2.17+5.5)+.14*wobble(p*4.6)+.05*wobble(p*13.3);}
`
export function surface(mat,tex,code,normal=''){
 mat.onBeforeCompile=S=>{
 S.uniforms.frost=dust
 if(mat.userData.currentSurvey)S.uniforms.currentSurvey=mat.userData.currentSurvey
 const append='uniform float frost; uniform float currentSurvey;'+Object.keys(tex).map(k=>{S.uniforms[k]={value:tex[k]};return 'uniform sampler2D '+k+';'}).join('\n')
 S.vertexShader='varying vec3 vWorldP; varying vec3 vRawN;\n'+S.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWorldP=position;vRawN=normal;')
 S.fragmentShader=append+'\nvarying vec3 vWorldP; varying vec3 vRawN;\n'+shaderNoise+S.fragmentShader.replace('#include <color_fragment>',code)
 if(normal) S.fragmentShader=S.fragmentShader.replace('#include <normal_fragment_maps>',normal)
 }
 mat.customProgramCacheKey=()=>code;return mat
}

export async function textureSet(assets,small,shared){
 const maps=shared||{},loader=new T.TextureLoader()
 const late=[]
 if(!shared)await Promise.all(Object.keys(assets).filter(k=>k.endsWith('.webp')||k==='oak.png').map(async k=>{
 const key=k.split('.')[0], normals=k.endsWith('N.webp')||k.includes('_nor_gl')||['normal.webp','plastern.webp','cliffn.webp'].includes(k)
 // Use a full-size GPU map only when its pixels are in memory.
 const primary=['sky','stones','normal','plaster','grass','tree2','carpentryOak','carpentryShake','carpentryTile','wood_table_001_diff'].includes(key)
 const leaf=k.startsWith('tree')||k.startsWith('oak')
 const c=document.createElement('canvas');c.width=c.height=4
 const brush=c.getContext('2d')
 brush.fillStyle=normals?'#8080ff':leaf?'transparent':key==='cliff'?'#736d64':key==='leaves'?'#8c7758':'#978877'
 brush.fillRect(0,0,4,4)
 const tex=new T.CanvasTexture(c)
 if(!normals)tex.colorSpace=T.SRGBColorSpace
 if(!k.startsWith('sky')&&!leaf)tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.anisotropy=small?4:6;maps[key]=tex
 async function load(){
  if(!assets[k])return
  try{
    const t=await loader.loadAsync(assets[k])
    tex.dispose()
    if(k==='sky.webp'&&small&&t.image.width>2048){
      const reduced=document.createElement('canvas');reduced.width=2048;reduced.height=1024
      reduced.getContext('2d').drawImage(t.image,0,0,2048,1024)
      tex.image=reduced
    }else tex.image=t.image
    tex.needsUpdate=true
  }catch{console.warn('Using fallback material',key)}
 }
 if(primary)await load()
 else late.push(load)
 }))
 return {maps,late}
}

// The same patch field drives streamed plants. Keep high-frequency colour
// break-up on the ground and filter it out below the pixel footprint.
export const turfDryness=period=>`
 float dryTurf=texture2D(turfStressMap,vWorldP.xz/${period.toFixed(1)}).r;
`

export function turfSurface(material,map,period){
 return surface(material,{turfStressMap:map},`
 #include <color_fragment>
 vec2 coord=vWorldP.xz;
 ${turfDryness(period)}
 float green=layer(coord*.68);
 float fibre=wobble(coord*5.1);
 float stubble=1.-smoothstep(.015,.14,length(fwidth(coord)));
 float fleck=(wobble(coord*25.)-.5)*stubble;
 // A dry lawn still carries short green blades. Only the most exposed
 // tufts reach the colour of straw.
 float wear=smoothstep(.27,1.,.76*dryTurf+.20*green+.25*(fibre-.5)+.32*fleck);
 vec3 pigment=mix(vec3(.48,.62,.47),vec3(1.09,.63,.48),wear);
 diffuseColor.rgb*=pigment*(.76+.38*green+.15*fibre+.46*fleck);
 `)
}
