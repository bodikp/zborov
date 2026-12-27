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

// Four medallion lights on pale glass. The panels share the stained
// glass finish and vary in emblem, figure, crown and mantle. Colours
// stand for the observed patches. The small arms have no identification.
export function heraldicField(u,v){
  const i=Math.floor(u*4),x=fract(u*4)-.5,y=v*4,d=Math.abs(x);
  const light=0xf2efda,ink=0x512c23;
  let tint=light,edge=Math.min(.5-d,y,4-y);
  const line=q=>{edge=Math.min(edge,Math.abs(q))};
  line(y-1.317);line(y-2.732);
  if(y>=1.317&&y<=2.732){
    const dy=y-2.011,r=Math.hypot(x,dy),a=Math.atan2(dy,x);
    const border=.422+.072*Math.cos(4*a),rim=[ruby,ruby,violet,blue][i];
    // Four rounded lobes, with a seated bust occupying the lower half.
    line(r-border);
    if(r<border){
      const lean=[-.036,.042,-.064,.018][i],cx=x+lean,cy=dy-.136;
      const halo=Math.hypot(cx,cy),face=Math.hypot(cx*1.15,cy*1.07);
      tint=r>border-.033?rim:i<2?ruby:white;
      line(r-border+.033);
      if(dy<-.018-.59*cx*cx){
        const fold=fract((cx+dy*(i%2?.46:-.36)+.023*Math.sin(14*dy))*6);
        tint=[ivory,0xc47534,0x9e331f,0x27467b][i];
        if(fold<.41)tint=[white,ivory,teal,0x603625][i];
        line((fold-.41)/6);
        const book=Math.abs(cx+.28*dy)+1.6*Math.abs(dy+.183);
        if(book<.219)tint=book>.163?gold:ivory;
        line(book-.219);
      }
      if(halo<.193)tint=halo<.167?ivory:gold;
      if(face<.139)tint=face>.101||cy>.056?ink:0xd28c60;
      line(halo-.193);line(face-.12);
      if(face<.09){
        line(cy+.048);
        if(Math.abs(cx)>.024)line(cy-.008);
      }
    }
  }else if(y<1.317){
    const b=y-.661;
    if(i===0){
      const outer=Math.hypot(x,b*1.18);
      if(outer<.337){
        tint=outer>.285?gold:blue;
        // Animal in profile, with a raised foreleg and turned tail.
        const bar=(u,v,p,q,r)=>{
          const t=Math.max(0,Math.min(1,((x-u)*p+(b-v)*q)/(p*p+q*q)));
          return Math.hypot(x-u-p*t,b-v-q*t)-r;
        };
        const silhouette=Math.min(Math.hypot(.38*x,b)-.042,
          bar(.073,.021,.036,.052,.057),bar(.105,.084,.042,.008,.034),
          bar(.052,-.028,.05,-.058,.024),bar(.096,-.081,.083,-.009,.017),
          bar(-.075,-.016,-.057,-.059,.032),bar(-.131,-.066,-.015,-.033,.016),
          bar(-.099,.001,-.063,.068,.013),bar(-.163,.065,.051,.071,.013));
        if(silhouette<0||Math.abs(b+.126)<.014)tint=gold;
        line(b+.126);line(silhouette);
      }
      line(outer-.337);
    }else{
      // A tapered lower point, an asymmetric mantle and a narrow crown.
      const xx=i===2?fract(2*x)-.5:x;
      const w=.336-.155*Math.pow(Math.max(0,-b/.43),2),side=Math.abs(xx)-w;
      if(Math.abs(b)<.334&&side<0){
        const a=xx+.536*b;
        tint=i===1?0x348298:b*xx<0?teal:ruby;
        if(i===2&&x>0){
          const saw=xx+Math.abs(fract(5*b)-.5)*.751-.183;
          tint=saw>0?gold:ruby;
          line(saw*.52);
        }else if(i===1){
          // A pale left-facing profile in the blue field.
          const outline=Math.min(Math.hypot(x-.011,(b-.035)*.85)-.128,
            Math.abs(x+.103)+Math.abs(b-.012)-.066,Math.max(Math.abs(x-.046)-.064,Math.abs(b+.097)-.093));
          if(outline<0){
            tint=b>.055-.37*x&&x>-.11?ivory:0xb57564;
            if(x<-.029&&Math.abs(b-.04)<.011)tint=ink;
          }
          line(outline);
        }else{
          if(Math.abs(a)<.076)tint=gold;
          line(Math.abs(a)-.076);
          line(b);line(xx);
        }
      }else if(i===1&&d<.448&&Math.abs(b)<.263)tint=ruby;
      if(Math.abs(b)<.34)line(side);
      if(side<0)line(Math.abs(b)-.334);
      const point=.472+.109*Math.abs(Math.sin(23*x));
      if(d<.26&&b>.36&&b<point){
        tint=b>.423?gold:0x935217;
        line(b-.423);line(b-point);
      }
    }
  }
  return {tint,edge};
}
