import {toolsFor} from './batch.js';

// The entrance and nave face +Z in the local frame. The widened west end
// follows the 2025 roof plan. All vertical dimensions are estimates.
export function buildStAnneChurch(batch,point=(...p)=>p){
  const {box,quad}=toolsFor(batch,point);
  const ochre=0xe5bc70,cream=0xffebc0,base=0x907e68,slate=0x555860,bronze=0x434b48;
  const wall=(c,...args)=>box('limewash',c,...args);
  const metal=(c,...args)=>box('metal',c,...args);
  function arch(frame,x,y,z,r,h){
    const t=toolsFor(batch,frame);
    for(const [radius,offset,c] of [[r+.18,0,cream],[r,.05,0x293039]]){
      t.box('plain',c,x,y+h/2,z+offset,radius*2,h,.1);
      const p=a=>[x+Math.cos(a)*radius,y+h+Math.sin(a)*radius,z+offset+.051];
      const centre=[x,y+h,z+offset+.051];
      for(let i=0;i<16;i++)t.quad('plain',c,centre,p(i*Math.PI/16),p((i+1)*Math.PI/16),centre);
    }
    t.box('metal',bronze,x,y+h*.5,z+.126,.07,h+r,.055);
    for(let j=0;j<6;j++)t.box('metal',0x68635a,x,y+h*j/6,z+.125,2*r,.055,.06);
    t.box('limewash',cream,x,y-.11,z,2*r+.6,.22,.42);
  }
  function roof(w,z0,z1,h,rise,hip=0){
    for(const s of [-1,1]){
      quad('standing',slate,[s*w,h,z0],[s*w,h,z1],[0,h+rise,z1],[0,h+rise,z0+hip]);
      metal(bronze,s*w,h,z0+(z1-z0)/2,.17,.22,z1-z0);
    }
    for(const z of [z0,z1]){
      const peak=[0,h+rise,z+(z===z0?hip:0)];
      if(z===z0&&hip){
        quad('standing',slate,[-w,h,z],[w,h,z],peak,peak);
        metal(bronze,0,h,z,2*w,.21,.17);
        continue;
      }
      quad('limewash',ochre,[-w,h,z],[w,h,z],peak,peak);
    }
  }
  for(const [w,z,d,h] of [[11.8,-4.2,12.2,8.9],[26.2,-18.1,15.6,6.55]]){
    wall(ochre,0,(h-1)/2,z,w,h+1,d);
    box('plain',base,0,.06,z,w+.23,1.38,d+.22);
    wall(cream,0,h-.22,z,w+.45,.45,d+.45);
    for(const s of [-1,1]){
      const side=(a,b,c)=>point(s*c,b,z-s*a);
      for(const k of [-1,0,1])arch(side,k*d*.29,1.9,w/2,.76,h-3.65);
      for(const k of [-1,1])wall(cream,s*(w/2-.31),h/2,z+k*(d/2-.34),.76,h,.86);
    }
  }
  roof(13.5,-26.35,-10.05,6.65,4.1,5.6);
  roof(6.24,-26.5,2.23,9,3.65,4.5);
  for(const s of [-1,1]){
    for(const x of [8.1,11.2])arch(point,x*s,1.85,-10.28,.68,2.9);
    arch(point,4.3*s,2.35,1.91,.62,3.9);
    wall(cream,s*5.51,4.45,2,.63,8.9,.55);
  }
  wall(ochre,0,9.8,0,5.55,20.8,5.55);
  for(const [y,w,h] of [[.3,5.9,.6],[9.1,5.86,.32],[13.95,5.96,.36],[14.4,5.76,.17],[19.85,5.86,.3],[20.2,6.18,.38]]){
    wall(cream,0,y,0,w,h,w);
  }
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
    const face=(x,y,z)=>point(c*x+s*z,y,c*z-s*x);
    arch(face,0,15.18,2.78,.77,2.15);
    const t=toolsFor(batch,face);
    for(const x of [-2.48,2.48])t.box('limewash',cream,x,17.08,2.8,.32,5.1,.16);
    t.box('limewash',cream,0,18.96,2.82,.13,1.04,.12);
    t.box('limewash',cream,0,19.1,2.82,.75,.13,.12);
  }
  // Projecting masonry surround, paired timber leaves and sill.
  for(const s of [-1,1]){
    wall(cream,s*1.48,1.54,2.93,.28,2.72,.38);
    wall(cream,s*1.48,2.87,2.98,.42,.19,.46);
    box('ashlar',base,s*1.48,.5,2.96,.4,.52,.47);
    metal(0xc59a52,s*.145,1.48,3.16,.046,.39,.075);
    for(let i=0;i<3;i++)metal(0x473e34,s*1.05,.7+.79*i,3.15,.24,.057,.065);
  }
  for(let i=0;i<23;i++){
    const p=(j,r)=>[r*Math.cos(j*Math.PI/23),2.94+r*Math.sin(j*Math.PI/23),3.12];
    quad('limewash',i===11?0xe6ce99:cream,p(i,1.33),p(i,1.65),p(i+1,1.65),p(i+1,1.33));
  }
  arch(point,0,.35,2.8,1.18,2.6);
  for(const s of [-1,1]){
    box('joinery',0x65452d,s*.57,1.58,3,1.12,2.52,.14);
    for(let j=0;j<3;j++)box('joinery',0x896442,s*.57,.84+j*.73,3.09,.87,.56,.07);
  }
  for(let i=0;i<4;i++)box('plain',base,0,.28-i*.103,3.29+i*.35,4.7,.19,.39);
  const profile=[[20.4,3.3],[20.75,3.24],[21.15,2.48],[21.85,2],[22.8,2.17],[23.6,1.95],[24.65,1.12],[25.5,.62],[27.2,.17]];
  const ring=([y,r],i)=>[r*Math.sin(i*Math.PI/4+.3927),y,r*Math.cos(i*Math.PI/4+.3927)];
  for(let k=1;k<profile.length;k++)for(let i=0;i<8;i++){
    const a=profile[k-1],b=profile[k];
    quad('metal',i%2?bronze:0x4e5b58,ring(a,i),ring(a,i+1),ring(b,i+1),ring(b,i));
  }
  metal(0xb78c3e,0,27.38,0,.47,.45,.47);
  metal(bronze,0,28.42,0,.115,2.2,.115);
  metal(bronze,0,28.82,0,1.26,.12,.12);
}
