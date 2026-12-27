// St Elisabeth, rebuilt state. All levels here are model parameters above
// nominal paving. See the 2026 decisions for the limits of each reconstruction.
import {identify} from './ke-elisabeth-parts.js';
import {moulding,ogee,openPinnacle,paintedLancets,vaultRib,fourLightHead} from './gothic.js';
import {armStar,choirVault} from './ke-elisabeth-vaults.js';
import {oratory,stairFront} from './ke-elisabeth-oratory.js';
import {fittings} from './ke-elisabeth-fittings.js';
import {turn,elevation,wall} from './stonework.js';
const bronze=0x70543b,stone='bandStone',chalk=0xe6e1d8,ash=0x9e948e,grey=0x817773,
  ochre=0xe7b65d,wood=0x503021,ebony=0x291e1b,gold=0xf6b846,pi=Math.PI;
const axis=-9.5;
export const pavementTint=0xba9a76;
const face=(b,x,z,a)=>elevation(b,wall(x,z,a));

function pier(batch,x,z,high){
  const r=high?.62:.4,h=high?15.3:8.34;
  turn(batch,x,z,[[.05,r*1.42],[.42,r*1.42,grey],[.83,r,ash],[h-.27,r,chalk],[h,r*1.25,ash],[h+.16,r*1.25,chalk]]);
  for(let j=0;j<8;j++){
    const a=j*pi/4,t=r*.24;
    turn(batch,x+r*Math.cos(a),z+r*Math.sin(a),
      [[.47,t*1.3],[.94,t,ash],[h-.54,t,chalk],[h-.25,t*1.45,ash],[h,t*1.45,chalk]],6);
  }
}

// A rib has a projecting keel and two bevels. Its path follows the web,
// including the changes of slope where a star or a lozenge meets another rib.
function rib(d,path,r){
  for(let j=0;j<10;j++){
    const a=path(j/10),b=path((j+1)/10);
    const w=r/Math.hypot(b[0]-a[0],b[2]-a[2]);
    const edge=(p,s)=>[p[0]+s*(b[2]-a[2])*w,p[1]-(s?.02:r*1.47),p[2]-s*(b[0]-a[0])*w];
    for(const s of [-1,1])d.quad(stone,s===1?ash:chalk,edge(a,s),edge(a,0),edge(b,0),edge(b,s));
  }
}

// Two intersecting circular arcs. The aisle's longitudinal web and
// the stone reveal under it must meet along exactly the same curve.
const pointed=t=>Math.sqrt(Math.max(0,(4-(1+Math.abs(t))**2)/3));

function cell(batch,x0,x1,z0,z1,kind,outerEdge){
  const arm=kind==='arm';
  const d=arm?elevation(batch,(u,y,v)=>[-v,y,u]):elevation(batch),low=kind==='aisle',cross=kind==='crossing';
  const bottom=low?8.21:15.22,top=low?11.88:23.71;
  const pt=(u,v)=>{
    const arch=t=>Math.cos(t*pi/2);
    // In the nave a high formeret rises around each clerestory light.
    // Blend the two surfaces instead of intersecting two planar wedges
    // in the light path. Preserve the transverse arch at each end.
    const t=Math.abs(v),section=arch(v);
    const y=bottom+(top-bottom)*(kind==='nave'||arm?
      section+.807*(1-section)*Math.max(0,1-u*u)**.69*t**2.2:
      Math.max(section,low?.93*pointed(u):arch(u)*(cross?1:.63)));
    const x=(x0+x1+u*(x1-x0))/2;
    const furthest=outerEdge?outerEdge(x):z1;
    return [x,y,z0+(furthest-z0)*(1+v)/2];
  };
  const line=(a,b,r)=>{
    const path=t=>pt(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);
    if(kind==='nave'||arm)vaultRib(d,path,r*.721,16,0xd3c6b7);
    else rib(d,path,r);
  };
  const n=low?16:kind==='nave'||arm?28:18;
  for(let j=0;j<n;j++)for(let k=0;k<n;k++){
    const point=(a,b)=>pt((j+a)*2/n-1,(k+b)*2/n-1);
    d.quad('skim',low?0xe1c58d:ochre,point(0,0),point(1,0),point(1,1),point(0,1));
  }
  if(arm){
    armStar(d,pt);
    for(const s of [-1,1])line([s,-1],[s,1],.141);
    return;
  }
  for(const s of [-1,1]){
    line([s,-1],[s,1],low?.115:.175);
    if(low){
      line([-1,s],[1,-s],.09);
      continue;
    }
    for(const t of [-1,1]){
      const corner=[s,t],mid=[0,t*.47],boss=[s*.61,0];
      line(corner,[0,0],.128);
      line(corner,mid,.099);
      line(mid,boss,.113);
      if(cross)line([s,0],mid,.114);
      if(cross)line([0,t],boss,.11);
    }
  }
  const [x,,z]=d.point(...pt(0,0));
  turn(batch,x,z,[[top-.58,.025],[top-.41,.31,grey],
    [top-.32,.34,gold,'metal'],[top,.22,ash]]);
}

function arcades(batch,southWall,northWall){
  // The outer southern aisle ends against the cut-back chevet. Follow
  // its actual wall segments, stopping inside the masonry on each turn.
  const returnAt=x=>{
    const i=southWall.findIndex(p=>p[0]>=x);
    if(i<=0)return -4.14;
    const [a,b]=southWall[i-1],[c,d]=southWall[i];
    return Math.max(-4.14,b+(x-a)*(d-b)/(c-a)-.72);
  };
  // The north wall recedes across a single bay. A step at x=49.9
  // exposed the metal roof from the pulpit side in KE-FM-335234.
  const northAt=x=>{
    const i=northWall.findIndex(p=>p[0]<=x);
    const [a,b]=northWall[i-1],[c,d]=northWall[i];
    return b+(x-a)*(d-b)/(c-a)+.303;
  };
  const d=elevation(batch);
  const stations=[24,28.6,33.2,44.2,49.9,55.65,61.4];
  for(const side of [-1,1]){
    identify(batch,'interior.nave.arcades');
    for(const x of stations){
      pier(batch,x,axis+side*5.14,true);
      if(side<0||x<61.4)pier(batch,x,axis+side*10.48,false);
    }
    for(let j=1;j<stations.length;j++){
      const left=stations[j-1],right=stations[j],cross=j===3;
      identify(batch,cross?'interior.crossing.vault':'interior.nave.vault');
      if(side===1)cell(batch,left,right,axis-5.18,axis+5.18,cross?'crossing':'nave');
      if(cross){
        const arm='interior.transept.'+(side===1?'south':'north');
        identify(batch,arm+'.vault.star');
        const z=axis+side*10.38;
        cell(batch,z-5.2,z+5.2,-right,-left,'arm');
        for(const x of [left,right]){
          const facing=x===left?-1:1;
          // The ashlar shell returns 40 cm into each bay. Keep the lining,
          // the raised sill and the tracery entirely inside that reveal.
          const f=face(batch,x-facing*.418,z,facing*pi/2);
          identify(batch,arm);
          // Respect the depth of the recessed four-light east head.
          // An uncut thick lining would cover the outside glass.
          const four=side<0&&facing>0;
          f.box('skim',0xe3dac8,0,17.81,four?-.013:-.089,10.42,11.8,four?.081:.239);
          identify(batch,arm+'.clerestory.'+(facing===1?'east':'west'));
          transeptLight(f,side<0&&facing<0,four);
          identify(batch,arm);
          // Use the same pier centres and cosine section as the two adjoining
          // aisle cells. Adjacent halves share a seam at the middle pier.
          for(const [start,end] of [[5.13,10.48],[10.48,15.3]]){
            const u=side*facing*((start+end)/2-10.38),r=(end-start)/2;
            for(const sign of [-1,1])for(let k=0;k<8;k++){
              const pt=t=>[u+sign*r*t,8.21+3.67*Math.cos(t*pi/2)];
              const a=pt(k/8),b=pt((k+1)/8);
              const spring=p=>[p[0],p[1]-.16,.067];
              f.quad('skim',chalk,spring(a),spring(b),[b[0],12.01,.067],[a[0],12.01,.067]);
              // Return over the full reveal to the adjoining low web.
              f.quad(stone,ash,spring(a),spring(b),[...b,-.489],[...a,-.489]);
              f.strip(stone,ash,spring(a),spring(b),.154,.177);
              f.strip(stone,chalk,a,b,.172,.082);
            }
          }
        }
        if(side<0){
          const end=face(batch,38.7,-24.66,0);
          end.box('skim',chalk,0,17.84,-.102,10.17,11.74,.201);
          glass(end,0,13.95,4.71,8.1,4);
        }
        continue;
      }
      identify(batch,side===1?'interior.aisle.south':'interior.aisle.north');
      const z=axis+side*5.13;
      d.box('skim',chalk,(left+right)/2,17.96,z-side*.153,right-left,11.5,.113);
      // Follow both string courses into the transept. The edge of the
      // return and the nearest arcade are controls in KE-DSA-09.
      const middle=(left+right)/2;
      for(const h of [12.11,14.63]){
        d.box(stone,ash,middle,h,z-side*.24,right-left,.103,.191);
        d.box(stone,chalk,middle,h+.074,z-side*.27,right-left,.041,.201);
      }
      d.box('skim',0xe2dacc,middle,14.238,z-side*.365,right-left,.703,.061);
      const wallFace=face(batch,middle,z-side*.241,side<0?0:pi);
      const span=(right-left)/2;
      for(let j=0;j<Math.floor(span*9);j++){
        const u=-span+.17+j*2/9;
        wallFace.ring(stone,0x827669,u,12.09,.103,.052,.017,8);
      }
      for(const sign of [-1,1]){
        const profile=(t,offset=0)=>[sign*(span+offset)*(2*Math.cos(t*pi/3)-1),
          8.05+(3.38+offset)*Math.sin(t*pi/3)*2/Math.sqrt(3)];
        const edge=t=>[middle+profile(t)[0],profile(t)[1],z-side*.131];
        for(const [offset,r,dye] of [[0,.128,ash],[.136,.066,chalk],[.254,.051,0xbeb4a9]])
          moulding(wallFace,stone,dye,t=>profile(t,offset),0,r,16);
        for(let k=0;k<16;k++){
          const a=edge(k/16),b=edge((k+1)/16);
          // Turn the reveal back to the actual low vault, so the web
          // cannot project as a cut yellow wedge over the arcade.
          const reveal=p=>{
            const u=(p[0]-(left+right)/2)*2/(right-left);
            return [p[0],8.21+3.67*.93*pointed(u),z];
          };
          d.quad('skim',chalk,a,b,[b[0],15.67,z],[a[0],15.67,z]);
          d.quad(stone,ash,a,b,reveal(b),reveal(a));
        }
      }
      if(side>0&&j===6){
        cell(batch,left,right,z,axis+10.48,'aisle',returnAt);
        continue;
      }
      const outer=side>0?(j<5?19.6:13.4):15.3;
      cell(batch,left,right,z,axis+side*10.48,'aisle');
      cell(batch,left,right,axis+side*10.48,axis+side*outer,'aisle',side<0&&j>3?northAt:null);
    }
  }
}

