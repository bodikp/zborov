import {elevation,wall} from '../architecture/stonework.js';

// Offset each cross section on the angle bisector. Subdivide the long
// survey chords to keep the lane and its gutters on the street grade.
function ribbon(line,level,draw){
  const points=[line[0]];
  for(const [x,z] of line.slice(1)){
    const [a,c]=points.at(-1),n=Math.ceil(Math.hypot(x-a,z-c)/1.3);
    for(let i=1;i<=n;i++)points.push([a+(x-a)*i/n,c+(z-c)*i/n]);
  }
  const axes=points.slice(1).map(([x,z],i)=>{
    const dx=x-points[i][0],dz=z-points[i][1],d=Math.hypot(dx,dz);
    return {x:dz/d,z:-dx/d,d};
  });
  let length=0;
  const sections=points.map(([x,z],i)=>{
    const a=axes[i-1]??axes[0],c=axes[i]??a,k=1+a.x*c.x+a.z*c.z;
    return (side,h)=>{
      const v=z+side*(a.z+c.z)/k;
      return [x+side*(a.x+c.x)/k,level(v)+h,v];
    };
  });
  for(let j=0;j<axes.length;j++){
    const a=sections[j],c=sections[j+1],axis=axes[j];
    draw(a,c,axis,length);
    length+=axis.d;
  }
  return points;
}

function stencil(b,x,z,angle,level){
  const pt=wall(x,z,angle-Math.PI/2),ink=0xd9d3c6;
  const f=elevation(b,(u,v,d)=>{
    const [X,,Z]=pt(u,0,v);
    return [X,level(Z)+.026+d,Z];
  });
  // KE-WM-43763532: the circled 10 faces the direction of travel.
  f.ring('stripe',ink,0,0,0,.565,.096,32);
  const line=(u,v,a,c)=>f.strip('stripe',ink,[u,v],[a,c],0,.065);
  line(-.29,.13,-.17,.27);line(-.17,.27,-.17,-.27);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,c=a+Math.PI/8;
    line(.15+.138*Math.cos(a),.269*Math.sin(a),.15+.138*Math.cos(c),.269*Math.sin(c));
  }
}

export function cycleLanes(b,routes,level){
  for(const line of routes){
    let mark=12;
    ribbon(line,level,(a,c,axis,s)=>{
      const strip=(l,r,y,mat,tint)=>b.quad(mat,tint,a(l,y),c(l,y),c(r,y),a(r,y));
      strip(-1,1,.016,'asphalt',0xac9b90);
      for(const sign of [-1,1]){
        strip(sign*.93,sign,.018,'asphalt',0xaa8778);
        strip(sign,sign*1.06,.02,'bandStone',0x948675);
      }
      // Slotted iron channel on the outer edge of the lane.
      strip(-1.17,-1.05,.025,'metal',0x3b3630);
      for(let i=Math.ceil(s*13);i<(s+axis.d)*13;i++){
        const t=(i/13-s)/axis.d;
        const pt=(u,k)=>{
          const p=a(u,.029),q=c(u,.029);
          return [p[0]+t*(q[0]-p[0])-k*axis.z,p[1]+t*(q[1]-p[1]),p[2]+t*(q[2]-p[2])+k*axis.x];
        };
        b.quad('metal',0x918a7d,pt(-1.17,0),pt(-1.17,.034),pt(-1.05,.034),pt(-1.05,0));
      }
      // Roughly spaced reminders on the one-way routes. OSM gives
      // centre lines and width, not the exact paint locations.
      if(s>=mark){
        const [x,,z]=a(0,0);
        stencil(b,x,z,Math.atan2(axis.x,-axis.z),level);
        mark=s+66;
      }
    });
  }
}

// Charcoal granite bed, dark grit beside each flangeway and a greyer
// shoulder. Narrow the bed beside the bends in the open watercourse.
export function trackBed(b,line,channels,level,lift,outer=false){
  const limit=(pt,u)=>{
    const [x,,z]=pt(0,0);
    for(const row of channels){
      if(z<row[0][1]-2||z>row.at(-1)[1]+2)continue;
      const j=Math.max(1,row.findLastIndex(p=>p[1]<=z)+1);
      const [a,c]=row[Math.min(row.length-2,j-1)],[A,C]=row[Math.min(row.length-1,j)];
      const slope=(A-a)/(C-c),clearance=(a+(z-c)*slope-x)/Math.hypot(1,slope);
      const [X]=pt(u,0);
      if((X-x)*clearance>0)return Math.sign(u)*Math.min(Math.abs(u),Math.max(.8,Math.abs(clearance)-.425));
    }
    return u;
  };
  return ribbon(line,level,(a,c,axis,s)=>{
    const h=lift-.003;
    const strip=(l,r,tint,shade)=>b.quad('graniteSetts',tint,a(limit(a,l),h),c(limit(c,l),h),
      c(limit(c,r),h),a(limit(a,r),h),shade);
    const patch=.94+.045*Math.cos(s*.91)+.024*Math.sin(s*3.42);
    strip(-.64,.64,0x948d83,patch);
    for(const k of [-1,1]){
      strip(k*.64,k*.805,0x5c5045,patch);
      const shoulder=outer?1.1:k===1&&a(0,0)[2]<-335?1.68:1.52;
      strip(k*.805,k*shoulder,0x898681,patch);
      if(outer)strip(k*1.1,k*1.26,0xc1b29e,patch);
    }
  });
}
