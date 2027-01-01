// Publish references and camera measurements only. The photo pixels never enter dist.
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
export function registerLandmarks(){
  const views=JSON.parse(read('assets/scenes/landmark-views.json'));
  const records=[];
  let site;
  for(const line of read('places/sk/localities/zborov/evidence/zborov/cameras.md').split('\n')){
    if(line.startsWith('## ')){
      site=line.startsWith('## St Sophia')?'sophia':line.startsWith('## Šerédy')?'manor':
        line.startsWith('## St Margaret')?'margaret':line.startsWith('## St Anne')?'chapel':null;
    }
    if(!site||!line.includes('| image |'))continue;
    const [,id,,date,source,credit]=line.split('|').map(s=>s.trim());
    const links=Array.from(source.matchAll(/\]\((https:\/\/[^)]+)\)/g),m=>m[1]);
    if(!views[id]||!links.length)throw Error('Missing view or source for '+id);
    const photo=links.find(url=>url.startsWith('https://www.zborov.sk/evt_image.php?')||
        url.startsWith('https://upload.wikimedia.org/wikipedia/commons/thumb/')||
        url.startsWith('https://www.staremapy.sk/images/')||url.startsWith('https://www.pamiatkynaslovensku.sk/img.php?'))??null;
    // The comparison era belongs to the model. Each source retains its own date.
    const reviewEra=['margaret','chapel'].includes(site)?'2000+':'2026';
    records.push({id,site,reviewEra,date,credit,source:links[0],photo,...views[id]});
    delete views[id];
  }
  if(Object.keys(views).length)throw Error('Unlinked cameras '+Object.keys(views));
  return records;
}

// Only nearby survey vectors, in the same north-up grid as the camera.
export function neighbourhood(){
  const audit=JSON.parse(read('places/sk/localities/zborov/geo/release/audit.json'));
  const nearby=([u,v])=>Math.abs(u)<220&&v>-411&&v<295;
  const round=([u,v])=>[+u.toFixed(2),+v.toFixed(2)];
  const buildings=Object.entries(audit.buildings)
    .filter(([id,b])=>!['50952056','50952090'].includes(id)&&b.p.some(nearby))
    .map(([,b])=>b.p.map(round));
  const roads=audit.roads.flatMap(r=>r.W.flatMap((width,i)=>{
    const a=r.p[i],b=r.p[i+1];
    return nearby(a)||nearby(b)?[[round(a),round(b),+width.toFixed(2)]]:[];
  }));
  return {buildings,roads};
}
