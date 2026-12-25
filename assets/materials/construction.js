// Physical distances in mm. A repeat spans 1200 mm. Fractures, knots and the
// placement of individual pieces are independent of resolution and wetness.
import {span} from './catalog.js';
import {mod,step,hash,mix} from './fields.js';
const {abs,min,max,floor,sin,cos,hypot,PI}=Math;
const tau=2*PI;
const border=(x,w)=>abs(mod(x+w/2,w)-w/2);

// Offset, stretched cells. Return both the distance from a joint and the
// radial fraction of the face, used for the rounded shoulders of river rock.
function cells(x,y,w,h,s){
  let a=Infinity,b=Infinity,key=0;
  const cx=floor(x/w),cy=floor(y/h);
  for(let j=cy-1;j<=cy+1;j++)for(let i=cx-1;i<=cx+1;i++){
    const ix=mod(i,span/w),iy=mod(j,span/h);
    const r=hash(ix,iy,s),u=x/w-i-.15-.7*r,v=y/h-j-.15-.7*hash(ix,iy,s+1);
    const dd=u*u+v*v;
    if(dd<a){b=a;a=dd;key=r}else b=min(b,dd);
  }
  const A=Math.sqrt(a),B=Math.sqrt(b);
  return [(B-A)*h*.5,key,A/(A+B)];
}

function course(x,y,w,h,s){
  const j=floor(y/h),u=x+(j&1)*w*.5;
  return [min(border(u,w),border(y,h)),hash(mod(floor(u/w),span/w),mod(j,span/h),s)];
}

