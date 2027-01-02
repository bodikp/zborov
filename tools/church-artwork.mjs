// The authoring export lives under ignored exports/. Bind only to the flat
// painted fields in the model. No other parts sample these photographs.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';

export const art={
  kosice:{panelPainting:['KE-WM-53025457','Kosice 24.jpg by Scotch Mist (2016)','by-sa/4.0',
    'https://commons.wikimedia.org/wiki/File:Kosice_24.jpg',
    '42f26338792d36cbe4b636164361e0c24210290b3e481096b341f7ec0f691290']},
  presov:{
    josephPainting:['D17','FM 579251 by Blazej Polacko (2024)','by-sa/4.0',
      'https://www.freemap.sk/#map=18/48.997711/21.24025&layers=X~I&show=gallery-viewer/579251',
      '8ca85ddae043e6dfed9719b5ec9155e56f96a81621038b368f76e317ba6ae227'],
    southPainting:['D12','Towns14Slovakia117.JPG by Ing. Mgr. Jozef Kotulič (2014)','by-sa/3.0',
      'https://commons.wikimedia.org/?curid=33997877',
      'b0e9022d9b1fac32312945caf224de07abc6460e43c2a7daf066ebe452efb757']
  },
  // Both side pictures and the small image at the head of the retable.
  zborov:{votivePainting:['LM-153','Zborov11Slovakia49.JPG by Ing. Mgr. Jozef Kotulič (2011)','by/3.0',
    'https://commons.wikimedia.org/wiki/File:Zborov11Slovakia49.JPG',
    'f293594a36b345f525dcdd49694ef9ee309b42d87d435931fdb7e2e711ffe9b4']}
};

export function sourcePainting([id,,,url,hash],root){
  const data=readFileSync(resolve(root,id+'.jpg'));
  if(createHash('sha256').update(data).digest('hex')!==hash)
    throw Error('Expected original '+id+' from '+url);
  return data;
}

export function artwork(site,out,root){
  const files={},credits=['Local study. Photographs unchanged. UVs select painted panels.',
    'Adapted artwork retains the source licences.',''];
  for(const [key,source] of Object.entries(art[site])){
    const [,author,license,url]=source;
    const data=sourcePainting(source,root);
    files[key]=key+'.jpg';
    writeFileSync(resolve(out,files[key]),data);
    credits.push(files[key]+' · '+author,url,'https://creativecommons.org/licenses/'+license+'/','');
  }
  writeFileSync(resolve(out,'CREDITS.txt'),credits.join('\n'));
  return files;
}
