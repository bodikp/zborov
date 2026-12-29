// A shared planting surface. Turf, plugs and the camera's grass sampler
// must agree on height even where a large bed spans changes of grade.
import {ShapeUtils,Vector2} from 'three';
import {random} from './geometry.js';
import {field} from '../materials/mineral-relief.js';

export function formalBed({outline,way,flowers},grade){
  const xs=outline.map(([x])=>x),zs=outline.map(([,z])=>z);
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs);
  const edge=outline.map(([x,z])=>[x,grade(z)+(flowers?.21:.115),z]);
  const triangles=ShapeUtils.triangulateShape(outline.map(([x,z])=>new Vector2(x,z)),[])
    .map(([i,j,k])=>[edge[i],edge[k],edge[j]]);
  function height(x,z,margin=0){
    if(x<left||x>right||z<top||z>bottom)return;
    for(const [[a,h,b],[c,H,d],[e,Y,f]] of triangles){
      const det=(c-a)*(f-b)-(d-b)*(e-a);
      if(Math.abs(det)<1e-9)continue;
      const u=((x-a)*(f-b)-(z-b)*(e-a))/det,v=((c-a)*(z-b)-(d-b)*(x-a))/det;
      if(u<0||v<0||u+v>1)continue;
      if(margin)for(let i=0;i<edge.length;i++){
        const [X,,Z]=edge[i],[U,,V]=edge[(i+1)%edge.length],dx=U-X,dz=V-Z;
        const t=Math.min(1,Math.max(0,((x-X)*dx+(z-Z)*dz)/(dx*dx+dz*dz||1)));
        if((x-X-dx*t)**2+(z-Z-dz*t)**2<margin*margin)return;
      }
      return h+u*(H-h)+v*(Y-h);
    }
  }
  function draw(b){
    // Divide the large faces for broad changes in grass tone. Linear
    // interpolation preserves exactly the same surface as the sampler.
    const tone=([x,,z])=>.86+.39*field(x/128,z/128,23,33)+.21*field(x/128,z/128,85,73);
    function turf(a,c,d){
      const length=([x,,z],[u,,v])=>(x-u)**2+(z-v)**2;
      const ac=length(a,c),cd=length(c,d),da=length(d,a);
      if(Math.max(ac,cd,da)<5){
        b.quad('turf',flowers?0x564432:0x556934,a,c,d,d,[tone(a),tone(c),tone(d),tone(d)]);
        return;
      }
      if(cd>ac&&cd>=da)[a,c,d]=[c,d,a];
      else if(da>ac&&da>cd)[a,c,d]=[d,a,c];
      const mid=a.map((v,i)=>(v+c[i])/2);
      turf(a,mid,d);
      turf(mid,c,d);
    }
    for(const face of triangles)turf(...face);
    for(let i=0;i<edge.length;i++){
      const a=edge[i],c=edge[(i+1)%edge.length];
      b.quad('bandStone',0x988973,a,c,[c[0],c[1]-.48,c[2]],[a[0],a[1]-.48,a[2]]);
    }
    if(!flowers)return;
    const rand=random(way);
    const colours=[0xe7dabc,0xc97075,0xecba43,0xf4e7cd,0xa84151];
    for(let j=0;top+j*.225<bottom;j++)for(let i=0;left+i*.245<right;i++){
      const x=left+.245*i+.12*(j%2)+rand(-.055,.055),z=top+j*.225+rand(-.05,.05);
      const y=height(x,z,.13);
      if(y===undefined)continue;
      const mix=field(x/128,z/128,45,60);
      const h=rand(.13,.25)+mix*.12;
      const colour=colours[(way+Math.floor(4*(mix+.5)))%colours.length];
      for(let k=0;k<9;k++){
        const a=k*2.4+i+j,r=rand(.083,.196),s=Math.sin(a),c=Math.cos(a);
        const p=(t,w,v)=>[x+r*c*t-w*s,y+h*v,z+r*s*t+w*c];
        b.quad('leaf',k%3?0x506833:0x7b8b42,p(0,0,.015),p(.64,-.054,.49),
          p(1,0,rand(.55,1)),p(.64,.051,.54),[.23,.61,1,.84]);
      }
      if(rand()<.22)continue;
      const u=x+rand(-.054,.054),v=z+rand(-.052,.052),tip=y+h+.04;
      b.quad('leaf',0x485328,[x,y,z],[x+.01,y,z],[u+.009,tip,v],[u,tip,v]);
      for(let k=0;k<5;k++){
        const a=k*2*Math.PI/5+i,s=Math.sin(a),c=Math.cos(a);
        const p=(t,w,l)=>[u+t*c-w*s,tip+l,v+t*s+w*c];
        b.quad('leaf',colour,p(0,0,0),p(.032,-.022,.013),p(.047,0,.022),p(.032,.023,.013),.67);
      }
    }
  }
  return {height,draw,flowers};
}
