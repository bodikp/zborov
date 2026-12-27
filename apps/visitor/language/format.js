// The catalog contains full sentences, including captions and oral-history
// notes. Compound labels use anchored forms so addresses and names survive.
function slovakFormatter(dict){
 const has=s=>Object.hasOwn(dict,s)
 const part=s=>has(s)?dict[s]:s
 const number=x=>x.replace('.',',')
 function sk(s){
  if(has(s))return dict[s]
  let m
  if(m=s.match(/^([0-9]+) · (.+)$/))return m[1]+' · '+sk(m[2])
  if(m=s.match(/^(.+) · (Apr 2012|Aug 2024|May 2026|2025|Interiors|Landmarks|Municipal photos|Centre & parish|Site plans|Street plans)$/))return sk(m[1])+' · '+part(m[2])
  if(m=s.match(/^(.+) · (Google Street View|Street View)$/))return sk(m[1])+' · '+m[2]
  if(m=s.match(/^Opening (\d+)…$/))return 'Načítava sa rok '+m[1]+'…'
  if(m=s.match(/^Moved ([0-9.]+) m to clear the structure\.$/))return 'Presun o '+number(m[1])+' m mimo prekážky.'
  if(m=s.match(/^Landed ([0-9.]+) m away on the nearest clear floor\.$/))return 'Pristátie na najbližšom voľnom mieste o '+number(m[1])+' m ďalej.'
  if(m=s.match(/^North up · (\d+) m across · (.*)$/))return 'Sever je hore · šírka '+m[1]+' m · '+m[2]
  if(m=s.match(/^(\d+) street-tagged buildings · (.+)$/))return 'Počet budov s názvom ulice v mape – '+m[1]+' · '+part(m[2])
  if(m=s.match(/^(\d+) (alignment points|check marks|check points|fit points|points)(.*)$/)){
   const n=m[1],what={'alignment points':'Porovnávacie body','check marks':'Kontrolné body','check points':'Kontrolné body','fit points':'Body na nastavenie kamery','points':'Body'}[m[2]]
   const tail=m[3].replace(/^ · /,'')
   return what+' – '+n+(tail?' · '+sk(tail):'')
  }
  if(m=s.match(/^Dot = observation.*\((\d+) px at 1363 × 936\)\.$/))return dict['Dot = observation · Ring = model · Teal = last check point (']+m[1]+' px pri rozlíšení 1 363 × 936).'
  if(m=s.match(/^(\d+) px wide · (\d+) landmark only$/))return 'Šírka '+m[1]+' px · '+m[2]+' · iba pamiatka'
  if(m=s.match(/^(\d+) interpretation$/))return 'Rekonštrukcia z roku '+m[1]
  if(m=s.match(/^(\d+) landmark only$/))return m[1]+' · iba pamiatka'
  if(m=s.match(/^(\d+) px median$/))return 'Medián '+m[1]+' px'
  if(m=s.match(/^(\d+\.\d+) px median$/))return 'Medián '+number(m[1])+' px'
  if(m=s.match(/^(Median|P90) ([.\d]+) px$/))return part(m[1])+' '+number(m[2])+' px'
  if(m=s.match(/^(\d+) (geometries|textures|intervals|still samples|motion frames|over 100 ms)$/))return ({geometries:'Geometrické objekty',textures:'Textúry',intervals:'Intervaly','still samples':'Vzorky v pokoji','motion frames':'Snímky pri pohybe','over 100 ms':'Nad 100 ms'})[m[2]]+' – '+m[1]
  if(m=s.match(/^([.\d]+) ms (median|p95)$/))return (m[2]==='median'?'Medián':'P95')+' '+number(m[1])+' ms'
  if(m=s.match(/^(Village|On foot|In flight|View|Inspection) (.*)$/))return part(m[1])+' '+sk(m[2])
  if(m=s.match(/^Slovak aerial survey, (.*)$/))return 'Letecká snímka Slovenska, '+part(m[1])
  if(m=s.match(/^(.+) \/ 2026$/))return part(m[1])+' / 2026'
  if(m=s.match(/^(.+) \/ Google Street View$/))return part(m[1])+' / Google Street View'
  if(m=s.match(/^(.+) \((\d+)\)$/))return sk(m[1])+' ('+m[2]+')'
  if(m=s.match(/^(.+) · Zborov$/))return sk(m[1])+' · Zborov'
  if(m=s.match(/^(.*) · packed$/))return part(m[1])+' · zabalené'
  if(m=s.match(/^Site of · (.+)$/))return 'Miesto stavby · '+part(m[1])
  if(m=s.match(/^· (.+)$/))return '· '+sk(m[1])
  if(m=s.match(/^(.+) ·$/))return sk(m[1])+' ·'
  if(s.includes(' · ')){
   // The complete credit, if present, is kept as the last field.
   const i=s.indexOf(' · ')
   return sk(s.slice(0,i))+' · '+sk(s.slice(i+3))
  }
  return s
 }
 return source=>{
  const key=source.trim().replace(/\s+/g,' ')
  if(!key)return source
  const result=sk(key)
  if(result==='.')return '.'
  return key===result?source:source.slice(0,source.length-source.trimStart().length)+result+source.slice(source.trimEnd().length)
 }
}
