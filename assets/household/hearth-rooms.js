// Both plans keep the fixed heat sources in the shell's reference frame.
// Surface settings are relative to their carrier, so they turn with the table.
const pi=Math.PI, turn=pi/2;

function placeSettings(put, style, length) {
  const place=length*.29;
  const on={on:'linen'};
  put('linen','04',style?2:1,{endDrop:16,drop:15},0,0,0,{on:'table'});
  put('first','15',1,{diameter:24},-place,-.17,.16,on);
  put('second','15',0,{diameter:22},place,-.17,-.1,on);
  put('third','15',style?1:0,{diameter:22},place,.18,-.23,on);
  put('pitcher','16',1,{height:29},-.02,-.16,-.5,on);
  put('lamp','17',0,{lit:0},-place,.17,.43,on);
  if(length>=1.35)put('fourth','15',2,{count:1},0,.18,0,on);
}

function podhradie(p,h,style,put) {
  const s=p.side?-1:1, front=p.span/2, back=-front;
  const w=p.room, pantry=w+p.kitchen, centre=w+p.kitchen/2;
  // Local distances run from the decorated gable to the farmyard.
  const X=u=>h.heat.axis[0]+s*(u-w);
  const near=(key,part,v,params,u,z,yaw=0,mount)=>put(key,part,v,params,X(u),z,s*yaw,mount);

  put('oven','09',2,{door:0},...h.placements['09']);
  const range=put('range','10',2,{door:0},...h.placements['10']).userData.config;
  const hob={on:'range',level:range.height/100};
  const plate=range.width*.00236, mid=-.36+range.depth/200;
  put('soup','11',1,{},-plate,mid,.16,hob);
  put('milk','11',style?2:0,{diameter:19},plate,mid,-.34,hob);

  // The front-room suite stays with the house in both versions.
  const length=w<4.5?1.1:w<5?1.25:1.45;
  const table=Math.min(1.57,w/2-length/2-.35);
  near('table','01',1,{length,drawer:0},table,front-1.43);
  near('settle','02',1,{length:length+.17},table,front-.54,pi);
  near('chair','03',1,{},table-length*.31,front-2.27,-.09);
  near('second-chair','03',2,{},table+length*.31,front-2.23,.18);
  placeSettings(put,style,length);
  near('bed','05',1,{width:.96},1.37,back+.87,turn);
  put('bedding','06',2,{pillows:3,loft:10},0,0,0,{on:'bed'});
  near('picture','20',2,{width:44,height:52},.105,0,turn,{wall:1.34});
  near('landscape','20',1,{width:63,height:36},.86,back+.105,0,{wall:1.55});
  near('portrait','20',0,{},.89,front-.105,pi,{wall:1.44});
  // Keep the chest lid free to lift, well clear of the hearth and door jamb.
  near('trousseau','08',2,{length:.84,lid:0,drawer:0},w-.45,back+2.42,-turn);

  const workLength=p.kitchen<3.85?1.1:1.3;
  near('worktable','01',0,{depth:.67,length:workLength},centre+.10,back+.67);
  put('serving','15',2,{},-.31,.07,-.23,{on:'worktable'});
  put('water','16',0,{},.02,-.11,.48,{on:'worktable'});
  put('cup','16',2,{diameter:13,height:17},.32,.09,-.21,{on:'worktable'});
  near('stool','03',0,{},centre+.23,back+1.43,pi+.15);
  near('pail','12',style?1:0,{},pantry-.45,front-.54,.25);
  if(style) {
    near('dresser','14',2,{width:1.32,door:0,drawer:0},pantry-.44,back+.98,-turn);
    // The exposed tie beams in homes.roof run across the whole span.
    const run=pantry+p.pantry+p.stable;
    const bay=run/Math.ceil(run/.87), beam=Math.round(centre/bay)*bay;
    near('bulb','18',2,{drop:80,lit:0},beam,back+1.81,0,{ceiling:3.155-.148});
  } else {
    near('rack','13',2,{width:1.27,samples:1},pantry-.105,back+1,-turn,{wall:1.15});
    near('grain','08',0,{lid:24,length:1.07},pantry-.51,back+1.04,-turn);
  }
  // Pantry bins at opposite ends leave the cross passage open.
  const store=pantry+p.pantry/2;
  near('flour','08',0,{lid:37,length:1.24},store,back+.58);
  near('pantry-bench','02',0,{length:1.25},store,front-.43,pi);
  put('crock','11',0,{},-.31,0,-.54,{on:'pantry-bench'});
  put('ewer','16',1,{},.17,0,.2,{on:'pantry-bench'});
  near('basin','12',2,{},store,front-1.12);
  const destinations={best:[X(w-.83),front-1],kitchen:[X(centre),.47],pantry:[X(store),.12]};
  return {
    title:style?['New light in the kitchen','Nové svetlo v kuchyni']:['The best room set for guests','Parádna izba pre hostí'],
    note:style?
      ['The old lamp stays on the table. The dresser and ceiling light suggest a later refit. Local electricity service is unconfirmed.',
        'Stará lampa ostala na stole. Kredenc a závesné svietidlo naznačujú neskoršiu úpravu. Elektrická prípojka v dome nie je doložená.']:
      ['The kitchen range shares a wall connection with the oven in the best room. The table stands between the windows.',
        'Kuchynský sporák je cez stenu spojený s pecou v parádnej izbe. Stôl stojí medzi oknami.'],
    eye:style?[X(centre-.15),h.floor+1.48,front-.62]:[X(w-.52),h.floor+1.37,Math.max(.38,back+3.2)],
    target:style?[X(centre-.08),h.floor+.98,back+1.1]:[X(.64),h.floor+.93,.11],
    fov:style?52:53,destinations
  };
}

