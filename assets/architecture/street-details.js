// Enamel address plate and brass digits. Only use the known street number.
// Strokes are in a unit-high sign frame, independent of frontage width.
const glyphs={
  0:[[0,0,0,1,.62,1,.62,0,0,0]],1:[[0,.79,.31,1,.31,0],[.03,0,.59,0]],
  2:[[0,.8,.12,1,.51,1,.62,.8,.62,.65,0,0,.62,0]],
  3:[[0,.99,.62,.99,.29,.54,.6,.44,.6,.12,.45,0,0,0]],
  4:[[.51,0,.51,1,0,.32,.65,.32]],5:[[.62,1,0,1,0,.56,.47,.56,.62,.4,.62,.14,.47,0,0,0]],
  6:[[.55,1,.23,1,0,.7,0,.12,.13,0,.5,0,.62,.11,.62,.47,0,.47]],
  7:[[0,1,.62,1,.13,0]],8:[[0,.5,0,1,.62,1,.62,0,0,0,0,.5,.62,.5]],
  9:[[.08,0,.36,0,.62,.31,.62,1,0,1,0,.53,.62,.53]]
};
export function numberPlate(f,x,y,z,number){
  if(!/^\d{1,3}$/.test(number))return;
  const text=String(number),w=.134*text.length+.114;
  f.box('metal',0xf5eadb,x,y,z,w,.275,.038);
  f.pane('metal',0x692e27,x,y,z+.022,w-.024,.251);
  for(let i=0;i<text.length;i++){
    const u=x+(i-text.length/2)*.134+.02;
    const p=(a,b)=>[u+a*.15,y-.075+b*.15];
    for(const t of glyphs[text[i]])for(let j=2;j<t.length;j+=2)
      f.strip('skim',0xfff5db,p(t[j-2],t[j-1]),p(t[j],t[j+1]),z+.025,.017);
  }
}

// A projecting iron bracket, a painted double-sided tablet and a gilded
// edge. No tenant names or logos are inferred from old shop photographs.
export function tradeSign(f,x,y,c,shape){
  f.box('metal',0x383934,x,y,.67,.045,.052,.99);
  f.box('metal',0x383934,x,y-.11,.21,.101,.39,.14);
  for(const k of [-1,1]){
    f.box('metal',0x565349,x,y-.12,.77+.21*k,.026,.24,.027);
    const point=(t,r)=>[x+k*.041,y-.5+.313*r*Math.sin(t),.77+.389*r*Math.cos(t)];
    const n=shape?24:8;
    for(let i=0;i<n;i++){
      const a=(i+.5)*Math.PI*2/n,b=(i+1.5)*Math.PI*2/n;
      f.quad('boards',c,point(a,0),point(a,1),point(b,1),point(b,0));
      const rim=(t,r)=>[x+k*.047,...point(t,r).slice(1)];
      f.quad('metal',0xd3b379,rim(a,.84),rim(a,.9),rim(b,.9),rim(b,.84));
      if(k===1)f.quad('metal',0x544538,point(a,1),point(b,1),
        [x-.041,...point(b,1).slice(1)],[x-.041,...point(a,1).slice(1)]);
    }
  }
}
