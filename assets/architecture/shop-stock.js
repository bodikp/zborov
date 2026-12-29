// Illustrative displays. Keep the foreground readable from the pavement
// and leave space between the glass and the merchandise.
import {letters} from './metal-letters.js';
import {turn} from './stonework.js';

const brass=0xb4914c,paper=0xf5ebd5;
const accents={'Í':'I','Ó':'O','É':'E','Ň':'N','Č':'C','Ž':'Z'};

// Raised sans-serif shop lettering. Width is a maximum, in local metres.
export function inscription(f,text,x,y,d,width,height,colour){
  const h=Math.min(height,width/(text.length*.924));
  for(const [i,key] of [...text].entries()){
    const u=x+(i-(text.length-1)/2)*h*.924;
    const p=(s,t)=>[u+h*.665*(s-.5),y+(t-.5)*h];
    const line=(a,b)=>f.strip('ceramic',colour,a,b,d,.124*h);
    for(const path of letters[accents[key]??key]??[])
      for(let k=2;k<path.length;k+=2)line(p(path[k-2],path[k-1]),p(path[k],path[k+1]));
    if(key==='Ň'||key==='Č'||key==='Ž'){
      line(p(.15,1.34),p(.5,1.13));
      line(p(.5,1.13),p(.85,1.34));
    }else if(accents[key])line(p(.38,1.14),p(.7,1.355));
  }
}

// Printed sheets hung on thin cables. The view on each card is a layered
// mountain silhouette with a cream border and a short caption block.
function notices(f,x,w,trade,seed){
  const travel=trade==='travel',n=trade==='info'?2:Math.max(2,Math.min(4,Math.floor(w/.54)));
  const pitch=Math.min(.586,w*.82/n);
  for(let j=0;j<n;j++){
    const u=x+pitch*(j-(n-1)/2),size=pitch*.876;
    for(const s of [-1,1])f.pane('metal',0xc4b9a6,u+s*.41*size,1.65,-.275,.008,1.64);
    for(let k=0;k<3;k++){
      const y=1.055+k*.458,idx=seed+5*k+j;
      f.box('metal',0x76665a,u,y,-.268,size,.402,.019);
      f.pane('boards',paper,u,y,-.254,size-.026,.376);
      const ink=travel?0x923c63:trade==='info'?0x366744:0xa72d26;
      if(travel){
        f.pane('ceramic',[0x68acc9,0xe5bc86,0x4b8c99][idx%3],u,y+.046,-.25,size*.846,.222,[.55,.84,1,1]);
        for(let i=0;i<6;i++){
          const at=(t,h)=>[u+size*.141*(t-3),y+h,-.244];
          const ridge=t=>.009+.073*Math.sin(t*1.31+idx);
          f.quad('boards',0x496563,at(i,-.065),at(i+1,-.065),at(i+1,ridge(i+1)),at(i,ridge(i)));
        }
      }else{
        f.pane('boards',ink,u,y+.128,-.245,.84*size,.072);
        for(let i=0;i<4;i++)f.pane('metal',0x655d58,u,y+.05-i*.037,-.241,size*(i===3?.4:.7),.012);
      }
      f.pane('boards',ink,u,y-.122,-.242,size*.623,.022);
    }
  }
}

// Tensioned garment on a dress form. The hem flares and the angular folds
// diminish toward the waist. Taper each sleeve along a separate axis.
function garment(f,u,y,z,colour,length,phase){
  const profile=[[0,.102,.092],[.082,.113,.093],[.137,.246,.114],[.314,.212,.151],
    [.501,.154,.118],[.609,.18,.136],[length,.306,.211]];
  const point=(i,j)=>{
    const [v,w,r]=profile[i],t=j*Math.PI/10;
    const fold=.013*Math.cos(8*t+phase)*(i===6?2.2:.52);
    return [u+(w+fold)*Math.cos(t),y-v+(i===6?.025*Math.sin(5*t):0),z+(r+fold)*Math.sin(t)];
  };
  for(let j=0;j<20;j++)for(let i=0;i<6;i++){
    f.quad(i<1?'joinery':'boards',i<1?0xc4a179:colour,point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),
      [.78,.59,.71,.98]);
  }
  for(const s of [-1,1]){
    const arm=(i,j)=>{
      const t=j*Math.PI/4,r=i===0?.093:.064;
      return [u+s*(.202+i*.062)+r*Math.cos(t),y-.153-i*.194,z+r*Math.sin(t)+i*.031];
    };
    for(let j=0;j<8;j++)for(let k=0;k<2;k++)
      f.quad('boards',colour,arm(k,j),arm(k+1,j),arm(k+1,j+1),arm(k,j+1));
    f.strip('ceramic',paper,[u+s*.086,y-.091],[u,y-.217],z+.149,.026);
  }
  f.box('metal',brass,u,y-.513,z+.119,.228,.027,.019);
}

