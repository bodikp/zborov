// Exterior of the choir, KE-WM-3915086 and KE-WM-53530624.
// A tile spans three lancets and two saddle-bar intervals. Small colour
// changes and pane normals suggest the uneven surface behind the lead.
export function choirGlass(n=512){
  const rgb=new Uint8ClampedArray(n*n*4),normal=new Uint8ClampedArray(rgb.length),
    ormh=new Uint8ClampedArray(rgb.length);
  const {abs,cos,sin,floor,min,PI}=Math;
  const fract=t=>t-floor(t);
  const edge=t=>abs(t-Math.round(t));
  const hash=(a,b)=>fract(sin(a*457.3+b*37.71)*43973.13);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=4*(y*n+x),u=x*3/n,v=y*2/n;
    const a=fract(u)-.5,b=fract(v)-.5;
    const dx=abs(a),dy=abs(b),border=.369-dx;
    const p=a/.34,q=b/.312,r=abs(p)+abs(q);
    // An outer lozenge surrounds a smaller foil and corner quarries.
    const diamond=abs(r-1),angle=Math.atan2(q,p);
    const bud=Math.hypot(p,q)-.35-.072*cos(4*angle);
    const lattice=min(edge((p+q)*2),edge((p-q)*2));
    const lead=abs(border)<.017||dy>.485||
      (border>0&&(diamond<.044||abs(bud)<.032||lattice<.036&&bud>0));
    const cell=floor((p+q)*2)+floor(u)*13,row=floor((p-q)*2)+floor(v)*11;
    const tone=hash(cell,row),tilt=hash(row,cell),grain=hash(x,y)-.5;
    const c=lead?0x29292e:border<0?0x938569:bud<0?0xb6cde5:
      diamond<.191?0x9f917d:r<1?0x7289af:tone<.22?0x675964:0x546587;
    const light=.82+.19*tone+.071*grain+.041*cos(PI*6*u+2*sin(PI*v*8));
    for(let k=0;k<3;k++)rgb[i+k]=((c>>(16-8*k))&255)*light;
    rgb[i+3]=255;
    normal[i]=128+(tone-.5)*22+4*sin(7*p+q)+grain*3;
    normal[i+1]=128+(tilt-.5)*22+5*cos(p-8*q)+grain*3;
    normal[i+2]=254;normal[i+3]=255;
    ormh[i]=lead?155:251;ormh[i+1]=lead?248:104+52*tilt;
    ormh[i+2]=lead?160:127+3*grain;ormh[i+3]=255;
  }
  return {n,rgb,normal,ormh};
}
