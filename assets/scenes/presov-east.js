import {lines} from '../../places/sk/localities/presov/lines.js';
// Hlavná 84, 82, 80A and 80 in PO-WM-56824210 and PO-WM-110097374.
// Use the Košice wall, storey and carriageway builders underneath the local
// profiles. The lettering and shop tenants vary between photographs.
import {elevation,wall} from '../architecture/stonework.js';

const pale=0xf1e7d2,iron=0x3c3a36,stone='carvedStone';
function opening(f,x,w,y,top,rise,door,seed,display){
  const spring=top-rise,c=door?0x38302b:0x445052;
  f.arch('glass',c,x,y,.176,w,top-y,rise,0,null,false);
  const pt=(k,d,z)=>[x+(w/2+d)*Math.cos(Math.PI*k/24),spring+(rise+d)*Math.sin(Math.PI*k/24),z];
  for(let k=0;k<24;k++){
    f.quad(stone,pale,pt(k,0,.177),pt(k+1,0,.177),pt(k+1,.04,.257),pt(k,.04,.257));
    f.quad(stone,k%5?0xe9dbc3:0xd9c8b4,pt(k,.04,.257),pt(k+1,.04,.257),pt(k+1,.153,.257),pt(k,.153,.257));
  }
  for(const s of [-1,1]){
    const u=x+s*w*.5;
    f.box(stone,pale,u+s*.077,(spring+y)/2,.126,.154,spring-y,.262);
    f.box('joinery',iron,u-s*.036,(spring+y)/2,.203,.072,spring-y,.057);
    f.box(stone,0xdacbb1,u+s*.077,spring,.194,.216,.119,.206);
  }
  f.box('joinery',iron,x,spring-.082,.211,w,.088,.069);
  if(door){
    for(const s of [-1,1]){
      f.box('joinery',0x594638,x+s*w*.247,y+.397,.214,w*.474,.791,.084);
      f.box('metal',0xb39c70,x+s*.102,y+1.05,.297,.031,.507,.096);
      for(let k=1;k<=4;k++)
        f.box('metal',0x57514c,x+s*(w*.1*k),y+.87,.244,.022,1.728,.032);
    }
    f.box('joinery',iron,x,(spring+y)/2,.219,.087,spring-y,.082);
  }else{
    if(display)display(f,x,w,y,spring,seed);
    f.box(stone,0xd3c5aa,x,y-.07,.174,w+.39,.153,.376);
    f.box('joinery',0x574836,x,y+.48,.199,w,.068,.042);
    const colours=[0x906249,0x85846d,0xb39983,0x62544e];
    for(let j=-2;j<=2;j++){
      const u=x+w*.163*j,h=.211+.069*((seed+j+4)%3);
      f.box('boards',colours[(seed+j+4)%4],u,y+.095+h/2,.197,w*.143,h,.032);
      f.pane('skim',pale,u,y+.132,.217,.089,.038);
    }
    f.pane('boards',0x857665,x,spring-.247,.187,w-.161,.207);
    for(let j=0;j<4;j++)f.box('metal',0x675e50,x,spring-.174-.049*j,.204,w-.157,.015,.02);
  }
}

function werner(f,w,display){
  const x=w*.375;
  // Steps run out towards the crossing. Each projecting edge covers
  // the next riser without overlapping the through pavement.
  if(!display)for(let j=0;j<5;j++){
    const depth=2.84-j*.451,width=w-.46-j*.536,y=.043+j*.123;
    f.box(stone,j%2?0x998479:0xaa9686,w/2,y+.052,depth/2,width,.107,depth);
    f.box(stone,0xc2ad96,w/2,y+.114,depth/2+.022,width+.014,.025,depth+.048);
    for(let i=1;i<10;i++)f.box(stone,0x786e66,w/2+width*(i/10-.5),y+.128,depth-.207,.009,.004,.44);
  }
  for(let j=0;j<4;j++){
    const u=w*(j+.5)/4;
    opening(f,u,j===1?2.81:1.887,j===1?.661:1.17,3.844,j===1?.718:.326,j===1,j,display);
    for(const s of [-1,1]){
      f.strip('skim',pale,[u+s*1.035,7.88],[u,8.48],.247,.119);
      f.strip(stone,0xcaaea0,[u+s*.846,7.836],[u,8.28],.251,.06);
      f.box('skim',pale,u+s*.867,7.721,.18,.114,.418,.174);
      for(let i=0;i<3;i++)f.ring(stone,pale,u+s*(.522+i*.193),8.028-i*.109,.294,.105-i*.015,.045,14);
      f.box('joinery',0x443735,u+s*.659,6.56,.206,.066,2.22,.046);
    }
    f.box(stone,pale,u,8.305,.221,.197,.348,.227);
    f.box('joinery',0x47342d,u,6.559,.191,.065,2.217,.077);
    f.box('joinery',0x47342d,u,6.967,.19,1.417,.068,.08);
    f.box(stone,0x694f4a,u,5.409,.199,1.882,.091,.427);
  }
  for(const s of [-1,1]){
    f.box('metal',iron,x+1.394*s,3.207,.679,.045,.054,1.359);
    f.quad('metal',0x4a4643,[x+s*1.46,3.936,.223],[x+s*1.46,3.39,1.41],
      [x,3.53,1.41],[x,4.065,.223]);
  }
  f.box('metal',iron,x,3.453,1.411,2.986,.173,.086);
  for(const t of [.25,.5]){
    f.box('render',0xd88477,w*t,6.62,.052,.268,4.11,.167);
    f.box('skim',0xf1b2a2,w*t,8.6,.117,.399,.134,.232);
  }
}

