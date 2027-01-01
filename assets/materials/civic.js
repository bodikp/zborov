// Additional metric finishes for urban and ecclesiastical architecture.
// Keep asset-specific pigment in the geometry, except for the glazed mosaic.
import {choirGlass} from './elisabeth-choir-glass.js';
import {carvedLimestone,squareSetts} from './mineral-relief.js';
import {ashlarRepeat,elisabethMasonry} from './elisabeth-masonry.js';
import {elisabethRoof} from './elisabeth-roof.js';
import {glassField,heraldicField} from './painted-glass.js';
import {createRegistry} from '../../packages/catalogue/registry.js';
import {makeTile} from './tile.js';
import {span} from './catalog.js';
import {surfaceMaps} from './mesh.js';
import {finishLibrary} from './architecture.js';

export const civicFinishes={
  // Larger fields break short repeats. Sizes and uses in places/sk/localities/kosice/worlds/2026/parts/cathedral-square/README.md.
  dressedCourse:{id:'material.masonry.sandstone.dressed',en:'Mixed dressed stone',sk:'Zmiešané kvádre',base:'sandstone',repeat:4.8,rough:.95,bump:.78,size:512},
  diamondSlate:{id:'material.roof.slate.diamond',en:'Diamond tile lattice',sk:'Kosoštvorcová mriežka',base:'beaver',repeat:4.8,rough:.67,bump:.8,size:512},
  diagonalFlags:{id:'material.paving.stone.diagonal',en:'Polished diagonal paving',sk:'Leštená diagonálna dlažba',base:'smooth',repeat:3.48,rough:.7,bump:.26,size:1024},
  limestoneFlags:{id:'material.paving.limestone.honed',en:'Honed limestone squares',sk:'Brúsená vápencová dlažba',base:'smooth',repeat:3.6,rough:.85,bump:.19,size:512},
  leadedLight:{id:'material.glass.leaded.coloured',en:'Leaded coloured glass',sk:'Farebná vitráž',base:'enamel',repeat:2.4,rough:.44,bump:.42,size:512,glow:.84},
  paintedLight:{id:'material.glass.leaded.painted',en:'Painted lancet glass',sk:'Maľovaná vitráž',base:'enamel',repeat:2.4,rough:.48,bump:.24,size:512,glow:2.51},
  heraldicLight:{id:'material.glass.leaded.heraldic',en:'Medallions and shields',sk:'Medailóny a erby',base:'enamel',repeat:2.4,rough:.46,bump:.21,size:512,glow:1.32},
  glazedScale:{id:'material.roof.tile.glazed-scale',en:'Glazed scale tiles',sk:'Glazovaná bobrovka',base:'beaver',repeat:4.8,rough:.59,bump:.85,size:512},
  bandStone:{id:'material.masonry.limestone.coursed',en:'Coursed pale limestone',sk:'Riadkové vápencové murivo',base:'sandstone',repeat:1.2,rough:1,bump:.64},
  carvedStone:{id:'material.masonry.limestone.carved',en:'Carved limestone',sk:'Vyrezávaný vápenec',base:'smooth',repeat:1.2,rough:.93,bump:.42},
  varnishedWood:{id:'material.timber.joinery.varnished',en:'Varnished timber',sk:'Lakované drevo',base:'smooth',repeat:1.2,rough:.51,bump:.28,size:512},
  burnishedSheet:{id:'material.metal.sheet.burnished',en:'Burnished sheet metal',sk:'Leštený plech',base:'smooth',repeat:1.2,rough:.455,bump:.126,metal:.69,size:512},
  castBronze:{id:'material.metal.bronze.cast',en:'Cast bronze',sk:'Liaty bronz',base:'smooth',repeat:1.2,rough:.81,bump:.47,metal:.53},
  patinatedSheet:{id:'material.metal.sheet.patinated',en:'Oxidised sheet metal',sk:'Patinovaný plech',base:'seam',repeat:1.2,rough:.75,bump:.48},
  graniteSetts:{id:'material.paving.granite.setts',en:'Granite street setts',sk:'Žulová dlažba',base:'setts',repeat:1.2,rough:.94,bump:.8}
};
// A material can be selected by its shared name. Older exports and the
// short batch keys resolve to the same recipe, maps and repeat length.
export const civicModels=Object.entries(civicFinishes).map(([key,{id}])=>({
  id,kind:'materials',aliases:[key,id.replace(/^material\./,'civic-finishes.')],
  entry:{path:'assets/materials/civic.js',export:'civicTile',key},parameters:{}
}));
const recipes=createRegistry(civicModels);

