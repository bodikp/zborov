import {fields} from './church-panels.js';
import * as T from 'three';
import {span} from './catalog.js';

// Coordinates measured on the 620 × 412 proof, from the top left. Physical
// frames, figures, background, gilding and open space remain separate.
export function stElisabethSurfaces(batch){
  let altar=false,portal=false,doors=false,pews=false;
  const {size:[width,height],rects}=fields.panelPainting;
  const tint=new T.Color();
  return {...batch,part(id){
    portal=id.includes('.exterior.transept.north.portal');
    doors=portal&&id.endsWith('.doors');
    pews=id.includes('.interior.nave.pews');
    altar=id.endsWith('.interior.choir.high-altar');
    batch.part(id);
  },quad(key,colour,A,B,C,D,shade,along,metric,...rest){
    // The portal blocks are already separate solids with recessed joints.
    // Keep mineral structure in the faces without a second masonry grid.
    if(portal&&key==='bandStone'){
      key='carvedStone';
      const h=(A[1]+C[1])/2;
      const v=.94+.092*Math.cos(.98*A[0]+2.71*h);
      colour=tint.set(colour).lerp(new T.Color(0xbbaa99),.19).multiplyScalar(v).toArray();
    }else if(doors&&key==='joinery'){
      key='varnishedWood';
      colour=tint.set(colour).multiplyScalar(1.23).toArray();
    }else if(pews&&key==='varnishedWood'){
      colour=tint.set(colour).multiplyScalar(1.49+.21*Math.sin(4*A[0])).toArray();
    }else if(key==='skim'&&colour===0xe7b65d)colour=0xe4c580;
    if(altar&&key==='boards'&&(colour===0x963d22||colour===0x51291b)){
      const x=(A[2]+C[2])/2+9.5;
      const column=x< -3.3?0:x<0?1:x<3.3?2:3;
      const row=Math.round(((A[1]+C[1])/2-4.4)/1.68);
      const [l,r,top,bottom]=rects[4*row+column];
      metric=[[l,bottom],[r,bottom],[r,top],[l,top]].map(([u,v])=>
        [u/width*span/1000,(1-v/height)*span/1000]);
      key='panelPainting';colour=0xffffff;
    }else if(altar&&key==='joinery'&&colour===0xf6b846){
      key='burnishedSheet';colour=0xefac44;
    }
    batch.quad(key,colour,A,B,C,D,shade,along,metric,...rest);
  }};
}
