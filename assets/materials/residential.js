// 2026 component finishes. Keep choices scoped to the part, pigment on the
// vertices, and the metric material key shared across buildings. The regional
// examples and limits of each interpretation are in assets/materials/residential/evidence.md.
import {span} from './catalog.js';
import {hash,mod,noise,step} from './fields.js';
import {random} from '../ground/catalog.js';

function finish(key,color,name,sk){
  return Object.freeze({key,color,name,sk});
}

export const residentialFinishes={
  wall:{
    skim:finish('skim',0xe8dfc7,'Smooth plaster','Hladená omietka'),
    render:finish('render',0xead5b5,'Sand render','Piesková omietka'),
    roughcast:finish('roughcast',0xe1b795,'Roughcast','Štruktúrovaná omietka'),
    aged:finish('aged',0xdabbab,'Aged plaster','Zvetralá omietka'),
    brick:finish('brick',0xcab8a1,'Exposed brick','Priznaná tehla'),
    upright:finish('upright',0x795239,'Vertical boards','Zvislé debnenie')
  },
  roof:{
    clay:finish('clay',0xa4523b,'Clay tile','Pálená škridla'),
    concreteTile:finish('concreteTile',0x67504b,'Concrete tile','Betónová škridla'),
    standing:finish('standing',0x908c83,'Standing seam','Falcovaný plech'),
    ribbed:finish('ribbed',0x888784,'Corrugated sheet','Vlnitý plech'),
    pressed:finish('pressed',0x984c43,'Pressed sheet','Lisovaný plech')
  },
  plinth:{
    concrete:finish('masonryBase',0xa49d90,'Concrete','Betón'),
    stone:finish('ashlar',0x95816a,'Dressed stone','Kamenné kvádre'),
    mosaic:finish('mosaic',0x948477,'Mosaic render','Mozaiková omietka'),
    ceramic:finish('ceramic',0x85503c,'Ceramic facing','Keramický obklad')
  },
  frame:{
    white:finish('pvc',0xece8df,'White PVC','Biele PVC'),
    graphite:finish('pvc',0x4c4b49,'Graphite PVC','Grafitové PVC'),
    painted:finish('casement',0x614333,'Painted timber','Natreté drevo'),
    oak:finish('joinery',0x93653f,'Natural oak','Prírodný dub')
  },
  metal:{
    enamel:finish('enamel',0x394a40,'Painted steel','Natretá oceľ'),
    zinc:finish('zinc',0xacb0ab,'Galvanized steel','Pozinkovaná oceľ'),
    weathered:finish('weathered',0x998d7f,'Weathered steel','Zvetralá oceľ')
  },
  paving:{
    concrete:finish('masonryBase',0xbbb4a8,'Broomed concrete','Metličkovaný betón'),
    pavers:finish('crossing',0xb1a89d,'Block paving','Zámková dlažba'),
    slab:finish('paving',0xbeb6a7,'Concrete slabs','Betónové platne'),
    grid:finish('grid',0xaba894,'Grass grid','Zatrávňovacia dlažba'),
    stone:finish('flags',0xb19f88,'Flagstone','Kamenná dlažba'),
    gravel:finish('gravel',0xa99c87,'Angular gravel','Drvený štrk')
  },
  road:{
    asphalt:finish('asphalt',0x817f7a,'Asphalt','Asfalt'),
    patch:finish('patch',0x767472,'Local patch','Lokálna záplata'),
    gravel:finish('gravel',0x9d917f,'Gravel road','Štrková cesta'),
    earth:finish('earth',0xa28a67,'Packed earth','Udupaná hlina')
  },
  ground:{
    lawn:finish('turf',0x828441,'Mown lawn','Kosený trávnik'),
    meadow:finish('meadow',0x687339,'Meadow with clover','Lúka s ďatelinou'),
    earth:finish('earth',0x95764e,'Bare earth','Holá zem'),
    soil:finish('soil',0x78583d,'Garden soil','Záhradná pôda'),
    worn:finish('wornGrass',0x8c813e,'Worn grass','Vyšliapaná tráva')
  }
};
for(const group of Object.values(residentialFinishes))Object.freeze(group);
Object.freeze(residentialFinishes);

export function residentialFinish(group,id,{color}={}){
  if(typeof group!=='string'||typeof id!=='string'||!Object.hasOwn(residentialFinishes,group)||!Object.hasOwn(residentialFinishes[group],id))
    throw RangeError('Unknown residential finish '+group+'/'+id);
  const f=residentialFinishes[group][id];
  if(color===undefined)return f;
  if(!Number.isInteger(color)||color<0||color>0xffffff)throw RangeError('Invalid sRGB pigment');
  return {...f,color};
}