const fract=x=>x-Math.floor(x);
const rand=(i,j)=>fract(Math.sin(17.11*i+85.31*j)*13037.7);
function stoneNoise(x,y){
  const a=Math.floor(x),b=Math.floor(y),smooth=t=>t*t*(3-2*t);
  const u=smooth(x-a),v=smooth(y-b);
  const row=j=>(1-u)*rand(a,j)+u*rand(a+1,j);
  return (1-v)*row(b)+v*row(b+1)-.5;
}
export function civicTile(key,n=256){
  key=recipes.get(key).entry.key;
  const def=civicFinishes[key];
  const tile=makeTile(def.base,{n,wear:.21,seed:317});
  const {rgb,ormh,normal}=tile;
  // A 24 × 24 field of overlapping scales. Staggered courses meet across
  // tile boundaries. The coloured lozenges repeat every twelve columns.
  const glaze=[0xa8532d,0x9a4825,0xbf6a36,0xe69f34,0x303752,0xffefcf];
  const jewels=[0x731e20,0x354e89,0xb17027,0xc84923,0x296255,0x6c3c71];
  const edge=t=>Math.min(fract(t),1-fract(t));
  const wrap=(x,n)=>(x%n+n)%n;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x/n,v=y/n,i=(x+n*y)*4;
    const grain=.91+rand(x,y)*.14;
    let base=0xffffff,light=grain;
    if(key==='carvedStone'){
      // A single carved block has fine pits and tool marks, without bed joints.
      const pit=rand(x+24,y)<.016,mark=Math.sin(Math.PI*2*(17*u-9*v)+2*Math.sin(12*Math.PI*v));
      base=0xefe9df;
      light=(pit?.69:.97+.017*mark+.022*Math.sin(2*Math.PI*(3*u+v)))*grain;
      normal[i]=124+11*rand(x,y)+(pit?37:0);normal[i+1]=126+5*mark;normal[i+2]=pit?247:254;
      ormh[i]=pit?164:254;ormh[i+1]=225+26*rand(y,x);ormh[i+2]=pit?86:126+4*mark;
    }else if(key==='varnishedWood'){
      // Grain runs along u. A single member has no board seams. Dye, worn
      // edges and the way each piece is cut belong to the joiner.
      const a=2*Math.PI*u,b=2*Math.PI*v;
      const cut=b+.054*Math.sin(a+2*Math.sin(b))+.015*Math.sin(2*a-3*b);
      const wave=22*cut+1.7*Math.sin(5*cut+a)+.9*Math.sin(3*a+8*cut);
      const late=Math.pow(.5+.5*Math.cos(wave),6);
      const fibre=Math.sin(151*cut+2.3*Math.sin(3*a-7*b));
      const pore=rand(x+27,y)>.94&&fibre<-.27;
      light=.894+.052*Math.sin(4*cut)+.036*fibre-.107*late+(grain-.98)*.65-(pore?.18:0);
      normal[i]=128+4*(rand(y,x)-.5);normal[i+1]=128+7*fibre+5*Math.sin(wave)-(pore?21:0);
      normal[i+2]=pore?252:255;
      ormh[i]=pore?182:255;ormh[i+1]=144+37*late+16*fibre+33*rand(x,y);
      ormh[i+2]=129-4*late+3*fibre-(pore?17:0);
    }else if(key==='burnishedSheet'){
      // Fine longitudinal strokes and faint oxidation, without seams.
      const fibre=Math.sin(2*Math.PI*(97*u+.186*Math.sin(2*Math.PI*3*v)));
      const speck=rand(x+57,y),a=2*Math.PI*u,b=2*Math.PI*v;
      const stain=Math.max(0,.58*Math.sin(3*a+Math.cos(b))+.45*Math.cos(a-2*b)-.65);
      light=.942+.014*fibre+.025*(speck-.5)-.153*stain;
      normal[i]=128+5*fibre+2*(speck-.5);normal[i+1]=128+2*(rand(y,x)-.5);
      normal[i+2]=255;
      ormh[i]=254;ormh[i+1]=139+21*speck+14*fibre+106*stain;
      ormh[i+2]=130+1.5*fibre;
    }else if(key==='castBronze'){
      // Fine pits and broader uneven oxidation. The casting itself owns
      // raised bands and protected or burnished regions.
      const a=2*Math.PI*u,b=2*Math.PI*v,noise=rand(x+47,y);
      const bloom=.34*Math.cos(3*a+Math.sin(5*b))+.28*Math.sin(6*b-2*a)+
        .17*Math.cos(15*a+4*b)+.18*Math.sin(8*a+17*b)+.29*(noise-.5);
      const pit=rand(x+51,y+12)>.971;
      base=bloom>.46?0x729889:bloom>.19?0x7a8c7b:bloom<-.47?0x807664:0x817f70;
      light=(pit?.58:.9+.18*noise+.088*bloom)*grain;
      normal[i]=128+(pit?54:13)*(2*rand(x+1,y)-1);
      normal[i+1]=128+(pit?54:13)*(2*rand(x,y+1)-1);
      normal[i+2]=pit?243:254;
      ormh[i]=pit?160:252;ormh[i+1]=159+53*noise+36*bloom;ormh[i+2]=pit?102:132+8*noise;
    }else if(key==='dressedCourse'){
      // Sixteen courses, irregular bond and occasional iron-rich blocks.
      const b=v*12,row=Math.floor(b),count=5+Math.floor(rand(row,12)*3);
      const a=u*count+rand(row,51),col=Math.floor(a)%count;
      const vein=.05*Math.sin(2*Math.PI*(4*u+9*v)+.8*Math.sin(12*Math.PI*u));
      const tone=rand(col,row),seam=Math.min(edge(a)*4.8/count,edge(b)*.4);
      const pore=rand(x,y);
      // Dressed grey, buff and rusty replacement blocks. The pitting
      // follows the grain, while runoff crosses successive courses.
      const streak=stoneNoise(u*19,v*3)+.48*stoneNoise(u*57,v*6);
      const mineral=stoneNoise(u*33+col,v*27+row);
      base=tone<.045?0xb6b0a7:tone<.109?0xd4b599:tone<.31?0xcccaca:tone<.68?0xe6dcd1:0xf8f2ea;
      light=(.952+vein+.17*mineral+.143*streak+.117*(pore-.5))*(seam<.006?.61:seam<.015?.85:1);
      if(pore>.979)light*=.72;
      normal[i]=128+(edge(a)<.024?(fract(a)<.5?-39:39):12*(rand(y,x)-.5));
      normal[i+1]=128+(edge(b)<.05?(fract(b)<.5?-44:44):13*(pore-.5));
      normal[i+2]=seam<.015?242:254;
      ormh[i]=seam<.007?173:250;ormh[i+1]=194+36*pore;ormh[i+2]=seam<.008?97:131+6*pore;
    }else if(key==='diagonalFlags'){
      // Eight diagonals across the field give 308 mm squares. Address
      // the stones on the unrotated grid so all 128 vary across the repeat.
      const a=8*(u+v),b=8*(u-v),i0=Math.floor(a),j0=Math.floor(b);
      const col=wrap(i0+j0,16),row=wrap(i0-j0,16);
      const tone=rand(col+1,row+2),phase=rand(col,row+8);
      const x0=fract(a),y0=fract(b),s=edge(a)<edge(b)?x0:y0;
      // Pale calcite and warm rust tones change within each stone.
      // Different cuts through a bed must not share the same local ripple.
      // Keep the variation in stone coordinates, continuous across each flag.
      const theta=6.283185*phase;
      const p=Math.cos(theta)*x0-Math.sin(theta)*y0;
      const q=Math.sin(theta)*x0+Math.cos(theta)*y0;
      const field=stoneNoise(p*3+col,q*3+row)+.56*stoneNoise(p*11+row,q*10+col);
      const vein=Math.max(0,1-9*Math.abs(q+.16*field-tone));
      const fleck=rand(x+7,y+11),pit=fleck<.011;
      const seam=Math.min(s,1-s),joint=seam<.007;
      const shoulder=seam<.023?(1-seam/.023)*(s>.5?1:-1):0;
      // Keep grey and ochre alongside cream without an isolated band
      // of very dark stones on each successive pass up a long aisle.
      base=tone<.13?0xc1aa92:tone<.32?0xdcb882:tone<.57?0xf4ce88:tone<.79?0xe3c59a:0xffe6ba;
      light=(.98+.14*field-.064*vein+.076*(fleck-.5))*(joint?.66:pit?.8:1);
      const slope=shoulder*45;
      normal[i]=128+slope+(fleck-.5)*5;
      normal[i+1]=128+(edge(a)<edge(b)?slope:-slope)+3*field;
      normal[i+2]=255-slope*slope/128;
      ormh[i]=joint?157:pit?204:254;
      ormh[i+1]=joint?241:pit?204:86+44*phase+14*field+11*vein+9*fleck;
      ormh[i+2]=joint?97:pit?115:132-16*Math.abs(shoulder)+3*field;
    }else if(key==='limestoneFlags'){
      // Retain the established 636 mm honed bond and its joint profile.
      const a=(u+v)*4,b=(u-v)*4,col=wrap(Math.floor(a),4),row=wrap(Math.floor(b),4);
      const tone=rand(col,row),seam=Math.min(edge(a),edge(b)),joint=seam<.009;
      base=0xe6d3b2;
      light=(.89+.082*tone+.026*rand(x,y)+.014*Math.sin(2*Math.PI*(4*u+9*v)))*(joint?.78:1);
      const slope=seam<.024?(fract(edge(a)<edge(b)?a:b)>.5?36:-36):0;
      normal[i]=128+slope;normal[i+1]=128+(edge(a)<edge(b)?slope:-slope);normal[i+2]=slope?245:254;
      ormh[i]=joint?152:254;ormh[i+1]=joint?251:112+tone*48+7*rand(x,y);ormh[i+2]=joint?92:133;
    }else if(key==='paintedLight'||key==='heraldicLight'){
      const field=key==='paintedLight'?glassField(u,v):heraldicField(u,v),lead=field.edge<.009;
      base=lead?0x211d25:field.tint;
      const ripple=key==='heraldicLight'?.027:.096;
      light*=.96+ripple*Math.sin(2*Math.PI*(7*u+26*v)+1.15*Math.sin(22*u))+.029*rand(x,y);
      normal[i]=120+16*rand(x,y);normal[i+1]=lead?101:118+20*rand(y,x);normal[i+2]=lead?247:254;
      ormh[i]=lead?185:255;ormh[i+1]=lead?226:101+42*rand(x,y);ormh[i+2]=lead?176:129;
    }else if(key==='leadedLight'){
      // Alternating rose and lozenge medallions under a lead lattice.
      const a=u*4,b=v*3,dx=fract(a)-.5,dy=fract(b)-.5,r=Math.hypot(dx,dy);
      const sector=Math.floor((Math.atan2(dy,dx)/Math.PI+1)*6);
      const k=Math.floor(a)+2*Math.floor(b);
      const flower=.205+.049*Math.cos(6*Math.atan2(dy,dx));
      const lead=Math.min(edge(a),edge(b),edge(a+b)*.67,edge(a-b)*.67,
        Math.abs(r-.402),Math.abs(r-.341),Math.abs(r-.09),Math.abs(r-flower))<.013;
      base=lead?0x221e22:r<.09?0xfff3c2:r<flower?jewels[k%6]:r<.34?0xefc48a:
        r<.4?jewels[(sector+k)%6]:sector%2?0xb95432:0xe4e2c7;
      light*=.96+.14*Math.sin(2*Math.PI*(18*u+33*v));
      normal[i]=120+17*rand(x,y);normal[i+1]=lead?95:120+17*rand(y,x);normal[i+2]=lead?250:254;
      ormh[i]=lead?190:254;ormh[i+1]=lead?203:111+36*rand(x,y);ormh[i+2]=lead?169:127;
    }else if(key==='glazedScale'||key==='diamondSlate'){
      const row=Math.floor(v*24),a=u*24+(row%2)*.5;
      const f=fract(a)-.5,curve=.32*Math.sqrt(1-4*f*f);
      const j=Math.floor(v*24+curve),k=Math.floor(u*24+(j%2)*.5);
      // White cross, dotted sill and paired chevrons repeat every 12 tiles.
      const col=wrap(k,12),line=wrap(j,24),arm=Math.abs(col-6);
      const cross=(arm===0&&line>=9&&line<=13)||(arm<=1&&line===11);
      const chevron=Math.min(Math.abs(line-1-arm),Math.abs(line-16-arm));
      const dot=(line===8||line===14)&&col%3===0;
      const sample=rand(k%24,j%24);
      const band=Math.abs((k+.5-.5*(j%2))%8-4)+Math.abs((j+.5)%8-4);
      base=key==='diamondSlate'?(Math.abs(band-4)<.64?0xd7b25c:sample<.52?0x463639:0x392c30):
        glaze[cross||dot?5:chevron===0?3:chevron===1||line===23?4:sample<.046?4:Math.floor(sample*3)];
      const t=fract(v*24+curve),rim=t>.90||Math.abs(f)>.46;
      light*=(.84+.21*sample)*(rim?.52:.85+.15*t);
      normal[i]=128+18*f;normal[i+1]=rim?63:137;normal[i+2]=rim?237:254;
      ormh[i]=rim?128:247;ormh[i+1]=146+sample*66;ormh[i+2]=rim?103:141;
    }else if(key==='graniteSetts'){
      // Small split setts. Break the straight joint at chipped corners.
      const b=v*11,row=Math.floor(b),a=u*9+.5*(row%2)+.038*Math.sin(2*Math.PI*b);
      const fleck=rand(x+5,y),tone=rand(Math.floor(a)%9,row);
      const joint=Math.min(edge(a),edge(b),.72*(edge(a)+edge(b))-.041)+.029*(fleck-.5);
      base=tone<.22?0xa5a2a1:tone<.48?0xc8c1b5:tone<.79?0xbabab8:0xede4d7;
      light=(.97+.22*(fleck-.5))*(joint<.032?.38:joint<.093?.76:1);
      ormh[i]=joint<.034?114:249;ormh[i+1]=joint<.052?242:158+72*fleck;
      ormh[i+2]=joint<.04?71:132+14*tone;
      normal[i]=128+(edge(a)<.089?(fract(a)<.5?-55:55):28*(fleck-.5));
      normal[i+1]=128+(edge(b)<.089?(fract(b)<.5?-55:55):22*(tone-.5));
      normal[i+2]=joint<.089?241:254;
    }else if(key==='patinatedSheet'){
      const bloom=Math.sin(31.42*u+2*Math.sin(v*6.283))*Math.sin(12.566*v+Math.sin(u*25.13));
      base=bloom>.24?0x689789:0x3d706d;
      light*=.85+rgb[i]/700;
    }else{
      light*=.91+(rgb[i]-132)*.0027;
      if(key==='bandStone'){
        const row=Math.floor(v*4),a=fract(u*2+row*.5),b=fract(v*4);
        light*=.92+.15*rand(Math.floor(u*2+row*.5),row);
        if(a<.018||b<.031){light*=.64;ormh[i+2]=101;normal[i+1]=76;}
      }
    }
    for(let c=0;c<3;c++)rgb[i+c]=((base>>(16-8*c))&255)*light;
  }
  return tile;
}

