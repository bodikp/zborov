// Exterior exposure in the Hlavná frame. KE-WM-139698967 shows the
// contrast between the west infill, old tower and the pale carved edges.
// Keep the vertex treatment shared by the live and offline renderers.
const mix=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
export function cathedralStone(group){
  for(const mesh of group.children){
    const key=mesh.name.split(' · ').pop();
    const stone=['dressedCourse','bandStone','carvedStone'].includes(key);
    const metal=key==='metal';
    if(!stone&&!metal)continue;
    const g=mesh.geometry,{position:p,color:c,normal:n}=g.attributes;
    const parts=g.userData.parts||[];
    for(let j=0;j<parts.length;j++){
      const {id,first}=parts[j];
      if(!id.includes('.exterior.'))continue;
      const tower=id.includes('.tower.sigismund'),west=id.includes('.west');
      // KE-WM-180760604. The pale repaired field stops at the
      // gallery. The organ window and gable retain darker ashlar.
      const highWest=id.endsWith('.exterior.west.window')||id.endsWith('.exterior.west.gable');
      const westCarving=id.endsWith('.exterior.west.portal');
      const shortTower=id.includes('.tower.matthias');
      const end=parts[j+1]?g.index.getX(parts[j+1].first*3):p.count;
      for(let i=g.index.getX(first*3);i<end;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const r=c.getX(i),green=c.getY(i),b=c.getZ(i);
        if(metal){
          // Thin gilt ornament stands clear of the dark copper skin.
          if(tower&&y>41&&r>.35&&green>b*2)c.setXYZ(i,.97,.544,.103);
          continue;
        }
        const wall=key==='dressedCourse';
        const run=x*.91+z*1.31;
        const vein=.5+.25*Math.sin(run*3.21+.15*y)+.25*Math.cos(run*1.37-y*.21);
        const wetFoot=1-mix(y,.21,2.45);
        const ledge=1-mix(Math.abs(y-12.87),0,.71);
        const sheltered=Math.max(0,-n.getY(i));
        // The short tower retains a dark skin above the lighter repairs.
        // Narrow streaks persist on sheltered faces beneath the gallery.
        const streak=.5+.31*Math.sin(run*5.77)+.19*Math.cos(run*13.58);
        const old=shortTower?1-mix(y,2.4,9.7)*(.38+.32*streak):
          tower?.45+.19*streak:west?.92-.34*mix(y,9,18):1;
        const crust=(.07+.22*vein)*(wetFoot+ledge*.64+sheltered*.65);
        const surface=highWest?(wall?.295:.49)+.131*vein:
          westCarving?.644+.244*streak:1;
        const gain=surface*(wall?old:.23+.77*old)*(1-crust)*(.91+.146*vein);
        c.setXYZ(i,Math.min(1,r*gain),Math.min(1,green*gain*(1+.056*wetFoot)),
          Math.min(1,b*gain*(1+.107*wetFoot+.076*vein)));
      }
    }
    c.needsUpdate=true;
  }
}
