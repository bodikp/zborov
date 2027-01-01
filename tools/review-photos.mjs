import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync} from 'node:fs';
export function licensed(row){
  return Boolean(row.previewUrl) && /^CC[ -]BY(-SA)?[ -][34]\.0$/.test(row.license);
}
export function photo(row){
  if(!/^[\w-]+$/.test(row.id))throw Error('Invalid source ID');
  const key=createHash('sha256').update(row.previewUrl).digest('hex').slice(0,12);
  const file='exports/review/'+row.id+'-'+key+'.jpg';
  if(!existsSync(file)){
    mkdirSync('exports/review',{recursive:true});
    execFileSync('curl',['--proto','=https','--fail','--silent','--show-error','--location','--retry','2','--remove-on-error','--output',file,row.previewUrl]);
  }
  return file;
}