export function civicLibrary({streetPaving}={}){
  const regular=finishLibrary(),cache=new Map();
  function apply(group){
    for(const mesh of group.children){
      const name=mesh.name.split(' · ').at(-1);
      const exteriorGlass=name==='glass'&&['St Elisabeth','St Michael'].includes(group.name);
      const key=exteriorGlass?'leadedLight':name,def=civicFinishes[key];
      if(!def)continue;
      const mosaic=group.name==='St Elisabeth'&&key==='glazedScale';
      const cathedralSkin=mesh.geometry.userData.exteriorFinish&&group.name==='St Elisabeth';
      const ashlar=cathedralSkin&&key==='dressedCourse',carving=cathedralSkin&&key==='carvedStone';
      const choir=exteriorGlass&&mesh.geometry.userData.exteriorFinish;
      const recipe=choir?'choirGlass':mosaic?'elisabethRoof':ashlar?'elisabethMasonry':carving?'carvedLimestone':key;
      const street=streetPaving&&key==='graniteSetts';
      const repeat=street?6:ashlar?ashlarRepeat:def.repeat;
      if(!cache.has(recipe)){
        let tile;
        if(street)tile=squareSetts(1024,streetPaving);
        else if(choir)tile=choirGlass();
        else if(carving)tile=carvedLimestone();
        else if(ashlar)tile=elisabethMasonry();
        else if(mosaic)tile=elisabethRoof(makeTile(def.base,{n:1024,seed:317}));
        else tile=civicTile(key,def.size??256);
        cache.set(recipe,surfaceMaps(tile));
      }
      const uv=mesh.geometry.attributes.uv;
      if(repeat!==span/1000)for(let i=0;i<uv.array.length;i++)uv.array[i]*=span/(1000*repeat);
      const m=mesh.material;
      if(street){
        // Use one origin across the ramp, gate cutout and level square.
        const {tint,axis:[a,b]}=streetPaving;
        m.color.setRGB(...tint);
        const {position,normal}=mesh.geometry.attributes;
        for(let i=0;i<uv.count;i++){
          if(Math.abs(normal.getY(i))<.95)continue;
          const x=position.getX(i),z=position.getZ(i);
          uv.setXY(i,(a*x-b*z)/repeat,-(b*x+a*z)/repeat);
        }
      }
      m.userData.finishId=def.id;
      Object.assign(m,cache.get(recipe));
      if(exteriorGlass){
        // Reflections with a subdued lead network seen from outside.
        // Leave the illuminated, inward-facing panels independent.
        if(choir){
          m.color.setScalar(1.24);
          m.normalScale.setScalar(.7);
          m.roughness=.39;
          continue;
        }
        m.color.setScalar(1.45);
        m.normalScale.setScalar(.31);
        m.roughness=.49;
        continue;
      }
      if(def.glow){
        m.emissive.set(0xffffff);m.emissiveIntensity=def.glow;m.emissiveMap=m.map;
      }
      m.normalScale.setScalar(carving?1.06:def.bump);
      // The Košice mosaic encodes the complete per-tile roughness.
      m.roughness=mosaic?1:def.rough;
      m.metalness=def.metal??(key==='patinatedSheet'?.44:0);
    }
    return group;
  }
  return {regular,apply,dispose(){
    regular.dispose();
    for(const textures of cache.values())for(const t of new Set(Object.values(textures)))t.dispose();
    cache.clear();
  }};
}
