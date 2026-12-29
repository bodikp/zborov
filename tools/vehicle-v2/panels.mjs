// Clip the evaluated skin, preserving its parked normals. All cut coordinates
// use the same metre frame as shell.py. Each cut emits both sides of the seam.
export function splitFace(poly, distance) {
  const a=[],b=[];
  let prev=poly.at(-1),d0=distance(prev);
  for(const p of poly){
    const d=distance(p);
    if(d*d0<0){
      const t=d0/(d0-d);
      const q=p.map((x,i)=>prev[i]+(x-prev[i])*t);
      const len=Math.hypot(q[3],q[4],q[5]);
      if(len>1e-8)for(let i=3;i<6;i++)q[i]/=len;
      a.push(q);
      b.push(q);
    }
    if(d>=0)a.push(p);
    if(d<=0)b.push(p);
    prev=p;d0=d;
  }
  // Coplanar faces belong to the positive side only.
  return [a,b.length===poly.length && a.length===poly.length?[]:b];
}

const leftEdge=([x,y])=>x+Math.max(.826,.826+.45*(y-.315),.977+.9*(y-.693));
const rightEdge=([x,y])=>.799-.28*Math.max(0,y-.733)-x;
const divider=([x,y])=>x+.284+.05*(y-.37)+.144*Math.max(0,y-.97);
const hatchSide=([,y,z])=>.578+.28*(y-.81)-Math.abs(z);
const sideGlass=/^(Side_glass|Side_glass_seal|Pillar_trim|Waist_seal)$/;
const latch=/^(Mirror_cap|Mirror_base|Mirror_foot|Door_handle|Handle_pocket)$/;
const hatchTrim=/^(Backlight|Backlight_seal|Spoiler_return|Spoiler_end|Centre_brake_light|Wiper_arm|Wiper_blade|Wiper_pivot|Model_lettering|Tailgate_reveal)$/;
const tailLens=/^(Stop_lamp|Stop_lamp_edge|Clear_strip|Clear_strip_edge|Prism|Tail_flute|Tail_reflector|Lamp_seat|Lamp_end|Lens_division)$/;

export function panels(name,tri,emit) {
  const side=Math.sign(tri.reduce((s,v)=>s+v[2],0));
  const front='Front doors:y:'+side*1.03+':.757:.8:'+side*.824;
  const rear='Rear doors:y:'+side*1.04+':-.319:.8:'+side*.836;
  const hatch='Hatch:z:-1.08:-1.534:1.398:0';
  const bonnet='Bonnet:z:.87:.912:.974:0';
  function send(poly,id=''){
    for(let i=2;i<poly.length;i++)emit(id,[poly[0],poly[i-1],poly[i]]);
  }
  function divide(poly){
    const [a,b]=splitFace(poly,divider);
    send(a,front);send(b,rear);
  }
  if(name==='Wing_and_side_skin'||name==='Door_lining'){
    let inside=tri;
    for(const plane of [p=>p[1]-.297,leftEdge,rightEdge]){
      const [a,b]=splitFace(inside,plane);
      send(b);
      if(a.length<3)return;
      inside=a;
    }
    divide(inside);
  }else if(sideGlass.test(name)||latch.test(name)){
    divide(tri);
  }else if(name==='Tailgate'||tailLens.test(name)){
    const [a,b]=splitFace(tri,hatchSide);
    send(a,hatch);send(b);
  }else if(hatchTrim.test(name)||(/^Badge/.test(name)&&tri[0][0]<0)){
    send(tri,hatch);
  }else if(name==='Bonnet_and_shoulder'||name==='Bonnet_leading_edge'){
    const [a,b]=splitFace(tri,([x,,z])=>.676+.075*(1.716-x)-Math.abs(z));
    send(a,bonnet);send(b);
  }else send(tri);
}
