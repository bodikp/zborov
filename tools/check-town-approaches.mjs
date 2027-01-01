// Evaluation only. The old study supplies the reference wall frames for
// the marks. Its camera choices, aerials and hand fits never enter generation.
import {gunzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {surveyCases} from './detached-examples.mjs';
import {crossings,matches} from '../tests/fixtures/detached-crossings.js';

const cases=new Map([...surveyCases({extended:true})].map(s=>[s.key,s]));
const layouts=new Map();
for(const mark of crossings){
  const {town,key,local}=cases.get(String(mark[0]));
  if(!layouts.has(town)){
    const layout=JSON.parse(gunzipSync(readFileSync(join(process.argv[2],town+'.json.gz'))));
    layouts.set(town,{paths:layout.paths,n:0,hits:0});
  }
  const result=layouts.get(town);
  const paths=result.paths.filter(p=>p.id===key||p.id===key+'/parking');
  result.n++;
  // Test consecutive segments in the recorded frame, irrespective of travel direction.
  if(paths.some(p=>p.points.slice(1).some((b,i)=>{
    const path=[local(p.points[i]),local(b)].sort((a,b)=>a[1]-b[1]);
    return matches({ok:true,walk:{path}},mark);
  })))result.hits++;
}
for(const [town,{hits,n}] of layouts)console.log(town,hits+'/'+n);
