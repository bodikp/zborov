import * as T from 'three';

const paint={fabia:0xb5b9bd,kodiaq:0xa8b1b7,sprinter:0x20508f,t5:0xb7b8bb};
function map(n,sample){
  const data=new Uint8Array(n*n*4);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const a=Math.max(0,Math.min(255,Math.round(sample((i+.5)/n,(j+.5)/n))));
    data.set([a,a,a,255],4*(j*n+i));
  }
  const t=new T.DataTexture(data,n,n);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.minFilter=T.LinearMipmapLinearFilter;
  t.generateMipmaps=t.needsUpdate=true;
  return t;
}
export function finish(car){
  let seed=231;
  const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const lacquer=map(256,(x,y)=>211+22*(rand()-.5)+6*Math.cos(x*16*Math.PI)*Math.sin(y*26*Math.PI));
  for(let i=2;i<lacquer.image.data.length;i+=4)lacquer.image.data[i]=255;
  const tread=map(1024,(x,y)=>{
    const r=Math.hypot(x-.5,y-.5),v=(r-.34)/1.19;
    const turn=Math.atan2(y-.5,x-.5)/(2*Math.PI);
    const cut=Math.abs(v)<.071&&Math.abs(v)>.012&&Math.cos(2*Math.PI*(turn*68+Math.abs(v)*9))>.82;
    const rib=Math.abs(r-.19)<.0013||Math.abs(r-.207)<.0011;
    return 217+rand()*19-(cut?86:0)+(rib?19:0);
  });
  tread.colorSpace=T.SRGBColorSpace;
  const cache=new Map();
  for(const o of car.children){
    const src=o.material;
    if(!cache.has(src)){
      const m=src.clone();
      if(m.name==='enamel'){
        m.color.setHex(paint[car.name]);
        Object.assign(m,{metalness:.27,roughness:.31,roughnessMap:lacquer,metalnessMap:lacquer});
      }else if(m.name==='safety glass'){
        m.color.setHex(0x19242d);
        Object.assign(m,{opacity:.69,roughness:.048,metalness:.41});
      }else if(m.name==='tyres'){
        m.color.setHex(0x22211f);
        m.map=tread;
      }else if(m.name==='upholstery')m.color.setHex(0x232528);
      else if(m.name==='stop light')Object.assign(m,{metalness:.26,roughness:.13});
      cache.set(src,m);
    }
    o.material=cache.get(src);
    if(src.name!=='tyres')continue;
    const [,axle,radius,track]=o.userData.joint.split(':').map(Number);
    const p=o.geometry.attributes.position,uv=new Float32Array(p.count*2);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)-axle,y=p.getY(i)-radius,z=Math.abs(p.getZ(i))-Math.abs(track);
      const r=Math.hypot(x,y),scale=(.34-1.19*z-Math.sign(z)*.65*(radius-r))/Math.max(1e-5,r);
      uv[2*i]=.5+x*scale;
      uv[2*i+1]=.5+y*scale;
    }
    if(!uv.every(Number.isFinite))throw Error('Invalid tyre UV');
    o.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
  }
}
