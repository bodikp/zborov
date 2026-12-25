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
].map(([id,sk,en,kind,color,neighbor,scale,cover=0])=>({id,sk,en,kind,color,neighbor,scale,cover}));
export const getFinish=id=>{
  const f=finishes.find(o=>o.id===id);
  if(!f) throw new RangeError('Unknown surface '+id);
  return f;
};
export const hard=f=>['block','cast','stone','road'].includes(f.kind);
