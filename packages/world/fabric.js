// The sole structural registry for all three dates. Horizontal coordinates never belong to a date.
import * as T from 'three'
import {townAssembly} from '../../assets/scenes/town.js'
import {H,noise,sm,mix} from './land.js'
export const layout=[],extra=[],portals={}, layers={}
export const root=(parent,name)=>{let o=new T.Group();o.name=name;parent.add(o);return o}
export function prepare(scene) {
 const assembly=townAssembly({group:scene})
 for(let name of ['shared','repair','modern','earlier','lost','fittings','actors','survival','roofs','interiors','detail'])layers[name]=assembly.section(name)
}
const crowns=[11.4,21.6,10.25,20.5,10.25,null,13,21.6,9.2,10.2,9.2,1.55,1.55,1.55,2.8,null,7,9,6.8,.8,3.3,null,2.5,2.5,null,9.2,9.2,null,null,null,null,-10.8,null,-16.6,-17.5,-12.6,null,-12.25,null,-10.6,-9.45,-9.45,-9.45,-9.45,-9.45,-9.45,null,null,null,null,-19.35,-19.35,-19.35,-9.45]
// top of *missing* courses. The point p is always evaluated on the one surveyed path.
export function height(i,p,t) {
 if(crowns[i]!=null)return crowns[i]
 switch(i){
 case 5: return mix(8,1.4,t)
 case 15:return t<.79?mix(1.2,-3.2,Math.min(t/.34,1)):mix(-3.2,-.25,(t-.79)/.21)
 case 21:case 24:return -.52
 case 27:return -7.45
 case 28:return -12.3
 case 29:return -11.9-1.73*Math.sin(t*Math.PI)
 case 30:return -11.8-3.5*Math.sin(Math.min(1,t*1.15)*Math.PI)
 case 32:return -12.6-1.96*Math.sin(t*2.95)
 case 36:return -17.55
 case 38:return -16.4+4.15*t
 }
 return p.top
}
export function survival(i,p,t){
 // Undated wall loss is interpretive. Reduce the newly consolidated crowns only.
 const eroded= [8,9,10,13,14,15,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,50,51,52,53]
 if(!eroded.includes(i))return p.top
 let k=i===15||i===30||i===33||i===34?5.2:i===40?2.34:i===8||i===21||i===20?3.85:1.95
 const loss=.27+k*(.19+.69*noise(p.t*.17,i+.07)+.37*noise(p.t*1.16,i))
 return Math.min(p.top-.11,Math.max(p.ground-1.8,p.top-loss))
}
export function cuts(i,existing,len){
 let c=existing.map(q=>q.slice())
 const win=(f,y,w=1.18,h=1.86)=>c.push([f,w,y,h,0,0,'glass'])
 const slit=(f,y)=>c.push([f,.37,y,.8,.08,0,'slit'])
 if(i===0)for(let j=0;j<5;j++)win(.267+j*.116,6.92,1.32,2.14)
 if(i===2)for(let f of [.425,.57,.69,.815,.92])win(f,7.19)
 if(i===4){c[1]=[.598,2.76,.94,4.03,1.06,.23];win(.31,6.48);win(.71,6.48)}
 if(i===13){c[0]=[.43,3.25,-2.65,4.7,1.18,.23];for(let f of [.12,.34,.52,.78,.92])win(f,4.93,1,1.76)}
 if(i===28){c.push([.53,3.05,-21.8,4.27,1.28,.24]);win(.29,-16.1);win(.73,-16.1)}
 if(i===8||i===10)for(let f of [.19,.51,.78])win(f,7.1,1.07,1.56)
 if(i===6)for(let f of [.31,.68])win(f,8.22)
 if(i===3)win(.54,15.9)
 // Passage openings occur only above surviving crowns. Fractions are measured on shared axes.
 if(i===2){const v=c.find(o=>o[6]==='glass'&&o[0]===.69);if(v)v[6]='door'}
 if(i===3)c.push([.772,1.96,2.94,2.94,0,0,'door'])
 if(i===9)c.push([.854,1.55,6.47,2.43,0,0,'door'])
 if(i===17)c.push([.19,1.55,6.47,2.43,0,0,'door'])
 if(i===41)for(let f of [.16,.41,.67,.89])win(f,-13.33,.94,1.56)
 if(i===40)win(.52,-16.96,1.07,1.78)
 if(i===44)for(let f of [.12,.47,.83])win(f,-13.42,.82,1.51)
 if(i===31)win(.16,-14.81)
 if([14,20,22,25,35,37].includes(i)){
  const ct=Math.round(len/5)
  for(let j=0;j<ct;j++)win((j+.55)/ct,crowns[i]-2.33,.82,1.34)
 }
 if([29,30,32,36,38,15,24,21].includes(i)){
  const ct=Math.ceil(len/4.2)
  for(let j=0;j<ct;j++){let t=(j+.5)/ct;slit(t,height(i,{},t)-1.38)}
 }
 return c
}
export function register(i,row){
 row.id='wall-'+String(i+1).padStart(2,'0')
 if([40,28,13,4].includes(i)){
  const k={40:'lower',28:'old',13:'middle',4:'upper'}[i],a=row.holes.find(q=>q.width>2.6)
  if(a)portals[k]={...row.at(a.frac*row.len),key:k,width:a.width,wall:row,hole:a}
 }
 layout.push(row)
}
export function choose(n,opts={}){
 let f=n===1680,m=n===2026
 for(const [k,v]of Object.entries({shared:true,modern:m,repair:m,earlier:n===1955,lost:f,detail:m||f,survival:!f,fittings:f&&!opts.bare,actors:f&&!opts.bare&&opts.people!==false,roofs:f&&!opts.cut,interiors:f&&!opts.bare}))layers[k].visible=!!v
}
export function records(hill){
 const plan=Object.freeze({hill,layout,extra,portals,body:layers.shared})
 return [1680,1955,2026].map(year=>({year,plan}))
}