// The short glazed heads light the transept above blind panels. The
// northwest bay is blind even at the head in KE-FM-335227 and KE-DSA-07.
function transeptLight(f,blind,four){
  const w=2.98;
  for(const y of [12.11,14.63]){
    f.box(stone,ash,0,y,.071,10.38,.116,.109);
    f.box(stone,chalk,0,y+.065,.084,10.38,.059,.142);
  }
  for(const sign of [-1,1]){
    f.box(stone,ash,sign*(w+.137)/2,16.133,.111,.147,3.02,.246);
    const u=sign*4.33;
    f.strip('metal',bronze,[u,12.21],[u,12.774],.115,.058);
    f.strip('metal',bronze,[u-.26,12.437],[u+.26,12.437],.115,.059);
    for(let j=0;j<4;j++)f.ring('metal',bronze,u+.212*Math.cos(j*pi/2),
      12.439+.212*Math.sin(j*pi/2),.124,.064,.047);
  }
  if(blind){
    f.arch('skim',0xc1b18e,0,17.6,.108,w,3.87,2.24,.141,ash);
  }else if(four)fourLightHead(f,0,17.6,.093,w,3.87,'leadedLight',0xffffff);
  else glass(f,0,17.6,w,3.87,3);
  for(let i=-1;i<=1;i++){
    const u=i*w/3;
    f.arch('skim',0xcabda6,u,14.691,.064,w/3-.061,2.881,.71,.081,ash);
    f.ring(stone,chalk,u,16.958,.121,.175,.057);
  }
  f.box(stone,chalk,0,17.56,.141,w+.25,.109,.275);
}

function glass(f,u,y,w,h,count){
  f.arch('leadedLight',0xffffff,u,y,.1,w,h,w*.8,.135,ash);
  const pitch=w/count,lancet=h-w*.84;
  for(let i=0;i<count;i++){
    const x=u+(i-(count-1)/2)*pitch;
    for(let j=1;j<lancet/.66;j++)f.pane('metal',ebony,x,y+j*.66,.14,pitch,.024);
    if(i)f.box(stone,chalk,x-pitch/2,y+lancet/2,.174,.105,lancet,.182);
    for(const sign of [-1,1])for(let k=0;k<6;k++){
      const p=t=>[x+sign*pitch*(Math.cos(t*pi/3)-.5),y+lancet+.79*pitch*Math.sin(t*pi/3)];
      f.strip(stone,ash,p(k/6),p((k+1)/6),.19,.075);
    }
  }
  for(let j=0;j<4;j++){
    const a=j*pi/2;
    f.ring(stone,chalk,u+Math.sin(a)*w*.146,y+h-w*(.431+.146*Math.cos(a)),.2,w*.099,.075,12);
  }
  f.ring(stone,ash,u,y+h-w*.431,.19,w*.249,.063,20);
}

function sanctuary(batch){
  const d=elevation(batch),points=[[61.4,-14.44],[66.8,-14.44],[70.6,-13.23],[72.8,-10.99],
    [72.8,-8.01],[70.6,-5.77],[66.8,-4.56],[61.4,-4.56]];
  choirVault(batch,points);
  identify(batch,'interior.choir');
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[x,z]=points[i],w=Math.hypot(a-x,b-z);
    const f=face(batch,(a+x)/2,(b+z)/2,Math.atan2(z-b,x-a));
    f.box('skim',chalk,0,11.68,0,w+.16,23.36,.18);
    for(const y of [1.34,4.31,22.11])f.box(stone,ash,0,y,.13,w+.13,.18,.28);
    // Opposing evidence from the polygon and the vault. The western
    // half of the south wall is blind, as are both northern returns.
    const light=(u,width,open)=>{
      const h=16.78,m=width*.664;
      if(open){
        // KE-WM-11119311 and KE-WM-43591043. The middle three lights
        // have red heads. The flanking groups have a turquoise band.
        identify(batch,'interior.choir.window.'+['north','axial','south','return','flank'][i-3]);
        const order=[0,1,2].map(j=>i>5?
          [6,6,6,6,6,6,6,6,6,6,6,6,6]:
          [6,6,5,4,6,3,4,6,5,6,3+(j+i)%3,2,i===4?0:1]);
        paintedLancets(f,u,4.6,.145,m,h,order);
        identify(batch,'interior.choir');
      }
      else f.arch('skim',0xd6d2c9,u,4.6,.109,m,h,m*.82,.127,ash);
      for(const sign of [-1,1]){
        const x=u+sign*m*.5;
        for(const off of [.14,.249]){
          f.box('carvedStone',chalk,x+sign*off,4.6+(h-m*.8)/2,.158,.107,h-m*.8,.142);
          moulding(f,'carvedStone',off>.2?chalk:ash,t=>
            [u+sign*(m*.5+off)*(Math.cos(t*pi/3)*2-1),
              4.6+h-m*.8+(m*.8+off)*Math.sin(t*pi/3)/Math.sin(pi/3)],
            .225,.071,12);
        }
      }
    };
    if(i===1||i===7){
      for(const side of [-1,1])light(side*w/4,w/2,i===7&&side===-1);
      const [u,,v]=f.point(0,0,.15);
      turn(batch,u,v,[[.06,.21],[.48,.242,ash],[16.91,.16,chalk],[17.11,.22,ash]]);
    }else light(0,w,i>2);
    turn(batch,a,b,[[.06,.26],[.5,.32,ash],[16,.2,chalk],[22.4,.17,ash]]);

  }
  // The entrance piers wrap the south and north stair-turret returns.
  // Keep the external ventilation slits outside the lined sanctuary.
  identify(batch,'interior.choir.responds');
  for(const side of [-1,1]){
    const z=axis+side*5.5;
    for(let j=-6;j<6;j++){
      const p=(n,y)=>[61.4+1.422*Math.sin(n*.19),y,z-side*1.422*Math.cos(n*.19)];
      for(const [base,head,c] of [[.04,.89,ash],[.89,15.22,chalk],[15.22,15.51,ash],[15.51,16.7,chalk]])
        d.quad('skim',c,p(j,base),p(j+1,base),p(j+1,head),p(j,head));
    }
    for(let j=-3;j<=3;j++){
      const a=.247*j;
      turn(batch,61.4+1.41*Math.sin(a),z-side*1.41*Math.cos(a),
        [[.058,.14],[.815,.162,ash],[1.11,.113,chalk],[15.34,.115,chalk,'carvedStone'],
          [15.52,.161,ash],[16.07,.116,chalk]],9);
    }
  }
  identify(batch,'interior.choir');
  d.box('diagonalFlags',pavementTint,65.7,.02,axis,8.6,.08,9.97);
  d.box('diagonalFlags',pavementTint,71,.02,axis,3.8,.08,5.23);
  for(let i=0;i<3;i++)d.box(stone,chalk,59.23+.33*i,.09+i*.103,axis,2.8,.14,9.88);
  d.box(stone,ash,64,.22,axis,7.5,.26,9.7);
}

