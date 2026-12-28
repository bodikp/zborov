// Mineral surfaces first built for Hlavná in Prešov. Dimensions in
// metres, with the fine relief in millimetres. Leave local exposure,
// pigment and the layout of replacement blocks to each building.
export function grain(x,y){
  let h=Math.imul(x,374761393)+Math.imul(y,668265263);
  h=Math.imul(h^(h>>>13),1274126177);
  return ((h^(h>>>16))>>>0)/4294967296;
}
export const smooth=t=>t*t*(3-2*t);
export function field(u,v,w,h){
  const a=u*w,b=v*h,i=Math.floor(a),j=Math.floor(b);
  const t=smooth(a-i),s=smooth(b-j);
  const at=(x,y)=>grain((x%w+w)%w,(y%h+h)%h);
  const line=y=>at(i,y)*(1-t)+at(i+1,y)*t;
  return line(j)*(1-s)+line(j+1)*s-.5;
}

export function mineralTile(masonry,n=1024,carved=false){
  const rgb=new Uint8ClampedArray(n*n*4),normal=new Uint8ClampedArray(rgb.length);
  const ormh=new Uint8ClampedArray(rgb.length),height=new Float32Array(n*n);
  const extent=carved?1.2:masonry?4.8:6;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const p=y*n+x,i=p*4,u=x/n,v=y/n;
    const cloud=field(u,v,5,6)+.59*field(u,v,13,15)+.38*field(u,v,33,38);
    const sand=field(u,v,96,92),fine=field(u,v,321,313),graininess=grain(x,y)-.5;
    const runoff=Math.max(0,field(u+.001*sand,v,83,5)+.34*field(u,v,212,9)-.14);
    const pits=Math.max(0,.62*fine-graininess-.48);
    let light=238+cloud*13+sand*9+fine*9+graininess*12-pits*122-runoff*37;
    let relief=cloud*1.25+sand*.64+fine*.53+graininess*.35-pits*2.6;
    let iron=4*cloud,ao=247-pits*85;
    if(carved||masonry){
      // Recessed grains and mineral stains on the exposed face. More
      // closely spaced tooling on the small limestone returns.
      const patch=field(u+.018*sand,v+.013*fine,19,26)+.67*sand+.34*fine;
      const crust=Math.max(0,patch+.5*cloud-.29);
      const streak=Math.max(0,runoff+.38*cloud);
      light+=10*cloud+18*patch-56*crust-22*streak-89*pits;
      iron+=9*patch+14*crust;
      relief+=.47*patch-1.9*crust-.82*streak;
      if(carved){
        light-=6;
        relief=relief*.32+.07*Math.sin(2*Math.PI*(u*61+v*13+cloud));
        iron+=4;
      }
    }
    if(masonry){
      // Alternating ashlar courses with unequal widths and softened arrises.
      // Vary joints at both ends of each stone without breaking the repeat.
      const rowCoord=v*12+.012*sand+.004*fine;
      const row=(Math.floor(rowCoord)+12)%12;
      const colCoord=u*6+grain(13,row)+.011*sand+.005*fine;
      const col=Math.floor(colCoord),dy=rowCoord-Math.floor(rowCoord);
      const joint=k=>k+.32*(grain((k+6)%6,row)-.5);
      const block=colCoord<joint(col)?col-1:colCoord>joint(col+1)?col+1:col;
      const dx=Math.min(colCoord-joint(block),joint(block+1)-colCoord);
      const edge=Math.min(.8*dx,.4*Math.min(dy,1-dy));
      const id=grain((block+6)%6,row+32),lip=smooth(Math.min(1,edge/.017));
      const jointTone=Math.min(1,edge/.005);
      const vein=field(u+.009*cloud,v+.014*sand,11,86);
      const ochre=grain((block+6)%6,row+62)-.5;
      iron+=14*(id-.5)+10*vein+22*ochre;
      light=light-9+(id-.5)*44+vein*26-(1-jointTone)*43-(1-lip)*12;
      relief+=lip*3.2+jointTone*1.4+vein*.54+lip*(id-.5)*1.42;
      ao-=(1-lip)*63;
    }
    height[p]=relief;
    rgb[i]=light+iron;rgb[i+1]=light;rgb[i+2]=light-iron;rgb[i+3]=255;
    ormh[i]=ao;ormh[i+1]=222+fine*22+cloud*15+runoff*24;
    ormh[i+2]=128+relief*10;ormh[i+3]=255;
  }
  return mineralRelief(n,rgb,normal,ormh,height,extent);
}

export function mineralRelief(n,rgb,normal,ormh,height,extent){
  // Central differences of the periodic millimetre height field.
  const sample=(x,y)=>height[((y+n)%n)*n+(x+n)%n];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const dx=(sample(x-1,y)-sample(x+1,y))*n/(2000*extent);
    const dy=(sample(x,y-1)-sample(x,y+1))*n/(2000*extent);
    const s=127/Math.hypot(dx,dy,1),i=4*(y*n+x);
    normal[i]=128+dx*s;normal[i+1]=128+dy*s;normal[i+2]=128+s;normal[i+3]=255;
  }
  return {n,rgb,normal,ormh,extent};
}

export function carvedLimestone(){
  return mineralTile(false,512,true);
}
