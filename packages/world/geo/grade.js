// Anchor each approach to the original terrain height sampled at the banks.
// Aerial photos constrain the plan only. Grades and channel depths are estimates.
import decks from '../../../places/sk/localities/zborov/geo/bridges.json' with {type:'json'}
import levels from '../../../places/sk/localities/zborov/geo/levels.json' with {type:'json'}
const lookup=new Map(),cell=(x,z)=>Math.floor(x/40)+Math.floor(z/40)*1000
const spans=decks.map(([x,z,a,b,w,id],j)=>{
 const [key,y,s]=levels[j],l=Math.hypot(a-x,b-z)
 if(key!==id)throw Error('Unregistered span '+id)
 const p={x,z,l,w,y,s,dx:(a-x)/l,dz:(b-z)/l,id}
 for(let i=Math.floor((Math.min(x,a)-19)/40);i<=Math.floor((Math.max(x,a)+19)/40);i++)
 for(let k=Math.floor((Math.min(z,b)-19)/40);k<=Math.floor((Math.max(z,b)+19)/40);k++){
  const code=i+1000*k
  if(!lookup.has(code))lookup.set(code,[])
  lookup.get(code).push(p)
 }
 return p
})
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
export function grade(x,z,h){
 const items=lookup.get(cell(x,z))
 if(!items)return h
 for(const p of items){
  const {dx,dz,l,w,y,s}=p
  const u=(x-p.x)*dx+(z-p.z)*dz,b=Math.abs((z-p.z)*dx-(x-p.x)*dz)
  const a=Math.min(u,l-u),f=smooth((a+6)/4.5)*smooth((w*.5+6-b)/5)
  if(!f)continue
  const h0=y+s*u
  const approach=p.id==='277881852'&&u<l/2?6.82:1
  const bank=smooth((a-approach)/Math.max(2,l*.21))*(1-smooth((b-w*.5+1.5)/1.3)*(1-smooth((a-Math.min(l*.12,3.3))/1.7)))
  const height=h0*(1-bank)+Math.min(h,h0-Math.min(1.75,l*.118))*bank
  h+=f*(height-h)
 }
 return h
}
