// Footprints outside the house families. Use measured dimensions even when
// the short side cannot accommodate a standard residential bay.
import {facade,roof,downpipe,balustrade} from './components.js';
import {sample} from './resolve.js';
import {letters} from './metal-letters.js';

export function secondary(t,{id,width,depth,kind,tone},height){
  const flats=kind==='apartments',open=kind==='carport';
  const top=flats?Math.max(9,height):height;
  const paint=[0xd9cba8,0xebd9c7,0xdcd4c2,0xe0ab81,0xc9bcab][Math.floor(sample(id,'wall')*5)];
  for(let i=0;i<4;i++){
    const w=i%2?depth:width,d=i%2?width:depth;
    const wall=t.at(0,0,0,i*Math.PI/2).at(0,0,d/2);
    if(open){
      wall.box('boards',0x735139,w/2-.1,top/2-.4,-.1,.2,top+.8,.2);
      wall.box('boards',0x664433,0,top-.13,-.1,w,.26,.2);
      continue;
    }
    const holes=[],levels=Math.max(1,Math.round(top/3.12)),n=Math.max(1,Math.floor(w/3.1));
    for(let j=0;j<n;j++)for(let k=0;k<levels;k++){
      const x=w*((j+.5)/n-.5),entry=!i&&!k&&j===Math.floor(n/2);
      if(w<1.48||(!entry&&w<2.7))continue;
      const h=entry?2.12:1.21;
      holes.push({x,y:entry?1.12:(k+.55)*top/levels,w:entry?1.04:1.43,h,kind:entry?'door':'window',frame:'white'});
      if(flats&&k>0&&i%2===0&&j%3===1){
        wall.box('masonryBase',0xbcbaba,x,k*top/levels,.59,2.9,.19,1.25);
        balustrade(wall,x,k*top/levels,1.15,2.84);
      }
    }
    facade(wall,w,-2,top,holes,{color:paint,seed:id});
    downpipe(wall,-w/2+.18,top);
  }
  if(flats){
    t.box('standing',tone??0x726c68,0,top,0,width+.42,.37,depth+.42);
    return;
  }
  const long=Math.max(width,depth),short=Math.min(width,depth);
  const ridge=t.at(0,0,0,width<depth?Math.PI/2:0);
  const peak=top+Math.min(4,.34*short);
  roof(ridge,{length:long,depth:short,front:top,peak,cover:'standing',tone:tone??0x706a66});
  for(const s of [-1,1])ridge.polygon('render',paint,[[s*long/2,top,-short/2],[s*long/2,top,short/2],[s*long/2,peak,0]]);
}

// A radial glazed spring enclosure. The angular bays and overhanging eaves
// are independent of the site and the placement selects the entrance face.
export function springPavilion(t,{radius,height,panels,trim,frame}){
  const a=Math.PI/panels,r=radius*Math.cos(a),w=2*radius*Math.sin(a);
  for(let i=0;i<panels;i++){
    const face=t.at(0,0,0,2*a*i).at(0,0,r);
    const edge=w*.59;
    face.polygon('standing',trim,[[-edge,height,.18*r],[edge,height,.18*r],[0,height+.63,-r]]);
    face.box('enamel',trim,0,height-.06,.18*r,2*edge,.15,.11);
    face.box('masonryBase',0x938981,0,-.88,0,w,2,.21);
    face.box('render',frame,0,height-.23,0,w,.45,.18);
    for(const s of [-1,1]){
      face.pipe('enamel',trim,[s*w*.46,.08,0],[s*w*.49,height,0],.16,6,.29);
      if(i)face.pane('glass',0x65868b,s*w*.22,height/2,0,w*.44,height-.3);
      for(const y of [.22,1.18,2.48,height-.48])face.box('joinery',frame,s*w*.22,y,.04,w*.44,.09,.12);
      face.box('joinery',frame,s*w*.22,height/2,.04,.072,height,.13);
    }
    face.box('joinery',frame,0,height/2,.08,.13,height,.15);
    face.polygon('paving',0xb3aaa0,[[-w/2,.12,0],[w/2,.12,0],[0,.12,-r]]);
  }
}

// Projecting grocery blade on the street side of a doorway.
export function shopBlade(t,text){
  const height=.19*text.length+.12;
  t.box('enamel',0x932817,0,0,0,.07,height,.37);
  for(const y of [-.64,.64])t.box('zinc',0x86817a,0,y,-.28,.052,.047,.32);
  for(const side of [-1,1]){
    const face=t.at(side*.041,height/2-.23,0,side*Math.PI/2);
    for(const [i,ch] of [...text].entries()){
      const strokes=ch==='Y'?[[0,1,.5,.54,1,1],[.5,.54,.5,0]]:letters[ch];
      const p=(x,y)=>[(x-.5)*.11,y*.15-i*.19,0];
      for(const path of strokes)for(let j=2;j<path.length;j+=2)
        face.pipe('enamel',0xfff3d7,p(path[j-2],path[j-1]),p(path[j],path[j+1]),.011,4);
    }
  }
}
