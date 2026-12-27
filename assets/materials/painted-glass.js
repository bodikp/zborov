// Eight fields in a 2.4 m square, four 600 mm lights across, two ranks.
// Change their ordering and colour by installation. Folded bands describe
// the distribution of colour at distance, without assigning a figure.
const fract=x=>x-Math.floor(x);
const ruby=0xa00419,blue=0x193b98,teal=0x009364,gold=0xf9b31a,
  white=0xfff9df,ivory=0xffdf95,violet=0x702486;

// Sample one leading pattern. Distances are fractions of the light width.
export function glassField(u,v){
  const i=Math.floor(u*4)+4*Math.floor(v*2),a=fract(u*4),b=fract(v*2);
  const x=a-.5,y=2*b,abs=Math.abs,d=abs(x);
  let tint=white,edge=Math.min(a,1-a,y,2-y);
  const line=(distance,k=1)=>{edge=Math.min(edge,abs(distance)/k)};
  line(d-.46);line(y-.061);line(y-1.94);
  if(d>.455||y<.061||y>1.94){
    tint=fract(y*7)>.56?gold:ivory;
    line(fract(y*7)-.5);
  }else if(i<3){
    // Cusped, gold-framed baldachin. Small roundels and a radiating
    // border share the vertical centre of the light.
    const roof=(i===1?1.157:1.538)-d*(1.12+.23*Math.cos(7*d)),r=Math.hypot(x,y-1.753);
    const crown=i===1?teal:i===2?gold:ruby;
    tint=y>roof?crown:i===2?white:ruby;
    if(y>roof){
      const dot=Math.hypot(fract(x*5)-.5,fract(y*5)-.5);
      if(dot<.138)tint=white;
      if(r<.167)tint=r<.11?white:gold;
      line(.167-r);line(.11-r);
    }else{
      if(i===1&&y>1.03)tint=teal;
      const branch=abs(y-.804);
      if(d<.046||(branch<.045&&d<.197))tint=gold;
      if(d<.06||branch<.06){
        if(d<.2)line(Math.max(d-.199,branch-.047));
        if(branch>.044)line(d-.046);
      }
      if(d>.312)tint=d>.383?ivory:gold;
      line(d-.312);line(d-.383);
    }
    if(abs(y-roof)<.052)tint=gold;
    line(y-roof-.052,1.43);line(y-roof+.052,1.43);
    line(y-.202);line(y-.972);
  }else if(i===7){
    const r=Math.hypot(x,y-1),angle=Math.atan2(y-1,x);
    const border=.305+.096*Math.cos(angle*4);
    tint=r<.069?gold:r<border?white:r<border+.059?ruby:r<.7?teal:blue;
    line(r-.069);line(r-border);line(r-border-.059);
    line(abs(y-1)-d,1.414);
  }else if(i===6){
    // Lozenges on grisaille with an outer ruby band.
    const t=d>.32?fract(y*4):fract(y*2);
    const diamond=d*1.64+abs(t-.5);
    tint=d>.32?(t>.5?gold:ruby):diamond<.19?blue:diamond<.31?gold:white;
    line(d-.32);line(diamond-.19,2.2);line(diamond-.31,2.2);line(diamond-.5,2.2);
  }else{
    const offset=.07*Math.sin(i),r=Math.hypot(x-offset,y-1.492);
    const hem=d-.391+.132*y,angle=Math.atan2(y-1.492,x-offset);
    tint=white;
    if(r<.309)tint=r<.149?ivory:r<.209?0x63302a:gold;
    if(hem<0&&y<1.214-.61*d){
      const fold=fract((x+.153*y+.057*Math.sin(y*5+i))*5);
      tint=fold<.41?[blue,ruby,teal][i-3]:fold<.51?ivory:[teal,blue,ruby][i-3];
      line(fold-.41,5);line(fold-.51,5);
    }
    if(d>.362)tint=fract(y*4)<.6?gold:blue;
    if(r<.309&&r>.208)line(Math.sin(angle*10),22);
    line(r-.149);line(r-.209);line(r-.309);
    if(y<1.214)line(hem);
    line(d-.362);line(y-1.214+.61*d);line(y-.159);
  }
  return {tint,edge};
}