// Approximate silhouettes within the retable, never painted reproductions.
function figure(batch,f,u,y,z,h,c){
  const [x,base,v]=f.point(u,y,z);
  const size=f.point(0,h,0)[1]-f.point(0,0,0)[1];
  const lean=Math.sin(u*8.7+y)*.045;
  const shape=[[.65,.089,c],[.76,.115,c],[.8,.043,gold],
    [.89,.081,0xdca77c],[.926,.077,0x8d5331],[.98,.064,0x59372a],[1,.01,gold]];
  turn(batch,x,v,shape.map(([t,r,p])=>[base+t*size,r*size,p,'joinery']),7);
  // Flared, folded mantle. Alternate the pose and the direction of the sash.
  for(let j=0;j<14;j++){
    const p=(k,t)=>{
      const a=pi*k/7+.38*t,r=h*(k%2?.113:.138)*(1-t*.63);
      return [u+h*lean*(t-1)+r*Math.cos(a),y+h*(t*.72+.014*(k%2)),z+r*Math.sin(a)];
    };
    f.quad('joinery',j===4?gold:c,p(j,0),p(j+1,0),p(j+1,1),p(j,1));
  }
  for(const sign of [-1,1]){
    const elbow=[u+h*sign*.114,y+h*.545],hand=[u+h*lean,y+h*(.55+sign*lean*2)];
    f.strip('joinery',c,[u+h*sign*.067,y+h*.732],elbow,z+h*.06,h*.069);
    f.strip('joinery',gold,elbow,hand,z+h*.09,h*.047);
  }
  f.ring('metal',gold,u,y+h*.906,z-.02,h*.104,h*.015,12);
}

// Paired scenes, a central group on clouds and an open crown are visible
// beside the SE crossing pier in KE-WM-43591043 and KE-DSA-09. Retain
// relief and colour masses without assigning names to the smaller figures.
function southShrine(batch){
  const f=face(batch,43.2,-3.969,pi/2),oak=0x42211a,brass=0xb88537,gilt=0xe0a341;
  const id='interior.crossing.south-shrine';
  identify(batch,id);
  f.box('boards',oak,0,1.26,.229,2.62,2.41,.666);
  for(const y of [.147,.818,1.119,1.371,2.204,2.339]){
    f.box('joinery',brass,0,y,.218,y>1.2?2.84:2.63,.068,.749);
    f.box('joinery',oak,0,y-.083,.214,y>1.2?2.78:2.59,.1,.721);
  }
  f.box('skim',0x157468,0,1.016,.441,2.794,.21,1.038);
  for(let i=-1;i<=1;i++){
    const u=i*.85;
    f.box('joinery',brass,u,.547,.645,.733,.574,.173);
    f.box('joinery',oak,u,.547,.713,.625,.437,.057);
    f.ring('metal',gilt,u,.547,.755,.161,.027);
    f.strip('metal',brass,[u-.173,.547],[u+.173,.547],.758,.041);
    f.strip('metal',brass,[u,.378],[u,.716],.762,.041);
    f.box('joinery',brass,u,1.794,.511,.799,.712,.112);
    f.box('joinery',i?oak:0x771a20,u,1.794,.552,.684,.622,.091);
    for(let j=-2;j<=2;j++)ogee(f,'metal',gilt,u+.125*j,1.53,.607,.112,.495,.016);
  }
  identify(batch,id+'.retable');
  f.box('joinery',oak,0,4.238,.004,1.282,3.997,.407);
  f.arch('joinery',0x79522b,0,2.368,.217,1.093,3.587,1.019,0);
  for(const s of [-1,1]){
    const u=.987*s;
    f.box('joinery',oak,u,3.362,-.022,.727,2.13,.275);
    for(let j=0;j<2;j++){
      const y=2.397+j*.954;
      f.box('joinery',brass,u,y+.451,.093,.685,.9,.105);
      f.pane('skim',j?0x3e5155:0x424532,u,y+.451,.153,.562,.796);
      f.pane('skim',j?0x4b4d3e:0x30241e,u,y+.173,.166,.562,.235);
      for(let k=-1;k<=1;k++){
        ogee(f,'metal',gilt,u+.18*k,y+.67,.177,.185,.179,.019);
        f.ring('metal',brass,u+.18*k,y+.743,.181,.069,.021);
        if(j)figure(batch,f,u+k*.132,y+.121,.178,.301+.075*(k+1),k===0?0xc6b895:0x866954);
      }
    }
    for(const [q,h] of [[1.361,5.07],[.613,6.391]]){
      f.box('joinery',oak,q*s,1.151+h/2,.193,.117,h-2.302,.212);
      f.box('metal',brass,q*s,1.151+h/2,.302,.04,h-2.302,.063);
      for(let k=0;k<7;k++)f.box('metal',gilt,q*s,2.371+(h-2.512)*k/6,.192,.154,.037,.256);
      openPinnacle(f,q*s,h-.122,.193,.095,.878,1,oak,brass);
    }
    for(let j=0;j<4;j++)ogee(f,'joinery',gilt,s*(.732+j*.175),4.415,.173,.171,.224,.024);
    // KE-DSA-09. The candles rise on either side of the tabernacle.
    // Seat the feet on the projecting shelf, clear of the front panels.
    const [x,,z]=f.point(s*.926,0,.712);
    turn(batch,x,z,[[1.113,.117],[1.192,.112,brass,'metal'],[1.35,.039,oak,'metal'],
      [1.992,.028,gilt,'metal'],[2.139,.106,brass,'metal'],[2.173,.03,gilt,'metal'],
      [2.654,.028,0xf6e0b1,'skim']],10);
  }
  // The choir side in KE-DSA-07 has two dark painted fields and
  // gilded tracery. Keep the groups distinct from the west face.
  identify(batch,id+'.retable.reverse');
  const rear=face(batch,43.2,-3.969,-pi/2);
  for(const side of [-1,1]){
    const u=side*.98;
    rear.box('joinery',oak,u,3.354,.156,.763,2.137,.039);
    for(let j=0;j<2;j++){
      const h=2.358+j*.963;
      rear.box('joinery',brass,u,h+.487,.186,.655,.953,.039);
      rear.pane('skim',j?0x614935:0x25353a,u,h+.492,.213,.584,.858);
      for(let i=-1;i<=1;i++){
        ogee(rear,'joinery',gilt,u+i*.17,h+.729,.232,.176,.174,.021);
        rear.ring('metal',brass,u+i*.17,h+.795,.237,.057,.021);
        if(j||i===0)figure(batch,rear,u+i*.133,h+.162,.241,.348-.064*i,i===1?0x552a1c:0xb2946f);
      }
    }
    rear.box('joinery',gilt,u,4.373,.166,.799,.061,.168);
  }
  identify(batch,id+'.retable');
  for(let j=-2;j<=2;j++){
    const u=j*.196,y=4.095+.029*j*j;
    const [x,,z]=f.point(u,y,.305);
    turn(batch,x,z,[[y-.146,.027],[y-.111,.121,0x8f887f,'joinery'],
      [y-.011,.171,0xa8a094,'joinery'],[y+.083,.152,0xb8b1a3,'joinery'],
      [y+.151,.02,0xccc2aa,'joinery']],11);
    f.ring('joinery',0xc7bcab,u,y,.448,.123,.023,16);
    figure(batch,f,u,2.548+Math.abs(j)*.093,.264,.418+.061*(j+2),j%2?0x874431:0xaf8260);
  }
  figure(batch,f,0,3.167,.294,.896,0xe0d5b6);
  for(const s of [-1,1])figure(batch,f,s*.344,3.198,.317,.741,0x24201f);
  figure(batch,f,0,4.201,.327,1.191,0x6e171b);
  f.ring('metal',gilt,0,5.297,.272,.221,.028,21);
  for(const s of [-1,1]){
    f.strip('joinery',0xdccbab,[0,4.99],[s*.397,5.041],.346,.119);
    f.strip('joinery',0xcf995c,[s*.379,5.041],[s*.487,5.152],.358,.059);
  }
  f.strip('joinery',0xf1dfc8,[-.119,4.62],[.081,5.126],.471,.154);
  identify(batch,id+'.canopy');
  ogee(f,'joinery',brass,0,5.492,.391,1.207,.65,.068);
  for(const s of [-1,1]){
    openPinnacle(f,.369*s,6.109,.103,.151,1.385,2,oak,brass);
    for(let j=0;j<4;j++)f.ring('metal',gilt,s*(.531-j*.128),5.677+j*.11,.418,.061,.023);
  }
  openPinnacle(f,0,6.127,.051,.258,3.39,3,oak,brass);
}

