import * as T from 'three'
import {seconds} from './studies.js'

const {PI,sin,cos,exp}=Math
const smooth=T.MathUtils.smoothstep
const interval=(t,a,b,fade)=>smooth(t,a-fade,a)*(1-smooth(t,b,b+fade))
const unit=new T.Vector3(1,0,0)

// Use the skin weights to isolate the cornea and lips from the dry skin.
// The same light and environment now give a sharper reflection in the eyes.
export function faceSurface(skin){
 const a=skin.geometry.attributes,wet=new Float32Array(a.position.count)
 for(let i=0;i<wet.length;i++)for(let j=0;j<4;j++){
  const name=skin.skeleton.bones[a.skinIndex.getComponent(i,j)].name
  const w=a.skinWeight.getComponent(i,j)
  if(/_([LR])Eye$/.test(name))wet[i]+=w
  if(/Lip|MouthBottom/.test(name))wet[i]+=.36*w
 }
 skin.geometry.setAttribute('moisture',new T.BufferAttribute(wet,1))
 skin.material.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float moisture; varying float sheen;\n'+
   shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsheen = moisture;')
  shader.fragmentShader='varying float sheen;\n'+shader.fragmentShader.replace(
   '#include <roughnessmap_fragment>',
   '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.19, sheen);')
 }
}

// Solve from the neutral local axes on every seek. Both eyes fixate one
// world point, with the lids following the vertical movement of the iris.
export function expression(model,id){
 const guest=id==='guest',host=id==='host',farmer=id==='farmer'
 const get=n=>model.getObjectByName('Bip01_'+n)
 const joint=n=>{
  const node=get(n)
  return {node,rest:node.position.clone()}
 }
 const eyes=['L','R'].map(s=>{
  const eye=get(s+'Eye')
  return {eye,neutral:eye.quaternion.clone(),top:joint(s+'EyeBlinkTop'),
   bottom:joint(s+'EyeBlinkBottom'),brow:joint(s+'InnerEyebrow'),
   outer:joint(s+'OuterEyebrow'),corner:joint(s+'MouthCorner')}
 })
 const jaw=joint('MJaw'),lip=joint('MBottomLip'),upper=joint('MUpperLip')
 const blinkTimes=guest?[1.13,5.46,8.14,11.68,14.52]:host?[.8,4.32,9.32,13.2]:[2.58]
 const period=farmer?seconds('farmer'):seconds('guest')
 const head=get('Head'),q=new T.Quaternion(),target=new T.Vector3()
 const direction=new T.Vector3(),temp=new T.Vector3()
 const centre=()=>eyes[0].eye.getWorldPosition(new T.Vector3()).lerp(eyes[1].eye.getWorldPosition(temp),.5)
 function pose(time,look){
  const t=time%period
  const pulse=d=>exp(-((d/(d<0?.046:.081))**2))
  const blink=guest||host||farmer?Math.max(...blinkTimes.map(x=>pulse(t-x))):
   pulse((time+(id==='neighbour'?3.34:5.01))%4.13-1.2)
  const phase=2*PI*t/period
  const effort=farmer?interval(t,2.49,2.95,.31):0
  const eyebrow=guest?interval(t,1.19,2,.38)+.6*interval(t,11.53,12.21,.4):
   host?.85*interval(t,3.1,3.67,.36)+interval(t,8.19,8.89,.4):-effort
  if(look){
   target.copy(look)
   // Short fixations alternate between the listener's eyes and the cup.
   const glance=guest?interval(t,3.08,4.33,.14)+.65*interval(t,5.64,7.16,.32)+interval(t,10.32,11.21,.13):
    host?interval(t,7.58,8.08,.12)+interval(t,12.95,13.61,.16):0
   if(!farmer){
    target.y-=.43*glance
    target.z+=.029*Math.tanh(5*sin(phase*6+.23))+.086*glance
   }
   head.getWorldQuaternion(q).invert()
  }
  for(const [i,{eye,neutral,top,bottom,brow,outer,corner}] of eyes.entries()){
   eye.quaternion.copy(neutral)
   let pitch=0
   if(look){
    direction.copy(target).sub(eye.getWorldPosition(temp)).normalize().applyQuaternion(q)
    const forward=temp.copy(unit).applyQuaternion(neutral)
    const aim=eye.quaternion.setFromUnitVectors(forward,direction).multiply(neutral)
    const delta=neutral.angleTo(aim)
    const limit=guest?.25:.33
    if(delta>limit)aim.slerp(neutral,1-limit/delta)
    pitch=direction.copy(unit).applyQuaternion(aim).x-forward.x
   }
   const follow=pitch*.32*(1-blink)
   top.node.position.lerpVectors(top.rest,bottom.rest,.76*blink).x+=follow-.034*effort
   bottom.node.position.lerpVectors(bottom.rest,top.rest,.22*blink).x+=.46*follow+.029*effort
   const asym=i===0?1:.74
   brow.node.position.copy(brow.rest).x+=.148*eyebrow*asym-.038*blink
   outer.node.position.copy(outer.rest).x+=.084*eyebrow*(1.6-asym)
   const smile=guest?interval(t,5.63,8.7,1.1)+.56*interval(t,12,14,.73):
    host?.77*interval(t,5.3,6.61,.83)+interval(t,12.16,13.08,.62):0
   corner.node.position.copy(corner.rest).x+=.174*smile*asym
   corner.node.position.z+=(i===0?1:-1)*.09*smile
  }
  // Short phrases separated by rests. The two actors share the same clock.
  const speaking=guest?interval(t,.19,1.52,.15)+interval(t,8.94,10.66,.22)+interval(t,11.5,12.64,.18):
   host?interval(t,2.05,4.74,.21)+interval(t,5.06,6.15,.18)+interval(t,13,15.48,.27):0
  const syllable=speaking*(.16+.085*cos(phase*48)+.066*sin(phase*31)+.041*sin(phase*67))
  jaw.node.position.copy(jaw.rest).x-=syllable+.064*effort
  lip.node.position.copy(lip.rest).x-=.55*syllable-.049*effort
  upper.node.position.copy(upper.rest).x+=.18*syllable
 }
 return {pose,centre}
}
