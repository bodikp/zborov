import * as T from 'three';
const palette={
 homespun:'#ee998d',oak:'#a06a3c',pine:'#c79b63',walnut:'#67422d',beam:'#65432e',wood:'#9a653c',endgrain:'#bf8d56',painted:'#587879',sage:'#66826b',blue:'#426a79',redwood:'#8a4331',whitewood:'#d6cbad',cream:'#efe5cc',trim:'#a4613d',lime:'#eee8d7',plaster:'#e8d5b3',brick:'#a76345',stone:'#94897a',dirt:'#856545',thatch:'#b59860',shingle:'#755e48',terracotta:'#b85c3e',tile:'#4b8075',ceramic:'#f5edda',glaze:'#c19a62',cobalt:'#244f86',enamel:'#f2ead5',iron:'#453f3a',black:'#262522',steel:'#706f6a',copper:'#b0623f',brass:'#c69444',glass:'#acdcdb',light:'#fff2ce',linen:'#f2e6cd',lace:'#fff8e6',redcloth:'#9f3328',stripe:'#e6ddc5',rug:'#883b29',rope:'#bc9564',straw:'#c59d50',wicker:'#aa7040',coal:'#282324',paper:'#eee3ca',soot:'#37312f',white:'#faf7ed',green:'#426449',red:'#a63521',gold:'#d4a551'
};
const kinds = {
 boards:'oak pine walnut beam wood endgrain painted sage blue redwood whitewood trim shingle',
 grain:'plaster lime brick stone dirt terracotta soot coal paper',
 homespun:'homespun',cloth:'linen lace redcloth stripe rug',
 reed:'thatch straw wicker rope',
 metal:'iron brass steel copper gold black',
 glazed:'tile ceramic glaze cobalt enamel'
};
const mats=new Map();
export function surface(name){
  if(mats.has(name))return mats.get(name);
  const kind=Object.keys(kinds).find(key=>kinds[key].split(' ').includes(name));
  const material=new T.MeshStandardMaterial({color:palette[name]??name,roughness:({boards:.65,metal:.39,glazed:.23})[kind]??.89,
    metalness:kind==='metal'?.48:0,side:T.DoubleSide});
  material.name=name;material.userData.pattern=kind;material.userData.period=({boards:1.4,homespun:.32,cloth:.42,reed:.72,grain:1.35})[kind]||.65;
  if(name==='glass')Object.assign(material,{transparent:true,opacity:.19,depthWrite:false,roughness:.09});
  if(name==='light')material.emissive.setHex(0xffbb57);
  finish(material);
  mats.set(name,material);
  return material;
}

