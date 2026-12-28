// The Lab and the media-free visitor build use the same street and controls.
import {build} from 'esbuild';
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {join} from 'node:path';
import {resolveWorld} from './reconstruction.mjs';
const out=process.argv[2]||'dist';
const world=resolveWorld('sk.presov@2026');
await mkdir(out,{recursive:true});
await build({entryPoints:[world.defaults.visitor],bundle:true,minify:true,format:'iife',
  target:'es2020',outfile:join(out,'presov-visit.js')});
const template=await readFile('apps/visitor/presov.html','utf8');
if(!process.argv.includes('--visitor')){
  await writeFile(join(out,'presov-visit.html'),template);
}else{
  await mkdir(join(out,'assets/scenes'),{recursive:true});
  await copyFile('assets/scenes/kloofendal-sky.webp',join(out,'assets/scenes/kloofendal-sky.webp'));
  await copyFile('apps/visitor/place.js',join(out,'place.js'));
  await build({entryPoints:['apps/visitor/kosice.js'],bundle:true,minify:true,format:'iife',
    target:'es2020',outfile:join(out,'kosice-visit.js')});
  const towns={zborov:'Zborov',kosice:'Košice',presov:'Prešov'};
  const address=id=>id==='zborov'?'./':id+'-visit.html';
  function selector(current){
    const options=Object.entries(towns).map(([id,name])=>
      '<option value="'+address(id)+'"'+(id===current?' selected':'')+'>'+name+'</option>');
    return '<select translate="no" id="visitPlace" aria-label="Place">'+options.join('')+
      '</select><script defer src="place.js"></script>';
  }
  const index=join(out,'index.html');
  const home=await readFile(index,'utf8');
  const title='<h1>Makovica</h1>';
  if(!home.includes(title)||home.includes('id="visitPlace"'))throw Error('Expected the original Zborov header');
  const updated=home.replace(title,selector('zborov')+title).replace('id="era"','id="era" role="group"');
  await writeFile(index,updated.replace('</head>',`<style>
    .brand h1{font:600 11px Sans,system-ui;text-transform:uppercase;letter-spacing:.16em;margin:0}
    .brand h1:not([hidden])+.small{display:none}
    #visitPlace{font:500 clamp(30px,3.7vw,60px) Display,Georgia,serif;letter-spacing:-.035em;color:#fff8e8;background:transparent;border:0;border-bottom:1px solid #ffffff70;padding:0 4px 1px 0;margin:0 0 5px;text-shadow:0 1px 8px #0008}
    #visitPlace option{background:#14211f;color:white;font:16px system-ui}
    #visitPlace:hover{border-color:var(--amber)}
    @media(max-width:375px){#visitPlace{font-size:26px}}
  </style></head>`));
  for(const id of ['kosice','presov']){
    const {era}=id==='presov'?world:resolveWorld('sk.kosice@2026');
    const page=template.replaceAll('Prešov',towns[id])
      .replace(/<div><strong>.*?<\/strong><small>.*?<\/small><\/div>/,
      '<div style="display:flex;gap:6px">'+selector(id)+'<select id="era" aria-label="Era" disabled><option>'+era+'</option></select></div>')
      .replace('presov-visit.js',id+'-visit.js')
      .replace('href="presov.html#walk"','href="./" data-home hidden')
      .replace('presov/survey.md',id==='kosice'?'kosice/hlavna.md':'presov/survey.md');
    await writeFile(join(out,address(id)),page.replace('</style>',`
      #era{opacity:1;appearance:none;color:#ffe4b3;cursor:default}
      @media(max-width:640px){
        header{display:grid;grid-template-columns:1fr auto auto}
        #light{grid-area:1/2;justify-self:end}
        #language{grid-area:1/3}
        #destination{grid-area:2/1;max-width:100%;min-width:0;width:100%}
        #reset{grid-area:2/2/3/4;white-space:nowrap}
        header{width:380px}
        header button,header select{padding:7px 6px}
        header>div select{min-width:0}
      }
    </style>`));
  }
}
