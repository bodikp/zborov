// Furnishings wrap the nave axis. Detached studies below the north aisle and
// in the tall tower use provisional levels. They do not imply a surveyed route.
import {turn,elevation,wall} from './stonework.js';

const pi=Math.PI,tau=pi*2,gold=0xffc352,iron=0x343033,pale=0xe6d9be,
  stone='skim',metal='metal',bronze=0x78542e,axis=-9.5;

function pendant(batch,x,y){
  const d=elevation(batch);
  turn(batch,x,axis,[[y-1.28,.001],[y-1.04,.2,gold,metal],[y-.68,.09,bronze,metal],
    [y-.23,.3,gold,metal],[y+.33,.07,bronze,metal],[y+.62,.18,gold,metal],
    [y+1,.018,bronze,metal],[23.7,.018,iron,metal]]);
  for(const k of [0,1]){
    const r=k?.83:1.65,h=y-k*.58;
    for(let j=0;j<20;j++){
      const a=j*tau/20,f=elevation(batch,wall(x,axis,a));
      const p=t=>[x+Math.cos(a+t)*r,h,axis+Math.sin(a+t)*r];
      const A=p(0),B=p(tau/20);
      d.quad(metal,bronze,A,B,[B[0],h+.115,B[2]],[A[0],h+.115,A[2]]);
      f.strip(metal,gold,[0,h-.34],[r,h],0,.039);
      if(j%4===0)f.strip(metal,bronze,[0,y+1.3],[r,h],0,.026);
      const [u,,v]=A;
      turn(batch,u,v,[[h-.46,.002],[h-.34,.057,pale,'glass'],[h-.13,.022,gold,metal],
        [h+.03,.1,bronze,metal],[h+.13,.045,gold,metal],[h+.22,.077,0xffefce,'skim'],
        [h+.32,0,0xfff4e1,'skim']],6);
    }
  }
}

function medallion(batch){
  const x=51.23,y=8.14;
  turn(batch,x,axis,[[y+1.46,.052],[y+1.76,.09,gold,metal],[y+2,.019,bronze,metal],[23.6,.019,iron,metal]]);
  const f=elevation(batch,wall(x,axis,pi/2));
  const pt=(t,r)=>[Math.sin(t)*r,y+1.37*Math.cos(t)*r];
  for(let j=0;j<48;j++){
    const a=tau*j/48,b=tau*(j+1)/48;
    for(const [r,w,c] of [[1.13,.08,gold],[1.02,.153,0x394853],[.918,.063,gold]])
      f.strip(metal,c,pt(a,r),pt(b,r),0,w);
    f.strip(metal,gold,pt(a,.96),pt(a,j%3?1.44:1.59),.004,.026);
    f.strip(metal,gold,pt(a,.93),pt(a,.63),.004,.019);
    if(j%3===0)f.ring(metal,gold,...pt(a,1.035),.012,.074,.033,9);
  }
  turn(batch,x,axis,[[y-1.22,0],[y-.94,.26,bronze,metal],[y-.78,.23,gold,metal],
    [y-.73,.33,0x902618,'joinery'],[y+.05,.17,0xbf3820,'joinery'],[y+.47,.32,gold,metal],
    [y+.57,.11,bronze,'joinery'],[y+.74,.173,0xefbd89,'joinery'],[y+.91,.1,bronze,'joinery'],
    [y+1.03,.15,gold,metal]],10);
  for(const s of [-1,1]){
    f.strip(metal,gold,[s*.18,y+.39],[s*.42,y+.19],0,.17);
    f.strip(metal,gold,[s*.42,y+.2],[s*.28,y+.52],0,.118);
    f.strip(metal,gold,[s*.13,y+.12],[-s*.24,y-.72],.21*s,.091);
    turn(batch,x+s*.21,axis+.19*s,[[y+.051,.042],[y+.26,.1,gold,metal],[y+.34,.048,bronze,metal],
      [y+.43,.091,0xf7c49b,'joinery'],[y+.54,.042,gold,metal]]);
    f.ring(metal,gold,s*.19,y+.47,.21*s,.143,.022,16);
  }
}

