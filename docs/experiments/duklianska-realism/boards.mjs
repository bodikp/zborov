// Make review plates from the original visitor frames, without any colour
// adjustment or enlargement. Run from the repository root after capture.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
const [source,output,follow]=process.argv.slice(2)
if(!source||!output)throw Error('Provide the capture directory, board directory and optional follow-up directory')
mkdirSync(output,{recursive:true})
const frame=(code,pose='w231',light='sun',dir=source)=>
  join(dir,['E','F'].includes(code)?code+'/'+light+'.png':code+'-'+light+'/'+pose+'.jpg')
async function board(file,cells){
  const images=await Promise.all(cells.map(([,p])=>loadImage(p)))
  const {width:w,height:h}=images[0]
  const gutter=4,band=44
  const plate=createCanvas(2*w+gutter,(h+band)*cells.length/2)
  const ctx=plate.getContext('2d')
  ctx.fillStyle='#132824'
  ctx.fillRect(0,0,plate.width,plate.height)
  ctx.font='bold 20px "DejaVu Sans"'
  cells.forEach(([text],i)=>{
    const x=i%2*(w+gutter),y=Math.floor(i/2)*(h+band)
    const img=images[i]
    if(img.width!==w||img.height!==h||ctx.measureText(text).width>w-26)throw Error(text)
    ctx.fillStyle='#f6f4eb'
    ctx.fillText(text,x+14,y+29)
    ctx.drawImage(img,x,y+band)
  })
  writeFileSync(join(output,file+'.jpg'),plate.toBuffer('image/jpeg',84))
}

if(process.argv.includes('--village')){
  if(!follow)throw Error('Provide the second capture directory')
  const pair=([id,label])=>['Before','After'].map((side,i)=>
    [label+'   ·   '+side,frame('A',id,'sun',i?follow:source)])
  await board('E07-gardens',[
    ['a50952436','SNP 52'],['a51103368','Osloboditeľov 11'],['a51103006','Lesná 7']
  ].flatMap(pair))
  await board('E07-approaches',[
    ['a51103520','Úzka 3'],['a51102834','Námestie Čsl. Arm. 3'],['w231','Duklianska 28']
  ].flatMap(pair))
  await board('E07-gate',[6.9,3.9,1.2].flatMap(d=>['Towards the house','Towards the street'].map((side,i)=>
    [side+'   ·   '+d+' m from the steps',frame('A','g51103520-'+d+(i?'-180':''),'sun',follow)])))
  process.exit(0)
}

const variants=['A','B','C','D','E','F']
const captions=['Visitor · current','Visitor · trial','Full foliage · current','Full foliage · trial','Cycles · current','Cycles · trial']
for(const light of ['sun','diffuse']){
  await board('E04-'+light,variants.map((id,i)=>[id+'   '+captions[i],frame(id,'w231',light)]))
}
const angles={entry:'No. 28 from above',r222:'Reserved view from 222 m',r244:'Reserved view from 244 m',w184:'Neighbouring drive at 184 m'}
await board('E02-entrances',Object.entries(angles).flatMap(([pose,label])=>
  ['A','A1'].map(id=>[id+'   '+label,frame(id,pose)])))
const finishes={A:'Current',A1:'Rebuilt edge',P:'Courses aligned to the gate',W:'Edge and tyre wear',
  B:'Reduced normal strength',S:'Brick Pavement 04',G:'Generated concrete',H:'Generated concrete with relief'}
await board('E03-paving',Object.entries(finishes).map(([id,label])=>[id+'   '+label,frame(id,'lip')]))
await board('E05-walk',[0,16,32,48,64].flatMap(n=>['A','B'].map(id=>
  [id+'   '+n/4+' s   ·   '+(n===32?'Reversal':n<32?'Outward':'Return'),frame(id,String(n).padStart(4,'0'))])))
if(follow){
  await board('E03-relief',['sun','diffuse'].flatMap(light=>['H0','H'].map(id=>
    [id+'   '+(id==='H0'?'Flat':'Displaced')+' · '+(light==='sun'?'sun':'sun off'),frame(id,'lip',light,follow)])))
  await board('E05-road',[['w231','sun'],['r244','sun'],['w231','diffuse']].flatMap(([pose,light])=>
    ['A','L'].map(id=>[id+'   '+(id==='A'?'Texture filtering':'Shader interpolation')+' · '+pose.slice(1)+' m'+(light==='sun'?'':' · sun off'),frame(id,pose,light,follow)])))
}
