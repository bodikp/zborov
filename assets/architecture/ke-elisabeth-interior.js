// St Elisabeth, rebuilt state. All levels here are model parameters above
// nominal paving. See the 2026 decisions for the limits of each reconstruction.
import {fluePipe} from './organ-pipe.js';
import {pewPlatform,pewRow} from './church-pew.js';
import {identify} from './ke-elisabeth-parts.js';
import {upperWestLight} from './ke-elisabeth-bays.js';
import {moulding,ogee,foilLight,floralBoss,piercedLozenge,openPinnacle,paintedLancets,vaultRib,fourLightHead} from './gothic.js';
import {armStar,choirVault} from './ke-elisabeth-vaults.js';
import {crucifiedFigure,oratory,stairFront} from './ke-elisabeth-oratory.js';
import {northInterior} from './ke-elisabeth-north.js';
import {pulpit} from './ke-elisabeth-pulpit.js';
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

function cell(batch,x0,x1,z0,z1,kind,outerEdge,edges=[-1,1]){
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
    if(edges.includes(s))line([s,-1],[s,1],low?.115:.175);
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
      // The nave owns the two transverse ribs flanking the crossing.
      // Elsewhere each bay owns its west edge and the last bay in a
      // run closes the east end. Doubled mouldings self-shadow in Cycles.
      const edges=cross?[]:j===2||j===stations.length-1?[-1,1]:[-1];
      if(side===1)cell(batch,left,right,axis-5.18,axis+5.18,cross?'crossing':'nave',null,edges);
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
          northInterior(batch,end,figure);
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
  // The three blind panels meet on two common jambs. Two complete
  // borders at each joint previously shared the same front surface.
  const pitch=w/3,opening=pitch-.116,sill=14.691,spring=16.862;
  for(let i=-1;i<=1;i++){
    const u=i*pitch;
    f.arch('skim',0xd7cdb9,u,sill,.064,opening,2.881,.71);
    for(const side of [-1,1]){
      const path=t=>[u+side*pitch*(Math.cos(t*pi/3)-.5),spring+.703*Math.sin(t*pi/3)/.8660254];
      moulding(f,'carvedStone',0xbdb3a7,path,.082,.062,11);
    }
    f.ring(stone,chalk,u,16.958,.121,.175,.057);
  }
  for(const i of [-1.5,-.5,.5,1.5]){
    const u=i*pitch;
    const section=[[-.058,.017],[-.058,.088],[-.035,.128],[.035,.128],[.058,.088],[.058,.017]];
    const p=([x,z],h)=>[u+x,h,z];
    for(let j=1;j<section.length;j++){
      const a=section[j-1],b=section[j];
      f.quad('carvedStone',j===3?chalk:0xc6bbaa,p(a,sill),p(b,sill),p(b,spring),p(a,spring));
    }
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
  if(batch.drapery&&h>=.65)return batch.drapery(f,u,y,z,h,c);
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

// The two nearest pier groups are visible on either side of the wings
// in KE-WM-43587403. KE-DSA-33 separates the paired brackets on the
// round responds. The backs and individual attributes remain provisional.
function choirFigures(batch){
  const cut='carvedStone';
  for(const s of [-1,1])for(const near of [true,false]){
    const x=near?55.65:61.4,r=near?.62:1.42;
    for(const angle of [near?.05:.21,near?.881:.687]){
      const f=face(batch,x,axis+s*(near?5.14:5.5),s>0?pi-angle:angle);
      const depth=r+.374,y=near?5.024:5.268,h=near?1.44:1.524;
      const [u,,v]=f.point(0,0,depth);
      f.box(cut,ash,0,y-.165,r+.086,.42,.262,.781);
      turn(batch,u,v,[[y-.416,.08],[y-.276,.207,ash,cut],[y-.15,.257,chalk,cut],
        [y-.116,.322,ash,cut],[y,.325,chalk,cut]],8);
      figure(batch,f,0,y,depth,h,s<0?0x466672:0x883a32);
      const cap=y+h+.091;
      f.box(cut,ash,0,cap,r+.101,.512,.116,.82);
      turn(batch,u,v,[[cap-.061,.32],[cap+.046,.322,chalk,cut],
        [cap+.081,.265,ash,cut],[cap+.44,.085,chalk,cut]],8);
      for(const sign of [-1,1]){
        f.strip(cut,chalk,[sign*.293,cap],[0,cap+.45],depth+.17,.058);
        f.box(cut,chalk,sign*.268,cap+.157,depth,.084,.592,.099);
      }
    }
  }
}

// KE-WM-43587403 and KE-DSA-33. The large central opening contains a
// cross flanked by two standing figures. The narrower side openings
// continue below the two secondary finials used for camera registration.
function altarCrown(batch,f){
  const oak='joinery';
  f.box(oak,wood,0,10.378,.364,.127,3.44,.125);
  f.box(oak,gold,0,11.108,.368,1.876,.128,.139);
  for(const [u,y] of [[0,12.031],[-.94,11.108],[.94,11.108]]){
    f.ring(oak,gold,u,y,.444,.127,.067,9);
    for(let j=0;j<3;j++)f.ring(oak,gold,u+.134*Math.sin(j*2*pi/3),y+.134*Math.cos(j*2*pi/3),.45,.073,.033,8);
  }
  // Use the oratory figure with the proportions of the smaller cross.
  const body=elevation(batch,(u,v,d)=>f.point(.754*u,11.104+.754*(v-11.71),.358+.754*(d-.07)));
  crucifiedFigure(batch,body,.754);
  for(const s of [-1,1]){
    f.box(oak,wood,s*1.62,9.609,.33,.74,.136,.62);
    figure(batch,f,s*1.62,9.678,.388,1.27,wood);
    for(const u of [.992,2.253]){
      f.box(oak,gold,s*u,10.42,.33,.082,3.594,.151);
      for(const t of [-1,1])f.strip(oak,gold,[s*u+.273*t,11.54],[s*u,12.565],.428,.066);
    }
    ogee(f,oak,gold,s*1.62,10.917,.41,1.232,1.284,.075);
    f.strip(oak,gold,[s*.961,11.631],[0,13.153],.35,.112);
    for(const u of [.407,1.227,2.011])f.ring(oak,gold,s*u,9.122,.463,.326,.055,16);
  }
  f.box(oak,wood,0,9.593,.368,.802,.172,.654);
  for(const t of [-1,1])f.box(oak,gold,0,9.567+t*.099,.368,1.033,.072,.666);
}

// Two dated views show a solid table with a recessed curved front, a
// freestanding crescent ambo on the left and four candles to the right.
// Retain the two measured slab corners. Rear profiles are inferred.
function sanctuaryTable(batch){
  const f=face(batch,57.6,axis,pi/2);
  const white='skim',ivory=0xddd2bb;
  // Curved returns to the low platform beneath the table.
  const rim=(i,h)=>[2.439*Math.cos(i*pi/28),h,-.267+1.37*Math.sin(i*pi/28)];
  for(let i=0;i<56;i++){
    f.quad(stone,ash,rim(i,.294),rim(i,.389),rim(i+1,.389),rim(i+1,.294));
    const hub=[0,.389,-.267];
    f.quad(white,0x70312d,rim(i,.389),hub,rim(i+1,.389),rim(i+1,.389));
  }
  f.box(stone,ash,0,1.32,0,3.89,.12,1.47);
  // Two curved seams sweep in opposite directions. Build full front,
  // outer edges, rear and base from the same sections.
  function section(t){
    const y=.384+t*.881;
    const left=-1.37-.346*t*t,right=1.493+.19*t;
    const edge=(u,d)=>[u,y,d];
    const arc=-.692+.888*Math.sin(t*pi*.52);
    const scroll=1.302-.795*t*t;
    return [edge(left,-.556),edge(left,.443),edge(arc-.573,.543),
      edge(arc-.573,.611),edge(scroll,.612),edge(scroll,.687),
      edge(right,.687),edge(right,-.556)];
  }
  for(let j=0;j<22;j++){
    const a=section(j/22),b=section((j+1)/22);
    for(let k=0;k<a.length;k++){
      const h=(k+1)%a.length;
      f.quad(white,k===1?0xb8b1a7:ivory,a[k],a[h],b[h],b[k]);
    }
  }
  f.box(white,chalk,0,.405,.36,1.117,.064,.879);
  // The four candles share one curving standard in front of the slab.
  const bracket=t=>[1.456-.69*t*t,.389+t*.979];
  moulding(f,'metal',ebony,bracket,.854,.028,14);
  f.box('metal',ebony,1.456,.405,.854,.214,.05,.176);
  f.box('metal',ebony,1.337,1.368,.854,1.19,.036,.046);
  for(let j=0;j<4;j++){
    const u=1.098+j*.244;
    f.box('metal',ebony,u,1.347,.854,.119,.128,.101);
    f.box(white,chalk,u,1.563,.854,.069,.31,.077);
  }
  f.box('metal',gold,-1.23,1.762,.041,.042,.78,.052);
  f.box('metal',gold,-1.23,1.97,.041,.364,.048,.052);
  f.box('metal',gold,-1.23,1.424,.041,.248,.092,.189);
  // The concave face of the ambo opens toward the altar.
  const left=face(batch,56.47,axis-3.175,pi/2);
  const profile=(t,d)=>[-.22+.28*t+.595*(1-Math.sin(pi*t)),.29+t*1.469,d];
  for(let i=0;i<18;i++){
    const a=i/18,b=(i+1)/18;
    for(const sign of [-1,1]){
      const depth=sign*.32;
      const p=[-.466,.29+1.469*a,depth],q=[-.466,.29+1.469*b,depth];
      const vertices=[p,profile(a,depth),profile(b,depth),q];
      left.quad(white,ivory,...(sign>0?vertices:vertices.reverse()));
    }
    left.quad(white,chalk,profile(a,.32),profile(a,-.32),profile(b,-.32),profile(b,.32));
  }
  left.box(white,ivory,-.465,1.021,0,.027,1.462,.642);
  left.box(white,chalk,.078,1.76,0,1.138,.047,.677);
  left.box(white,ivory,-.039,.321,0,.91,.065,.653);
  f.box('joinery',wood,3.207,.974,.764,.076,1.37,.092);
  f.box('joinery',wood,3.207,.349,.764,.505,.114,.422);
  f.box('joinery',wood,3.207,1.654,.764,.685,.071,.461);
  // Paired cushioned seats to the right of the wooden stand.
  for(const u of [3.525,4.081]){
    f.box(white,ivory,u,.459,-.174,.479,.33,.502);
    f.box(white,0x962627,u,.667,-.174,.537,.09,.517);
    for(const s of [-1,1])f.box(white,chalk,u+.247*s,.561,-.182,.055,.529,.557);
  }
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
      // The high altar wings have painted scenes inside shallow frames.
      if(scale===1)continue;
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
  if(scale===1)altarCrown(batch,f);
  // Open tracery between the stepped pinnacles above the three central niches.
  for(let i=-4;i<=4;i++){
    if(scale===1&&Math.abs(i)===1)continue;
    const bottom=scale===1&&i===0?12.63:8.63;
    const u=i*.593,top=14.53-Math.abs(i)*.39-(i%2?2.29:0);
    for(const sign of [-1,1]){
      f.box('joinery',gold,u+.112*sign,(bottom+top)/2,.19,.052,top-bottom,.11);
      f.strip('joinery',gold,[u+.253*sign,top-1.61],[u,top+.22],.32,.068);
      for(let j=0;j<4;j++)f.box('joinery',gold,u+sign*(.215-.047*j),top-1.22+j*.39,.32,.114,.093,.116);
    }
    if(bottom<10)for(let j=0;j<3;j++)f.ring('joinery',gold,u,8.97+j*.39,.29,.186,.045,9);
    if(i%2===0&&(scale!==1||Math.abs(i)===4)){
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

function entranceScreen(batch){
  identify(batch,'interior.gallery.west.vestibule.doors');
  // The two glazed leaves and narrower sidelights share the timber sill.
  // Keep the closed screen under the gallery, clear of the outer doors.
  const screen=face(batch,23.86,axis,-pi/2),oak='varnishedWood';
  screen.box(oak,wood,0,.121,0,2.822,.132,.189);
  for(const u of [-1.35,-.814,0,.814,1.35]){
    const jamb=Math.abs(u)>1;
    screen.box(oak,ebony,u,1.39,0,jamb?.161:.079,2.662,.172);
    screen.box(oak,wood,u,1.418,.094,jamb?.086:.058,2.557,.065);
  }
  for(const sign of [-1,1])for(const main of [true,false]){
    const u=sign*(main?.407:1.052),w=main?.77:.443;
    screen.box(oak,wood,u,.572,0,w,1.03,.091);
    screen.pane(oak,0x673822,u,.553,.053,w-.169,.668);
    for(const direction of [-1,1]){
      screen.box(oak,0x542e1c,u+direction*(w-.141)/2,.553,.067,.045,.753,.056);
      screen.box(oak,0x542e1c,u,.553+direction*.364,.068,w-.109,.05,.052);
    }
    screen.box(oak,ebony,u,1.089,0,w,.108,.139);
    screen.pane('glazing',0x849292,u,1.858,.009,w,1.468);
    if(main){
      screen.box(oak,ebony,u,2.156,0,w,.047,.083);
      screen.box(oak,wood,u,1.833,0,.033,1.423,.073);
      screen.box('metal',bronze,sign*.108,1.204,.13,.038,.363,.043);
      for(const h of [1.063,1.341])screen.box('metal',bronze,sign*.108,h,.079,.033,.034,.114);
    }
  }
  identify(batch,'interior.gallery.west.vestibule.fanlight');
  for(const [y,w,h,d] of [[2.551,2.837,.123,.197],[2.647,2.935,.073,.276],
    [2.768,2.839,.175,.184],[2.91,2.876,.119,.235],[2.995,2.942,.056,.308]])
    screen.box(oak,y===2.768?0x653822:wood,0,y,0,w,h,d);
  for(let j=-10;j<=10;j++)screen.box(oak,0x6f4028,j*.128,2.769,.099,.097,.103,.039);
  screen.box(oak,wood,0,4.671,.002,.148,.178,.172);
  screen.arch('glazing',0xd2ccb9,0,3.006,0,2.598,1.687,1.624,0);
  for(const side of [-1,1]){
    const head=t=>[side*1.299*(2*Math.cos(t*pi/3)-1),3.069+1.624*Math.sin(t*pi/3)/.8660254];
    moulding(screen,oak,ebony,head,.006,.106,20);
    moulding(screen,oak,wood,head,.083,.051,20);
    const [end,top]=head(.636);
    const fork=t=>[end*t*t*t,3.023+(top-3.023)*t];
    moulding(screen,oak,wood,fork,.023,.066,16);
    screen.box(oak,ebony,side*1.299,3.048,.004,.184,.111,.186);
    for(let j=0;j<6;j++){
      const u=.14+j*.227;
      const rise=1.624*Math.sqrt(1-((1+u/1.299)/2)**2)/.8660254;
      screen.box('metal',bronze,side*u,3.036+rise/2,-.048,.016,.063+rise,.019);
    }
  }
}

function loftGlass(batch){
  for(const upper of [true,false]){
    identify(batch,'interior.gallery.west.windows.'+(upper?'upper':'lower'));
    // Carry the exterior west lancet levels through to the loft.
    // The lower screen has no demonstrated daylight path through the
    // portal relief. Both inward faces and the returns are provisional.
    const {sill,span:w,head:top,lights:count}=upper?upperWestLight:{sill:7.42,span:2.87,head:12.36,lights:3};
    const x=upper?18.85:18.45,back=face(batch,x,axis,-pi/2);
    const depth=x-16.95,low=upper?14.3:6.55,high=upper?23.76:14.3;
    back.box('skim',0xd4d0c7,0,(low+high)/2,-depth/2,10.47,high-low,depth);
    const h=top-sill,rise=w*.737;
    back.arch('carvedStone',0xc1b7a7,0,sill,.075,w,h,rise,.108,ash);
    for(const s of [-1,1])for(const k of [0,1]){
      const head=t=>[s*(w/2+.183*k)*(2*Math.cos(t*pi/3)-1),
        top-rise+(rise+.205*k)*Math.sin(t*pi/3)/.8660254];
      moulding(back,'carvedStone',k?0xcac0b6:ash,head,.16+.09*k,k ? .093 : .101,16);
    }
    const pitch=(w-.241)/count,light=upper?3.674:2.937;
    for(let j=0;j<count;j++){
      const u=(j-(count-1)/2)*pitch;
      back.arch('leadedLight',0xffffff,u,sill,.107,pitch-.128,light,pitch*.76,.056,0xb3a99a);
      if(j)back.box('carvedStone',chalk,u-pitch/2,sill+(light-.57)/2,.186,.114,light-.57,.224);
      for(let i=1;i<6;i++)back.pane('metal',ebony,u,sill+(upper?.536:.391)*i,.123,pitch-.125,.023);
    }
    if(upper){
      // A central quatrefoil with four trefoils at the cardinal points.
      for(const [u,y,r,n,a,jewel] of upperWestLight.foils)foilLight(back,u,y,.102,r,n,a,jewel);
    }else{
      foilLight(back,0,11.531,.098,.382,3,0,1);
      foilLight(back,0,10.728,.098,.359,3,pi,1);
      for(const s of [-1,1])foilLight(back,s*.606,11.136,.098,.364,4,0,0);
    }
  }
}

function organShoulder(batch,f,u,side,base){
  const id='interior.gallery.west.organ.'+(side>0?'north':'south');
  identify(batch,id+'.shoulder');
  f.box('varnishedWood',ebony,u,base-.071,-.785,1.842,.157,.359);
  f.box('metal',0xad824b,u,base+.012,-.607,1.787,.038,.037);
  // Three winged figures on low plinths, between the main and outer ranks.
  // The attributes, gestures and colours of individual angels are unresolved.
  identify(batch,id+'.angels');
  for(let j=-1;j<=1;j++){
    const green=side>0&&j===-1;
    const v=u+j*.482,z=-.797-.05*j*side,h=green?.884:.713+.048*(1-j*j);
    f.box('varnishedWood',wood,v,base+.044,z,.23,.104,.228);
    figure(batch,f,v,base+.096,z,h,green?0x659084:[0xa39a87,0xa6a7a2,0x827975][1+side*j]);
    for(const s of [-1,1]){
      const d=green?-s*1.63:s*j*side;
      const p=(a,b,c)=>[v+s*h*a,base+.096+h*b,z+h*c];
      for(let i=0;i<5;i++){
        const q=i/5,tip=p(.172+.123*q,.625+.42*q+.091*d,-.083);
        const a=p(.04,.456+.24*q,-.067),b=p(.095,.6+.207*q,-.095);
        const outer=p(.14+.132*q,.688+.407*q+.087*d,-.144);
        f.quad('joinery',i%2?0xb99349:0xd8cba4,a,b,outer,tip);
        f.quad('joinery',0xa58351,tip,b,a,a);
      }
    }
    const arm=green?1:side*(j||1);
    f.strip('joinery',0xbaa48d,[v,base+h*.798],[v+arm*h*.154,base+h*.938],z+.066,h*.053);
    f.strip('metal',0xb48533,[v,base+h*.973],[v+arm*h*.284,base+h*(.949+.113*j)],z+.103,h*.027);
  }
  identify(batch,id+'.screen');
  for(let j=-1;j<=1;j++)for(const sign of [-1,1]){
    const mid=u+j*.382;
    const path=t=>[mid+sign*.190*(2*Math.cos(t*pi/3)-1),11.052+.482*Math.sin(t*pi/3)];
    moulding(f,'joinery',wood,path,-.656,.034,8);
    moulding(f,'metal',0xcb9855,path,-.62,.011,8);
  }
  for(const r of [.324,.357])moulding(f,'joinery',r<.34?0xb79358:wood,t=>
    [u+r*Math.cos(2*pi*t),11.773+r*Math.sin(2*pi*t)],-.627,.029,24);
  for(let j=0;j<3;j++){
    const a=j*2*pi/3,v=u+.168*Math.sin(a),y=11.773+.168*Math.cos(a);
    f.ring('joinery',0x95683d,v,y,-.589,.151,.043,12);
    floralBoss(f,'metal',0xd4b384,v,y,-.578,.095,5);
  }
}

function gallery(batch){
  const f=face(batch,24.8,axis,-pi/2),back=face(batch,17,axis,-pi/2);
  // Spring the westernmost vault and every diagonal at the inner
  // face of the loft. Earlier the thicker wall cut the ribs mid-span.
  cell(batch,18.85,24,axis-5.18,axis+5.18,'nave',null,[-1]);
  // Stop the gallery lining at the nave walls. Beyond these walls the
  // upper bridge bays are open to the roofs on either side.
  back.box('skim',chalk,0,11.8,-.16,10.47,23.6,.27);
  // Close the upper returns above the organ loft, below the patterned roof.
  for(const s of [-1,1])elevation(batch).box('skim',chalk,20.5,15.46,axis+5.26*s,7.22,16,.28);
  // The upper glass sits behind the pipework. A pale section of the
  // west wall separates it from the small light seen through the case.
  loftGlass(batch);
  identify(batch,'interior.gallery.west.vestibule.cross');
  // The cross hangs on the left when facing west. The north bay has
  // no equivalent cross in either of the two independent visits.
  back.box('joinery',ebony,-3.79,2.632,.16,.122,4.372,.13);
  back.box('joinery',ebony,-3.79,3.8,.16,1.81,.126,.138);
  identify(batch,'interior.gallery.west.vestibule.outer');
  back.arch('boards',ebony,0,.06,.19,3.7,6.72,2,.23,ash);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)back.box('joinery',wood,s*(.24+i*.484),1.43,.27,.064,2.68,.062);
  }
  // Pale transom behind the fork in the dark, free-standing screen.
  back.arch('skim',0x937e60,0,2.61,.23,2.46,2.9,1.91,.08,wood);
  for(const side of [-1,1])back.box('joinery',0x967b5b,.31*side,3.87,.285,.036,2.12,.044);
  entranceScreen(batch);
  identify(batch,'interior.gallery.west.vestibule.lamp');
  turn(batch,22.36,axis,[[3.68,.008],[3.71,.125,bronze,'metal'],[3.76,.086,bronze,'metal'],
    [4.14,.121,0xffedb2,'skim'],[4.22,.17,bronze,'metal'],[4.29,.038,bronze,'metal'],
    [4.31,.009,bronze,'metal'],[5.94,.009,ebony,'metal']],12);
  identify(batch,'interior.gallery.west');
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
    // Carry the upper post on the pier centre below it. Moving the
    // cap onto the outer moulding obstructs the view from KE-DSA-09.
    f.box(stone,chalk,u,7.46,-.09,.27,2.61,.293);
    figure(batch,f,u,2.94,.47,1.19,wood);
  }
  identify(batch,'interior.gallery.west.parapet');
  for(const y of [6.54,7.86]){
    f.box(stone,chalk,0,y,.11,10.51,.17,.32);
    f.box('skim',0xd3c7b2,0,y+.072,.189,10.51,.071,.34);
  }
  f.box('skim',0xe3dac7,0,6.913,-.147,10.36,.711,.093);
  identify(batch,'interior.gallery.west.parapet.tracery');
  // Inner and outer pairs differ in pitch in KE-WM-62898223. The
  // intermediate crosses fall in line with the centre of each arch.
  for(const sign of [-1,1]){
    for(const [offset,r] of [[.537,.538],[1.498,.461],[2.362,.43],[3.022,.419],[3.959,.478],[4.853,.409]]){
      const u=sign*offset;
      piercedLozenge(f,u,7.199,.106,r,.506,.183);
      for(const side of [-1,1])for(const t of [-1,1]){
        // Continue the outer arris over the inverted triangular space.
        const path=a=>[u+side*r*a,7.199+t*(.506+.099*(2*a-a*a))];
        moulding(f,'carvedStone',0xdacebd,path,.121,.061,7);
      }
    }
  }
  identify(batch,'interior.gallery.west.parapet.finials');
  for(const u of [-5.23,-3.49,-1.745,0,1.745,3.49,5.23]){
    const shaft=Math.abs(u)===1.745;
    const r=shaft?.151:.087;
    f.box('carvedStone',chalk,u,7.13,.26,1.67*r,1.71,r*1.65);
    for(const [v,s] of [[6.61,1.26],[7.187,1.77],[7.293,1.44],[7.802,1.19]]){
      f.box('carvedStone',0xd1c9bd,u,v,.29,r*s*1.74,.111,.231);
      f.box('carvedStone',chalk,u,v+.067,.284,r*s*1.93,.043,.254);
    }
    for(let j=0;j<(shaft?7:3);j++)for(const side of [-1,1])
      floralBoss(f,'carvedStone',0xd3cbbf,u+side*r*.823,6.729+.182*j,.383,r*.64,5);
    if(shaft){
      // Fluted rectangular shafts carry square, not conical terminals.
      f.box('carvedStone',chalk,u,8.338,-.09,.32,.834,.312);
      for(const side of [-1,1])for(let j=0;j<4;j++)
        f.box('carvedStone',0xded3c6,u+side*.151,7.879+.201*j,.069,.075,.086,.086);
      for(const [y,w,h] of [[8.658,.413,.104],[8.761,.482,.102],[8.833,.416,.052]])
        f.box('carvedStone',chalk,u,y,-.09,w,h,w*.735);
      for(const side of [-1,1])for(const t of [-1,1])
        f.box('carvedStone',chalk,u+side*.171,8.929,-.09+t*.115,.121,.14,.098);
    }
  }
  identify(batch,'interior.gallery.west.organ');
  // KE-WM-43599052 and KE-WM-62898223 resolve five large pipes per
  // tower stage. Two groups of five smaller pipes flank each tower.
  const organ='interior.gallery.west.organ';
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const u=s*[1.52,2.98,4.21][i],w=[1.07,1.57,.81][i],top=[15.76,12.52,14.15][i];
    f.box('boards',ebony,u,(top+7.85)/2,-2.03,w+.14,top-7.85,1.84);
    const count=i===1?10:5,pitch=(w-.041)/count;
    // A projecting chest, pipe mouths and two principal ranks divided by
    // a pierced dark belt. Outer pipes step back towards the case.
    const base=i===0?9.08:8.97,depth=i===0?-.75:-.919;
    f.box('boards',wood,u,8.385,-.88,w+.124,1.236,.33);
    identify(batch,organ+'.pipes.'+(s>0?'north.':'south.')+['principal','flat','outer'][i]);
    for(let j=0;j<count;j++){
      const shift=j-(count-1)/2,p=u+shift*pitch,edge=Math.abs(shift)*2/(count-1);
      const di=depth-.123*edge*edge,r=pitch*(.462-.053*edge);
      const lip=base+.517+.092*edge;
      if(i===0){
        fluePipe(f,p,base,12.506,di,r,lip);
        fluePipe(f,p,12.596,top-.623-.233*(j%2===0),di,r,13.106);
      }else{
        // The short outer rank stops beneath the same ledge as the
        // narrow middle field. A carved face fills the spire above.
        const peak=i===1?top-.48-.37*(Math.abs((j%5)-2)/2)**2:12.445-.116*edge;
        fluePipe(f,p,base,peak,di,r,lip);
      }
    }
    identify(batch,organ);
    if(!i){
      for(const y of [12.32,12.615])f.box('joinery',ebony,u,y,-.61,w+.14,.096,.311);
      for(let j=-2;j<=2;j++)ogee(f,'joinery',wood,u+j*.211,12.32,-.445,.211,.276,.035);
    }
    for(const h of [8.92,top-.13])f.box('joinery',wood,u,h,-.854,w+.15,.139,.277);
    if(i===1)organShoulder(batch,f,u,s,top+.048);
    else{
      identify(batch,organ+'.'+(s>0?'north':'south')+'.pinnacles');
      if(i===2){
        const walnut='varnishedWood';
        f.box(walnut,wood,u,13.298,-.724,w,1.57,.183);
        f.box(walnut,ebony,u,12.511,-.715,w+.14,.084,.29);
        for(let j=-1;j<=1;j++){
          ogee(f,walnut,0xb28a53,u+.235*j,12.247,-.648,.235,.217,.026);
          ogee(f,walnut,0x8e693d,u+.235*j,12.631,-.586,.209,.397,.032);
        }
        f.ring(walnut,0x96643b,u,13.312,-.578,.286,.042,18);
        floralBoss(f,walnut,0xb89261,u,13.312,-.522,.207,7);
      }
      const peak=i===0?19.6:17.303;
      const colour=0x775333;
      openPinnacle(f,u,top-.057,-.83,w*.334,peak-top+.057,3,ebony,colour);
      for(const t of [-1,1])openPinnacle(f,u+t*w*.41,top-.12,-.659,w*.092,i?1.349:1.784,2,wood,colour);
      f.ring('varnishedWood',0x382920,u,top-.389,-.472,w*.283,.063,28);
      for(let j=0;j<8;j++){
        const a=j*pi/4;
        f.ring('joinery',0x9c794a,u+w*.186*Math.sin(a),top-.389+w*.186*Math.cos(a),-.439,w*.07,.024,10);
      }
      floralBoss(f,'metal',0xd8c79d,u,top-.39,-.408,w*.12,8);
    }
    identify(batch,organ);
    for(const t of [-1,1]){
      const p=u+t*w*.499;
      f.box('joinery',wood,p,(top+7.77)/2,-.67,.085,top-7.77,.19);
      for(const h of [8.912,top-.143]){
        f.box('joinery',ebony,p,h,-.617,.137,.19,.206);
        floralBoss(f,'metal',0xb18648,p,h,-.499,.061,5);
      }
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
  identify(batch,organ+'.pipes.bridge');
  for(let i=0;i<18;i++){
    const u=(i-8.5)*.099;
    fluePipe(f,u,12.641,14.047-(i%3===1?0:.074),-1.23,.046,12.926);
  }
  identify(batch,organ+'.bridge');
  for(let j=0;j<6;j++){
    const u=(j-2.5)*.297;
    f.box('joinery',wood,u-.147,13.298,-1.044,.024,1.376,.07);
    for(const sign of [-1,1])f.strip('joinery',wood,[u+sign*.151,13.926],[u,14.149],-.97,.048);
    floralBoss(f,'metal',0xb58c4b,u,14.164,-.962,.043,5);
  }
  f.box('joinery',wood,.893,13.298,-1.044,.024,1.376,.07);
  for(const s of [-1,1]){
    const crown=t=>[s*(2*Math.cos(t*pi/3)-1),10.926+1.601*Math.sin(t*pi/3)/.8660254];
    moulding(f,'varnishedWood',wood,crown,-.749,.098,18);
    moulding(f,'joinery',0xd3a164,crown,-.649,.028,18);
    for(let j=0;j<7;j++){
      const [x,y]=crown((j+.5)/7),dx=-s*.077,dy=-.131*j/7;
      const [a,b]=crown(j/7),[c,d]=crown((j+1)/7);
      f.strip('joinery',0xa77b4d,[a,b],[x+dx,y+dy],-.601,.03);
      f.strip('joinery',0xa77b4d,[c,d],[x+dx,y+dy],-.601,.03);
      floralBoss(f,'metal',0xc49756,x+dx,y+dy,-.573,.051,6);
    }
  }
  identify(batch,organ);
  f.box('joinery',wood,0,12.63,-1.06,9.38,.17,.36);
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const u=s*(1+j*1.19);
      f.box('joinery',wood,u,8.19,-.77,1.18,.69,.12);
      f.box('joinery',ebony,u,8.19,-.67,.98,.55,.088);
      f.ring('joinery',gold,u,8.19,-.58,.21,.044);
    }
    const u=s*2.98;
    f.box('varnishedWood',0x704329,u,8.459,-.554,.74,.578,.064);
    for(const t of [-1,1]){
      f.box('joinery',0xaf8654,u+.369*t,8.459,-.512,.025,.57,.018);
      f.box('joinery',0xaf8654,u,8.459+.281*t,-.512,.74,.025,.018);
    }
    floralBoss(f,'joinery',s===1?0x8c653e:0x3d4339,u,8.459,-.487,.177,7);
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
  const tints=[0x49352b,0x493328,0x423029,0x51392b,0x453127];
  for(const side of [-1,1]){
    const north=side<0;
    const pews='interior.nave.pews';
    const bank=(name,start,count,cut=0)=>{
      const r=1.304-cut/2,z=axis+side*(1.266+r);
      const root=pews+(north?'.north.':'.south.')+name;
      identify(batch,pews);
      pewPlatform(batch,start-.45,start+(count-1)*1.1+.411,axis+side*1.199,side,2*r+.142);
      for(let j=0;j<count;j++){
        const tint=tints[(j+(north?3:0))%tints.length];
        pewRow(batch,start+1.1*j,z,r,part=>identify(batch,root+'.'+part),tint);
      }
    };
    bank('west',26.9,9);
    bank('middle',36.8,2);
    if(north)bank('crossing',39.97,3);
    bank('east',43.67,4,north?1.48:0);
    bank('choir',48.07,3);
    bank('sanctuary',51.37,3,north?1.48:0);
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
  choirFigures(batch);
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
  sanctuaryTable(batch);
  for(const s of [-1,1]){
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
  // Small flower arrangement at the free altar.
  if(batch.drapery){
    const f=face(batch,56.91,axis,pi/2);
    turn(batch,56.75,axis,[[.35,.086],[.414,.133,0x706343,'polychrome'],
      [.568,.107,0x918365,'polychrome'],[.61,.119,0x827253,'polychrome']],16);
    for(let j=0;j<41;j++){
      const r=.516*Math.sqrt((j+.5)/41),a=2.4*j,u=r*Math.cos(a);
      const v=1.148-r*.72+.094*Math.sin(7*a),d=.169+r*.5*Math.sin(a);
      const tip=[u,v,d];
      const leaf=sign=>[u*.5+sign*.047,v*.59+.243,d*.68];
      for(const sign of [-1,1]){
        f.quad('polychrome',sign<0?0x395529:0x627034,[0,.514,.166],
          leaf(sign),tip,[u*.54,v*.59+.266,d*.68+.037]);
      }
      if(j%3===2)continue;
      const petal=t=>[u+.068*Math.cos(t),v+.074*Math.sin(t),d+.03];
      for(let k=0;k<8;k++){
        const t=a+k*pi/4;
        f.quad('polychrome',j%4?0xe2ddbd:0xceb04e,tip,petal(t-.29),
          [u+.091*Math.cos(t),v+.097*Math.sin(t),d+.077],petal(t+.29));
      }
      f.box('polychrome',0x99622c,u,v,d+.01,.047,.041,.046);
    }
  }else for(let j=0;j<17;j++){
    const u=Math.cos(j*2.4),v=Math.sin(j*2.4),f=face(batch,56.91,axis,pi/2);
    f.strip('joinery',0x48682c,[0,.388],[u*.48,.829+.32*v],.121+.08*j/17,.103);
    if(j%3===0)f.ring('skim',j%2?0xf4efcc:0xccdd74,u*.33,.909+.21*v,.217,.088,.118,8);
  }
  identify(batch,'interior.nave.pulpit');
  pulpit(batch,figure);
  southShrine(batch);
  identify(batch,'interior.gallery.south');
  southGallery(batch);
  benches(batch);
  crossingChairs(batch);
  fittings(batch);
}
