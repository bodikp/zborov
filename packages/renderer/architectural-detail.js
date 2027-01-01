import {Group} from 'three';

// Keep the large surfaces of every placement in the static batch. Replay the
// same builder for fine work in nearby cells. No alternate property models.
export function architecturalDetail(group,create,finish,placed){
  const structural=new Set(['skim','limewash','roughcast','ashlar','standing','ribbed','clay','courses','glass','glazing','meadow','gravel','paving','crossing']);
  const cells=new Map(),span=42;
  const squared=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
  function subset(batch,fine){
    // Emit a placement once. Streaming detail replays the same builder.
    return {placed:fine?undefined:placed,part:batch.part,exposeRoof:batch.exposeRoof,quad(m,c,a,b,d,e,...args){
      // Render is also used for narrow window reveals. Keep the wall
      // strips, including the interpolated weathering bands.
      // Dividing a drive or verge into small graded quads must not make
      // the surface disappear beyond the detail cells. A concrete drive
      // carries a paving layout, unlike the small masonry fittings.
      const concrete=m==='masonryBase'&&args[2]!=null;
      const surface=structural.has(m)||concrete||m==='render'&&(Array.isArray(args[0])||args[0]===.96);
      const small=!surface&&squared(a,b)*squared(a,e)<(m==='leaf'?.00016:.0225);
      if(small===fine)batch.quad(m,c,a,b,d,e,...args);
    }};
  }
  const districts=new Map();
  function add(x,y,z,build){
    const i=Math.floor(x/span),j=Math.floor(z/span),id=i+':'+j;
    if(!cells.has(id))cells.set(id,{x:(i+.5)*span,y,z:(j+.5)*span,items:[]});
    cells.get(id).items.push(build);
    const sector=Math.floor(i/4)+':'+Math.floor(j/4);
    if(!districts.has(sector))districts.set(sector,create());
    build(subset(districts.get(sector),false));
  }
  // Keep spatially related surfaces together for frustum and shadow culling.
  function seal(){
    for(const batch of districts.values())finish(batch,group);
    districts.clear();
  }
  function update(camera,pixels){
    let changed=false;
    const reach=Math.max(55,Math.min(110,pixels*.18));
    for(const cell of cells.values()){
      const d=Math.hypot(camera.position.x-cell.x,camera.position.z-cell.z,camera.position.y-cell.y);
      if(!cell.root&&d<reach+30){
        const batch=create(),details=subset(batch,true);
        for(const build of cell.items)build(details);
        cell.root=new Group();
        finish(batch,cell.root);
        group.add(cell.root);
        changed=true;
      }else if(cell.root&&d>reach+55){
        group.remove(cell.root);
        cell.root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
        cell.root=null;
        changed=true;
      }
    }
    return changed;
  }
  return {add,seal,update};
}
