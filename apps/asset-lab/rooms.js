// Reference numbers follow the bilingual catalogue in research/interiors/skanzen.md.
const pairs=[
  [20,"The window corner","Kút pri oknách","Look at the turn in the bench, the red stripes and the high row of dishes. The museum bench is darker and the windows have bare reveals.","Všimnite si zalomenie lavice, červené pásiky a rad tanierov pod povalou. V múzeu je lavica tmavšia a okná sú bez záclon."],
  [21,"Beside the cradle","Pri kolíske","Follow the ropes from the beam down to the cradle. The wheel stands farther left in the model, leaving a wider passage by the bed.","Sledujte povrazy od trámu ku kolíske. Kolovrátok je v modeli viac vľavo a pri posteli ostáva širší priechod."],
  [22,"Around the hearth","Pri peci","Compare the height of the hotplate beside the door. The Frička hearth has an extended bench. The Richvald stove and chest are proposed.","Porovnajte výšku platne pri dverách. Pec vo Fričke má dlhú prípecnú lavicu. Pec a truhlica v Richvalde sú návrhom."],
  [20,"Four places at the table","Prestreté pre štyroch","The Richvald study reverses the courtyard wing. Frička supplies a comparison for the corner seating, dishes and lamp.","V štúdii Richvaldu je dvorové krídlo zrkadlovo obrátené. Sedenie v kúte, riad a lampu možno porovnať s Fričkou."],
  [39,"The best room","Parádna izba","Compare the two windows and the bed beside them. In Malcov the table sits centrally between the beds. Here it moves toward the corner.","Porovnajte dve okná a vedľajšiu posteľ. V Malcove stojí stôl uprostred medzi posteľami. Tu je posunutý do kúta."],
  [40,"New light in the kitchen","Nové svetlo v kuchyni","Look at the firebox, black cooking plate and pots. Podhradie has a separate kitchen with a proposed later iron range and electric pendant.","Všimnite si ohnisko, čiernu platňu a hrnce. Podhradie má samostatnú kuchyňu. Železný sporák a elektrické svietidlo sú návrhom neskoršej úpravy."],
  [22,"Across the entrance hall","Za prikľetom","Both hearths sit by a partition. Frička shows a masonry oven. The separate kitchen and tiled range are specific to this Dlhá Lúka study.","Obe ohniská sú pri priečke. Vo Fričke vidno murovanú pec. Samostatná kuchyňa s kachľovým sporákom patrí k štúdii Dlhej Lúky."],
  [20,"Ready for visitors","Pred návštevou","Use the table and the span between windows to judge scale. The model has a plaster ceiling and more space on the window side.","Mierku odhadnite podľa stola a vzdialenosti medzi oknami. V modeli je omietnutý strop a pri okne je viac miesta."],
  [40,"A second hearth","Druhé ohnisko","Compare how cookware rests on the dark plate. The small iron range in the rear room takes much less space than Malcov’s masonry stove.","Porovnajte uloženie hrncov na platni. Železný sporák v zadnej izbe zaberá oveľa menej miesta než murovaná pec z Malcova."],
  [41,"A light above the table","Svetlo nad stolom","Look from the table to the bench and storage. The electric bulb, dresser colour and table setting are interpretations.","Pozrite sa od stola k lavici a úložnému nábytku. Žiarovka, farba kredenca aj prestieranie sú návrhy."],
  [23,"The cradle by the bed","Kolíska pri posteli","These two rooms use different cradles. Compare the floor cradle at the bed with the suspended one in Frička.","V oboch izbách sú rôzne kolísky. Porovnajte stojacu kolísku pri posteli so zavesenou kolískou vo Fričke."],
  [40,"A room of their own","Vlastný výmenok","The stove heats a sleeping room in both views. Compare the green tiles in the proposed second room with Malcov’s limewashed stove.","Na oboch záberoch pec vykuruje izbu na spanie. Porovnajte zelené kachlice v navrhnutom výmenku s bielenou pecou z Malcova."]
];
const villages=['Frička','Richvald','Zborov–Podhradie','Dlhá Lúka','Mokroluh','Stebník'];
const names=pairs.map((_,i)=>i<2?['room','hearth'][i]:'H'+(1+(i>>1))+'-'+(i%2?'home':'room'));
const $=id=>document.getElementById(id);
let sk=new URLSearchParams(location.search).has('sk'),i=0;
const t=(en,sl)=>sk?sl:en;
const manifest=fetch('./cycles/index.json').then(r=>r.ok?r.json():[]).catch(()=>[]);
const photos=await fetch('./cycles/photographs.json').then(r=>r.json());
for(const [v,label] of villages.entries()){
  const a=document.createElement('a');
  a.textContent=label;a.href='#'+names[v*2];
  $('villages').append(a);
}
let latest;
function show(){
  const ticket=latest=Symbol();
  i=Math.max(0,names.indexOf(location.hash.slice(1)));
  const [number,en,sl,why,reason]=pairs[i],v=i>>1, id='H'+(v+1),key=names[i],ref=photos[number];
  const house=villages[v],source=number<39?'Frička':'Malcov';
  const title=t(en,sl),index='0'+(i+1);
  document.documentElement.lang=sk?'sk':'en';
  document.title=title+' · '+house+' · Zborov';
  $('lang').textContent=sk?'EN':'SK';
  for(const n of document.querySelectorAll('[data-sk]')){
    n.dataset.en??=n.textContent;
    n.textContent=t(n.dataset.en,n.dataset.sk);
  }
  $('villages').setAttribute('aria-label',t('House studies','Štúdie domov'));
  for(const [j,a] of [...$('villages').children].entries())a.setAttribute('aria-current',j===v?'true':'false');
  $('villages').children[v].scrollIntoView({block:'nearest',inline:'nearest'});
  $('kicker').textContent=id+'   /   '+house+'   /   '+t('Household ','Domácnosť ')+(i%2?'II':'I');
  $('title').textContent=title;
  $('prev').setAttribute('aria-label',t('Previous room','Predošlá izba'));
  $('next').setAttribute('aria-label',t('Next room','Ďalšia izba'));
  $('fraction').textContent=index.slice(-2)+' / 12';
  $('full').href=$('render').src='./cycles/'+key+'.jpg';
  $('render').alt=title+' · '+house+' · Blender Cycles';
  $('left').textContent='Cycles · '+house;
  $('lab').href='./#houses/'+id+'/cycles-'+key;
  $('lab').textContent=t('Compare 3D ↗','Porovnať 3D ↗');
  $('right').textContent=t('Museum','Skanzen')+' · '+source;
  $('photo').href=ref.src;
  $('source').href=ref.url;
  $('source').textContent='BK-0'+number+' ↗';
  $('waiting').textContent=t('Open photograph ↗','Otvoriť fotografiu ↗');
  // Request the hosted preview first. No third-party pixels enter our release.
  const img=new Image();
  img.id='museum';img.referrerPolicy='no-referrer';img.alt=source+' · BK-0'+number;
  img.onload=()=>{if(ticket===latest){img.hidden=false;$('waiting').hidden=true}};
  img.onerror=()=>{if(ticket===latest&&img.src!==ref.src)img.src=ref.src};
  img.hidden=true;$('waiting').hidden=false;
  $('museum').replaceWith(img);
  img.src=ref.src.replace('upload.wikimedia.org/wikipedia/commons/','thumb.wikimedia.org/wikipedia/commons/thumb/')+'/960px-'+ref.src.split('/').pop();
  $('basis').textContent=v===0?t('Frička house study','Štúdia domu z Fričky'):t('Regional comparison','Porovnanie s regiónom');
  $('notes').textContent=t(why,reason);
  $('walk').hidden=true;
  manifest.then(rows=>{
    const r=rows.find(row=>row.name===key)?.recipe;
    if(ticket!==latest||!r)return;
    $('walk').href='./#houses/'+id+'/walk/'+btoa(JSON.stringify(r));
    $('walk').textContent=t('Walk through','Vstúpiť')+'  →';
    $('walk').hidden=false;
    $('left').textContent+=' · '+r.items.length+t(' pieces',' kusov');
  });
  $('context').textContent=t('These are proposed furnishings. The photographs show museum displays in Bardejovské Kúpele in July 2010. Only the Frička views refer to the same house type and village. Camera positions are approximate.',
    'Zariadenie je návrhom. Fotografie zachytávajú expozíciu v Bardejovských Kúpeľoch v júli 2010. Len zábery z Fričky sú z rovnakej obce a rovnakého typu domu. Polohy kamery sú približné.');
  $('credit').textContent=t('Photo','Foto')+' '+ref.dt;
  $('refs').textContent=t('Source register ↗','Zoznam prameňov ↗');
  $('refs').href='https://github.com/bodikp/zborov/blob/main/research/'+(sk?'sk/':'')+'interiors/skanzen.md';
}
function turn(n){location.hash=names[(i+n+names.length)%names.length]}
$('prev').onclick=()=>turn(-1);
$('next').onclick=()=>turn(1);
$('lang').onclick=()=>{sk=!sk;history.replaceState(null,'',location.pathname+(sk?'?sk':'')+location.hash);show()};
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowLeft')turn(-1);
  if(e.key==='ArrowRight')turn(1);
});
window.addEventListener('hashchange',show);
show();