function altar(batch,x,z,scale){
  const frame=wall(x,z,pi/2);
  const f=elevation(batch,(u,y,d)=>frame(u*scale,y*scale,d*scale));
  f.box('boards',wood,0,6,0,9,5.37,.36);
  for(const sign of [-1,1]){
    for(let j=0;j<2;j++)for(let k=0;k<3;k++){
      const u=sign*(2.73+j*1.14),y=3.59+k*1.68;
      f.box('joinery',gold,u,y+.81,.19,1.17,1.68,.11);
      f.pane('boards',k%2?0x963d22:0x51291b,u,y+.81,.26,.99,1.48);
      for(const sign of [-1,1]){
        f.strip('joinery',gold,[u+sign*.51,y+1.12],[u,y+1.56],.49,.064);
        f.ring('joinery',gold,u+sign*.29,y+1.36,.45,.132,.031,8);
      }
      const scene=k+3*j+(sign>0?6:0),count=[3,2,4,3,2,3,4,2,3,2,3,4][scene];
      for(let a=0;a<count;a++){
        const offset=(a-(count-1)/2)*.81/count,back=(a+scene)%3===1;
        figure(batch,f,u+offset,y+(back?.31:.076),back?.319:.427,
          .73+.31*Math.abs(Math.sin(a+scene*1.31)),[0x862f21,0x375266,0xc27d32,0x553e2e,0xc0a264][(a+scene)%5]);
      }
      if(scene%3===0)f.strip('joinery',0xa57132,[u-.37,y+.376],[u+.39,y+1.21],.473,.032);
    }
    f.box('joinery',gold,sign*4.46,6,.24,.12,5.41,.24);
  }
  for(let j=-1;j<=1;j++){
    f.arch('boards',ebony,j*1.32,3.84,.29,1.15,4.77,-.43*Math.abs(j)+2,.079,gold);
    f.box('joinery',wood,j*1.32,3.895,.513,1.18,.25,.831);
    f.box('joinery',gold,j*1.32,3.99,.571,1.23,.092,.824);
    for(let i=-2;i<=2;i++){
      const x=j*1.32+i*.21;
      f.arch('joinery',wood,x,7.14-.3*Math.abs(j),.625,.164,.83-.115*Math.abs(i),.211,.037,gold);
      f.ring('joinery',gold,x,7.113-.3*Math.abs(j),.677,.074,.038,9);
    }
    figure(batch,f,j*1.32,4.03,.57,j?2.66:3.27,j===0?0xd5a349:j<0?0x935334:0x64421f);
    if(j===0&&scale===1){
      figure(batch,f,.318,5.59,.921,.884,0xe4bd79);
      f.box('metal',gold,-.389,5.84,.87,.045,1.93,.053);
      f.ring('metal',gold,-.389,6.8,.881,.086,.042,8);
    }
    const h=10.29-1.32*Math.abs(j);
    for(const t of [-1,1]){
      f.strip('joinery',gold,[j*1.32+t*.47,4.07],[j*1.32+t*.196,6.17],.77,.091);
      for(let a=0;a<6;a++)f.ring('metal',gold,j*1.32+t*.443,7.49+a*.168,.629,.083,.041,10);
    }
    for(const s of [-1,1]){
      const u=j*1.32+.58*s;
      f.box('joinery',gold,u,6.19,.47,.096,4.83,.19);
      f.strip('joinery',gold,[u,7.6],[j*1.32,h],.45,.107);
    }
    f.ring('metal',gold,j*1.32,7.76,.54,.43,.085,14);
  }
  // Open tracery between the stepped pinnacles above the three central niches.
  for(let i=-4;i<=4;i++){
    const u=i*.593,top=14.53-Math.abs(i)*.39-(i%2?2.29:0);
    for(const sign of [-1,1]){
      f.box('joinery',gold,u+.112*sign,(8.63+top)/2,.19,.052,top-8.63,.11);
      f.strip('joinery',gold,[u+.253*sign,top-1.61],[u,top+.22],.32,.068);
      for(let j=0;j<4;j++)f.box('joinery',gold,u+sign*(.215-.047*j),top-1.22+j*.39,.32,.114,.093,.116);
    }
    for(let j=0;j<3;j++)f.ring('joinery',gold,u,8.97+j*.39,.29,.186,.045,9);
    if(i%2===0){
      figure(batch,f,u,10.32,.31,1.043,i?wood:gold);
      f.ring('metal',gold,u,11.79,.27,.19,.046);
    }
    f.box('joinery',gold,u,top+.1,.22,.057,.88,.084);
  }
  for(const y of [3.39,3.57,8.62])f.box('joinery',gold,0,y,.25,9.17,.115,.44);
  f.box('boards',0x9c4731,0,2.43,.16,4.12,1.76,.95);
  f.box('skim',chalk,0,1.29,.8,4.52,1.86,1.31);
  f.box(stone,chalk,0,2.2,.8,5.08,.16,1.58);
  for(let i=-4;i<=4;i++){
    f.ring('joinery',gold,i*.451,2.96,.71,.21,.055);
    if(Math.abs(i)<2)continue;
    f.box('metal',gold,i*.52,2.58,1.44,.095,.72,.095);
    f.box('skim',chalk,i*.52,3.2,1.44,.063,.53,.063);
  }
  f.box('metal',gold,0,2.68,1.26,.11,1.35,.14);
  f.box('metal',gold,0,2.91,1.26,.88,.111,.14);
}

