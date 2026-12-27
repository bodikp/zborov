// Fitted church seating. The local x axis points towards the altar.
// A row is centred on the seat. Ends are cut in the x,y plane.
import {elevation} from './stonework.js';
const finish='varnishedWood',dark=0x312420,rubbed=0x876040,edge=0x624533;

// Back and front limits of a sawn cheek, in metres above church datum.
// Bellied below the elbow, scooped back under the hand stop.
const profile=[
  [.145,-.298,.268],[.223,-.297,.267],[.254,-.29,.225],[.32,-.282,.204],
  [.4,-.276,.21],[.505,-.275,.268],[.578,-.277,.284],[.643,-.28,.275],
  [.703,-.285,.245],[.77,-.294,.171],[.816,-.302,.082],[.855,-.306,-.008],
  [.889,-.311,-.073],[.93,-.317,-.105],[1.007,-.326,-.116],[1.04,-.33,-.1],
  [1.061,-.33,-.064],[1.089,-.332,-.058],[1.111,-.328,-.08]
];

// Carved stem with sloping flanks. Taper each run and vary the relief
// over a leaf so it picks up light at a grazing angle.
function leaf(d,points){
  let prev;
  for(let i=0;i<points.length;i++){
    const [x,y,w]=points[i],p=points[Math.max(0,i-1)],q=points[Math.min(i+1,points.length-1)];
    const dx=q[0]-p[0],dy=q[1]-p[1],r=w*.5/Math.hypot(dx,dy);
    const row=[[x-dy*r,y+dx*r,.028],[x,y,.034+.26*w],[x+dy*r,y-dx*r,.028]];
    if(prev){
      d.quad(finish,0x674633,prev[0],prev[1],row[1],row[0],.96);
      d.quad(finish,0x81583c,prev[1],prev[2],row[2],row[1],.94);
    }
    prev=row;
  }
}

function cheek(d,tint){
  const section=([y,a,b])=>[[a,y,-.023],[a+.01,y,-.033],[b-.01,y,-.033],[b,y,-.023],
    [b,y,.023],[b-.01,y,.033],[a+.01,y,.033],[a,y,.023]];
  let prev;
  for(const level of profile){
    const row=section(level);
    if(prev)for(let i=0;i<8;i++){
      const j=(i+1)%8;
      const colour=(i===2||i===4||i===6||i===0)?(level[0]>.8?rubbed:edge):tint;
      d.quad(finish,colour,prev[i],prev[j],row[j],row[i],1);
    }
    prev=row;
  }
  // Close the upper hand stop and bed the foot in the platform.
  for(let i=0;i<3;i++)d.quad(finish,rubbed,prev[i],prev[i+1],prev[6-i],prev[7-i]);
  leaf(d,[[-.21,.204,.014],[-.193,.294,.059],[-.123,.374,.05],[-.013,.443,.056],
    [.06,.548,.055],[.07,.63,.064],[.041,.704,.051],[-.057,.752,.047],[-.148,.8,.036],[-.218,.91,.012]]);
  leaf(d,[[-.158,.304,.013],[-.045,.347,.053],[.075,.371,.04],[.119,.419,.055],
    [.105,.448,.036],[.064,.443,.014]]);
  leaf(d,[[.015,.467,.016],[-.073,.491,.041],[-.154,.547,.062],[-.183,.62,.06],[-.164,.676,.04],
    [-.108,.698,.059],[-.049,.664,.052],[-.036,.628,.039],[-.085,.598,.014]]);
  leaf(d,[[.155,.49,.01],[.195,.565,.065],[.189,.65,.049],[.15,.697,.06],[.094,.693,.01]]);
  leaf(d,[[-.22,.605,.011],[-.22,.74,.046],[-.189,.84,.052],[-.173,.933,.055],[-.213,1.027,.015]]);
  leaf(d,[[-.132,.435,.016],[-.184,.486,.049],[-.199,.542,.045],[-.148,.564,.011]]);
  leaf(d,[[-.09,.762,.012],[-.065,.798,.042],[-.102,.841,.052],[-.144,.834,.014]]);
  leaf(d,[[.019,.48,.015],[.088,.473,.04],[.153,.496,.047],[.158,.535,.014]]);
  leaf(d,[[-.08,.54,.01],[-.107,.582,.058],[-.067,.639,.045],[-.027,.658,.016]]);
  leaf(d,[[-.082,.212,.014],[.01,.269,.047],[.114,.29,.059],[.139,.341,.012]]);
}

