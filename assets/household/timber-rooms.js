// The two log farms share a plan for the inhabited end. Measure inwards
// from the gable and forwards from the rear wall. A mirrored yard changes
// the sign of the first axis, without reflecting the individual objects.
const { PI } = Math;
export function layout(id,p,h,style,put) {
  const farm=id==='H2', guests=farm && style===1, spinning=!farm && style===1;
  const s=farm && p.side ? -1 : 1, d=p.span, r=p.room;
  const width=r+p.hall+(farm?d:p.stable);
  const X=u=>s*(u-width/2), Z=v=>v-(d+(farm?p.wing:0))/2;
  const spot=(u,v)=>[X(u),Z(v)];
  const view=(u,y,v)=>[X(u),h.floor+y,Z(v)];
  const side=s*PI/2, face=.119, beam=(farm?2.82:2.65)-.148;
  const pitch=width/Math.ceil(width/.87);
  const tableU=guests?1.88:1.79, tableV=d-(spinning?1.94:1.65);
  const ct=(name,part,variant,changes,u,v,yaw=0,mount)=>
    put(name,part,variant,changes,X(u),Z(v),yaw,mount);

  // BK-020, 024, 025. The pierced backs sit forward of the gathered
  // curtains. Move the table out when the sleeping bench is extended.
  ct('window-bench','02',spinning?2:1,{length:1.91,extension:spinning?100:0},1.82,d-.55,PI);
  ct('gable-bench','02',farm?0:1,{length:1.84},.54,d-1.80,side);
  ct('table','01',guests?2:farm?0:1,{length:guests?1.65:1.45,depth:.8,drawer:0},tableU,tableV);
  if(!farm || guests) {
    ct('plates-above-window','13',0,{width:1.72,depth:15,diameter:23,samples:1},
      1.61,d-face,PI,{wall:2.05});
    ct('corner-picture','20',0,{width:33,height:49},.68,d-face,PI,{wall:1.41});
    ct('framed-print','20',1,{},2.63,d-face,PI,{wall:1.57});
    ct('gable-picture','20',2,{width:38,height:48},face,d-.61,side,{wall:1.58});
    ct('small-print','20',0,{height:36},3.18,d-face,PI,{wall:1.64});
    put('cloth','04',spinning?1:2,{endDrop:23,drop:19},0,0,0,{on:'table'});
    put('pitcher','16',guests?1:0,{},.03,.04,-.22,{on:'cloth'});
    if(guests) {
      for (const a of [-1,1]) {
        const key=a<0?'left':'right';
        ct(key+'-chair','03',1,{},tableU+a*.39,tableV-1.00,-s*a*.11);
        for(const b of [-1,1]) {
          put(key+(b<0?'-near':'-far'),'15',1,{diameter:24},a*.43,b*.214,a*.13,{on:'cloth'});
        }
      }
    } else {
      if(!spinning)ct('seat','03',0,{},tableU+.36,tableV-.98,-.2);
      put('dish','15',0,{diameter:26},-.43,-.12,.22,{on:'cloth'});
      put('painted-plate','15',1,{diameter:23},.45,.14,.46,{on:'cloth'});
    }
  } else {
    put('work-jug','16',0,{},-.49,.16,.39,{on:'table'});
  }
  // The two shaded lamps have a suspension eye. Centre it on the second
  // transverse tie in the shell, even when the length of the barn changes.
  ct('lamp','17',guests?2:1,{shade:guests?39:34,lit:style},
    2*pitch,tableV,0,{ceiling:beam});

  // BK-021 and BK-023. Leave the peg rail over the bed unobstructed.
  ct('bed','05',guests?2:style?1:0,{width:spinning?.96:1.18,length:1.91},
    1.57,.85,-side);
  put('linen','06',guests || spinning?2:1,{},0,0,0,{on:'bed'});
  ct('bed-print','20',farm?1:0,{width:42,height:37},.555,face,0,{wall:1.40});
  if(spinning) {
    ct('cradle','07',1,{drop:1.5,rock:2},2*pitch,1.96,0,{ceiling:beam});
    ct('wheel','19',1,{},.55,2.06,1.39);
  }

  // The rear collar in Frička sits under the hood (BK-022). In Richvald
  // face the hearth into the room and aim the collar at the party wall.
  const ledge=!farm || guests;
  const oven=ct('oven','09',ledge?1:0,{depth:94,door:style?12:0},
    r-(farm?.742:1.12),farm?d/2-.37:.742,farm?-side:0);
  const ring=oven.userData.config.variant===1?.135:0;
  put('pot','11',farm?2:0,{diameter:21},ring,.065,0,{on:'oven',level:.8});
  ct('dish-rack','13',style?2:1,{width:1.27,diameter:22,space:27,samples:1},
    face,d/2-.05,side,{wall:1.30});
  if(farm) {
    ct('linen-chest','08',guests?2:1,{lid:0,drawer:0},r-1.21,.52);
    put('lamp-on-chest','17',0,{lit:0},.2,.04,.51,{on:'linen-chest'});
    put('small-jug','16',2,{},-.24,-.03,.75,{on:'linen-chest'});
    ct('range-print','20',1,{height:42,width:57},Math.max(4.02,r-1.18),face,0,{wall:1.36});
    ct('wall-plates','13',1,{width:1.25,samples:1},Math.max(3,r-2.67),face,0,{wall:1.24});
  } else {
    ct('water','12',0,{diameter:29,swing:45},r-.413,1.851,-.39);
  }
  ct('low-chest','08',1,{length:1.17},r-1.07,d-.455,PI);
  put('spare-plates','15',2,{},-.32,.03,.22,{on:'low-chest'});
  put('ewer','16',1,{height:31},.23,-.02,-.43,{on:'low-chest'});
  ct('hearth-print','20',1,{height:38,width:54},r-1.04,d-face,PI,{wall:1.28});

  // Hall cupboard and storage bins (BK-017, 027). Keep the narrower
  // doorway and the entire rear service passage in Frička free (013, 016).
  const storeWidth=p.hall-(farm?0:1.55);
  ct('grain-bin','08',0,{length:1.18,lid:style?35:8},r+.50,.945,side);
  ct('storage','08',1,{},r+storeWidth-.48,.738,-side);
  put('stored-pot','11',1,{diameter:24},.10,.02,-.23,{on:'storage'});
  ct('cupboard','14',0,{width:.98,door:0,drawer:0},r+.514,2.665,side);
  ct('hall-pail','12',farm?0:1,{},r+p.hall-.46,d-.467,.29);

  const destinations={living:spot(r-1.39,d/2+.965),pantry:spot(r+storeWidth/2,1.04)};
  if(!farm)destinations.rear=spot(r+p.hall-.775,.88);
  if(spinning) return {
    title:['Beside the cradle','Pri kolíske'],
    note:['The table has moved out to open the bench. Look past the wheel towards the bed and the suspended cradle.',
      'Stôl je odsunutý, aby sa dala rozložiť lavica. Za kolovrátkom vidno posteľ a zavesenú kolísku.'],
    eye:view(r-.74,1.46,d-1.46),target:view(1.84,1.03,1.24),fov:54,destinations
  };
  if(farm && !guests) return {
    title:['Water for the hearth','Voda k peci'],
    note:['A pail waits in the hall by the courtyard entrance. The bare table leaves room to work.',
      'Pri vstupe z dvora stojí v pitvore vedro. Na stole bez obrusu je miesto na prácu.'],
    eye:view(1.06,1.48,d-3.12),target:view(r*.69,1.04,1.18),fov:58,destinations
  };
  return {
    title:guests?['Four places at the table','Prestreté pre štyroch']:['The window corner','Kút pri oknách'],
    note:guests?['Two chairs face the window bench. Follow the path from the gate to see how reversing the yard changes the approach.',
      'Dve stoličky sú oproti lavici pri okne. Cestou od brány vidno, ako sa zmení prístup po obrátení dvora.']:
      ['The two benches meet under the windows. Compare the striped cloth, pictures and high row of plates with BK-020.',
      'Pod oknami sa stretávajú dve lavice. Pruhovaný obrus, obrazy a horný rad tanierov môžete porovnať so záberom BK-020.'],
    eye:guests?view(r-1.82,1.44,1.88):view(r-1.24,1.37,d-2.64),target:guests?view(1.42,1.21,d-1.07):view(1.28,1.13,d-1.75),fov:guests?53:51,destinations
  };
}
