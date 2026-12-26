import {turn,facade} from './components.js';
import {random} from '../ground/catalog.js';

const oak=0x75412c,stain=0x66371f,black=0x241918;
const {PI,cos,sin}=Math;
// Width varies along the grain. Mirrored faces, edge returns and rounded
// ends let the light through the gaps even at a grazing angle.
function spindle(t,x,y,w,h,flip,c){
  const edge=(s,u,v,z)=>[x+s*w*u/2,y+v*h*flip,z];
  const profile=[[.78,0],[.94,.14],[.9,.22],[.65,.31],[.86,.38],[.7,.49],
    [.9,.59],[.88,.70],[.76,.78],[.84,.86],[.82,.95],[.64,.99],[.26,1]];
  for(let j=1;j<profile.length;j++){
    const p=(s,z)=>edge(s,...profile[j-1],z),q=(s,z)=>edge(s,...profile[j],z);
    for(const z of [-.018,.018])t.quad('upright',c,p(-1,z),p(1,z),q(1,z),q(-1,z));
    for(const s of [-1,1])t.quad('upright',c,p(s,-.018),p(s,.018),q(s,.018),q(s,-.018));
  }
}
function boxFlowers(t,width,seed){
  const rand=random(seed);
  t.box('enamel',0x4d5131,0,0,0,width,.136,.18);
  t.box('enamel',0x353826,0,.064,0,width+.01,.024,.2);
  for(let i=0;i<Math.floor(width*64);i++){
    const x=(rand()-.5)*width,a=rand()*PI*2,b=rand(),hang=b<.22,r=.12+.12*rand();
    const X=x+r*cos(a),Z=hang?.27:r*sin(a),Y=hang?-.41*rand():.12+rand()*.23;
    t.pipe('leaf',0x4c6731,[x,.05,0],[X,Y,Z],.003,3);
    for(let j=1;j<=5;j++){
      const k=j*.19,u=x+(X-x)*k,v=.05+(Y-.05)*k,z=Z*k,m=a+j*2.41;
      t.quad('leaf',j%2?0x6b8b32:0x35571c,[u,v,z],[u+.024*sin(m),v+.03,z+.025*cos(m)],
        [u+.077*cos(m),v+.021,z-.075*sin(m)],[u-.024*sin(m),v+.016,z-.025*cos(m)]);
    }
    if(i%4===0)continue;
    const flower=t.at(X,Y,Z,Math.sin(a)*1.36),shade=[0xb11156,0xfd3a74,0xfffbee,0xfcfcfa,0xcc1361,0xf27aba][i%6];
    for(let j=0;j<5;j++){
      const m=PI*2*j/5;
      const p=(r,v)=>[r*cos(m+v),r*sin(m+v)+.4*r,.26*r-.6*r*sin(m+v)];
      flower.quad('plain',shade,[0,0,0],p(.03,-.71),p(.04,0),p(.03,.71));
    }
  }
}

export function porch(t,width,height,{depth=2.08,spacing=[0,.48,.76,1]}={}){
  const posts=spacing.map(f=>f*width),rand=random(73);
  const finish={color:0xd4cabb,trim:0xb7aa99,base:-1,frame:0x3f271b};
  const door=x=>({x,y:1.1,w:.94,h:2.12,kind:'door',frame:0x3f261b});
  const rear=t.at(width/2,0,-depth);
  facade(rear,width,-.08,height,[{x:-width*.21,y:1.27,w:1.07,h:1.42,divisions:[]},door(.48)],finish);
  facade(t.at(width,0,-depth/2,-turn),depth,-.06,height,[door(0)],finish);
  facade(t.at(0,0,-depth/2,turn),depth,-.06,height,[door(0)],finish);
  t.box('ceramic',0xb9795c,width/2,.018,-depth/2,width,.058,depth+.023);
  t.box('render',0xf4e7d6,width/2,height,-depth/2,width,.1,depth);
  t.box('joinery',oak,width/2,height-.065,0,width,.11,.18);
  for(const x of posts)t.box('upright',oak,x,height/2,0,.123,height,.145);
  for(let i=0;i<3;i++){
    const x=posts[i],w=posts[i+1]-x;
    const n=Math.round(w/.123);
    for(let j=0;j<n;j++){
      const u=(j+.5)/n;
      const col=[0x935634,0x864627,0x824529,0x9d5734][Math.floor(rand()*4)];
      const extra=(i===2?u**5:i===0?(1-u)**5:0)*.51;
      spindle(t.at(0,0,.102),x+u*w,height-.05,w/n,.44+extra,-1,col);
      if(i!==1)spindle(t,x+u*w,.09,w/n,.895,1,col);
    }
    if(i===1)continue;
    for(const y of [.109,.935])t.box('joinery',stain,x+w/2,y,0,w,.075,.074);
    boxFlowers(t.at(x+w/2,1,.105),w-.13,i+34);
  }
  // Only silhouettes are known behind the porch railing.
  const chair=t.at(width*.73,0,-.43);
  for(const x of [-.157,.157])for(const z of [-.14,.14])
    chair.pipe('enamel',black,[x,.035,z],[x,.46,z],.016);
  chair.pipe('plain',black,[0,.45,0],[0,.51,0],.225,16);
  chair.box('enamel',black,0,.66,-.175,.315,.31,.038);
  chair.box('plain',0xfbf3d8,.16,.73,-.45,.65,.033,.52);
  chair.pipe('enamel',black,[.16,.047,-.45],[.16,.73,-.45],.05);
  return posts;
}