// Continuous timber dais, returning at a cross aisle. Share a plinth
// across a run even where the rows have unequal lengths at the far wall.
export function pewPlatform(batch,left,right,z,side,depth){
  const d=elevation(batch),x=(left+right)/2,w=right-left;
  d.box(finish,dark,x,.096,z+side*depth/2,w,.082,depth);
  for(let i=0;i<4;i++){
    const a=z+side*depth*i/4,b=a+side*(depth/4-.003),y=.138+i*.002;
    const face=y+.0065;
    const outline=[[left+.018,a],[right-.018,a],[right-.018,b],[left+.018,b]];
    for(let j=0;j<4;j++){
      const [u,v]=outline[j],[s,t]=outline[(j+1)%4];
      d.quad(finish,dark,[u,.13,v],[s,.13,t],[s,face,t],[u,face,v]);
    }
    // Boards remain dark below the seats. Exposed strips between rows
    // take most foot traffic and lose part of the stain.
    const steps=Math.round(w/1.1)*6;
    for(let j=0;j<steps;j++){
      const u=left+.018+(w-.036)*j/steps,v=u+(w-.036)/steps;
      const scuff=t=>.58+.22*Math.cos(2*Math.PI*(t-left)/1.1)+.13*Math.sin(7*t+i);
      d.quad(finish,i===0?0x956747:0x664431,[u,face,a],[v,face,a],[v,face,b],[u,face,b],
        [scuff(u),scuff(v),scuff(v),scuff(u)]);
    }
  }
  for(const [height,h,width,colour] of [[.077,.041,.094,dark],[.105,.015,.105,edge],
    [.124,.025,.09,0x423027],[.143,.013,.08,edge],[.159,.019,.064,dark]])
    d.box(finish,colour,x,height,z+side*.026,w+.012,h,width);
}

// The eased edge of the rail changes from a matte flat to a polished
// extremity. Run grain along its length and concentrate handling at ends.
function capping(d,x,z,r,tint){
  const section=[[-.074,1.092],[-.082,1.101],[-.081,1.114],[-.076,1.124],
    [-.065,1.129],[-.052,1.131],[.055,1.131],[.068,1.129],[.076,1.124],
    [.081,1.113],[.081,1.105],[.075,1.097],[.067,1.092]];
  const point=(i,t)=>[x-.296+section[i][0],section[i][1],z+t];
  let length=0;
  const half=r+.039,count=Math.ceil(half*8);
  for(let i=0;i<section.length-1;i++){
    const j=i+1;
    const face=Math.hypot(section[i][0]-section[j][0],section[i][1]-section[j][1]);
    const wear=t=>{
      const contact=Math.max(0,1-(half-Math.abs(t))/.51);
      return .79+.37*contact+.11*Math.sin(15*t+4*x)+.063*Math.sin(7*x+22*t);
    };
    const worn=i===3||i===8||i===9;
    for(let k=0;k<count;k++){
      const a=half*(2*k/count-1),b=half*(2*(k+1)/count-1);
      const u=z+a,v=z+b;
      d.quad(finish,worn?rubbed:i===5?tint:edge,
        point(i,a),point(i,b),point(j,b),point(j,a),
        worn?[wear(a),wear(b),wear(b),wear(a)]:1,
        [[u,x+length],[v,x+length],[v,x+length+face],[u,x+length+face]]);
    }
    length+=face;
  }
  const last=section.length-1;
  for(const end of [-half,half]){
    for(let i=0;i<last/2;i++){
      const corner=point(last-i,end),b=last-i-1===i+1?corner:point(last-i-1,end);
      d.quad(finish,tint,point(i,end),point(i+1,end),b,corner);
    }
  }
}

export function pewRow(batch,x,z,r,part,tint){
  const d=elevation(batch);
  part('seats');
  d.box(finish,tint,x,.526,z,.463,.058,2*r-.06);
  d.box(finish,edge,x+.222,.536,z,.04,.034,2*r-.059);
  d.box('skim',0x9f1016,x+.007,.573,z,.422,.047,2*r-.113);
  d.box('skim',0x8b1816,x+.009,.599,z,.403,.01,2*r-.13);
  for(const s of [-1,1]){
    const end=z+s*(r-.114);
    d.box(finish,dark,x+.108,.326,end,.104,.367,.078);
    d.box(finish,tint,x-.18,.333,end,.11,.374,.069);
    d.box(finish,edge,x,.462,end,.41,.075,.088);
  }
  part('backs');
  // The sloping panel is aligned to the upper back of the seat. The
  // extreme top is a rounded nosing and a projecting reading ledge.
  const slope=(u,y,v)=>[x+u-.215-.13*(y-.516),y,z+v];
  const back=elevation(batch,slope);
  back.box(finish,tint,0,.796,0,.064,.565,2*r-.06);
  for(const s of [-1,1]){
    back.box(finish,edge,.003,.582+s*.036,0,.079,.023,2*r-.067);
    const panels=r>1?2:1;
    for(let i=0;i<panels;i++){
      const centre=(2*i+1-panels)*(r-.055)/panels,l=(r-.067)/panels;
      back.box(finish,dark,s*.038,.813,centre,.017,.427,l*2);
      back.box(finish,tint,s*.048,.813,centre,.012,.339,l*2-.094);
      for(const t of [-1,1]){
        back.box(finish,tint,s*.054,.813+.199*t,centre,.026,.031,l*2);
        back.box(finish,tint,s*.054,.813,centre+t*(l-.018),.026,.397,.036);
      }
    }
  }
  d.box(finish,tint,x-.286,1.067,z,.124,.067,2*r+.038);
  capping(d,x,z,r,tint);
  part('cheeks');
  for(const s of [-1,1]){
    const c=elevation(batch,(u,y,v)=>[x+u,y,z+s*(r+v)]);
    cheek(c,tint);
    c.box(finish,dark,-.013,.179,0,.597,.086,.076);
    c.box(finish,edge,-.012,.224,0,.588,.018,.088);
  }
}
