// CMU 80_34, Bruce Hahne's MotionBuilder BVH. Extract the frontal strokes,
// discarding the calibration, side sweeps and return to rest.
import {readFileSync,writeFileSync} from 'node:fs'
import {BVHLoader} from 'three/addons/loaders/BVHLoader.js'
import {AnimationMixer,Vector3} from 'three'
const {skeleton,clip}=new BVHLoader().parse(readFileSync(process.argv[2],'utf8'))
const root=skeleton.bones[0], mixer=new AnimationMixer(root)
mixer.clipAction(clip).play()
const samples=[]
for(let i=236;i<375;i++){
 mixer.setTime(i/30)
 root.updateMatrixWorld()
 const joint=name=>root.getObjectByName(name).getWorldPosition(new Vector3()).multiplyScalar(.055)
 const hip=joint('Hips'),left=joint('LeftHand'),right=joint('RightHand')
 const hands=left.clone().lerp(right,.5).sub(hip)
 const shoulder=joint('LeftArm').sub(joint('RightArm'))
 samples.push([hands.x,hands.y,hands.z,hip.x,Math.atan2(shoulder.z,shoulder.x),left.y-right.y].map(n=>+n.toFixed(5)))
}
writeFileSync('exports/life/people/rake.json',JSON.stringify(samples))
