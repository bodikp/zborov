// Run after building. Unlike the source-only tests, missing release inputs fail.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {studies} from '../assets/life/studies.js'
import {reviews,inputs} from '../assets/life/reviews.js'

const root='dist/assets/life/',folder=root+'people'
const hash=createHash('sha256')
function include(path,source){
 const bytes=readFileSync(path)
 assert.ok(bytes.length>0,path)
 if(source)assert.ok(readFileSync(source).equals(bytes),'Rebuild '+path)
 hash.update(bytes)
}
for(const name of ['life.js','life.html','life.css'])include('dist/'+name,'apps/asset-lab/'+name)
for(const name of ['actors','cloth','contact','detail','face','hens','people','plumage','settings','studies'])include(root+name+'.js','assets/life/'+name+'.js')
for(const name of ['assets/household/surfaces.js','packages/world/life.js'])include('dist/'+name,name)
include('package-lock.json')
for(const name of ['soil.jpg','paving.jpg'])include(root+name)
for(const name of ['guest','host','pedestrian','neighbour','farmer','hen-brown','hen-white'])include(folder+'/'+name+'.glb')
for(const name of ['rake.json','fields.webp','LICENSE.txt'])include(folder+'/'+name)
const actual=hash.digest('hex')
console.log('Life review inputs',actual)
assert.equal(inputs,actual,'Review inputs changed. Recheck the affected poses and actions, then record the new review.')
const evidence=readFileSync('assets/activities/reviews/pilots.md','utf8')
for(const [key,study] of Object.entries(studies)){
 const review=reviews[key]
 assert.ok(review?.note&&study.source&&review.sources?.length,'Incomplete review for '+key)
 for(const id of review.sources)assert.ok(evidence.includes('**'+id+'**'),'Missing evidence '+id)
 assert.equal(review.verdicts.length,4)
 for(const result of review.verdicts)assert.ok(['Pass','Partial','Fail','Unverified'].includes(result))
 assert.ok(Number.isInteger(review.frame)&&review.frame>=0&&review.frame<study.frames)
}
assert.ok(readFileSync(root+'reviews.js').equals(readFileSync('assets/life/reviews.js')),'Rebuild the review record')
execFileSync(process.execPath,['tests/village-life.test.js'],{env:{...process.env,LIFE_RIGS:folder},stdio:'inherit'})
