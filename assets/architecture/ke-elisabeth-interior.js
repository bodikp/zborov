// St Elisabeth, rebuilt state. All levels here are model parameters above
// nominal paving. See the 2026 decisions for the limits of each reconstruction.
import {fittings} from './ke-elisabeth-fittings.js';
import {turn,elevation,wall} from './stonework.js';
const bronze=0x70543b,stone='bandStone',chalk=0xe6e1d8,ash=0x9e948e,grey=0x817773,
  ochre=0xe7b65d,wood=0x503021,ebony=0x291e1b,gold=0xf6b846,pi=Math.PI;
const axis=-9.5;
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

function cell(batch,x0,x1,z0,z1,kind){
  const d=kind==='arm'?elevation(batch,(u,y,v)=>[-v,y,u]):elevation(batch),low=kind==='aisle',cross=kind==='crossing',east=kind==='choir';
  const bottom=low?8.21:15.22,top=low?11.88:23.71;
  const pt=(u,v)=>{
    const arch=t=>Math.cos(t*pi/2);
    const y=bottom+(top-bottom)*Math.max(arch(v),arch(u)*(low?.93:.63));
    return [(x0+x1+u*(x1-x0))/2,y,(z0+z1+v*(z1-z0))/2];
  };
  const line=(a,b,r)=>rib(d,t=>pt(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t),r);
  const n=low?8:14;
  for(let j=0;j<n;j++)for(let k=0;k<n;k++){
    const point=(a,b)=>pt((j+a)*2/n-1,(k+b)*2/n-1);
    d.quad('skim',east?0xdabf91:low?0xe1c58d:ochre,point(0,0),point(1,0),point(1,1),point(0,1));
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
      if(cross||east)line([s,0],mid,.114);
      if(cross)line([0,t],boss,.11);
    }
  }
  const [x,,z]=d.point((x0+x1)/2,0,(z0+z1)/2);
  turn(batch,x,z,[[top-.58,.025],[top-.41,.31,grey],
    [top-.32,.34,gold,'metal'],[top,.22,ash]]);
}