function stebnik(p,h,style,put) {
  const front=p.span/2, back=-front, left=h.placements['01'][0]-1.65;
  const hall=left+p.room, second=hall+p.hall, barn=second+p.small;
  // The two masonry stoves and both flues are permanent components of H6.
  const table=left+1.48;
  // Reserve the full slide travel at the deeper four-legged table.
  const tableZ=front-(style?1.45:1.56);
  put('table','01',style?0:2,{length:1.5,depth:.82,drawer:0},table,tableZ);
  put('settle','02',2,{length:1.89,extension:0},table,front-.52,pi);
  put('chair','03',1,{},table-.44,tableZ-.87,.11);
  put('second-chair','03',0,{},table+.42,tableZ-.89,-.19);
  placeSettings(put,style,1.5);
  put('picture','20',style?2:0,{width:43,height:51},left+.092,0,turn,{wall:1.28});
  put('bed','05',style?1:2,{width:1.15},left+1.31,back+.83,turn);
  put('bedding','06',style?2:1,{pillows:3},0,0,0,{on:'bed'});
  put('landscape','20',1,{width:63,height:35},left+1.03,back+.092,0,{wall:1.59});
  put('portrait','20',0,{},left+1.67,back+.092,0,{wall:1.54});
  const chest=left+2.88;
  put('chest','08',2,{length:.79,lid:0,drawer:0},chest,back+.5);
  put('rack','13',1,{width:1.13,samples:1},chest,back+.092,0,{wall:1.29});
  if(style) {
    put('wheel','19',1,{},left+.61,back+2.04,turn);
  } else {
    put('cradle','07',2,{rock:-3},left+1.59,back+1.99,-.07);
  }
  put('dresser','14',style?1:0,{width:1.02,drawer:0,door:0},hall-.43,front-.78,-turn);

  // Work and storage share the earthen hall. Keep both routes to the stable side clear.
  put('flour','08',0,{length:1.11,lid:style?0:42},hall+.84,back+.57);
  put('worktable','01',0,{},second-.84,back+.65);
  put('pot','11',0,{},-.27,.05,-.32,{on:'worktable'});
  put('jug','16',1,{},.22,-.1,.55,{on:'worktable'});
  put('pail','12',0,{},hall+.53,back+1.43,-.27);
  put('basin','12',2,{},hall+1.1,back+1.39,.12);
  put('shelf','13',0,{samples:1},second-.84,back+.092,0,{wall:1.38});

  // A self-contained second room for the older generation, with its own small table.
  const small=second+p.small/2;
  put('small-bed','05',style?1:0,{width:.86,length:1.82},barn-.73,back+1.19);
  put('small-quilt','06',style?1:0,{pillows:2},0,0,0,{on:'small-bed'});
  put('small-picture','20',2,{width:38,height:42},barn-.73,back+.092,0,{wall:1.43});
  put('small-table','01',0,{length:1.05,depth:.68},small,front-.65);
  put('small-chair','03',0,{},small-.14,front-1.43,pi+.16);
  put('small-plate','15',1,{diameter:25},-.24,.07,.31,{on:'small-table'});
  put('small-jug','16',0,{},.03,-.12,-.26,{on:'small-table'});
  put('small-lamp','17',0,{lit:0},.32,.08,-.34,{on:'small-table'});
  put('small-chest','08',1,{length:.81,lid:0},barn-.42,.39,-turn);
  put('small-rack','13',1,{width:.95},barn-.092,.39,-turn,{wall:1.31});
  return {
    title:style?['A room of their own','Vlastný výmenok']:['The cradle by the bed','Kolíska pri posteli'],
    note:style?
      ['A spinning wheel stands in the main room. The smaller room has a separate bed and table beside the tiled stove. The family arrangement is inferred.',
        'V chyži je kolovrat. Vo výmenku pri kachľovej peci je vlastná posteľ a stôl. Usporiadanie domácnosti je predpokladané.']:
      ['A rocking cradle sits within reach of the bed. Water and grain stay in the hall. The furnishings are a proposed arrangement.',
        'Hojdacia kolíska je na dosah z postele. Voda a obilie sú v sieni. Zariadenie je návrhom.'],
    eye:style?[barn-.55,h.floor+1.41,front-.64]:[hall-.55,h.floor+1.36,.52],
    target:style?[small+.09,h.floor+1.02,back+1.51]:[left+1.32,h.floor+.88,-.36],
    fov:style?50:56,
    destinations:{living:[hall-1.22,.86],hall:[(hall+second)/2,.86],small:[second+.82,.86]}
  };
}

export function layout(id,p,h,style,put) {
  if(id==='H3')return podhradie(p,h,style,put);
  if(id==='H6')return stebnik(p,h,style,put);
  throw RangeError('Unsupported house '+id);
}