function gallery(batch){
  const f=face(batch,24.8,axis,-pi/2),back=face(batch,17,axis,-pi/2);
  cell(batch,16.8,24,axis-5.24,axis+5.24,'nave');
  // Stop the gallery lining at the nave walls. Beyond these walls the
  // upper bridge bays are open to the roofs on either side.
  back.box('skim',chalk,0,11.8,-.16,10.47,23.6,.27);
  // Close the upper returns above the organ loft, below the patterned roof.
  for(const s of [-1,1])elevation(batch).box('skim',chalk,20.5,15.46,axis+5.26*s,7.22,16,.28);
  // The upper glass sits behind the pipework. A pale section of the
  // west wall separates it from the small light seen through the case.
  glass(back,0,16.44,5.8,6.94,5);
  glass(back,0,7.42,2.46,4.93,3);
  back.arch('boards',ebony,0,.06,.19,3.7,6.72,2,.23,ash);
  for(const s of [-1,1]){
    back.box('joinery',ebony,s*2.83,2.41,.16,.124,3.58,.13);
    back.box('joinery',ebony,s*2.83,3.22,.16,1.35,.126,.138);
    for(let i=0;i<3;i++)back.box('joinery',wood,s*(.24+i*.484),1.43,.27,.064,2.68,.062);
  }
  // Pale transom behind the fork in the dark, free-standing screen.
  back.arch('skim',0xe1d6bd,0,2.61,.23,2.46,2.9,1.91,.08,wood);
  for(const side of [-1,1]){
    back.box('joinery',0x967b5b,.31*side,3.87,.285,.036,2.12,.044);
    const head=t=>[side*.925*(2*Math.cos(t*pi/3)-1),2.84+1.984*Math.sin(t*pi/3)];
    moulding(f,'joinery',ebony,head,-1.78,.113,19);
    f.box('joinery',ebony,side*.925,1.47,-1.78,.222,2.84,.217);
    // End the Y at the inner edge of the arched screen.
    const fork=t=>[side*.568*t*t,2.58+1.414*t];
    moulding(f,'joinery',ebony,fork,-1.78,.077,16);
  }
  f.box('joinery',ebony,0,2.671,-1.78,1.92,.186,.179);
  f.box('joinery',ebony,0,1.42,-1.78,.159,2.41,.151);
  for(let i=-2;i<=2;i++)back.box('joinery',wood,i*.48,3.48,.32,.068,1.81,.1);
  back.box('joinery',wood,0,3.1,.32,2.69,.096,.096);
  for(const s of [-1,1])for(let j=0;j<10;j++){
    const p=t=>[s*.986*Math.cos(t*pi/2),10.98+1.55*Math.sin(t*pi/2)];
    const a=p(j/10),b=p((j+1)/10);
    f.quad('boards',ebony,[...a,-.84],[...b,-.84],[...b,-3.89],[...a,-3.89]);
    for(let k=0;k<5;k++)f.strip('joinery',wood,a,b,-.86-k*.68,.135);
  }
  f.box(stone,chalk,0,6.23,-3.74,10.35,.64,7.53);
  for(let i=-1;i<=1;i++){
    for(const s of [-1,1])for(let j=0;j<12;j++){
      const pt=t=>[3.49*i+s*1.49*(2*Math.cos(t*pi/3)-1),3.25+2.66*Math.sin(t*pi/3)/.866];
      const a=pt(j/12),b=pt((j+1)/12);
      f.quad(stone,chalk,[...a,0],[...b,0],[b[0],6.03,0],[a[0],6.03,0]);
      f.quad(stone,ash,[...a,0],[...b,0],[...b,-1.32],[...a,-1.32]);
      for(const k of [0,1])f.strip(stone,k?ash:chalk,a,b,.08*k,.26-k*.14);
      // Return an ochre web over the passage, between successive arch ribs.
      for(let n=0;n<4;n++){
        const lift=k=>Math.sin(pi*k/4)*.24;
        const P=(pt,k)=>[pt[0],pt[1]-.079+lift(k),-1.31-k*1.53];
        f.quad('skim',0xd8b47b,P(a,n),P(a,n+1),P(b,n+1),P(b,n));
      }
    }
  }
  for(let i=-1;i<=1;i++)for(const side of [-1,1]){
    for(const [wide,rise,z,r] of [[1.42,2.51,-1.82,.072],[1.41,2.55,-4.42,.065],
      [1.48,2.64,.159,.052],[1.59,2.77,.109,.049],[1.685,2.91,.055,.039]]){
      const path=t=>[i*3.49+side*wide*(2*Math.cos(t*pi/3)-1),3.25+rise*Math.sin(t*pi/3)/.866];
      moulding(f,'skim',wide<1.5?0xbfb6ac:0xe7d9c0,path,z,r,16);
      if(z<0)f.box('skim',ash,i*3.49+side*wide,1.64,z,.15,3.26,.147);
    }
  }
  // Three pointed hoods run into the lower tracery course of the rail.
  for(let i=-1;i<=1;i++)for(const s of [-1,1]){
    const u=i*3.49;
    for(let j=0;j<9;j++){
      const point=t=>[u+s*1.32*(1-t),4.51+.72*t+1.12*t*t];
      const a=point(j/9),b=point((j+1)/9);
      f.strip(stone,ash,a,b,.237,.139);
      f.strip(stone,chalk,a,b,.261,.081);
      if(j%2)f.ring(stone,chalk,a[0]+s*.11,a[1]+.083,.241,.067,.081,9);
    }
    f.box(stone,ash,u+s*1.526,5.36,.174,.111,2.39,.27);
  }
  for(const u of [-5.23,-1.745,1.745,5.23]){
    turn(batch,24.71,axis-u,[[.06,.42],[.63,.39,ash],[3.38,.31,chalk],[3.7,.45,ash],[6.7,.26,chalk]]);
    f.box(stone,chalk,u,7.46,.09,.27,2.61,.39);
    figure(batch,f,u,2.94,.47,1.19,wood);
    turn(batch,24.95,axis-u,[[7.86,.182],[8.13,.212,ash],[8.23,.158,chalk],[8.59,.139,chalk],
      [8.74,.21,ash],[9.22,.029,chalk]]);
  }
  identify(batch,'interior.gallery.west.parapet');
  for(const y of [6.54,7.86]){
    f.box(stone,chalk,0,y,.11,10.51,.17,.32);
    f.box('skim',0xd3c7b2,0,y+.072,.189,10.51,.071,.34);
  }
  f.box('skim',0xe3dac7,0,6.913,-.147,10.36,.711,.093);
  // The intersecting arcs form a sequence of open trefoils over a
  // continuous lower panel. Each adjacent pair shares a springing point.
  for(let i=-4;i<=4;i++){
    const u=i*1.15;
    for(const sign of [-1,1])for(const t of [-1,1]){
      const path=a=>[u+sign*.577*Math.sin(pi*a/2),7.19+t*.568*Math.cos(pi*a/2)];
      moulding(f,'skim',0xb0a598,path,.12,.108,11);
      moulding(f,'skim',0xe4d8bd,path,.212,.073,11);
      const curl=a=>[u+sign*(.103+.17*Math.cos(pi*a*.72)),7.19+t*(.174+.17*Math.sin(pi*a*.72))];
      moulding(f,'skim',0xd7cbb4,curl,.201,.052,8);
    }
    for(const sign of [-1,1]){
      const path=t=>[u+sign*.572*t,7.19+.403*Math.cos(pi*t/2)];
      moulding(f,'skim',0xd8d0c2,path,.192,.042,7);
    }
  }
  identify(batch,'interior.gallery.west.organ');
  // Each pipe has an open rim, foot and mouth. The two outer ranks sit
  // behind the projecting principal towers.
  const pipe=(u,top,base,r,depth)=>{
    const [x,,z]=f.point(u,0,depth),silver=0xb1a99d;
    turn(batch,x,z,[[base,r*.26],[base+.31,r*.82,silver,'metal'],[base+.413,r,ash,'metal'],
      [top-.051,r,silver,'metal'],[top,r*1.042,0xdfd9cb,'metal'],[top,r*.89,ash,'metal'],
      [top-.093,r*.88,0x251b16,'metal'],[top-.093,0,ebony,'metal']],12);
    f.pane('metal',0x2e2520,u,base+.517,depth+r+.004,r*1.09,r*.79);
    f.box('metal',0xc9c2b4,u,base+.517-r*.47,depth+r,r*1.27,r*.21,.025);
  };
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const u=s*[1.52,2.98,4.21][i],w=[1.07,1.57,.81][i],top=[16.1,13.11,14.68][i];
    f.box('boards',ebony,u,(top+7.85)/2,-2.03,w+.14,top-7.85,1.84);
    const n=i===1?5:3,pitch=w/(2*n+1);
    // A projecting chest, pipe mouths and two principal ranks divided by
    // a pierced dark belt. Outer pipes step back towards the case.
    const base=i===0?9.08:8.97,depth=i===0?-.75:-.919;
    f.box('boards',wood,u,8.385,-.88,w+.124,1.236,.33);
    for(let j=-n;j<=n;j++){
      const p=u+j*pitch,di=depth-.143*(j/n)**2;
      if(i===0){
        pipe(p,12.51,base,pitch*.441,di);
        pipe(p,top-.34-(j/n)**2*.781,12.591,pitch*.444,di);
      }else pipe(p,top-.38-(j/n)**2*(i===1?1.26:.83),base,pitch*.434,di);
      if(Math.abs(j)<n&&j%2===0)
        ogee(f,'joinery',0xbe9357,p,base-.61,depth+.162,pitch*1.71,.461,.022);
    }
    if(!i){
      for(const y of [12.32,12.615])f.box('joinery',ebony,u,y,-.61,w+.14,.096,.311);
      for(let j=-2;j<=2;j++)ogee(f,'joinery',wood,u+j*.211,12.32,-.445,.211,.276,.035);
    }
    for(let j=-2;j<=2;j++){
      const h=top-1.482+(1-(j/2)**2)*.567;
      ogee(f,'joinery',wood,u+j*w*.181,h,depth+.224,w*.191,.403,.041);
      f.ring('joinery',0xc4a362,u+j*w*.181,h+.357,depth+.227,.061,.018,9);
    }
    for(const h of [8.63,top-.22])f.box('joinery',wood,u,h,-.854,w+.15,.141,.277);
    for(let j=-2;j<=2;j++)f.arch('joinery',ebony,u+j*w*.172,top-.114,-.91,
      w*.141,(i===0?1.6:.92)*(1-.35*Math.abs(j)),.215,.034,gold);
    const peak=i===0?19.6:top+2.04;
    for(const t of [-1,1]){
      const p=u+t*w*.49;
      f.box('joinery',wood,p,(top+7.77)/2,-.82,.085,top-7.77,.19);
      f.strip('joinery',gold,[p,top-.62],[u,peak],-.78,.052);
      f.strip('joinery',wood,[p,top-1.16],[u,peak-.62],-.76,.096);
      f.box('joinery',wood,p,top-.26,-.77,.114,3.09,.134);
      f.box('joinery',gold,p,top+1.28,-.77,.057,.46,.093);
      for(let j=0;j<5;j++){
        const y=top-.73+.34*j;
        f.ring('joinery',gold,p,y,-.65,.074,.033,8);
      }
      for(let j=0;j<7;j++)f.box('joinery',wood,u+t*w*.46*(1-j/7),top-.3+j*(peak-top)/7,-.8,.146,.14,.29);
    }
    for(const side of [-1,1]){
      const arch=t=>[u+side*w*.464*(2*Math.cos(t*pi/3)-1),top-1.28+1.39*Math.sin(t*pi/3)/.866];
      moulding(f,'joinery',0x56341d,arch,-.505,.073,12);
      moulding(f,'joinery',0xbd9250,arch,-.431,.024,12);
      for(let j=1;j<8;j++){
        const [x,y]=arch(j/9);
        f.strip('joinery',0x724218,[x,y],[x+side*.081,y+.134],-.465,.049);
        f.ring('joinery',0xc19b55,x+side*.075,y+.133,-.45,.042,.019,7);
      }
    }
  }
  for(const u of [-1.22,1.22]){
    f.box('joinery',ebony,u,10.36,-2.54,.69,4.73,3.17);
    for(let j=0;j<6;j++){
      const x=u+Math.sign(u)*(.14+j*.09);
      f.box('joinery',gold,x,13.26,-.68,.037,.83+j*.102,.104);
      f.ring('joinery',gold,x,14.18+.094*j,-.65,.052,.026,8);
    }
  }
  for(let i=-4;i<=4;i++){
    const u=i*.198,h=14.047-.125*Math.abs(i);
    pipe(u,h,12.64,.087,-1.23);
    f.strip('joinery',wood,[u-.099,h-.12],[u,h+.17],-.93,.045);
    f.strip('joinery',wood,[u+.099,h-.12],[u,h+.17],-.93,.045);
    f.ring('joinery',gold,u,h+.197,-.939,.042,.023,8);
  }
  for(const s of [-1,1])for(let j=0;j<9;j++){
    const p=t=>[s*1.02*Math.cos(t*pi/2),10.98+1.56*Math.sin(t*pi/2)];
    f.strip('joinery',wood,p(j/9),p((j+1)/9),-.79,.188);
    f.strip('joinery',gold,p(j/9),p((j+1)/9),-.746,.051);
  }
  f.box('joinery',wood,0,12.63,-1.06,9.38,.17,.36);
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const u=s*(1+j*1.19);
      f.box('joinery',wood,u,8.19,-.77,1.18,.69,.12);
      f.box('joinery',ebony,u,8.19,-.67,.98,.55,.088);
      f.ring('joinery',gold,u,8.19,-.58,.21,.044);
    }
    for(let j=0;j<5;j++){
      f.box('joinery',wood,s*1.52,16.14+j*.68,-.73,.69-j*.117,.65,.61-j*.105);
      f.ring('metal',gold,s*1.52,16.12+j*.68,-.39,.19-j*.028,.048);
    }
  }
}

