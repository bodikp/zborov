import {stepPoint} from './assets/architecture/detached-layout.js';

// A measured plan is usable without WebGL. The same route sections are
// rendered by the street view, including the non-parallel ends.
export function drawPlan(svg,p,tr,nearby=[],centreline){
 const w=svg.clientWidth,h=svg.clientHeight;
 if(!w||!h)return;
 svg.setAttribute('viewBox','0 0 '+w+' '+h);
 svg.replaceChildren();
 const {left:l,right:r,rear:b,front,road,roadWidth}=p;
 const street=x=>road[0][1]+(x-road[0][0])*(road[1][1]-road[0][1])/(road[1][0]-road[0][0]);
 const ext=nearby.flatMap(({plan:q,local})=>[...q.parcel,...q.walk.path,...(q.drive?.path??[])].map(local));
 const left=Math.min(l,...ext.map(q=>q[0])),right=Math.max(r,...ext.map(q=>q[0]));
 const back=Math.min(b,...ext.map(q=>q[1]));
 const far=Math.max(street(l),street(r),...ext.map(q=>q[1]))+roadWidth;
 const scale=Math.min((w-48)/(right-left),(h-75)/(far-back));
 const at=([x,z])=>[w/2+(x-(left+right)/2)*scale,(h+40)/2+(z-(back+far)/2)*scale];
 function node(tag,attrs,text){
  const el=document.createElementNS(svg.namespaceURI,tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  if(text!=null)el.textContent=text;
  svg.append(el);
 }
 const shape=(points,fill,stroke='none',extra={})=>node('polygon',{
  points:points.map(q=>at(q).join(',')).join(' '),fill,stroke,...extra});
 const line=(a,b,stroke,width=1,dash='')=>node('polyline',{points:[a,b].map(q=>at(q).join(',')).join(' '),
   fill:'none',stroke,'stroke-width':width,'stroke-dasharray':dash});
 const label=(p,text,fill,size=12)=>{
  const [x,y]=at(p);
  node('text',{x,y:y+size*.34,fill,'font-weight':600,'font-size':size,'text-anchor':'middle'},text);
 };
 const circle=([x,z],radius,fill,stroke)=>{
  const [cx,cy]=at([x,z]);node('circle',{cx,cy,r:radius*scale,fill,stroke});
 };
 const outline='#325347',earth='#e2ceaf';
 const verge=front.map(([x])=>[x,street(x)]);
 shape([front[0],front[1],verge[1],verge[0]],'#d1d7bc');
 shape(p.parcel,'#dce5cc',outline,{'stroke-dasharray':p.observed.includes('parcel')?'':'5 4'});
 if(nearby.length){
  const points=centreline.map(q=>at(q).join(',')).join(' ');
  node('polyline',{points,fill:'none',stroke:'#899693','stroke-width':scale*roadWidth,'stroke-linejoin':'round'});
  node('polyline',{points,fill:'none',stroke:'#e8e9df','stroke-width':1.2,'stroke-dasharray':'16 11'});
 }else{
  const xl=l-w/scale,xr=r+w/scale;
  shape([[xl,street(xl)],[xr,street(xr)],[xr,street(xr)+roadWidth],[xl,street(xl)+roadWidth]],'#899693');
  line([xl,street(xl)+roadWidth/2],[xr,street(xr)+roadWidth/2],'#e8e9df',1.2,'16 11');
 }
 for(const ring of p.obstacles)shape(ring,'#c4c7b9','#a1ab9d');
 for(const {plan:q,local} of nearby){
  shape(q.parcel.map(local),'#d9ad71','#865923',{'fill-opacity':.42,'stroke-dasharray':'5 4'});
  shape(q.footprint.map(local),'#9c744d','#6d4c2e');
  for(const {sides:[a,b]} of [q.walk,q.drive].filter(Boolean))
   shape([...a,...b.slice().reverse()].map(local),'#fff4da','#b58c5a');
 }
 for(const pt of p.beds)circle(pt,.68,'#96af78','#789767');
 for(const tree of p.trees){circle(tree,1.99,'#96ad81','#598064');circle(tree,.22,outline,'none')}
 if(p.fence)line(...front,outline,2.4);
 for(const {sides:[a,b]} of [p.walk,p.drive].filter(Boolean)){
  shape([...a,...b.slice().reverse()],'#f9f3de','#bca789');
  if(p.fence)line(a[1],b[1],'#b25532',3.5);
 }
 const e=p.entrance;
 shape([[-.74,0],[.74,0],[.74,e.run],[-.74,e.run]].map(([x,z])=>stepPoint(e,x,z)),earth,outline);
 for(let i=1;i<e.steps;i++){
  const z=e.landing+(i-1)*.295;
  line(stepPoint(e,-.74,z),stepPoint(e,.74,z),outline,.8);
 }
 shape(p.footprint,'#42665e',outline);
 for(const x of p.windows)line([x-.64,0],[x+.64,0],'#f3ecd4',3);
 circle(e.door,.27,'#ce6842','#fff8ea');
 label([0,-Math.min(2.2,p.depth*.4)],p.width.toFixed(1)+' m','#fffdf3',Math.min(14,p.width*scale/4));
 if(p.garage){
  const g=p.garage;
  shape(g.ring,'#b99c75','#7e6a52');
  label([g.x,g.z-g.depth/2],'G','#fffdf3');
 }
 const x=16,y=h-16;
 node('path',{d:'M'+x+' '+(y-4)+'v4h'+5*scale+'v-4',stroke:'#243932','stroke-width':2,fill:'none'});
 node('text',{x,y:y-7,fill:'#243932','font-size':11,'font-weight':700},'5 m');
 svg.setAttribute('aria-label',tr('Property plan, street at the bottom','Pôdorys pozemku, cesta je dole'));
}