// Small, shared, periodic textures. The visible seed controls where the
// board was cut. Grain direction and the real repeat length survive resizing.
const tiles = new Map();
let textured = typeof window !== 'undefined';
export function enableTextures(){
  textured=true;
  for(const m of mats.values()) finish(m);
}
function makeTile(kind) {
  const size=kind==='boards'||kind==='grain'?512:256, color=new Uint8Array(size*size*4), height=new Uint8Array(color.length);
  const tau=2*Math.PI, sin=Math.sin;
  function field(x,y,n,m){
    const rnd=(i,j)=>{
      let h=Math.imul(713+(i+n)%n,100141)^Math.imul(647+(j+m)%m,701621);
      h=Math.imul(h^(h>>>16),1540483477);return ((h^(h>>>13))>>>0)/2147483648-1;
    };
    x*=n;y*=m;
    const a=Math.floor(x), b=Math.floor(y);
    let u=x-a, v=y-b;
    u*=u*(3-2*u);v*=v*(3-2*v);
    return (1-v)*((1-u)*rnd(a,b)+u*rnd(a+1,b))+v*((1-u)*rnd(a,b+1)+u*rnd(a+1,b+1));
  }
  for(let i=0;i<size*size;i++){
    const x=(i%size)/size, y=Math.floor(i/size)/size;
    const grit=field(x,y,size,size), cloud=field(x,y,6,7), coarse=field(x,y,23,21);
    let a=.16*cloud+.12*coarse+.13*grit;
    let relief,tint=0;
    if(kind==='boards'){
      // Curved growth rings wrap around knots. Pores and split fibres follow
      // that same field rather than an isotropic noise bump on top of it.
      let v=y+.006*field(x,y,3,7)+.004*sin(tau*x), knots=0;
      for(const [cx,cy,w,h] of [[.47,.51,17,31],[.84,.18,31,58],[.18,.88,23,49]]){
        const X=(x-cx)*w,Y=(y-cy)*h,rr=X*X+Y*Y;
        if(rr>18)continue;
        const r=Math.sqrt(rr), core=Math.exp(-rr);
        v+=.022*Y*Math.exp(-rr*.33);
        knots+=core*(.31*sin(19*r)-.58)-.26*Math.exp(-180*(r-.96)**2);
      }
      const ring=.5+.5*sin(tau*(v*43+1.4*field(x,y,2,6)+.5*field(x,y,6,4)));
      const fibres=field(x,v,4,166), late=ring**6;
      const split=Math.max(0,field(x,v,5,237)-.66)*Math.max(0,.55+coarse);
      a=.22*field(x,v,3,49)+.17*fibres+.07*grit+.13*cloud-.28*late+knots-1.6*split;
      relief=.18*fibres-.25*late+.08*grit-2*split+.2*knots;
      tint=12*field(x,v,3,22)+17*knots;
    }else if(kind==='grain'){
      const scab=Math.max(0,.41-field(x,y,8,9)-.48*coarse);
      const pits=Math.max(0,.27-grit)*Math.max(0,coarse+.28);
      a=.12*cloud+.08*coarse-.12*scab-.28*pits+.08*grit;
      relief=.09*coarse-.14*scab-.5*pits+.09*grit;
      tint=7*scab+6*cloud;
    }else if(kind==='reed'){
      const v=y+.003*field(x,y,4,7);
      a=.21*field(x,v,4,125)+.13*sin(tau*v*84)+.12*grit+.09*cloud;
    }else if(kind==='cloth'||kind==='homespun'){
      const warp=sin(tau*82*x), weft=sin(tau*78*y);
      a=.15*warp*weft+.052*cloud+.05*grit+.08*field(x,y,3,107)+.055*field(x,y,124,3);
      relief=.24*warp*weft+.07*grit;
    }else if(kind==='metal') a*=.57;
    else if(kind==='glazed')a*=.18;
    const c=Math.min(255,Math.max(0,233+a*114));
    color.set([Math.max(0,Math.min(255,c+tint*.4)),c,Math.max(0,Math.min(255,c-tint)),255],i*4);
    if(kind==='homespun'){
      const thread=Math.min(i%32,32-i%32);
      const weft=Math.floor(i/size)%64;
      if(thread<1.2||weft===0||weft===3)color.set([253,247,224,255],i*4);
      else if(thread===3)color.set([255,147,135,255],i*4);
      else color.set([c*.86,c*.53,c*.55,255],i*4);
    }
    const h=Math.min(255,Math.max(0,128+(relief??a)*300));
    height.set([h,h,h,255],i*4);
  }
  function make(data,space){
    const t=new T.DataTexture(data,size,size);
    t.colorSpace=space;
    t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
    t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
    t.anisotropy=4;t.needsUpdate=true;
    return t;
  }
  return [make(color,T.SRGBColorSpace),make(height,T.NoColorSpace)];
}
function finish(material) {
  const kind=material.userData.pattern;
  if(!textured||!kind||material.map)return;
  if(!tiles.has(kind))tiles.set(kind,makeTile(kind));
  [material.map,material.bumpMap]=tiles.get(kind);
  material.bumpScale=({boards:.0022,homespun:.0005,grain:.004,cloth:.0005,reed:.005,metal:.0004,glazed:.00008})[kind];
  material.needsUpdate=true;
}