function pulpit(batch){
  const x=44,z=-13.7,d=elevation(batch),gold=0xb37532;
  // Free-standing shafts under the pierced gallery. Leave the dark
  // openings deep enough to read against the stone pier behind them.
  turn(batch,x,z,[[.06,.88],[.21,.88,ash],[.313,.795,chalk],[.56,.48,grey],
    [2.29,.306,ash],[2.52,1.123,chalk],[2.63,1.125,ash],[2.704,1.184,chalk],
    [2.77,1.132,grey],[2.81,1.18,ash],[2.951,1.132,chalk],
    [4.05,1.11,chalk],[4.114,1.18,ash],[4.177,1.128,chalk],
    [4.22,1.21,ash],[4.289,1.23,chalk],[4.31,1.21,chalk]]);
  for(let j=0;j<12;j++){
    const a=(j+.5)*pi/6,sx=x-.897*Math.sin(a),sz=z+.897*Math.cos(a);
    turn(batch,sx,sz,[[.22,.188],[.372,.19,ash],[.483,.14,chalk],[.573,.157,ash],
      [.61,.093,chalk],[1.621,.085,0xccb68e],[1.67,.138,ash],[1.76,.165,chalk],
      [1.85,.114,ash],[2.201,.085,chalk],[2.49,.18,chalk]],10);
    const g=face(batch,x,z,j*pi/6);
    ogee(g,'skim',chalk,0,1.752,.91,.46,.663,.073);
    ogee(g,'skim',ash,0,1.751,.824,.389,.541,.047);
    for(const side of [-1,1]){
      const p=t=>[side*(.175+.078*Math.cos(t*pi)),1.914+.138*Math.sin(t*pi)];
      moulding(g,'skim',0xd3c8b6,p,.957,.044,8);
    }
    g.ring('skim',0xd1ba99,0,2.443,1.019,.091,.033,9);
  }
  identify(batch,'interior.nave.pulpit.canopy');
  turn(batch,x,z,[[6.2,.03],[6.33,1.57,wood,'boards'],[6.51,1.63,gold,'metal'],
    [6.68,1.62,ebony,'boards'],[7.14,1.11,wood,'boards'],[7.47,.83,gold,'metal'],
    [8.05,.78,wood,'boards'],[10.74,.08,ebony,'boards'],[11.04,0,gold,'metal']]);
  // The octagonal coffer is visible in the frontal and oblique studies.
  turn(batch,x,z,[[5.951,.026],[6.013,.161,gold,'metal'],[6.056,.246,wood,'joinery'],
    [6.11,.259,gold,'metal'],[6.153,.354,0x552811,'joinery'],[6.211,.373,gold,'metal']],24);
  // Eight lobed gilt reserves and a small pale bird under the central
  // medallion. The axial coffer is visible from below in KE-FM-335234/5.
  identify(batch,'interior.nave.pulpit.canopy.soffit');
  for(let j=0;j<8;j++){
    const a=j*pi/4;
    const plane=elevation(batch,(r,u,h)=>[
      x+r*Math.cos(a)-u*Math.sin(a),6.094+r*.091-h,z+r*Math.sin(a)+u*Math.cos(a)
    ]);
    const border=[[.31,0],[.477,.131],[.561,.097],[.706,.231],[.758,.16],
      [.91,.256],[1.043,.189],[.97,.101],[1.182,.128],[1.264,.058],[1.15,0]];
    for(const s of [-1,1])for(let i=1;i<border.length;i++){
      const p=k=>[border[k][0],s*border[k][1],.014];
      const mid=[.821,0,.04],q=p(i);
      plane.quad('joinery',s<0?0xc08837:0x95551f,mid,p(i-1),q,q);
      plane.strip('joinery',0x372519,p(i-1),q,.036,.036);
    }
    for(const s of [-1,1]){
      plane.ring('metal',0x91542c,.637,s*.212,.049,.083,.035);
      plane.strip('joinery',0x80502b,[.83,s*.33],[1.314,s*.54],.017,.047);
      plane.strip('joinery',0xb77533,[1.302,s*.537],[1.302,0],.023,.043);
      plane.ring('metal',0x955b22,1.293,s*.486,.053,.068,.04);
      plane.ring('joinery',0x683818,1.469,s*.191,.003,.033,.032,8);
    }
    plane.ring('metal',0x805022,.521,0,.072,.107,.063,16);
    plane.ring('joinery',0x273239,.521,0,.076,.054,.09,12);
    plane.strip('joinery',0x553116,[.312,0],[.514,0],.078,.057);
  }
  const bird=elevation(batch,(u,v,h)=>[x+u,5.939-h,z+v]);
  bird.ring('joinery',0x572e1e,0,0,.007,.149,.14,20);
  bird.ring('metal',0xbb803e,0,0,.009,.193,.024,22);
  bird.pane('joinery',0xe1c799,0,0,.02,.037,.163);
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const w=s*(.134-.016*i),v=.074-i*.024;
    bird.quad('joinery',0xe7d2aa,[0,.035,.026],[w,v,.029],[w,v-.027,.042],[0,-.036,.031]);
  }
  for(let j=0;j<8;j++){
    const a=j*pi/4;
    const f=face(batch,x-Math.sin(a),z+Math.cos(a),a);
    identify(batch,'interior.nave.pulpit.basket');
    f.arch('skim',0x988674,0,2.98,.09,.69,1,.38,.061,chalk);
    figure(batch,f,0,3.01,.22,.78,chalk);
    for(const side of [-1,1]){
      figure(batch,f,.197*side,3.017,.192,.531,0xd8cfb9);
      const scallop=t=>[side*.346*(2*Math.cos(t*pi/3)-1),3.556+.485*Math.sin(t*pi/3)/.866];
      moulding(f,'skim',chalk,scallop,.221,.058,9);
      for(let k=0;k<5;k++){
        const [a,b]=scallop(k/5);
        f.ring('skim',0xdfd2bf,a,b+.075,.248,.052,.027,9);
      }
    }
    for(let k=-2;k<=2;k++){
      ogee(f,'skim',0xd9c9af,.146*k,2.403,.054,.147,.207,.025);
      f.ring('skim',chalk,k*.157,2.796,.106,.057,.02,9);
    }
    identify(batch,'interior.nave.pulpit.canopy');
    for(let i=-4;i<=4;i++){
      const u=i*.135;
      ogee(f,'joinery',0xe2aa63,u,6.368,.475,.129,.17,.017);
      f.ring('metal',0xc78f43,u,6.573,.507,.051,.019,8);
      const [p,,q]=f.point(u,0,.478);
      turn(batch,p,q,[[6.293,.006],[6.338,.032,gold,'metal'],[6.395,.011,wood,'joinery']],6);
    }
    for(let level=0;level<5;level++){
      const y=7.31+level*.635,r=.854-level*.158;
      for(let k=-1;k<=1;k++){
        const u=k*.207*r;
        ogee(f,'joinery',0xc8883d,u,y,r-.996,.213*r,.476,.024);
        f.ring('metal',0xe7b458,u,y+.403,r-.962,.049,.017,8);
      }
      f.box('joinery',0x9b5925,0,y+.486,r-1,.661*r,.059,.137);
    }
    f.ring('joinery',gold,0,6.92,.41,.18,.046);
    for(const s of [-1,1]){
      identify(batch,'interior.nave.pulpit.basket');
      f.box(stone,chalk,s*.389,3.52,.15,.074,1.37,.171);
      identify(batch,'interior.nave.pulpit.canopy');
      f.strip('joinery',gold,[s*.42,6.59],[0,7.15],.52,.033);
      f.strip('joinery',wood,[s*.42,6.67],[0,9.42],.22,.051);
    }
    openPinnacle(f,0,6.634,.248,.132,1.804,2,ebony,0x956332);
  }
  for(let j=0;j<12;j++){
    const a=j*pi/6,f=face(batch,x-1.51*Math.sin(a),z+1.51*Math.cos(a),a);
    f.ring('joinery',gold,0,6.59,.044,.175,.041,10);
    const [u,,v]=f.point(0,0,-.46);
    turn(batch,u,v,[[6.94,.13],[7.6,.13,wood,'boards'],[8.07,.18,gold,'metal'],
      [8.23,.126,wood,'joinery'],[8.96,.016,wood,'joinery']],5);
    for(const s of [-1,1])f.strip('joinery',gold,[s*.33,6.68],[0,7.87],-.32,.051);
  }
  const f=face(batch,x,z,0);
  identify(batch,'interior.nave.pulpit.stair');
  for(const h of [2.81,3.88,3.99])f.strip(stone,chalk,[.66,h],[3.91,h-2.55],.56,.137);
  for(let i=0;i<6;i++){
    const x=1.05+.47*i,y=3.24-i*.369;
    for(const [r,z] of [[.251,.5],[.291,.58]])
      moulding(f,'skim',chalk,t=>[x+r*Math.cos(t*2*pi),y+r*Math.sin(t*2*pi)],z,.039,18);
    for(let j=0;j<4;j++){
      const a=pi*j/2;
      f.ring('skim',0xd9ccb7,x+.13*Math.cos(a),y+.13*Math.sin(a),.612,.108,.033,11);
    }
  }
  identify(batch,'interior.nave.pulpit.fence');
  for(let i=-6;i<=9;i++){
    const u=i*.228;
    f.box('metal',ebony,u,.85,1.38,.031,1.58,.041);
    f.ring('metal',ebony,u,1.34,1.408,.121,.027);
    f.strip('metal',ebony,[u,1.51],[u,1.78],1.402,.059);
  }
  for(const y of [.34,1.16,1.52])f.box('metal',ebony,.34,y,1.38,3.66,.046,.049);
  identify(batch,'interior.nave.pulpit.stair');
  for(let i=0;i<13;i++){
    d.box(stone,chalk,x+.8+i*.25,2.66-i*.196,z,.27,.23,.87);
    d.box(stone,ash,x+.8+i*.25,3.24-i*.196,z+.42,.14,1.1,.17);
  }
}