export function construction(f,t,seed,wear,A,B,C,D,E){
  const {n,height,rgb,rough,cover}=t,{id,kind,color}=f;
  const red=color>>16,green=color>>8&255,blue=color&255;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const p=j*n+i,z=p*4;
    let x=(i+.5)*span/n,y=(j+.5)*span/n;
    const a=A[p],b=B[p],c=C[p],d=D[p],e=E[p],g=hash(i,j,seed)-.5;
    const patina=wear*(a*.7+b*.4+c*.23+d*.12);
    let r=red,l=green,k=blue,v=g*28+e*21+d*16+c*13+b*10+patina*62;
    let h=.36*g+.36*e+.57*d+.77*c+1.4*b,roughness=201+g*26+d*15;
    function tint(R,G,B,u){r=mix(r,R,u);l=mix(l,G,u);k=mix(k,B,u)}

    if(kind==='masonry'||id==='spall'){
      const round=id==='cobble',cut=id==='sandstone',factory=id==='firedbrick';
      const brick=factory||id==='handbrick'||id==='spall';
      const warp=(factory?1.1:brick?6:cut?3:round?11:34)*(.65+wear);
      const X=x+warp*(c+.32*d+.7*b),Y=y+warp*(a*.43+c*.32+d*.46+b*.56);
      const [gap,key,radius]=brick||cut
        ? course(X,Y,cut?400:factory?240:300,cut?200:75,seed)
        : cells(X,Y,round?150:id==='fieldstone'?300:200,round?120:id==='fieldstone'?150:100,seed);
      const edge=gap-(factory?3:brick?5:cut?4:7)-wear*max(0,g+d+e-.47)*(factory?2:8);
      const face=step(-1,1.5,edge),rise=step(-1,round?19:cut?4:7,edge);
      if(id==='spall'){r=155;l=86;k=65}
      const offset=key-.5;
      v+=face*(offset*(factory?21:brick?54:81)+c*23+d*15)+b*15;
      if(!cut&&!brick&&!round){
        // Split faces catch light along the bedding. Fieldstone has a
        // coarser, deeper profile than the smaller rubble infill.
        const ledge=step(.38,.67,sin(y*tau/30+5*b+4*c+key*13)+.52*d);
        h+=face*ledge*(id==='fieldstone'?2.3:1.4);
        v+=face*(ledge*15+25*d+19*e-8);
      }
      r+=offset*25;k-=offset*32;
      tint(174,163,142,1-face);
      h+=mix(-7,(factory?1.6:brick||cut?4:10)*offset,rise);
      if(round)h+=rise*12*(1-radius*radius*4);
      else if(!brick)h+=rise*(c*3+b*3+d*1.3);
      roughness+=20*(1-face);
      if(id==='spall'){
        const rim=a+.65*b+.35*c+.21*d+.1*e+.56-wear*.71;
        const plaster=step(-.024,.012,rim);
        tint(154,133,107,step(-.074,-.025,rim));
        tint(179,175,163,plaster);
        h=mix(h,8+b*2+d*.77,plaster);
        v=mix(v,22*g+17*e+29*c+patina*36,plaster);
      }
    }else if(kind==='lime'){
      if(id==='limewash'){
        v=v*.61+8*sin((y+4*b+.7*d)*tau/6)+b*26;
        h=h*.51+2*a+.25*sin((y+4*b)*tau/6);
      }else if(id==='smooth'){v*=.35;h*=.28;roughness-=36}
      else if(id==='cracks'){
        const [edge]=cells(x+67*b+14*c+9*d+2*e,y+52*a+34*b+8*c+7*d,400,240,seed);
        const split=step(3.6,.2,edge)*(step(-.14,.24,wear-.64+.64*b+.77*a+.27*c));
        v=v*.6-split*102;h-=split*4;
      }else{
        const grit=id==='stucco'?2.2:id==='render'?1.3:.76;
        h+=grit*(g*.78+e*1.46+d*.8);
        v+=grit*(g*19+e*23+d*17);
        if(id==='render'){
          const stroke=border(y+4*b+2*c+.5*d,30);
          h+=step(5,.8,stroke)*step(-.33,.05,a+b)*2.1;
        }
        if(id==='mortar'){roughness+=27;v+=23*g}
      }
    }else if(kind==='timber'){
      const end=id==='endgrain',hewn=id==='hewn',paint=id==='painted'||id==='peeling';
      const w=hewn?240:end||id==='sawn'?200:id==='painted'||id==='planed'?120:150;
      const row=floor(y/w),col=end?floor(x/w):0,key=hash(col,row,seed);
      const u=mod(x-span*hash(row,0,seed+7)+600,span)-600;
      const m=mod(y,w)-w/2,dy=m+(key-.5)*w*.54;
      const knot=hypot(u*.56,dy);
      const radial=end?hypot(mod(x,w)-100+(key-.5)*48,dy):knot;
      const ring=end?radial+2*b+c:m+key*70+sin(x*tau/600+key*11)*3+b*4+c*1.4
        +dy*25/(knot+3)*step(100,17,knot);
      const fibre=sin(tau*ring/(4.2+key*4)+.33*d);
      const late=step(.45,.99,fibre);
      const depth=id==='split'?2.8:hewn?1.9:id==='planed'?.24:1;
      const seam=min(w/2-abs(m),end?border(x,w):Infinity)+depth*(d+.8*c);
      const join=step(hewn?11:4,hewn?3:.6,seam);
      v=v*.47+(key-.5)*44+sin(ring*1.74)*8-late*24-43*step(17,4,radial)-join*59;
      h=depth*(h*.51-.58*late-.51*step(16,5,radial))-join*(hewn?11:6);
      if(hewn){
        const chop=sin((x+dy*.29+7*b)*tau/60);
        h+=.65*chop+1.5*c;v+=3*chop;
        tint(165,146,115,step(5,2,seam));
      }
      if(id==='sawn'){
        const cut=sin((x+m*.14+2*c)*tau/4);v+=10*cut;h+=.3*cut;
      }
      if(id==='silver'||id==='split'){
        const check=step(.93,.998,sin(ring*.74+d*.08))*step(-.24,.31,b+wear-.7);
        h-=check*2;v-=check*57;
      }
      if(paint){
        // Long flakes track the fibres and expose more wood near the joints.
        const strip=sin(ring*tau/9)+.6*sin(ring*tau/15);
        const worn=id==='peeling'?step(.27,.34,patina+.17*d+.13*e+.31*join+wear*(.23+.21*strip)):0;
        tint(124,87,61,worn);
        v*=.4+.6*max(worn,join);h-=worn*1.2;roughness-=58*(1-worn);
      }
    }else if(kind==='roof'){
      const metal=id==='seam'||id==='corrugated';
      if(metal){
        const rib=step(8,2,border(x,600));
        h=id==='seam'?16*rib+2*b+.15*e:11*cos(tau*x/80)+.6*b;
        const rust=step(.24,.41,patina+.21*e+.2*d);
        tint(144,71,43,rust);v*=.63;roughness=119+55*rust+27*e;
      }else if(id==='felt'){
        const lap=mod(y+c*2,600);
        h+=step(44,2,lap)*4;v+=g*42-23*step(5,0,lap);roughness+=31;
      }else if(id==='thatch'){
        const stem=x+3*b+.8*c+1.7*a;
        const fibre=sin(stem*tau/4)+.63*sin(stem*tau/7.5+3*a);
        h+=.86*fibre+4*step(78,1,mod(y+64*c+22*d+68*a,300));
        v+=31*fibre+38*b;roughness+=21;
      }else if(id==='diamond'){
        const u=mod(x+y,400),v2=mod(y-x,400);
        const lap=min(u,v2);
        h=h*.38+(400-u-v2)*.011;v=v*.71-step(6,0,lap)*62;
        h-=3*step(5,0,lap);
      }else{
        const wood=id==='shake',pan=id==='pantile';
        const w=wood?120:pan?240:200,L=wood?200:pan?300:150;
        if(wood){
          y+=c*2.1+5*a;
          x+=c*.81+b*1.4;
        }
        let row=floor(y/L);
        const local=r=>mod(x+(r&1)*w*.5,w)-w*.5;
        const arc=u=>pan||wood?0:77*(1-Math.sqrt(max(0,1-(u/100)**2)));
        if(mod(y,L)<arc(local(row)))row--;
        const u=local(row),dy=y-row*L-arc(u);
        const edge=w*.5-abs(u),joint=step(5,.6,min(edge,dy));
        const key=hash(mod(floor((x+(row&1)*w*.5)/w),span/w),mod(row,span/L),seed);
        h=h*.53+8*(.5-dy/L)-joint*5+2*key;
        v=v*.56+(key-.5)*41-62*joint;
        if(pan)h+=8*cos(u*tau/w)+4*step(26,12,abs(u-79));
        if(wood){
          const fibre=sin((x+.64*c+b)*tau/4.8);
          v+=14*fibre+19*c;h+=.43*fibre;
        }
      }
    }else{
      h+=6*a+4*b+2*c+d;v+=a*24+d*14+e*19+g*29;
      if(id==='ruts'||id==='twin'){
        const distance=abs(x-600+56*a+22*b+5*c);
        const rut=step(id==='twin'?230:165,63,distance);
        h-=rut*(6+7*wear);v-=rut*15;
        if(id==='twin'){
          const grass=step(0,.85,1-rut+.29*c+.26*d);
          cover[p]=255*grass;tint(105,114,53,grass);
        }
      }
      if(id==='trampled'){
        const [gap,key,radius]=cells(x+18*b+9*c,y+19*a+8*d,100,120,seed);
        const mark=step(.4,.2,radius)*step(.34,.64,key+wear*.28);
        h+=3*c+4*e-mark*10;roughness=117+71*b+40*d;v-=mark*26+step(0,7,gap)*5;
      }
    }
    rgb[z]=r+v;rgb[z+1]=l+v;rgb[z+2]=k+v*.92;rgb[z+3]=255;
    height[p]=h;rough[p]=roughness;
  }
}

// Wrap broken straw stems across tile edges.
export function straw({n,rgb,height,rough},rng){
  for(let j=0;j<1950;j++){
    const x=rng()*n,y=rng()*n,angle=rng()*tau,u=cos(angle),v=sin(angle);
    const len=(15+rng()*117)*n/span,w=(.6+1.6*rng())*n/span,light=rng()*51;
    for(let a=0;a<len;a+=.75)for(let b=-w;b<=w;b+=.72){
      const i=(floor(x+a*u-b*v)&(n-1))+n*(floor(y+a*v+b*u)&(n-1));
      const q=b/w*13+light;
      rgb.set([175+q,137+q,69+q],4*i);
      height[i]=1.5+light*.066+b/w;rough[i]=177;
    }
  }
}
