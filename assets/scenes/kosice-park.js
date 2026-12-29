import {wall,elevation,turn} from '../architecture/stonework.js';
import {bed} from './urban.js';

const iron=0x343632;

// The slats face local -Z. Match the shallow bend in the seat and the
// white backrest in KE-WM-198205014 and KE-WM-198255029.
export function slattedBench(b,x,y,z,angle){
  const axis=wall(x,z,angle),f=elevation(b,(u,h,v)=>axis(u,y+h,v));
  for(let k=0;k<5;k++){
    const v=k*.105-.21,shade=k%2?0xeae9df:0xf6f4eb;
    f.box('boards',shade,0,.456+.36*v*v,v,2.08,.052,.096);
    f.box('boards',shade,0,.566+.104*k,.249+.021*k,2.08,.096,.057);
  }
  for(const u of [-.735,.735]){
    const side=elevation(b,(v,h,d)=>axis(u+d,y+h,v));
    for(const k of [-1,1]){
      side.strip('metal',iron,[.219*k,.031],[.071*k,.411],0,.063);
      side.strip('metal',iron,[.071*k,.194],[-.161*k,.414],0,.041);
      f.box('metal',iron,u,.035,.218*k,.13,.062,.114);
    }
    f.box('metal',iron,u,.408,0,.076,.068,.548);
    side.strip('metal',iron,[.24,.414],[.358,1.018],0,.064);
    side.ring('metal',iron,0,.244,0,.112,.032,12);
    for(let j=0;j<5;j++){
      f.pane('metal',0x868888,u,.566+.104*j,.216+.021*j,.016,.016);
      f.box('metal',iron,u,.566+.104*j,.286+.021*j,.053,.079,.032);
    }
  }
}

const pool=wall(-43.61,-242.62,-.322);

// Leave the cross paths open between the four lawns. Fronts of benches
// follow the basin. The next pairs face the promenade between the beds.
export function fountainGarden(b,level){
  b.part('sk.kosice.hlavna.garden.benches');
  for(const s of [-1,1])for(const t of [-1,1]){
    for(const theta of [.516,.879]){
      const u=s*7.23*Math.cos(theta),v=t*7.23*Math.sin(theta);
      const [x,,z]=pool(u,0,v);
      slattedBench(b,x,level(z),z,-.322+Math.atan2(-u,v));
    }
  }
  for(const s of [-1,1]){
    for(const d of [12.4,17.9,23]){
      const [x,,z]=pool(s*1.914,0,d);
      slattedBench(b,x,level(z),z,-.322-s*Math.PI/2);
    }
    // Low clipped yew-like masses. Place back from the curved margins
    // and the two narrow beds on the Immaculata side.
    for(const t of [-1,1])for(let k=0;k<3;k++){
      const theta=.415+.244*k;
      const [x,,z]=pool(s*10.81*Math.cos(theta),0,t*10.81*Math.sin(theta));
      const local=wall(x,z,-.322+Math.atan2(t*Math.cos(theta),-s*Math.sin(theta)));
      const id='ke-garden-'+s+'-curve-'+t+'-'+k;
      b.part('sk.kosice.hlavna.garden.'+id);
      bed(b,(u,h,v)=>local(u*1.32,level(z)+.115+h*.86,v*1.31),id,'hedge',{shoots:245});
    }
  }
}

// Summer planting beside the memorial in KE-WM-198024957. Work from
// the outside of the lawn inwards so the walkway stays open.
export function floweringStandard(b,x,y,z){
  const p=(h,r)=>[y+h,r,iron,'metal'];
  turn(b,x,z,[p(0,.098),p(.17,.098),p(.22,.045),p(1.34,.034),
    p(1.39,.15),p(1.56,.315),p(1.62,.32),p(1.62,0)],12);
  for(let i=0;i<310;i++){
    const a=i*2.39996,h=1-i/210,r=Math.sqrt(1-h*h)*(.425+.039*Math.sin(i*4));
    const s=Math.sin(a),c=Math.cos(a);
    const point=(u,v,d)=>[x+(r+d)*c-u*s,y+1.641+h*.39+v,z+(r+d)*s+u*c];
    b.quad('leaf',i%2?0x344624:0x4e612f,point(-.09,-.072,-.09),point(.078,-.086,0),
      point(.105,.06,-.01),point(-.087,.091,-.063),[.29,.51,.94,.63]);
    if(i%4===0)continue;
    const colour=[0xca355c,0xb72561,0xfc8493,0xe85273,0xf9bab0][i%5];
    for(let j=0;j<5;j++){
      const petal=(t,d)=>point(t*Math.cos(j*1.257+d),t*Math.sin(j*1.257+d)+h*t,.011+t*(.5-h*.44));
      b.quad('leaf',colour,point(0,0,.011),petal(.032,-.68),petal(.046,0),petal(.032,.68),[.26,.85,1,.72]);
    }
  }
}