function southGallery(batch){
  const d=elevation(batch),x=38.6,z=3.91;
  oratory(batch,figure);
  stairFront(batch);
  identify(batch,'interior.gallery.south.stair.upper');
  const stair=face(batch,39.15,z,pi);
  turn(batch,39.15,z,[[7.64,.14],[15.4,.142,chalk]]);
  for(let j=0;j<45;j++){
    const y=7.75+j*.17,p=(a,r,h)=>[Math.cos(a*pi/6)*r,y+h,Math.sin(a*pi/6)*r];
    stair.quad('skim',chalk,p(j,.134,0),p(j,1.059,0),p(j+1,1.059,0),p(j+1,.134,0));
    stair.quad('skim',ash,p(j,.134,-.17),p(j,1.059,-.17),p(j,1.059,0),p(j,.134,0));
    stair.quad('skim',ash,p(j,1.059,-.17),p(j,1.059,0),p(j+1,1.059,0),p(j+1,1.059,-.17));
  }
  // One plan edge for both sides of each joint. The centre narrows into
  // the winders at the two posts. Five common landings include the top.
  identify(batch,'interior.gallery.south.stair');
  const seam=(s,j,y)=>[x+s*[.32,.427,.49][Math.abs(j)],y,z+[0,.481,.866][Math.abs(j)]*Math.sign(j)];
  const tread='skim',limestone=0xc3b8a8,lip=0x83654e;
  for(let i=0;i<=4;i++){
    const y=1.92*i+.069;
    for(let j=-2;j<2;j++){
      const a=seam(-1,j,y),b=seam(1,j,y),c=seam(1,j+1,y),e=seam(-1,j+1,y);
      const below=p=>[p[0],y-.24,p[2]];
      d.quad(tread,limestone,a,b,c,e);
      d.quad(tread,ash,below(e),below(c),below(b),below(a));
      for(const [A,B] of [[a,b],[b,c],[c,e],[e,a]])d.quad(tread,grey,A,B,below(B),below(A));
    }
    for(const s of [-1,1])for(const t of [-1,1]){
      const a=[x,y+.006,z+t*.267],b=seam(s,0,y+.006);
      d.quad('metal',lip,a,b,[b[0],b[1],b[2]+t*.037],[x,a[1],a[2]+t*.037]);
    }
  }
  // The straight bronze strip crosses the centre of each shared tread
  // between the two posts. Keep both flights accessible on either side.
  for(let i=0;i<=4;i++)d.box('metal',lip,x,1.92*i+.074,z,.715,.008,.039);
  // The rear return appears behind the common landing in KE-WM-11314964.
  {
    const rail=face(batch,x,z+1.073,pi);
    for(let j=0;j<4;j++){
      const y=1.92*j;
      for(const h of [y+.065,y+1.84])rail.box(stone,ash,0,h,0,3.98,.173,.21);
      for(let k=-2;k<=2;k++){
        const u=k*.782;
        rail.box(tread,ash,u+.391,y+.912,0,.133,1.74,.193);
        for(const s of [-1,1]){
          rail.strip(tread,ash,[u+.38*s,y+1.36],[u,y+1.69],.087,.147);
          rail.strip(tread,ash,[u+.38*s,y+.407],[u,y+.17],.079,.123);
          rail.quad(tread,ash,[u+.38*s,y+1.36,-.113],[u,y+1.69,-.113],
            [u,y+1.69,.113],[u+.38*s,y+1.36,.113]);
        }
      }
    }
    rail.box(tread,ash,-1.955,3.92,0,.133,7.67,.193);
  }
  for(const side of [-1,1]){
    const u=x+side*.99;
    turn(batch,u,z,[[0,.195],[7.74,.19,limestone,tread],[8.63,.174,chalk,tread],[8.78,.23,ash]]);
    const edge=(j,r,y)=>{
      const angle=j*pi/6,n=(j+6)%12-6;
      if(r===1&&Math.abs(n)<=2)return seam(side,n,y);
      return [u-side*r*Math.cos(angle),y,z+r*Math.sin(angle)];
    };
    for(let i=0;i<48;i++){
      const y=.069+.16*(i+1),p=(j,r,h=0)=>edge(i+j,r,y+h);
      d.quad(tread,i%3?limestone:0xb9ae9f,p(0,.14),p(0,1),p(1,1),p(1,.14));
      d.quad(tread,ash,p(0,.14,-.36),p(0,1,-.36),p(1,1,-.2),p(1,.14,-.2));
      d.quad(tread,ash,p(0,.14),p(0,1),p(0,1,-.16),p(0,.14,-.16));
      d.quad(tread,limestone,p(0,1),p(1,1),p(1,1,-.2),p(0,1,-.36));
      // Interpolate the nosing along the actual polygon edge, including
      // the six cut-back vertices beside the common landing.
      const nose=(r,t)=>p(0,r,.005).map((a,j)=>a+(p(1,r,.005)[j]-a)*t);
      d.quad('metal',lip,nose(.182,0),nose(1,0),nose(1,.049),nose(.182,.19));
      if(i%12>=2&&i%12<7){
        const [b,,c]=p(0,.95);
        turn(batch,b,c,[[y,.057],[y+.94,.057,chalk,tread]],6);
        for(const h of [.813,.94])d.quad(tread,ash,p(0,.91,h),p(0,1,h),p(1,1,h+.16),p(1,.91,h+.16));
        for(const r of [.91,1])d.quad(tread,limestone,p(0,r,.813),p(0,r,.94),p(1,r,1.1),p(1,r,.973));
      }
    }
  }
}

