// Southern roof in KE-WM-192132 and KE-WM-25282218. The white rosettes
// mark two courses, with a shield in place of every fourth upper flower.
// The number of tile joints between motifs is estimated.
const wrap=(x,n)=>x-n*Math.floor(x/n);
const wave=(x,n)=>Math.abs(wrap(x+n/2,n)-n/2);
const cream=0xfff9dd,slate=0x25232c,amber=0xe99621,blue=0x395461;

function glaze(x,y,tone){
  const clay=tone<.24?0x68291d:tone<.65?0x883e23:0xa9592d;
  const band=Math.min(y,59-y),zig=wave(x,12),small=wave(x,6);
  if(band<4)return [slate,clay,amber,clay][band];
  if(band<12){
    if(Math.abs(band-6-small)<1.1)return amber;
    return band<8||band>10?slate:clay;
  }
  if(y<17){
    if(Math.abs(y-13)<1&&small<1)return cream;
    return y<16?slate:clay;
  }
  if(y>43)return (y===45||y===48)&&small<1?amber:tone<.37?slate:clay;
  // Hexagonal shoulders taper to a point below the double cross.
  const dx=wave(x,48);
  const w=y>=32?9-(y-32)*.8:(y-21)*.818;
  if(y>=20&&y<=39&&dx<=w+2){
    if(dx>w+.6)return slate;
    if(dx>w-.7)return amber;
    if(dx>w-1.8)return slate;
    if(wave(x,96)<24){
      if((dx<1&&y>=24&&y<=34)||(dx<3&&y===33)||(dx<4&&y===29))return cream;
      return clay;
    }
    return (y===32&&Math.abs(dx-2)<1)||(y===29&&dx<1)?amber:blue;
  }
  for(const [a,b] of [[zig,31],[6-zig,20]]){
    const r=Math.hypot(a*.81,y-b);
    if(r<1.18)return slate;
    if(r<2.1)return cream;
    if(r<3)return slate;
  }
  const line=Math.min(Math.abs(y-24-zig*.77),Math.abs(y-35-zig*.83));
  if(line<1.14)return amber;
  if(line<2.4)return slate;
  if(y===34&&small<1)return cream;
  return clay;
}

export function elisabethRoof(tile){
  const {n,rgb,normal,ormh}=tile;
  const samples=Array.from({length:60},(_,j)=>Array.from({length:96},(_,k)=>{
    const tone=wrap(Math.sin(k*79.31+j*1.97)*19713,1);
    return [glaze(k+(j%2)*.5,j,tone),tone];
  }));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=4*(x+n*y),u=x*96/n,v=y*60/n;
    let j=Math.floor(v),a=u-(j%2)*.5+.5;
    let f=wrap(a,1)-.5,b=wrap(v,1);
    // Return the shoulder to the tail of the course below.
    const lip=.23*(1-Math.sqrt(Math.max(0,1-4*f*f)));
    const rim=Math.abs(b-lip)<.046;
    if(b<lip){
      j=wrap(j-1,60);
      a=u-(j%2)*.5+.5;
      f=wrap(a,1)-.5;
      b+=1;
    }
    const [colour,tone]=samples[j][wrap(Math.floor(a),96)];
    const shade=(rim||Math.abs(f)>.465?.57:.92+.08*b)*(.89+.19*tone);
    for(let c=0;c<3;c++)rgb[i+c]=Math.min(255,((colour>>(16-8*c))&255)*shade);
    normal[i]=128+25*f;normal[i+1]=rim?65:136;normal[i+2]=rim?235:253;
    ormh[i]=rim?153:248;ormh[i+1]=135+66*tone;ormh[i+2]=rim?96:142;
  }
  return tile;
}
