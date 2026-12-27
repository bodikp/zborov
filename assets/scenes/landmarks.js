// Compound assets retain their surveyed context. IDs are stable across the
// catalogue, URL fragments and Cycles. Preserve the six legacy camera indices.
export const landmarks = [
  ['village','Village','Zborov',0,212,2140,2026],
  ['square','Square','Námestie',54,89,260,2026],
  ['bridge','Bridge','Hlavná',149,154,94,2026],
  ['castle','Castle','Makovica',0,0,205,2026,'castle'],
  ['castle-1680','1680','Makovica',0,0,196,1680,'castle'],
  ['village-1955','1955','Zborov',34,94,685,1955],
  ['sophia','St Sophia','Kostol sv. Žofie',1,1,72,2026],
  ['margaret','St Margaret','Kostol sv. Margity',86,-332,86,2026],
  ['chapel','St Anne','Kaplnka sv. Anny',76,-316,44,2026],
  ['manor','Manor','Kaštieľ Šerédiovcov',26,162,78,2026],
  ['footbridge','Footbridge','Kamenec',75,59,54,2026],
  ['valley','Valley','Údolie',56,105,1100,2026],
  ['homestead','Lab yard','Lab · modelový dvor',-200,205,26,2026,'demo'],
  ['castle-1955','Castle · 1955','Makovica',0,0,205,1955,'castle']
].map(([id,label,title,u,v,span,year,kind='village'])=>Object.freeze({id,label,title,u,v,span,year,kind}));
export const presets=landmarks.map(({title,u,v,span,year})=>[title+' · '+year,u,v,span,year]);
export function lookup(key){
  return landmarks.findIndex((entry,i)=>entry.id===key||String(i)===key);
}