// Rákóczi crypt. Three visible stone tombs, stepped plinths, pitched lids
// and draped ribbons. The arms and inscriptions have no measured templates.
function crypt(batch){
  const d=elevation(batch),floor=-5.1,z=-19.2;
  d.box('flags',0xd7b68a,49,floor-.1,z,9,.2,9);
  d.box('skim',pale,49,-.54,z,9,.2,9);
  for(const s of [-1,1]){
    d.box('skim',pale,49,-2.8,z+s*4.42,9,4.62,.18);
    d.box('skim',pale,49+4.4*s,-2.8,z,.19,4.62,9);
  }
  for(const s of [-1,1])for(const x of [44.7,53.32]){
    turn(batch,x,z+s*1.407,[[floor,.185],[floor+.37,.187,pale],[floor+2.23,.13,0xbfb9a9],
      [floor+2.44,.22,pale]]);
  }
  // Fill the exposed vertical returns between the barrel vaults.
  for(const s of [-1,1])d.box('skim',pale,49,-1.76,z+s*1.407,8.84,2.13,.082);
  for(const x of [46.8,51.2])for(let i=-1;i<=1;i++){
    const c=z+i*2.81,f=elevation(batch,wall(x,c,pi/2));
    for(const s of [-1,1])for(let j=0;j<10;j++){
      const pt=t=>[s*1.413*Math.cos(t*pi/2),floor+2.26+1.75*Math.sin(t*pi/2)];
      const a=pt(j/10),b=pt((j+1)/10);
      f.quad('skim',0xe0d8c7,[...a,-2.2],[...b,-2.2],[...b,2.2],[...a,2.2]);
      for(const depth of [-2.16,0,2.16]){
        const drop=p=>[p[0],p[1]-.067];
        f.strip(stone,0x999084,drop(a),drop(b),depth,.118);
        f.quad(stone,0xada395,[...drop(a),depth-.064],[...drop(b),depth-.064],
          [...drop(b),depth+.064],[...drop(a),depth+.064]);
      }
      for(const k of [-1,1])f.quad(stone,0xaea598,[...a,a[0]*k*1.54],[...b,b[0]*k*1.54],
        [b[0],b[1]-.081,b[0]*k*1.54],[a[0],a[1]-.081,a[0]*k*1.54]);
    }
  }
  for(let i=-1;i<=1;i++){
    const x=i?51.07:51.49,c=z+i*2.32,f=elevation(batch,wall(x,c,pi/2)),h=i?1.44:1.73;
    for(const [y,w,a] of [[.08,1.52,.16],[.25,1.43,.18],[.56,1.25,.53],[.84,1.33,.1],[.945,1.46,.11],
      [(1+h)/2,1.38,h-1],[h,1.54,.14]])f.box(stone,pale,0,floor+y,0,w,a,w+1.23);
    for(const s of [-1,1]){
      const p=(k,t)=>[s*(.77-.29*k),floor+h+.06+.41*k,t*(1.38-.23*k)];
      f.quad(stone,pale,p(0,-1),p(1,-1),p(1,1),p(0,1));
      f.quad(stone,pale,p(0,s),p(1,s),[-s*.48,floor+h+.47,1.15*s],[-s*.77,floor+h+.06,1.38*s]);
    }
    f.box(stone,0xeee0c8,0,floor+h+.47,0,.96,.064,2.31);
    f.ring(stone,0xc2b69e,0,floor+(h+1)/2,1.314,.21,.045,16);
    if(!i)for(const s of [-1,1]){
      const a=[0,floor+1.132],b=[s*.208,floor+1.28],c=[s*.208,floor+1.583];
      f.quad(stone,0xb7a58a,[...a,1.338],[...b,1.338],[...c,1.338],[0,c[1],1.338]);
      f.strip(stone,pale,a,b,1.35,.032);
      f.strip(stone,pale,b,c,1.35,.032);
    }
    if(!i)for(let j=0;j<32;j++){
      const a=j*tau/32;
      f.box('joinery',j%4?0x394028:0xa32e1a,.53*Math.cos(a),floor+.59+.476*Math.sin(a),1.5,.14,.14,.16);
      if(j%3===1)f.ring('skim',j%2?0xffeee1:0x982b31,.54*Math.cos(a),floor+.59+.468*Math.sin(a),1.59,.076,.063,7);
    }
    for(let j=0;j<17;j++){
      const u=.6*Math.cos(j*2.4),v=.5+.54*Math.sin(j*2.4);
      f.box('joinery',j%3?0x33472c:0x932b25,u*.74,floor+h+.6,v,.21,.13,.29);
      f.ring('skim',j%2?0xffefcb:0xae3436,u*.74,floor+h+.68,v+.15,.065,.083,7);
      if(j%2)continue;
      for(let l=-1;l<=1;l++){
        const r=u+.024*l,col=[0xb71d23,0xfff9ec,0x38704d][l+1];
        const a=[r,floor+h+.66,v],b=[r*.85,floor+h+.51,1.16],p=[r*.95,floor+h+.1,1.42];
        const q=[r*1.1,floor+h-.15-.64*Math.abs(Math.sin(j)),1.46];
        const edge=t=>[t[0]+.024,t[1],t[2]];
        for(const [A,B] of [[a,b],[b,p],[p,q]])f.quad('skim',col,A,edge(A),edge(B),B);
      }
    }
  }
}