// Optional pigment and roughness work runs once after finishMaps neutralises
// the base tile. Preserve the source tile's packed relief, normals and AO.
function brick({rgb,ormh}){
  for(let i=0;i<rgb.length;i+=4){
    // The 240 × 75 mm brick profile beds its mortar about 7 mm below the face.
    const face=step(-6,-2,(ormh[i+2]-128)*.16);
    rgb[i]*=.97-.07*face;
    rgb[i+1]*=.97-.4*face;
    rgb[i+2]*=.97-.48*face;
  }
}

function spangle({n,rgb,ormh,seed,wet}){
  // Wrapped Voronoi grains with 20 mm mean spacing. Crystal orientation
  // changes reflectance without introducing a physically raised joint.
  const cells=span/20;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5)*cells/n,y=(j+.5)*cells/n;
    let nearest=Infinity,grain=0;
    for(let v=Math.floor(y)-1;v<=Math.floor(y)+1;v++)for(let u=Math.floor(x)-1;u<=Math.floor(x)+1;u++){
      const a=mod(u,cells),b=mod(v,cells);
      const dx=x-u-.15-.7*hash(a,b,seed),dy=y-v-.15-.7*hash(a,b,seed+1);
      const d=dx*dx+dy*dy;
      if(d<nearest){nearest=d;grain=hash(a,b,seed+2)-.5}
    }
    const k=(j*n+i)*4;
    rgb.fill(rgb[k]*(1+grain*.14),k,k+3);
    ormh[k+1]+=(32-41*grain)*(1-wet);
  }
}

function oxide({n,rgb,ormh,seed,wear,wet}){
  const rng=random(seed),broad=noise(n,9,rng),fine=noise(n,88,rng);
  for(let i=0;i<n*n;i++){
    const rust=wear*step(.04,.32,broad[i]+fine[i]*.64+.32*wear-.17),k=i*4;
    rgb[k]*=1-.23*rust;
    rgb[k+1]*=1-.55*rust;
    rgb[k+2]*=1-.73*rust;
    ormh[k+1]+=rust*124*(1-wet);
  }
}

function mosaic({n,rgb,ormh,seed,wet}){
  // Resolve 3 mm aggregate at close range. Fade speckle as the texel
  // footprint grows beyond a chip on smaller software-renderer maps.
  const pitch=span/(3*n),amount=Math.min(1,1/pitch);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const chip=hash(Math.floor((i+.5)*pitch),Math.floor((j+.5)*pitch),seed+17);
    const k=(j*n+i)*4,light=1+amount*(chip<.21?-.53:chip>.72?.33:-.08);
    rgb.fill(rgb[k]*light,k,k+3);
    ormh[k+1]-=chip*54*(1-wet);
  }
}

function worn({n,cover,rgb}){
  for(let i=0;i<n*n;i++){
    const bare=1-cover[i]/255,k=i*4;
    rgb[k]*=1+.18*bare;
    rgb[k+1]*=1-.17*bare;
    rgb[k+2]*=1+.09*bare;
  }
}

// Additional finishLibrary defaults. Only a submitted batch requests maps.
// Dry residential roof tiles. Use the same roughness and relief when the
// surface is streamed separately or built into a complete house.
export const dryRoofTiles=Object.freeze({roughnessFloor:.82,bump:.53,roughness:1});

export const residentialProfiles={
  aged:{id:'cracks',wear:.73,contrast:.57,bump:.54,roughness:.97},
  brick:{id:'firedbrick',wear:.32,contrast:1.04,bump:.93,roughness:.98,refine:brick},
  concreteTile:{id:'pantile',wear:.38,contrast:.87,...dryRoofTiles},
  mosaic:{id:'stucco',wear:.12,contrast:.54,bump:.49,roughness:.93,refine:mosaic},
  pvc:{id:'enamel',wear:.02,contrast:.36,bump:.11,metalness:0,roughness:.82},
  zinc:{id:'enamel',wear:.21,contrast:.66,bump:.23,metalness:.64,roughness:.93,refine:spangle},
  weathered:{id:'enamel',wear:.82,contrast:.83,bump:.58,metalness:.23,roughness:.98,refine:oxide},
  earth:{id:'yard',wear:.68,contrast:.78,bump:.87},
  soil:{id:'dirt',wear:.53,wet:.22,contrast:.96,bump:.9},
  meadow:{id:'clover',wear:.28,contrast:.82,bump:.84},
  wornGrass:{id:'grass',wear:.8,contrast:.72,bump:.73,refine:worn}
};
