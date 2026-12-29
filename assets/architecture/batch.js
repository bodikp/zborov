import {roofWeather} from '../materials/roof-weather.js';
import * as T from 'three';
import {span} from '../materials/catalog.js';
import {architecture} from '../materials/architecture.js';

// Draw by surface, including the parts common to different buildings. Keep
// projected courses continuous over triangulated hips and irregular eaves.
export function construction({exteriorFinishes}={}){
  const groups=new Map(),pigment=new T.Color(),cache=new Map();
  const a=new T.Vector3(),b=a.clone(),n=a.clone(),u=a.clone(),v=a.clone();
  // An elevation can include enamel and joinery alongside its roof.
  // Only the selected covering gets the extended surface treatment.
  const covers=new Set();
  function exposeRoof(name){covers.add(name)}
  // A part can span materials. Store runs in triangle units, matching
  // Raycaster.faceIndex, without splitting meshes or adding draw calls.
  let partId;
  function part(id){partId=id}
  function quad(name,c,A,B,C,D,shade=1,along=null,metric=null,finishCoat,interfaces=1){
    a.fromArray(A);b.fromArray(B).sub(a);n.fromArray(D).sub(a);
    n.crossVectors(b,n);
    if(n.lengthSq()<1e-13)return;
    n.normalize();
    if(along)u.fromArray(along).projectOnPlane(n);
    else u.set(n.z,0,-n.x);
    if(u.lengthSq()<1e-9)u.set(1,0,0);
    u.normalize();v.crossVectors(n,u);
    // Separate only finishes with a different exterior recipe. Keep
    // hit-test material names and the original triangle runs intact.
    const outside=exteriorFinishes&&partId?.includes('.exterior.')&&exteriorFinishes(name,partId);
    const key=outside?'outside/'+name:name;
    let batch=groups.get(key);
    if(!batch)groups.set(key,batch={name,outside,positions:[],colors:[],uv:[],indices:[]});
    const {positions,colors,uv,indices}=batch,i=positions.length/3;
    if(name==='glazing')(batch.interfaces??=[]).push(interfaces,interfaces,interfaces,interfaces);
    if(finishCoat||batch.plaster){
      const {ranges,exterior}=batch.plaster??={ranges:[],exterior:[]};
      if(ranges.at(-1)?.coat!==finishCoat)ranges.push({start:i,coat:finishCoat});
      if(finishCoat)exterior.push(i);
    }
    if(partId&&batch.parts?.at(-1)?.id!==partId){
      (batch.parts??=[]).push({first:indices.length/3,id:partId});
    }
    let rgb=c;
    if(!Array.isArray(c)){
      if(!cache.has(c))cache.set(c,pigment.set(c).toArray());
      rgb=cache.get(c);
    }
    let k=0;
    for(const point of [A,B,C,D]){
      positions.push(...point);
      const f=Array.isArray(shade)?shade[k]:k<2?shade:1;
      for(let j=0;j<3;j++)colors.push(Math.min(255,Math.round(rgb[j]*f*255)));
      b.fromArray(point);
      // Optional measured panel coordinates in metres, used where a
      // repeating field must start at the jamb, independent of azimuth.
      if(metric)uv.push(metric[k][0]*1000/span,metric[k][1]*1000/span);
      else uv.push(b.dot(u)*1000/span,b.dot(v)*1000/span);
      k++;
    }
    indices.push(i,i+1,i+2);
    if(C!==D&&b.fromArray(C).distanceToSquared(a.fromArray(D))>1e-10)indices.push(i,i+2,i+3);
  }
  function finish(group,library,{label="Regional",coat}={}){
    for(const b of groups.values()){
      const {name}=b;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(b.positions,3));
      g.setAttribute('color',new T.Uint8BufferAttribute(b.colors,3,true));
      g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
      g.userData.metric=true;
      if(b.outside)g.userData.exteriorFinish=true;
      if(b.parts)g.userData.parts=b.parts;
      g.setIndex(b.indices);g.computeVertexNormals();g.computeBoundingSphere();
      const Surface=name==='glazing'?T.MeshPhysicalMaterial:T.MeshStandardMaterial;
      const m=new Surface({side:T.DoubleSide,vertexColors:true,
        roughness:name==='glass'?.23:name==='metal'?.55:.92,metalness:name==='metal'?.2:0});
      const mesh=new T.Mesh(g,m);
      mesh.name=label+' · '+name;
      if(b.plaster)g.userData.plaster=b.plaster;
      else if(coat&&name==='limewash'){
        g.userData.plaster={ranges:[{start:0,coat}],exterior:Array.from({length:b.positions.length/12},(_,i)=>4*i)};
      }
      mesh.castShadow=mesh.receiveShadow=true;
      if(name==='glazing'){
        g.setAttribute('glassInterfaces',new T.Uint8BufferAttribute(b.interfaces,1));
        Object.assign(m,{name:"glass",transparent:true,opacity:.26,depthWrite:false,roughness:.085,ior:1.52});
        m.userData.windowPane=true;
        // Straight alpha attenuates the transmitted tint. Specular light
        // from the surface must not be attenuated by that alpha again.
        m.onBeforeCompile=shader=>{
          shader.vertexShader='attribute float glassInterfaces; varying float vInterfaces;\n'+
            shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvInterfaces=glassInterfaces;');
          shader.fragmentShader='varying float vInterfaces;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
            float glassCos=clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
            float grazing=pow(1.-glassCos,5.);
            // Sum incoherent internal returns for parallel clear surfaces.
            // Three already supplies one Fresnel factor in totalSpecular.
            float reflectance=mix(pow((ior-1.)/(ior+1.),2.),1.,grazing);
            float gain=vInterfaces/(1.+(vInterfaces-1.)*reflectance);
            diffuseColor.a=mix(diffuseColor.a,1.,grazing);
            float tint=diffuseColor.a*(1.-grazing);
            if(vInterfaces>1.){
              float reflected=gain*reflectance;
              // One clear sheet absorbs less than the double unit.
              tint=(vInterfaces<3.0 ? .04 : .08)*(1.-reflected);
              diffuseColor.a=reflected+tint;
            }
            outgoingLight=(tint*totalDiffuse+gain*totalSpecular)/max(.01,diffuseColor.a)+totalEmissiveRadiance;
            #include <opaque_fragment>`);
        };
        mesh.castShadow=false;
      }
      if(library&&Object.hasOwn(architecture,name))library.apply(mesh,name);
      if(m.map&&covers.has(name))roofWeather(m,name);
      group.add(mesh);
    }
    covers.clear();groups.clear();partId=undefined;
    return group;
  }
  return {quad,finish,part,exposeRoof};
}

