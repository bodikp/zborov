// One shared physical scale. Colors are sRGB, feature sizes and relief are millimetres.
// Profiles describe families, not an assertion about the pavement at any address.
export const span = 1200;
export const finishes = [
  // id, Slovak name, English name, process, dry base, companion, scale, plant layer
  ['pavers','Sivá zámková dlažba','Running bond','block',0xb4ada1,'grass','200 × 100 mm'],
  ['herringbone','Rybia kosť','Herringbone','block',0x9f9f98,'grit','200 × 100 mm'],
  ['two-tone','Červeno-sivá dlažba','Red and grey drive','block',0xb4aea3,'road','200 × 100 mm'],
  ['lattice','Zatrávňovacia dlažba','Grass grid','block',0xb5b09f,'lawn','600 × 400 mm',1],
  ['slab','Betónové platne','Concrete slabs','block',0xb5b1a6,'gravel','400 × 400 mm'],
  ['setts','Žulové kocky','Granite setts','block',0x968e82,'concrete','100 × 100 mm'],
  ['flagstone','Lámaný kameň','Irregular stone','stone',0xac9174,'grass','140 – 320 mm'],
  ['concrete','Metličkovaný betón','Brushed concrete','cast',0xb9b4ac,'grit','Fine broom finish'],
  ['kerb','Cestný obrubník','Concrete curb','cast',0xbab7b0,'pavers','150 mm edge'],
  ['road','Asfalt','Weathered asphalt','road',0x73716e,'grit','4 – 12 mm'],
  ['new','Nový asfalt','Fresh asphalt','road',0x494847,'road','2 – 8 mm'],
  ['repair','Záplata','Asphalt repair','road',0x73716e,'gravel','Cut patch and seal'],
  ['paint','Vodorovné značenie','Worn edge line','road',0x64625f,'grit','120 mm stripe'],
  ['grit','Kamenná drvina','Crushed fines','loose',0xb2a792,'road','2 – 8 mm'],
  ['gravel','Drvený štrk','Angular gravel','loose',0x9e9586,'dirt','8 – 32 mm'],
  ['shingle','Riečny štrk','River shingle','loose',0x867665,'mud','20 – 80 mm'],
  ['dirt','Udupaná hlina','Compacted earth','earth',0x997750,'lawn','Foot traffic'],
  ['mud','Vlhká zem','Damp soil','earth',0x635039,'shingle','Silt and stones'],
  ['track','Vyšliapaný chodník','Worn footpath','earth',0xa18663,'grass','450 mm tread',2],
  ['lawn','Kosený trávnik','Cut lawn','turf',0x6d733b,'pavers','35 – 62 mm',1],
  ['grass','Trávnatá krajnica','Roadside grass','turf',0x797738,'grit','60 – 215 mm',2],
  ['hay','Suchá tráva','Dry verge','turf',0x928253,'dirt','50 – 180 mm',3],
  ['bank','Pobrežná tráva','Stream bank','turf',0x506138,'shingle','180 – 540 mm',4],
  ['clover','Ďatelina a trávy','Clover and grass','turf',0x536834,'flagstone','50 – 140 mm',5],
  // M1 · Walls and footings
  ['limewash','Vápenný náter','Limewash','lime',0xe6decb,'fieldstone','Brush marks',0,1],
  ['render','Hrubá omietka','Coarse lime render','lime',0xcbb998,'mortar','Sand and trowel',0,1],
  ['smooth','Hladená omietka','Smooth plaster','lime',0xe3caa5,'sandstone','Fine skim',0,1],
  ['cracks','Popraskaná omietka','Cracked plaster','lime',0xd8ccb1,'mortar','Hairline fractures',0,1],
  ['spall','Opadaná omietka','Exposed brickwork','lime',0xd9cebb,'handbrick','Broken edges',0,1],
  ['stucco','Štruktúrovaná fasáda','Roughcast','lime',0xe6d1a5,'concrete','Raised aggregate',0,1],
  ['fieldstone','Poľný kameň','Fieldstone wall','masonry',0x978776,'limewash','Mixed faces',0,1],
  ['rubble','Lomový kameň','Rubble wall','masonry',0x988c7d,'mortar','Split faces',0,1],
  ['sandstone','Pieskovcové kvádre','Dressed sandstone','masonry',0xc4ab84,'smooth','400 × 200 mm',0,1],
  ['cobble','Riečny kameň','River cobble wall','masonry',0x91887e,'mortar','Rounded faces',0,1],
  ['handbrick','Ručná tehla','Handmade brick','masonry',0xb3664a,'render','300 × 75 mm pitch',0,1],
  ['firedbrick','Strojová tehla','Machine brick','masonry',0xad5942,'mortar','240 × 75 mm pitch',0,1],
  ['mortar','Vápenná malta','Lime mortar','lime',0xb3a58f,'firedbrick','Lime and sand',0,1],
  // M2 · Timber
  ['hewn','Kresané trámy','Hewn logs','timber',0x966a45,'limewash','240 mm courses',0,2],
  ['split','Štiepané drevo','Split timber','timber',0xa6825c,'sawn','150 mm faces',0,2],
  ['sawn','Pílené dosky','Rough-sawn boards','timber',0xaf8058,'silver','200 mm boards',0,2],
  ['planed','Hobľované dosky','Planed boards','timber',0xd9ae7a,'sawn','120 mm boards',0,2],
  ['silver','Zosivené drevo','Weathered boards','timber',0x8d8273,'sawn','150 mm boards',0,2],
  ['painted','Natreté dosky','Painted boards','timber',0x537574,'planed','120 mm boards',0,2],
  ['peeling','Olúpaný náter','Peeling paint','timber',0xabc1ad,'silver','150 mm boards',0,2],
  ['endgrain','Čelné drevo','End grain','timber',0xbf996c,'hewn','200 mm ends',0,2],
  // M3 · Roof coverings. Keep shake distinct from river shingle.
  ['shake','Drevený šindeľ','Wood shingles','roof',0x836d56,'silver','200 mm exposure',0,3],
  ['beaver','Bobrovka','Beavertail tiles','roof',0xb06347,'pantile','200 × 150 mm pitch',0,3],
  ['pantile','Drážková škridla','Interlocking clay tiles','roof',0xb05537,'beaver','240 × 300 mm pitch',0,3],
  ['thatch','Slamená strecha','Thatch','roof',0xbc995e,'shake','300 mm bundles',0,3],
  ['seam','Falcovaný plech','Standing seam','roof',0x899196,'felt','600 mm pans',0,3],
  ['corrugated','Vlnitý plech','Corrugated metal','roof',0x90918c,'seam','80 mm waves',0,3],
  ['felt','Strešná lepenka','Roofing felt','roof',0x4e4c47,'seam','600 mm courses',0,3],
  ['diamond','Vláknocementové šablóny','Fibre cement diamonds','roof',0x797671,'felt','400 mm diagonal',0,3],
  // M4 · Working ground
  ['ruts','Vozové koľaje','Wheel rut','farm',0x977555,'dirt','1.2 m centres',0,4],
  ['yard','Udupaný dvor','Packed courtyard','farm',0xad8d65,'grass','Worn earth',0,4],
  ['trampled','Rozšliapané blato','Livestock mud','farm',0x68503b,'yard','Hoof marks',0,4],
  ['macadam','Štrková cesta','Unbound stone road','farm',0x9b8b79,'grass','5 – 45 mm',0,4],
  ['twin','Zatrávnená cesta','Grassy cart track','farm',0xa4855b,'yard','1.2 m centres',2,4],
  ['litter','Slama na zemi','Straw on earth','farm',0x8e6d47,'yard','Broken stems',0,4],
].map(([id,sk,en,kind,color,neighbor,scale,cover=0,phase=0])=>({id,sk,en,kind,color,neighbor,scale,cover,phase}));
export const getFinish=id=>{
  const f=finishes.find(o=>o.id===id);
  if(!f) throw new RangeError('Unknown surface '+id);
  return f;
};
export const hard=f=>['block','cast','stone','road'].includes(f.kind);
