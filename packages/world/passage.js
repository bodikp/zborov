// The stations represent a proposed connected access route. Coordinates are [east,south,level].
// Each historic crossing is constrained to a gate centre. The bridge decks are separate from the ground.
import {gate,level} from './geography.js'
export const entry=(v,y=level-.011*Math.max(0,v))=>[...gate(0,v),y]
export const path=[
 entry(17),entry(0),entry(-4),entry(-12,-21.78),[18,73,-21.55],[9,67,-21.67],[-5,60,-23],[-14,54,-24.8],[-23,48,-26.39],[-33,41,-26.49],[-42,31,-26.54],[-46.6,19,-23.25],[-47,6,-20.5],[-46,-5,-19.03],[-43,-16,-20.08],[-38.23,-22,-21.12],[-38.47,-27.69,-21.12],[-38.8,-34.1,-21.12],[-38.8,-37,-21.12],[-34,-40.5,-20.3],[-27,-43,-18.32],[-20,-43,-16.4],[-8,-42,-13.38],[-1.22,-40.6,-11.52],[-.64,-34.09,-9.79],[-.48,-31.35,-9.22],[.20,-21.50,1.61],[.46,-18.1,1.61],[.72,-14.15,1.61],[.7,-6,1.61],[.52,-1.72,1.61],[-1.36,-2.4,1.61],[-1.36,-3.71,1.62],[-1.36,-9.48,5.8],[-1.36,-14.23,5.8],[-1.36,-15.42,5.8],[4.84,-15.42,5.8],[4.84,-14.3,5.8],[4.6,-12.02,5.8],[4.6,-10.08,5.8]]
export const segment=(x,z,[a,b,h],[c,d,y])=>{
 let dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
 return [Math.hypot(x-a-t*dx,z-b-t*dz),h+t*(y-h),t]
}
export function road(x,z,start=0,end=30){
 let best=[1e3,0,0,-1]
 for(let j=start;j<end;j++){
 let a=path[j],b=path[j+1];if(x<Math.min(a[0],b[0])-6||x>Math.max(a[0],b[0])+6||z<Math.min(a[1],b[1])-6||z>Math.max(a[1],b[1])+6)continue
 const r=segment(x,z,a,b)
 if(r[0]<best[0])best=[...r,j]
 }
 return best
}
export const rooms={
 // centre x,z, floor, rotation about y, clear width and depth, height
 guard:[20.19,86.85,-21.53,.363,3.05,5.3,3.4],
 passage:[-38.625,-30.72,-21.12,.052,4,5,4.1],
 cellar:[-35.06,51.53,-26.54,2.357,6.2,5.8,3.9],
 bakery:[-61.62,28,-26.06,1.18,6.2,7,3.7],
 kitchen:[-54.1,36.55,-26.1,.789,6.2,8,3.7],
 vinegar:[-7.14,-29.92,-9.26,1.57,6,6,3.4],
 watch:[7.95,11.65,15.01,Math.PI,5.1,5.1,3.55],
 hall:[6.17,-5.52,5.8,Math.PI+.082,6.5,14.8,4.1],
 chamber:[-6.77,-1,5.8,-Math.PI-.23,6,7,3.8],
 treasury:[-22.71,-2.75,2.4,.18,8.2,7.4,3.65]
}
export function localPt(r,x,z){
 let dx=x-r[0],dz=z-r[1],c=Math.cos(r[3]),s=Math.sin(r[3])
 return [dx*c-dz*s,dz*c+dx*s]
}
export function worldPt(r,x,z,y=0){let c=Math.cos(r[3]),s=Math.sin(r[3]);return [r[0]+x*c+z*s,r[1]+z*c-x*s,r[2]+y]}
export function grade(x,z,h,u,v,sm,mix){
 if(Math.abs(x)>85||z>110||z< -65)return h
 // Shared upper ward cut, historically uncertain beneath excavated material.
 let [d,y,t,j]=road(x,z,3)
 if(d<5){
 // Clearance under the common Old Gate approach. At the sharpest
 // bend the outer board sits lower than the centreline grade. Allow for
 // this, the depth of the treads and interpolation on the metre hill grid.
 const underDeck=j>=17&&j<=22?sm(0,.74,j-17+t):0
 let bed=y-.08-underDeck*(.21+.19*sm(21,23,j+t))
 if(j===23||j===24)bed=Math.min(h-.08,y-.66)
 if(j>=25&&j<=27)bed=Math.min(h,y-.53)
 h=mix(h,bed,sm(4.6,1.78,d))
 }
 if(x> -3&&x<4&&z> -15&&z<6)h=mix(h,1.50,sm(3.1,1.9,Math.abs(x-.45))*sm(6,3,z)*sm(-15,-13,z))
 for(let [key,r] of Object.entries(rooms)){
 if(Math.abs(x-r[0])>10||Math.abs(z-r[1])>10||r[2]>0)continue
 let [a,b]=localPt(r,x,z),edge=Math.max(Math.abs(a)-r[4]/2,Math.abs(b)-r[5]/2)
 if(edge<2.4)h=mix(h,r[2]-.17,sm(2.4,.6,edge))
 }
 if(Math.abs(u)<2&&v> -2.3&&v<.5)h=mix(h,level-2.94,sm(1.85,1.32,Math.abs(u))*sm(.42,-.19,v)*sm(-2.11,-1.55,v))
 return h
}

export const stations=[0,1,3,5,8,10,12,15,16,18,21,23,24,25,26,27,28,30,32,33,35,36,37,38,39]
