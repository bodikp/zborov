import {letters} from './metal-letters.js';
// Rákóczi memorial on the return beside the north entrance. MP-180
// node 11553587057 fixes the position. KE-WM-53024365 and 80649081
// show the cast portrait above lettering and a wreath at the grille.
import {moulding} from './gothic.js';
import {garland} from '../vegetation/garland.js';

export function memorial(f,u){
  const bronze='castBronze';
  const patina=0xb1e6d9,highlight=0xffebcc,shadow=0x648881;
  f.box(bronze,shadow,0,2.122,.066,.817,.911,.147);
  f.box(bronze,patina,0,2.127,.144,.779,.877,.044);
  // Elliptic sections of shallow relief, truncated at the ground.
  function cast(cx,cy,d,rx,ry,depth,c){
    const p=(a,b)=>[cx+rx*Math.sin(a)*Math.cos(b),cy+ry*Math.sin(a)*Math.sin(b),d+depth*Math.cos(a)];
    for(let i=0;i<5;i++)for(let j=0;j<16;j++){
      const a=i*Math.PI/10,b=j*Math.PI/8,A=a+Math.PI/10,B=b+Math.PI/8;
      f.quad(bronze,c,p(A,b),p(A,B),p(a,B),p(a,b));
    }
  }
  cast(0,1.845,.158,.358,.163,.09,patina);
  cast(.015,1.964,.16,.125,.163,.089,highlight);
  for(const s of [-1,1]){
    for(let j=0;j<4;j++)cast(s*(.143+.019*j),2.258-.078*j,.169,.069,.115,.055,shadow);
    moulding(f,bronze,highlight,t=>[s*(.338-.301*t),1.826+.156*t],.221,.022,9);
  }
  cast(0,2.174,.175,.147,.216,.109,highlight);
  cast(0,2.402,.174,.205,.133,.102,patina);
  f.box(bronze,shadow,0,2.327,.24,.421,.051,.109);
  cast(0,2.167,.269,.033,.082,.048,highlight);
  cast(0,2.008,.228,.079,.064,.058,shadow);
  cast(0,2.047,.271,.047,.013,.009,highlight);
  for(let j=-3;j<=3;j++)cast(.017*j,2.001,.275,.008,.045-.006*Math.abs(j),.009,patina);
  for(const s of [-1,1]){
    cast(.061*s,2.213,.268,.036,.014,.012,patina);
    cast(.057*s,2.211,.28,.009,.011,.006,shadow);
    cast(.085*s,2.151,.246,.047,.044,.023,highlight);
    for(let j=0;j<5;j++)moulding(f,bronze,patina,t=>[s*(.144+j*.011+.012*Math.sin(9*t)),2.31-.285*t],.215,.008,16);
    moulding(f,bronze,highlight,t=>[s*(.018+.096*t),2.244-.024*t],.275,.013,7);
    moulding(f,bronze,shadow,t=>[s*.134*t,2.101-.041*Math.sin(2.63*t)],.279,.019,10);
  }
  // Feather and the diagonal chain across the mantle.
  for(let i=0;i<15;i++){
    const t=i/14;
    cast(-.081-.166*t,2.438+.076*t+.044*Math.sin(4*t),.252,.028,.031,.022,patina);
    f.ring(bronze,highlight,-.162+.021*i,1.825+.016*i,.266,.019,.008);
  }
  // KE-WM-43629211. Keep the line breaks and the V forms as cast.
  function line(str,left,right,baseline,h=.061){
    const step=(right-left)/str.length;
    for(let i=0;i<str.length;i++){
      if(str[i]===' ')continue;
      for(const path of letters[str[i]]){
        const pt=j=>[left+(i+.12+.76*path[j])*step,baseline+h*path[j+1]];
        for(let k=2;k<path.length;k+=2){
          f.strip(bronze,shadow,pt(k-2),pt(k),.017,.153*h);
          f.strip(bronze,patina,pt(k-2),pt(k),.019,.096*h);
        }
      }
    }
  }
  [
    'IN SEPVLCRO HVIVS AVITAE ECCLESIAE',
    'REQVIESCVNT IN DOMINO OSSA PRINCIPIS',
    'FRANCISCI RAKOCZI II',
    'MATRIS EIVS HEL. ZRINIAE ET FILII IOSEPHI',
    'NECNON TRIVM FIDELIVM SOCIORVM',
    'QVOS OMNES INFAVSTA SORTE PER DVO SAE-',
    'CVLA PATRIA EXTORRES GRATA POSTERITAS'
  ].forEach((s,i)=>line(s,-2.388,-.469,[2.42,2.337,2.197,2.101,2.018,1.935,1.852][i],i===2?.102:.061));
  [
    'EX TERRA DIVTVR-','NI EXILII DEVOTE','RETVLIT ET DIE','29. MENS. OCTOB-',
    'RIS ANNI 1906.','IN HOC LOCO SAC-','RATO. HONESTISSI-','MO CVM EXEQVIA-',
    'RVM CVLTV AD RE-','QVIEM TRANQVIL-','LAM PIE AC DIGNE','DENVO COLOCAVIT.'
  ].forEach((s,i)=>line(s,-2.388,-1.925,1.76-i*.087));
  [
    'SISTE VIATOR!','HONORA TANTORVM','HEROVM MAGNA ME-','RITA ET PRAECLARAM',
    'MEMORIAM','','MONVMENTVM HOC','POSVIT SENATVS','POPVLVSQVE HVIVS',
    'CIVITATIS ANNO DOMINI','1938.'
  ].forEach((s,i)=>{
    const w=Math.min(.737,.048*s.length);
    line(s,-w/2,w/2,1.528-i*.066,.05);
  });

  // The shield and scrollwork are schematic at this resolution.
  cast(u,2.677,.014,.099,.127,.044,patina);
  f.ring(bronze,highlight,u,2.637,.061,.031,.009);
  for(const s of [-1,1])for(let j=0;j<4;j++){
    moulding(f,bronze,patina,t=>[u+s*(.054+.131*t+.022*Math.sin(7*t)),
      2.654+j*.038+.076*t+.026*Math.sin(5*t)],.047,.016,16);
  }
  // Continuous splayed stone returns down to a square mesh in shadow.
  const profile=[[.553,.71,.007],[.502,.659,.007],[.46,.617,-.07],
    [.411,.568,-.07],[.36,.517,-.153],[.304,.461,-.153],[.266,.423,-.242]];
  for(let i=1;i<profile.length;i++){
    const rim=([w,h,d])=>[[-w,-h],[w,-h],[w,h],[-w,h]].map(([a,b])=>[u+a,1.15+b,d]);
    const a=rim(profile[i-1]),b=rim(profile[i]);
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      f.quad('bandStone',i%2?0xe5dbcb:0xb6aa93,a[j],a[k],b[k],b[j]);
    }
  }
  f.pane('metal',0x191816,u,1.15,-.263,.55,.868);
  for(let i=-13;i<=13;i++){
    if(Math.abs(i)<=8)f.box('metal',0x938f81,u+i*.032,1.15,-.238,.007,.851,.013);
    f.box('metal',0x938f81,u,1.15+i*.032,-.23,.541,.007,.014);
  }
  for(const [y,r] of [[1.374,.091],[1.11,.124]]){
    const length=2*Math.PI*r;
    const scale=.16;
    const spray={quad:(m,c,...args)=>{
      const point=([a,b,d])=>[u+scale*a,y+scale*b,-.13+scale*d];
      f.quad(m,c,...args.slice(0,4).map(point),args[4]);
    }};
    garland(spray,t=>[r*Math.cos(t*scale/r)/scale,r*Math.sin(t*scale/r)/scale,0],
      length/scale,Math.round(1000*y));
    for(let i=0;i<36;i++){
      const point=(j,s)=>[u+(r+s*.024)*Math.cos(j*Math.PI/18),y+(r+s*.024)*Math.sin(j*Math.PI/18),-.085];
      f.quad('leaf',[0xbe3637,0xf8ecda,0x327660][i%3],
        point(i,-1),point(i+1,1),point(i+2,1),point(i+1,-1));
    }
  }
}