function crossingChairs(batch){
  identify(batch,'interior.crossing.chairs');
  for(let row=0;row<3;row++)for(let j=0;j<4;j++){
    const f=face(batch,39.723+row*.827,axis+1.633+j*.557,pi/2);
    const finish=0x5c3724,red=0x8c1726;
    f.box('joinery',finish,0,.48,0,.45,.059,.433);
    f.box('skim',red,0,.54,0,.431,.065,.429);
    f.box('joinery',finish,0,.843,.198,.457,.325,.051);
    f.box('skim',red,0,.829,.211,.384,.227,.065);
    for(const s of [-1,1]){
      for(const t of [-1,1])f.box('joinery',finish,s*.191,t>0?.551:.282,t*.192,.038,t>0?.99:.468,.044);
      f.ring('metal',0xb79454,.191*s,1.041,.201,.021,.032,8);
    }
  }
}

function benches(batch){
  const d=elevation(batch);
  // The elevated photo distinguishes an aisle break, two short north
  // rows and loose red chairs just beyond the taller south backs.
  const west=[26.9,28,29.1,30.2,31.3,32.4,33.5,34.6,35.7,36.8,37.9];
  const east=[43.67,44.77,45.87,46.97,48.07,49.17,50.27,51.37,52.47,53.57];
  for(const side of [-1,1])for(const x of [...west,...(side<0?[39.97,41.04,42.11]:[]),...east]){
    // Clear the pulpit fence and the projecting base of the sacrament house.
    const cut=side===-1&&((x>43&&x<47.5)||x>52)?1.31:0;
    const z=axis+side*(2.65-cut/2),r=1.24-cut/2;
    d.box('boards',wood,x,.54,z,.46,.092,2*r);
    d.box('skim',0x981920,x,.622,z,.448,.073,2*r-.14);
    d.box('boards',ebony,x-.27,.78,z,.088,.71,2*r-.12);
    d.box('boards',wood,x-.27,1.14,z,.14,.084,2*r+.14);
    if(r>1)for(const s of [-1,1]){
      const frame=face(batch,x-.328,z+s*.593,pi/2);
      frame.box('boards',wood,0,.794,0,1.066,.516,.056);
      frame.pane('boards',0x39221a,0,.798,.03,.922,.41);
      for(const t of [-1,1]){
        frame.box('joinery',wood,.473*t,.791,.039,.029,.427,.037);
        frame.box('joinery',wood,0,.791+.208*t,.036,.959,.032,.034);
      }
    }
    for(const s of [-1,1]){
      d.box('joinery',ebony,x,.58,z+s*r,.68,1.01,.12);
      d.box('joinery',wood,x,.16,z+s*r,.77,.18,.18);
      d.box('joinery',wood,x,1.08,z+s*r,.73,.08,.18);
      const f=face(batch,x,z+s*(r+.06),s===1?0:pi);
      // End carving is bedded into the side cheek. Carry the applied
      // scrolls on a projecting panel, including at grazing angles.
      f.box('joinery',wood,0,.687,.026,.599,.818,.074);
      f.arch('boards',wood,0,.26,.065,.41,.74,.23,0,wood);
      f.ring('joinery',ebony,0,.65,.068,.15,.05,16);
      f.ring('joinery',0x764528,0,.654,.079,.109,.023,16);
      f.pane('joinery',0x764528,0,.66,.081,.047,.258);
      f.pane('joinery',0x764528,0,.697,.081,.152,.047);
      f.box('joinery',wood,-s*.252,1.133,.014,.165,.127,.224);
      for(const v of [-1,1]){
        f.ring('joinery',wood,.17*v,.923,.068,.115,.063);
        f.strip('joinery',ebony,[v*.24,.9],[v*.18,.38],.068,.052);
      }
    }
  }
}

export function interior(batch,southWall,northWall){
  const d=elevation(batch);
  identify(batch,'interior.nave.pavement');
  d.box('diagonalFlags',pavementTint,39,.02,axis,45,.07,30.98);
  d.box('diagonalFlags',pavementTint,38.6,.02,3.8,10.68,.07,5.16);
  identify(batch,'interior.nave.arcades');
  arcades(batch,southWall,northWall);
  identify(batch,'interior.choir');
  sanctuary(batch);
  identify(batch,'interior.gallery.west');
  gallery(batch);
  identify(batch,'interior.choir.high-altar');
  altar(batch,65,axis,1);
  for(const s of [-1,1]){
    identify(batch,s<0?'interior.aisle.north.altar':'interior.aisle.south.altar');
    altar(batch,54.74,axis+7.76*s,.51);
  }
  identify(batch,'interior.choir.presbytery');
  // A small platform and reading desk stand forward of the retable.
  d.box(stone,ash,57.6,.158,axis,3.7,.24,8.73);
  d.box('skim',0x70312d,57.6,.287,axis,3.6,.019,8.41);
  d.box('skim',0x752d2a,63.28,.359,axis,8.246,.016,8.791);
  for(const s of [-1,1])d.box('skim',0x965d48,63.28,.372,axis+s*4.23,8.224,.017,.067);
  for(const s of [-1,1]){
    const f=face(batch,57.6,axis,pi/2);
    for(let j=0;j<12;j++){
      const p=t=>{
        const rise=Math.sin(t*pi/2);
        return [s*1.16*Math.cos(t*pi/2)+s*.31*rise,.32+.82*rise];
      };
      const a=p(j/12),b=p((j+1)/12);
      for(const z of [-.583,.583])
        f.quad('skim',0xd6cbb4,[...a,z],[...b,z],[b[0],1.29,z],[a[0],1.29,z]);
      f.quad('skim',ash,[...a,-.583],[...b,-.583],[...b,.583],[...a,.583]);
      f.strip('skim',chalk,a,b,.59,.086);
    }
    f.box('skim',0xddd2bb,s*1.32,.79,0,.32,1,1.167);
    f.box('skim',chalk,s*1.33,.37,0,.54,.17,1.24);
    for(let j=0;j<3;j++){
      f.box('metal',0x413734,s*(1.31+j*.23),1.47,.54,.032,.28,.041);
      f.box('skim',0xfff0cf,s*(1.31+j*.23),1.71,.54,.069,.24,.073);
    }
    for(let j=0;j<4;j++){
      const x=60.51+j*1.14,z=axis+s*4.16;
      d.box('boards',wood,x,1.18,z,1.12,1.94,.28);
      d.box('joinery',ebony,x+.53,1.29,z,.11,2.32,.86);
      d.box('skim',0x962627,x,.89,z-s*.51,.97,.134,.62);
      const g=face(batch,x,z-s*.17,s===1?pi:0);
      g.arch('joinery',ebony,0,.96,.01,.87,1.2,.47,.063,wood);
      g.ring('joinery',0x9c5b32,0,1.61,.062,.296,.05,12);
    }
  }
  d.box(stone,ash,57.6,1.32,axis,1.47,.12,3.89);
  d.box('boards',wood,57.1,.93,axis-3,.51,1.21,.59);
  d.box('joinery',gold,57.1,1.54,axis-3,.72,.09,.73);
  // Small flower arrangement at the free altar.
  for(let j=0;j<17;j++){
    const u=Math.cos(j*2.4),v=Math.sin(j*2.4),f=face(batch,56.91,axis,pi/2);
    f.strip('joinery',0x48682c,[0,.32],[u*.48,.62+.32*v],.08*j/17,.103);
    if(j%3===0)f.ring('skim',j%2?0xf4efcc:0xccdd74,u*.33,.819+.21*v,.09,.088,.118,8);
  }
  identify(batch,'interior.nave.pulpit');
  pulpit(batch);
  southShrine(batch);
  identify(batch,'interior.gallery.south');
  southGallery(batch);
  identify(batch,'interior.nave.pews');
  benches(batch);
  crossingChairs(batch);
  fittings(batch);
}
