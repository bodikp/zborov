// Cabin dimensions in metres. Interior surfaces inherit the same trim
// material across movable door inserts, seat cushions and the rear bench.
export function compactCabin({box,rod,oval,seat,black,steel,bright,steering,material},
  {width,front,rear,dash,hip,rightHandDrive=false,headrestLift=0}){
  const cloth=material('seat piping',0x222629,.86,0);
  const dial=material('instrument face',0x131a1d,.41,0);
  const sides=[-1,1],driver=(rightHandDrive?1:-1)*width*.26;
  // Carpet, kick panels and bulkhead hide the back of the wheel houses.
  box(0,hip-.135,0,1.65,.047,width*1.05,cloth,.018);
  box(dash+.167,hip+.095,0,.089,.473,width*1.054,black,.028);
  for(const z of [-.12,0,.12]){
    rod([dash+.109,hip+.157,driver+z],[dash+.036,hip-.029,driver+z],.009,steel);
    box(dash+.028,hip-.029,driver+z,.022,.077,.059,black,.008);
  }
  for(const s of sides){
    box(dash+.052,hip+.043,s*width*.49,.31,.331,.076,cloth,.037);
    const z=s*width*.26;
    box(front,hip-.09,z,.413,.158,.389,black,.033);
    box(front,hip,z,.5,.121,.47,seat,.057);
    for(const t of sides){
      box(front,hip+.041,z+t*.204,.431,.103,.085,seat,.042);
      rod([front-.165,hip+.062,z+t*.152],[front+.198,hip+.062,z+t*.152],.0025,cloth);
      rod([front-.173,hip+.11,z+t*.18],[front-.276,hip+.485,z+t*.17],.051,seat,16,.04);
    }
    box(front-.235,hip+.263,z,.114,.536,.414,seat,.056);
    for(const x of [front-.255,rear-.212]){
      for(const t of sides)rod([x,hip+.459,z+t*.065],[x,hip+.566+headrestLift,z+t*.065],.008,bright);
      box(x,hip+.61+headrestLift,z,.139,.177,.262,seat,.065);
    }
    box(dash,.827,s*width*.409,.064,.079,.129,steel,.018);
    for(let i=-2;i<=2;i++)box(dash-.034,.827+i*.012,s*width*.409,.008,.009,.109,black);
  }
  box(rear,hip,0,.488,.131,width*.856,seat,.059);
  box(rear-.214,hip+.271,0,.137,.519,width*.86,seat,.063);
  box(rear-.214,hip+.544,0,.13,.14,.245,seat,.048);
  box(front,.395,0,1.12,.201,.227,black,.038);
  box(front-.207,.54,0,.325,.121,.182,seat,.057);
  rod([front+.188,.489,0],[front+.176,.648,0],.015,bright);
  oval(front+.176,.65,0,.035,.045,.029,black);
  box(dash+.15,.741,0,.323,.26,width,black,.077);
  box(dash+.013,.536,0,.106,.316,.269,black,.032);
  box(dash,.773,0,.071,.238,.243,steel,.026);
  box(dash-.037,.803,0,.011,.101,.181,dial,.005);
  for(const z of [-.055,.055]){
    box(dash-.04,.875,z,.049,.055,.099,black,.009);
    for(let i=-1;i<=1;i++)box(dash-.065,.875+i*.013,z,.005,.004,.092,steel);
  }
  for(const z of [-.078,0,.078])rod([dash-.06,.69,z],[dash-.034,.69,z],.021,bright,18);
  oval(dash+.074,.863,driver,.146,.093,.209,black);
  for(const t of sides){
    const z=driver+t*.084;
    rod([dash-.049,.856,z],[dash+.023,.856,z],.068,steel,24);
    rod([dash-.052,.856,z],[dash-.05,.856,z],.061,dial,24);
    rod([dash-.056,.856,z],[dash-.056,.863,z-.047],.002,bright,6);
    for(let i=0;i<11;i++){
      const a=i*.46-.72;
      const pt=r=>[dash-.054,.856+r*Math.sin(a),z+r*Math.cos(a)];
      rod(pt(.044),pt(.055),.002,bright,5);
    }
  }
  steering(dash-.16,.839,driver);
  oval(dash-.162,.839,driver,.047,.075,.091,black);
  rod([dash-.16,.818,driver],[dash-.112,.695,driver],.018,steel);
}