export function partAt({object,faceIndex}){
  const g=object.geometry;
  if(!Number.isInteger(faceIndex)||faceIndex<0||faceIndex>=g.index?.count/3)return;
  return g.userData.parts?.findLast(run=>run.first<=faceIndex)?.id;
}

// Attach parts in the coordinate system of a wall, +z pointing outdoors.
export function toolsFor(batch,point){
  const quad=(m,c,A,B,C,D,s,metric,coat,interfaces)=>batch.quad(m,c,point(...A),point(...B),point(...C),point(...D),s,null,metric,coat,interfaces);
  const pane=(m,c,x,y,z,w,h,s,interfaces)=>quad(m,c,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],
    [x+w/2,y+h/2,z],[x-w/2,y+h/2,z],s,null,undefined,interfaces);
  function block(m,c,x,y,z,w,h,d,longGrain,profile){
    const row=t=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j])=>point(x+i*w/2,t,z+j*d/2));
    const lo=row(y-h/2),hi=row(y+h/2);
    // Project along the member after applying its placement and slope.
    // An end face still uses the ordinary planar projection.
    const axis=w>=h&&w>=d?0:h>=d?1:2;
    const along=longGrain?[lo[1],hi[0],lo[3]][axis].map((v,i)=>v-lo[0][i]):null;
    for(let k=0;k<4;k++){
      const j=(k+1)%4;
      batch.quad(m,c,lo[k],lo[j],hi[j],hi[k],.77,axis===(k%2?0:2)?null:along);
    }
    // A transverse plank can carry a wear profile along its grain.
    // Split only the upper face, sharing the same UV projection throughout.
    if(profile){
      let [A,B]=hi,shade=1;
      for(const [offset,f] of [...profile,[-d/2,1]]){
        const C=point(x+w/2,y+h/2,z+offset),D=point(x-w/2,y+h/2,z+offset);
        batch.quad(m,c,A,B,C,D,[shade,shade,f,f],along);
        A=D;B=C;shade=f;
      }
    }else batch.quad(m,c,...hi,1,axis===1?null:along);
    batch.quad(m,c,...lo.reverse(),1,axis===1?null:along);
  }
  const box=(m,c,x,y,z,w,h,d)=>block(m,c,x,y,z,w,h,d,false);
  const member=(m,c,x,y,z,w,h,d)=>block(m,c,x,y,z,w,h,d,true);
  const plank=(m,c,x,y,w,h,d,profile)=>block(m,c,x,y,0,w,h,d,true,profile);
  return {quad,pane,box,member,plank};
}
