import {BufferAttribute,BufferGeometry,Vector3,CanvasTexture,RepeatWrapping,SRGBColorSpace} from 'three';
import {random} from './geometry.js';
import {thinLeaf} from './transmission.js';
import {barkMap} from './materials.js';

// Garden specimens are scaled from saplings to avenue trees. At eye level
// replace each enlarged blade with a short spray attached at the same bud.
// Keep the parent branch, crown silhouette and colour variation.
export function streetSprays(base,level,source){
  const {position,color}=base.attributes;
  const width=level.keep.length,count=position.count/width;
  const ends=level.keep.map(i=>source.getY(i));
  const start=ends.indexOf(Math.min(...ends)),tip=ends.indexOf(Math.max(...ends));
  const rand=random(576);
  const xyz=new Float32Array(count*3*7*3),rgb=new Float32Array(xyz.length);
  const indices=new Uint32Array(count*3*18);
  const origin=new Vector3(),stem=new Vector3(),side=new Vector3(),normal=new Vector3();
  const pt=new Vector3(),axis=new Vector3(),across=new Vector3(),fold=new Vector3();
  let vertex=0,index=0;
  for(let i=0;i<count;i++){
    const first=i*width;
    origin.fromBufferAttribute(position,first+start);
    stem.fromBufferAttribute(position,first+tip).sub(origin);
    const length=stem.length();
    stem.normalize();
    side.set(rand(-1,1),rand(-1,1),rand(-1,1)).cross(stem).normalize();
    normal.crossVectors(stem,side);
    for(const sign of [0,-1,1]){
      axis.copy(stem).addScaledVector(side,sign*rand(.8,1.4)).addScaledVector(normal,rand(-.5,.5)).normalize();
      across.crossVectors(normal,axis).normalize().applyAxisAngle(axis,rand(-.6,.6));
      fold.crossVectors(axis,across);
      const size=length*rand(.49,.67),offset=sign?rand(.21,.39):.37;
      const tone=rand(.78,1.43),warm=rand(.78,1.27);
      const begin=vertex;
      function point(t,x,h){
        pt.copy(origin).addScaledVector(stem,offset*length).addScaledVector(axis,t*size)
          .addScaledVector(across,x*size).addScaledVector(fold,h*size).toArray(xyz,3*vertex);
        const light=tone*(.7+.51*t);
        rgb[3*vertex]=color.getX(first)*light*warm;
        rgb[3*vertex+1]=color.getY(first)*light;
        rgb[3*vertex+2]=color.getZ(first)*light;
        vertex++;
      }
      point(0,0,0);
      point(.29,-.31,.086);point(.71,-.23,.05);point(1,0,-.16);
      point(.71,.23,.024);point(.29,.31,.091);point(.42,0,-.055);
      for(let k=0;k<6;k++){
        indices[index++]=begin+6;indices[index++]=begin+k;indices[index++]=begin+(k+1)%6;
      }
    }
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new BufferAttribute(xyz,3));
  g.setAttribute('color',new BufferAttribute(rgb,3));
  g.setIndex(new BufferAttribute(indices,1));
  g.computeVertexNormals();
  return g;
}

export function streetTrees(park){
  const maps=new Map();
  for(const tree of park.children){
    tree.getObjectByName('Leaves').material.onBeforeCompile=thinLeaf;
    const kind=tree.name.includes('oak')?'oak':'lime';
    if(!maps.has(kind)){
      const canvas=document.createElement('canvas');
      canvas.width=384;canvas.height=576;
      canvas.getContext('2d').drawImage(barkMap(kind),0,0,384,576);
      const texture=new CanvasTexture(canvas);
      texture.colorSpace=SRGBColorSpace;
      texture.wrapS=texture.wrapT=RepeatWrapping;
      maps.set(kind,texture);
    }
    const bark=tree.getObjectByName('Bark').material;
    bark.color.set(0xffffff);
    bark.map=bark.bumpMap=maps.get(kind);
    bark.bumpScale=.008;
  }
  return ()=>{for(const map of maps.values())map.dispose()};
}