function belfry(batch){
  const z=-21.8,d=elevation(batch),x=20;
  // Keep the frame inside the octagon of Sigismund's tower.
  for(const h of [34.5,40.95])d.box('boards',0x6d543c,x,h,z,6.06,.26,6.06);
  for(let j=0;j<8;j++){
    const a=j*pi/4,f=elevation(batch,wall(x,z,a));
    f.box('dressedCourse',0x8f7e66,0,37.73,-3.38,2.84,6.42,.22);
    if(j%2)continue;
    f.arch('skim',0xfff5da,0,35.41,-3.24,1.6,4.9,1.15,.26,0x9d8b70);
    for(const u of [-.48,0,.48])f.box(metal,iron,u,37.47,-3.19,.038,4.17,.04);
    for(let k=0;k<6;k++)f.box(metal,iron,0,35.6+k*.66,-3.17,1.69,.033,.04);
  }
  for(const s of [-1,1]){
    const f=elevation(batch,wall(x,z+1.6*s));
    for(const h of [34.699,38.89,39.48])f.box(metal,iron,0,h,0,5.5,.16,.18);
    for(const t of [-1,1]){
      f.box(metal,iron,2.6*t,36.84,0,.13,4.27,.14);
      f.box(metal,iron,2.6*t,34.735,0,.396,.21,.352);
      for(const depth of [-.09,.09]){
        f.strip(metal,iron,[t*2.59,34.724],[0,38.9],depth,.15);
        f.strip(metal,iron,[t*2.59,38.9],[0,34.724],depth,.112);
      }
    }
  }
  for(let j=-2;j<=2;j++)d.box('boards',0x654530,x+j*1.08,40.45,z,.24,.34,5.83);
  for(const s of [-1,1]){
    const u=x+s*1.16,h=s>0?36.87:37.74,r=s>0?.92:.68;
    d.box('boards',0x654530,u,h+1.72,z,.35,.38,3.84);
    d.box(metal,iron,u,h+1.5,z,.21,.62,.16);
    const outline=[[.53,0],[.28,.57],[0,1],[.077,1.02],[.13,.96],[.27,.77],[.8,.62],[1.1,.57],
      [1.18,.59],[1.22,.58],[1.34,.46],[1.37,.22],[1.42,.17],[1.42,0]];
    turn(batch,u,z,outline.map(([a,b],i)=>[h+a,b*r,i<3?0x1f2825:[4,8,11].includes(i)?0x996b3f:0x596156,metal]),24);
    turn(batch,u,z,[[h-.58,0],[h-.42,.108,bronze,metal],[h-.3,.035,iron,metal],[h+1,.047,iron,metal]]);
    d.box('joinery',0xbaa886,u+.18,36.94,z+.19,.021,4.37,.021);
  }
}

export function fittings(batch){
  pendant(batch,41.88,5.99);
  medallion(batch);
  crypt(batch);
  belfry(batch);
}