function arcades(batch){
  const d=elevation(batch);
  const stations=[24,28.6,33.2,44.2,49.9,55.65,61.4];
  for(const side of [-1,1]){
    for(const x of stations){
      pier(batch,x,axis+side*5.14,true);
      pier(batch,x,axis+side*10.48,false);
    }
    for(let j=1;j<stations.length;j++){
      const left=stations[j-1],right=stations[j],cross=j===3;
      if(side===1)cell(batch,left,right,axis-5.18,axis+5.18,cross?'crossing':'nave');
      if(cross){
        const z=axis+side*10.29;
        cell(batch,z-5.29,z+5.29,-44.18,-33.2,'arm');
        for(const x of [left,right]){
          const f=face(batch,x,z,x===left?-pi/2:pi/2);
          f.box('skim',chalk,0,17.6,0,10.3,11.74,.28);
          for(const u of [-2.49,2.49]){
            glass(f,u,14,2.53,7.25,3);
            for(const s of [-1,1])for(let k=0;k<12;k++){
              const pt=t=>[u+s*2.55*Math.cos(t*pi/2),8.05+3.58*Math.sin(t*pi/2)];
              const a=pt(k/12),b=pt((k+1)/12);
              f.quad('skim',chalk,[...a,0],[...b,0],[b[0],11.85,0],[a[0],11.85,0]);
              f.strip(stone,ash,a,b,.09,.223);
            }
          }
        }
        const end=face(batch,38.7,side>0?5.7:-24.66,side>0?pi:0);
        glass(end,0,13.95,4.71,8.1,4);
        continue;
      }
      const z=axis+side*5.13;
      for(const sign of [-1,1]){
        const edge=t=>[(left+right)/2+sign*(right-left)/2*Math.cos(t*pi/2),8.05+3.38*Math.sin(t*pi/2),z-side*.131];
        rib(d,edge,.21);
        for(let k=0;k<10;k++){
          const a=edge(k/10),b=edge((k+1)/10);
          // Turn the reveal back to the actual low vault, so the web
          // cannot project as a cut yellow wedge over the arcade.
          const reveal=p=>{
            const u=(p[0]-(left+right)/2)*2/(right-left);
            return [p[0],8.21+3.67*.93*Math.cos(u*pi/2),z+side*.13];
          };
          d.quad('skim',chalk,a,b,[b[0],15.67,z],[a[0],15.67,z]);
          d.quad(stone,ash,a,b,reveal(b),reveal(a));
        }
      }
      const outer=side>0?(j<5?19.6:j===5?13.4:11.3):(j>4?11.55:15.3);
      cell(batch,left,right,z,axis+side*10.48,'aisle');
      cell(batch,left,right,axis+side*10.48,axis+side*outer,'aisle');
    }
  }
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
  cell(batch,61.4,66.8,-14.55,-4.45,'choir');
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[x,z]=points[i],w=Math.hypot(a-x,b-z);
    const f=face(batch,(a+x)/2,(b+z)/2,Math.atan2(z-b,x-a));
    f.box('skim',chalk,0,11.68,0,w+.16,23.36,.18);
    for(const y of [1.34,5.77,22.11])f.box(stone,ash,0,y,.13,w+.13,.18,.28);
    glass(f,0,7.26,w*.71,14.12,3);
    turn(batch,a,b,[[.06,.26],[.5,.32,ash],[16,.2,chalk],[22.4,.17,ash]]);
    if(i===1||i===7)continue;
    const fan=(u,t)=>[66.8+(a+(x-a)*u-66.8)*t,23.71-1.45*t*t,
      axis+(b+(z-b)*u-axis)*t];
    for(let j=0;j<6;j++)d.quad('skim',0xdcbf90,fan(0,j/6),fan(0,(j+1)/6),fan(1,(j+1)/6),fan(1,j/6));
    rib(d,t=>fan(0,t),.14);
    if(i===6)rib(d,t=>fan(1,t),.14);
  }
  d.box('diagonalFlags',0xffffff,65.7,.02,axis,8.6,.08,9.97);
  d.box('diagonalFlags',0xffffff,71,.02,axis,3.8,.08,5.23);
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
      for(const s of [-1,1])figure(batch,f,u+s*.21,y+.14,.37,s===1?1.08:.86,
        [0x99442a,0x335069,0x995721,0x523c32][(k+j+s+1)%4]);
    }
    f.box('joinery',gold,sign*4.46,6,.24,.12,5.41,.24);
  }
  for(let j=-1;j<=1;j++){
    f.arch('boards',ebony,j*1.32,3.84,.29,1.15,4.77,-.43*Math.abs(j)+2,.079,gold);
    figure(batch,f,j*1.32,4.03,.57,j?2.66:3.27,j===0?0xd5a349:j<0?0x935334:0x64421f);
    if(j===0&&scale===1){
      figure(batch,f,.318,5.59,.921,.884,0xe4bd79);
      f.box('metal',gold,-.389,5.84,.87,.045,1.93,.053);
      f.ring('metal',gold,-.389,6.8,.881,.086,.042,8);
    }
    const h=10.29-1.32*Math.abs(j);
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
  back.box('skim',chalk,0,11.8,-.16,14.57,23.6,.27);
  // Close the upper returns above the organ loft, below the patterned roof.
  for(const s of [-1,1])elevation(batch).box('skim',chalk,20.5,15.46,axis+5.26*s,7.22,16,.28);
  // The upper glass sits behind the pipework. A pale section of the
  // west wall separates it from the small light seen through the case.
  glass(back,0,14.8,5.8,7.62,5);
  glass(back,0,7.42,2.46,4.06,3);
  back.arch('boards',ebony,0,.06,.19,3.7,6.72,2,.23,ash);
  for(const s of [-1,1]){
    back.box('joinery',ebony,s*2.83,2.41,.16,.124,3.58,.13);
    back.box('joinery',ebony,s*2.83,3.22,.16,1.35,.126,.138);
    for(let i=0;i<3;i++)back.box('joinery',wood,s*(.24+i*.484),1.43,.27,.064,2.68,.062);
  }
  back.arch('leadedLight',0xffffff,0,2.61,.23,2.46,2.9,1.91,.08,wood);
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
    }
  }
  for(const u of [-5.23,-1.745,1.745,5.23]){
    turn(batch,24.71,axis-u,[[.06,.42],[.63,.39,ash],[3.38,.31,chalk],[3.7,.45,ash],[6.7,.26,chalk]]);
    f.box(stone,chalk,u,7.46,.09,.27,2.61,.39);
    figure(batch,f,u,2.94,.47,1.19,wood);
    turn(batch,24.95,axis-u,[[7.86,.182],[8.13,.212,ash],[8.23,.158,chalk],[8.59,.139,chalk],
      [8.74,.21,ash],[9.22,.029,chalk]]);
  }
  for(const y of [6.54,7.86])f.box(stone,chalk,0,y,.11,10.51,.17,.32);
  for(let i=-4;i<=4;i++){
    const u=i*1.15;
    f.ring(stone,chalk,u,7.19,.09,.598,.136,14);
    for(const s of [-1,1]){
      for(let j=0;j<7;j++){
        const p=t=>[u+s*.57*(2*Math.cos(t*pi/3)-1),6.74+.92*Math.sin(t*pi/3)/.866];
        f.strip(stone,chalk,p(j/7),p((j+1)/7),.203,.097);
      }
      f.box(stone,chalk,u+s*.553,7.16,.116,.069,1.28,.15);
    }
    for(let j=0;j<4;j++)f.ring(stone,ash,u+.27*Math.cos(j*pi/2),7.19+.27*Math.sin(j*pi/2),.14,.217,.073);
  }
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const u=s*[1.52,2.98,4.21][i],w=[1.07,1.57,.81][i],top=[16.1,13.11,14.68][i];
    f.box('boards',ebony,u,(top+7.85)/2,-2.03,w+.14,top-7.85,1.84);
    for(let j=-3;j<=3;j++){
      const h=top-9.09-Math.abs(j)*.33;
      const [x,,z]=f.point(u+j*w/7,0,-.96);
      turn(batch,x,z,[[8.7,w*.016],[9.18,w*.067,0x8d7e6f,'metal'],
        [8.71+h,w*.067,j%2?0xb7b3aa:0xe3ddd0,'metal'],[8.8+h,0,0x55473b,'metal']]);
    }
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
    f.ring('joinery',gold,u,top-.42,-.78,.37*w,.069);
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
    const [x,,z]=f.point(i*.198,0,-1.23);
    turn(batch,x,z,[[12.64,.087],[14.8-.153*Math.abs(i),.087,0xdfd9c8,'metal']]);
  }
  for(const s of [-1,1])for(let j=0;j<9;j++){
    const p=t=>[s*1.02*Math.cos(t*pi/2),10.98+1.56*Math.sin(t*pi/2)];
    f.strip('joinery',gold,p(j/9),p((j+1)/9),-.79,.165);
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
  const x=44,z=-13.7,d=elevation(batch);
  turn(batch,x,z,[[.06,.63],[.52,.58,grey],[2.27,.42,ash],[2.62,1.12,chalk],[2.81,1.18,ash],
    [4.05,1.11,chalk],[4.22,1.2,ash],[4.31,1.21,chalk]]);
  turn(batch,x,z,[[6.2,.03],[6.33,1.57,wood,'boards'],[6.51,1.63,gold,'metal'],
    [6.68,1.62,ebony,'boards'],[7.14,1.11,wood,'boards'],[7.47,.83,gold,'metal'],
    [8.05,.78,wood,'boards'],[10.74,.08,ebony,'boards'],[11.04,0,gold,'metal']]);
  for(let j=0;j<8;j++){
    const a=j*pi/4,f=face(batch,x-Math.sin(a),z+Math.cos(a),a);
    f.arch(stone,ash,0,2.98,.09,.69,1,.38,.061,chalk);
    figure(batch,f,0,3.01,.22,.78,chalk);
    f.ring('joinery',gold,0,6.92,.41,.18,.046);
    for(const s of [-1,1]){
      f.box(stone,chalk,s*.389,3.52,.15,.074,1.37,.171);
      f.strip('joinery',gold,[s*.42,6.59],[0,7.15],.52,.033);
      f.strip('joinery',wood,[s*.42,6.67],[0,9.42],.22,.051);
    }
    const [u,,v]=f.point(0,0,.27);
    turn(batch,u,v,[[6.59,.14],[7.13,.16,wood,'boards'],[8.43,.025,gold,'metal']]);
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
  for(const h of [2.81,3.88,3.99])f.strip(stone,chalk,[.66,h],[3.91,h-2.55],.56,.137);
  for(let i=0;i<6;i++)f.ring(stone,chalk,1.05+.47*i,3.24-i*.369,.541,.277,.068,12);
  for(let i=-6;i<=9;i++){
    const u=i*.228;
    f.box('metal',ebony,u,.85,1.38,.031,1.58,.041);
    f.ring('metal',ebony,u,1.34,1.408,.121,.027);
    f.strip('metal',ebony,[u,1.51],[u,1.78],1.402,.059);
  }
  for(const y of [.34,1.16,1.52])f.box('metal',ebony,.34,y,1.38,3.66,.046,.049);
  for(let i=0;i<13;i++){
    d.box(stone,chalk,x+.8+i*.25,2.66-i*.196,z,.27,.23,.87);
    d.box(stone,ash,x+.8+i*.25,3.24-i*.196,z+.42,.14,1.1,.17);
  }
}

function southGallery(batch){
  const d=elevation(batch),x=38.6,z=3.91;
  for(const s of [-1,1])d.box(stone,chalk,x+s*3.56,7.48,z,3.09,.46,3.11);
  for(const s of [-1,1])d.box(stone,chalk,x,7.48,z+s*1.28,4.04,.46,.55);
  for(let i=-4;i<=4;i++)face(batch,x+i*1.09,2.33,pi).ring(stone,ash,0,8.22,0,.51,.11);
  d.box(stone,chalk,x,8.76,2.34,10.22,.12,.32);
  const seam=(u,y,v)=>[x+u,y,z+v];
  for(let i=0;i<=4;i++){
    const y=.16*12*i;
    for(const s of [-1,1]){
      const a=seam(0,y,-.69),b=seam(s*.407,y,-.353),c=seam(s*.407,y,.353),e=seam(0,y,.69);
      const below=p=>[p[0],y-.117,p[2]];
      d.quad(stone,chalk,a,b,c,e);
      d.quad(stone,ash,below(e),below(c),below(b),below(a));
      for(const [A,B] of [[a,b],[b,c],[c,e]]){
        d.quad(stone,grey,A,B,below(B),below(A));
        const edge=p=>[x+(p[0]-x)*.91,y+.003,z+(p[2]-z)*.91];
        d.quad('metal',bronze,A,B,edge(B),edge(A));
      }
    }
  }
  // Pierced outer screen behind the central treads.
  const rail=face(batch,x,z+1.073,pi);
  for(let j=0;j<4;j++){
    const y=1.92*j;
    for(const h of [y+.065,y+1.84])rail.box(stone,ash,0,h,0,3.89,.173,.21);
    for(let k=-2;k<=2;k++){
      const u=k*.754;
      rail.box(stone,chalk,u+.377,y+.912,0,.113,1.74,.165);
      for(const s of [-1,1]){
        rail.strip(stone,chalk,[u+.38*s,y+1.36],[u,y+1.69],.087,.147);
        rail.strip(stone,ash,[u+.38*s,y+.407],[u,y+.17],.079,.123);
      }
    }
  }
  // Reflected flights meet at the central seam five times. Conjectural
  // height and pitch. No continuation through the ceiling or collision mesh.
  for(const side of [-1,1]){
    const u=x+side*.99;
    turn(batch,u,z,[[0,.18],[7.71,.18,chalk]]);
    for(let i=0;i<48;i++){
      const a=i*pi/6,y=.16*(i+1);
      const p=(angle,r,h)=>{
        const edge=r===1&&Math.abs(Math.sin(angle))<.51&&Math.cos(angle)>0?.69:r;
        return [u-side*edge*Math.cos(angle),y+h,z+edge*Math.sin(angle)];
      };
      for(const r of [0,-.115])d.quad(stone,chalk,p(a,.14,r),p(a,1,r),p(a+pi/6,1,r),p(a+pi/6,.14,r));
      d.quad(stone,ash,p(a,.14,0),p(a,1,0),p(a,1,-.16),p(a,.14,-.16));
      d.quad('metal',bronze,p(a,.14,.002),p(a,1,.002),p(a+.035,1,.002),p(a+.035,.14,.002));
      if(i%12>1&&i%12<10){
        const [b,,c]=p(a,.95,0);
        turn(batch,b,c,[[y,.062],[y+.94,.062,chalk]],5);
        d.quad(stone,ash,p(a,.91,.94),p(a,1,.94),p(a+pi/6,1,1.1),p(a+pi/6,.91,1.1));
      }
    }
  }
}

function benches(batch){
  const d=elevation(batch);
  for(const side of [-1,1])for(const x of [26.9,28,29.1,30.2,31.3,32.4,45.87,46.97,48.07,49.17,50.27,51.37,52.47,53.57]){
    const z=axis+side*2.65;
    d.box('boards',wood,x,.54,z,.46,.092,2.48);
    d.box('skim',0x981920,x,.622,z,.448,.073,2.34);
    d.box('boards',ebony,x-.27,.78,z,.088,.71,2.36);
    d.box('boards',wood,x-.27,1.14,z,.14,.084,2.62);
    for(const s of [-1,1]){
      d.box('joinery',ebony,x,.58,z+s*1.24,.68,1.01,.12);
      d.box('joinery',wood,x,.16,z+s*1.24,.77,.18,.18);
      d.box('joinery',wood,x,1.08,z+s*1.24,.73,.08,.18);
      const f=face(batch,x,z+s*1.3,s===1?0:pi);
      // End carving is bedded into the side cheek. Carry the applied
      // scrolls on a projecting panel, including at grazing angles.
      f.box('joinery',wood,0,.687,.026,.599,.818,.074);
      f.arch('boards',wood,0,.26,.065,.41,.74,.23,0,wood);
      f.ring('joinery',ebony,0,.65,.068,.15,.05,8);
      for(const v of [-1,1]){
        f.ring('joinery',wood,.17*v,.923,.068,.115,.063);
        f.strip('joinery',ebony,[v*.24,.9],[v*.18,.38],.068,.052);
      }
    }
  }
}

export function interior(batch){
  const d=elevation(batch);
  d.box('diagonalFlags',0xffffff,39,.02,axis,45,.07,30.98);
  d.box('diagonalFlags',0xffffff,38.6,.02,3.8,10.68,.07,5.16);
  arcades(batch);
  sanctuary(batch);
  gallery(batch);
  altar(batch,65,axis,1);
  for(const s of [-1,1])altar(batch,54.74,axis+7.76*s,.51);
  // A small platform and reading desk stand forward of the retable.
  d.box(stone,ash,57.6,.158,axis,3.7,.24,8.73);
  d.box('skim',0x763a33,57.6,.287,axis,3.6,.019,8.41);
  for(const s of [-1,1]){
    const f=face(batch,57.6,axis,pi/2);
    for(let j=0;j<12;j++){
      const p=t=>[s*1.16*Math.cos(t*pi/2),.32+.82*Math.sin(t*pi/2)];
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
  pulpit(batch);
  southGallery(batch);
  benches(batch);
  fittings(batch);
}