export function eastFront(b,a,display){
  const f=elevation(b,wall(a.x,a.z,a.angle)),w=a.width;
  if(a.id==='po-80A')werner(f,w,display);
  if(a.id==='po-82'){
    for(let j=0;j<3;j++){
      const u=(j+.5)*w/3;
      opening(f,u,j===2?1.853:1.362,j===2?.058:.682,3.586,.386,j===2,j,display);
      f.box('skim',0xb8b3a7,u,8.946,.074,w/3-.092,1.251,.185);
      for(let k=-1;k<=1;k++)f.box('joinery',0x453834,u+k*.627,6.315,.172,.069,2.242,.084);
      for(const y of [5.207,6.85,7.427])f.box('joinery',0x453834,u,y,.177,1.324,.073,.059);
    }
    if(display){
      f.box('render',0xd5cdbb,w/2,10.695,-.156,w,3.45,.428);
      // Pierced parapet. Return both skins to the circular reveal.
      for(let j=0;j<4;j++){
        const centre=(j+.5)*w/4;
        for(let k=0;k<32;k++){
          const at=(i,z,outer)=>{
            const t=i*Math.PI/16,c=Math.cos(t),s=Math.sin(t);
            const scale=1/Math.max(Math.abs(c),Math.abs(s));
            return [centre+c*(outer?w/8*scale:.254),12.983+s*(outer?(s>0?.68:.58)*scale:.254),z];
          };
          for(const z of [.058,-.37])f.quad('render',0xd5cdbb,at(k,z),at(k+1,z),at(k+1,z,true),at(k,z,true));
          f.quad(stone,0x928579,at(k,.058),at(k+1,.058),at(k+1,-.37),at(k,-.37));
        }
      }
    }else f.box('render',0xd5cdbb,w/2,11.38,-.156,w,4.82,.428);
    for(const y of [9.52,10.231,12.388,13.711])f.box(stone,pale,w/2,y,.099,w,.161,.392);
    for(let j=0;j<4;j++){
      const x=(j+.5)*w/4;
      f.ring(stone,0xa89f92,x,12.983,.117,.356,.112,32);
      f.ring(stone,pale,x,12.983,.136,.267,.041,24);
      for(const s of [-1,1])f.strip(stone,pale,[x+s*.51,12.57],[x+s*.842,13.387],.128,.073);
      f.box('skim',0xd3cabc,x,13.939,.009,w/4-.154,.327,.301);
      f.ring(stone,pale,x,13.873,.184,.118,.046,18);
    }
  }
  if(a.id==='po-84'){
    for(let j=0;j<3;j++)opening(f,(j+.5)*w/3,j===2?2.067:1.29,j===2?.054:.761,3.68,j===2?.95:.121,j===2,j,display);
  }
  if(a.id==='po-80'){
    const x=a.passage.from;
    f.box('metal',iron,x,3.824,-1.043,.026,.669,.026);
    f.box('glass',0x97877a,x,3.382,-1.043,.311,.452,.31);
    for(const y of [3.116,3.621])f.box('metal',iron,x,y,-1.043,.39,.078,.39);
    for(let j=0;j<5;j++)opening(f,7.94+j*2.762,1.451,.713,3.68,.368,j===2,j,display);
    for(let j=0;j<7;j++){
      const u=w*(j+.5)/7;
      for(const y of [6.513,10.142]){
        f.box('joinery',0x523528,u,y,.176,.062,1.77,.059);
        f.box('joinery',0x523528,u,y+.452,.182,1.389,.062,.052);
        f.box('skim',0xf3dca4,u,y-1.22,.054,1.36,.313,.134);
      }
    }
  }
}

// Only these treads count as elevated support in the walking grid.
export function entranceSteps(b){
  const [[a,z],[u,v]]=lines['80A'].line;
  const f=elevation(b,wall(a,z,Math.atan2(v-z,u-a)));
  const x=Math.hypot(u-a,v-z)*.375;
  for(let j=0;j<5;j++){
    const d=2.84-j*.451,w=6.42-j*.661,y=.043+j*.123;
    f.box(stone,j%2?0x998479:0xaa9686,x,y+.052,d/2,w,.107,d);
    f.box(stone,0xc2ad96,x,y+.114,d/2+.022,w+.014,.025,d+.048);
    for(let i=1;i<6;i++)f.box(stone,0x786e66,x+w*(i/6-.5),y+.128,d-.207,.009,.004,.44);
  }
}