export function merchandise(batch,f,x,w,top,counter,trade,seed){
  if(trade==='bank'){
    // A single suspended poster between the transom and privacy band.
    const u=x+(seed%2?.12:-.12)*w,y=1.596,span=Math.min(.81,w*.625);
    for(const s of [-1,1])f.box('metal',0x8a8482,u+s*span*.4,(top+y)/2,-.511,.01,top-y,.012);
    f.box('metal',0x8b8a82,u,y,-.485,span,1.014,.038);
    f.pane('boards',paper,u,y,-.458,span-.035,.98);
    const ink=seed%2?0x385e4e:0x835347;
    f.pane('boards',ink,u,y+.19,-.449,span-.062,.544,[.65,.7,1,.84]);
    for(let k=0;k<4;k++)f.pane('metal',ink,u,y-.153-.063*k,-.447,span*(k===3?.41:.76),.017);
    return true;
  }
  if(trade==='travel'||trade==='insurance'||trade==='info'){
    notices(f,x,w,trade,seed);
    return true;
  }
  if(trade==='fashion'){
    const colours=[0xf2ddc3,0x42706b,0xbf5a41,0x414756,0xe3b752,0x5a3442];
    const n=Math.max(1,Math.min(3,Math.floor(w/1.09)));
    for(let i=0;i<n;i++){
      const u=x+(i-(n-1)/2)*w*.81/n,z=-.578-.15*i;
      const h=Math.min(top-.21,counter+1.477-.148*i);
      f.box('metal',brass,u,(counter+h)/2,z,.038,h-counter,.038);
      f.box('metal',0x43362f,u,counter+.019,z,.475,.038,.36);
      garment(f,u,h,z,colours[(seed+3*i)%6],Math.min(h-counter-.062,1.184-i*.197),seed);
    }
    f.box('metal',brass,x,top-.214,-1.18,w*.915,.028,.024);
    for(let j=-6;j<=6;j++){
      const u=x+j*w*.061,h=.756+.083*(j%4);
      f.box('boards',colours[(j+6+seed)%6],u,top-.331-h/2,-1.183,.089,h,.425);
      f.pane('metal',brass,u,top-.271,-1.18,.014,.13);
    }
    return true;
  }
  if(trade==='photo'){
    for(let i=0;i<3;i++){
      const u=x+(i-1)*w*.264,h=counter+.39+.39*(i%2);
      f.box('boards',i%2?0x55535b:0xe1d3bb,u,(counter+h)/2,-.657,w*.221,h-counter,.46);
      f.box('metal',0x28272a,u,h+.109,-.624,.34,.207,.176);
      f.box('metal',0x494848,u,h+.226,-.643,.146,.052,.11);
      for(const [r,c,d] of [[.113,0x262222,-.518],[.098,0xbcb7a8,-.48],[.081,0x354c60,-.462]])
        f.ring('metal',c,u,h+.105,d,r/2,r,16);
    }
    return true;
  }
  if(trade==='gold'){
    for(let i=-2;i<=2;i++){
      const u=x+w*i*.167,z=-.638+.152*(i%2),h=.37+.15*(1-Math.abs(i)*.5);
      const [X,Y,Z]=f.point(u,counter,z);
      turn(batch,X,Z,[[0,.158],[.26,.182],[.67,.134],[.78,.076],[1,.064],[1,0]]
        .map(([t,r])=>[Y+t*h,r,i%2?0xe9dcc2:0x423333,'boards']),12);
      for(let j=-5;j<5;j++){
        const p=t=>[u+t*.023,counter+h*(.34+.013*t*t)];
        f.strip('metal',0xe3bb57,p(j),p(j+1),z+.182,.012);
      }
      f.ring('metal',brass,u,counter+h*.32,z+.187,.034,.015);
    }
    return true;
  }
  return false;
}

// Generic trade descriptions in Slovak. Keep proper names and logos out of
// the reconstruction where the present lease is unknown.
const headings={travel:['CESTOVKA'],photo:['FOTO'],coffee:['KAVIAREŇ','KÁVA','ČAJ'],fashion:['MÓDA','ODEVY','TEXTIL','ATELIÉR'],
  insurance:['POISTENIE'],gold:['ZLATNÍCTVO'],gallery:['GALÉRIA'],office:['BANKA','SLUŽBY'],info:['INFO','SLUŽBY']};

export function tradeLettering(f,trade,x,y,d,width,background,index){
  const labels=headings[trade];
  const title=labels[index%labels.length];
  const bright=((background>>16)*.3+((background>>8)&255)*.59+(background&255)*.11)>155;
  const ink=bright?0x392720:trade==='coffee'?0xf3cb89:0xfff6e6;
  inscription(f,title,x,y-.018,d,width*.815,.221,ink);
}

// Retractable canopy with a curved edge, folded seams, valance and arms.
export function shopAwning(f,x,w,tint){
  const n=Math.max(6,Math.round(w/.33)),step=w/n;
  const p=(j,t)=>[x+j*step-w/2,3.011-.504*t-.075*Math.sin(Math.PI*t)-.026*t*Math.sin(j*Math.PI)**2,.19+t*1.379];
  f.box('metal',0x554d48,x,3.025,.224,w+.096,.149,.227);
  for(let j=0;j<n;j++){
    for(let k=0;k<4;k++){
      const a=j+k/4,b=a+.25;
      for(let l=0;l<3;l++)f.quad('render',tint,p(a,l/3),p(a,(l+1)/3),p(b,(l+1)/3),p(b,l/3),[.82,.92,.99,.86]);
      const hem=u=>{const q=p(u,1);q[1]-=.144+.048*Math.sin(Math.PI*u)**2;return q};
      f.quad('render',tint,hem(a),hem(b),p(b,1),p(a,1),[.81,.91,.67,.62]);
      const edge=u=>{const q=hem(u);q[1]+=.018;q[2]+=.004;return q};
      f.quad('boards',paper,hem(a),hem(b),edge(b),edge(a));
    }
  }
  f.box('metal',0x594d49,x,2.449,1.522,w,.049,.052);
  for(const s of [-1,1]){
    const u=x+s*(w/2-.131);
    f.box('metal',0x594d49,u,2.421,.815,.041,.044,1.416);
    const a=[u,2.384,.114],b=[u,2.665,.776];
    f.quad('metal',brass,a,b,[u+.04,b[1],b[2]],[u+.04,a[1],a[2]]);
  }
}
