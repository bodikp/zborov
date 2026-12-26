import * as T from 'three';
import {construction,toolsFor} from '../architecture/batch.js';
// These study cameras are local hypotheses. Only surveyed and fitted views
// belong in landmark-views.json. Keep source pixels on the publishers' sites.
import {estate} from '../architecture/rakoczi.js';
import {wayside} from '../architecture/wayside.js';
const municipal=(id,v)=>'https://www.zborov.sk/evt_image.php?img='+id+'&v='+v;
const paper='https://www.epa.hu/05100/05193/00009/pdf/EPA05193_tortenelem_es_muzeologia_2020-2021_1-2_055-140.pdf';
export const studies=[{
  ...estate,
  note:'Before the 1914 fire. The two-storey range connects the residence to St Sophia. Roof colours, lengths and the unseen elevations are estimates. This study uses a local frame and leaves the 1955 and 2026 village unchanged.',
  origin:'An intact residence is documented by 1906 and 1912 photographs. Ruined walls are still visible in 1944. The height of any surviving walls in 1955 is unknown.',
  overview:[[10,28,82],[-16,7,-10],37],
  views:[
    {id:'RK-01',title:'1912 · Garden pavilion',eye:[-11.12,1.68,41.3],target:[5.8,7.5,6.1],fov:38,aspect:1.3901,
      photo:'https://www.staremapy.sk/images/1428.jpg',source:'https://fortepan.hu/hu/photos/?id=86565',
      credit:'Fortepan 86565 · Magyar Földrajzi Múzeum / Erdélyi Mór cége',check:'Compare the roof breaks, four windows on the end wall, round pavilion and balustrade. Check the arch on the left.'},
    {id:'R04',title:'1906 · Courtyard',eye:[-6,1.6,21.5],target:[-18.92,11.63,-11.7],fov:43.3,aspect:1.415929,
      photo:municipal(8897,1779294159),credit:'Obec Zborov',check:'Compare the tower caps and connecting range. The tree obscures the junction. Ground and trees are outside this study.'},
    {id:'K25',title:'c. 1911 · Terrace',eye:[61.1,1.57,-67.42],target:[2.32,9.82,-10.1],fov:27.9,aspect:1.540625,
      source:'https://kepeslapok.adatbank.sk/foto/zboro-25/',credit:'Szlovákiai Magyar Adatbank · K25',check:'Open the postcard to check the terrace and two church towers. Gyulai fig. 27 reproduces the same composition. Count these together.'}
  ],
  links:[['1911 postcard · fig. 27',paper+'#page=47'],['1875 church plan · fig. 29',paper+'#page=53'],['Courtyard postcard · K22','https://kepeslapok.adatbank.sk/foto/zboro-22/'],['1944 ruins · R13',municipal(8906,1779294172)],['1960 construction · R14',municipal(8908,1779294174)]]
},{
  ...wayside[0],
  note:'The entrance to the German military cemetery on Duklianska. The flared shingle skirts, leaning supports and open upper stage follow photographs. Post spacing and hidden joinery remain estimates.',
  origin:'The present cemetery was consecrated in 1992. The study isolates the entrance structure. The visitor scene also contains the memorial landscape.',
  overview:[[6,2.2,10],[0,3.1,0],39],
  views:[
    {id:'G05',title:'Entrance · Front',eye:[-5.966,1.448,22.249],target:[2.835,3.435,1.221],fov:21.7,aspect:4/3,
      photo:municipal(8972,1779429741),credit:'Obec Zborov',check:'Check the eave widths, gaps between the posts and distance to the finial. The field behind is outside this isolated view.'},
    {id:'BEL-01',title:'2012 · Roadside',eye:[0.852, 1.615, 17.37],target:[1.575, 3.412, 0.984],fov:39.949,aspect:960/507,
      photo:'https://upload.wikimedia.org/wikipedia/commons/7/7f/Military_cemetery_1939-45%2C_Zborov%2C_Slovakia-5560.jpg',
      source:'https://commons.wikimedia.org/wiki/File:Military_cemetery_1939-45,_Zborov,_Slovakia-5560.jpg',
      credit:'Raimond Spekking · Wikimedia Commons',check:'Photo metadata gives 49.369195° N, 21.314340° E and a 96.73° bearing. Use the open bays to check orientation.'},
    {id:'BEL-02',title:'2011 · Oblique check',eye:[-4,1.42,5.9],target:[-2.38,2.86,0],fov:60,aspect:4/3,
      photo:'https://upload.wikimedia.org/wikipedia/commons/d/d7/Zborov11Slovakia4.JPG',source:'https://commons.wikimedia.org/wiki/File:Zborov11Slovakia4.JPG',
      credit:'Jozef Kotulič · Wikimedia Commons',check:'Independent side view. Check the underside of the lower roof and the open upper stage. Ignore the deep tree shadow.'}
  ],
  links:[['Field and high cross · G04',municipal(8971,1779429740)],['Entrance path · 2016',municipal(6629,1746132135)],['Commons gallery','https://commons.wikimedia.org/wiki/Category:Military_cemetery_World_War_II,_Zborov']]
},{
  ...wayside[1],
  note:'The statue of St John stands by the Kamenec crossing at Hlavná. The small figure indicates the silhouette only. Its detail, the canopy materials and orientation need close photographs.',
  origin:'The municipal plan dates the statue to 1816. It does not establish the age of the protective enclosure. The position follows the mapped monument on the bank.',
  overview:[[4,2,6],[0,1.85,0],36],
  views:[
    {id:'SJ-01',title:'2017 · Bridge detail',eye:[9.5,1.74,32],target:[0,1.83,0],fov:7.2,aspect:98/144,crop:[553,285,98,144,920,690],
      photo:municipal(6352,1746132134),credit:'Obec Zborov · detail of the flood photograph',check:'Compare the stepped base, enclosure and small gable. The high red roof belongs to the house beyond. Ignore the flood level.'}
  ],
  links:[['Municipal plan · p. 17','https://www.zborov.sk/e_download.php?file=/data/editor/129sk_29.pdf&original=ZP_%C3%9APN_ZBOROV_C_I.pdf#page=17'],['Mapped position','https://www.openstreetmap.org/node/2823268157'],['Full bridge photograph',municipal(6352,1746132134)]]
}];


export function buildStudy(current,materials,cpu=false){
  const {id,year}=current;
  const batch=construction(),{quad,box}=toolsFor(batch,(...p)=>p);
  const exposure=current.build(batch);
  const big=year===1910;
  if(big){
    // Ramp the terrace down to the grade beyond the garden. Keep the
    // gate passage level. The postcard supports the step, not a contour map.
    const xs=[-140,0,17,21,25,140],zs=[-140,-28,-22,-6,16,140];
    const pt=(x,z)=>[x,-.01-1.12*Math.min(1,Math.max(0,x/17))*Math.min(1,Math.max(0,(-z-6)/16)),z];
    for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
      const x=xs[i],z=zs[j],a=xs[i-1],b=zs[j-1];
      quad('courtyard',0xb9ab91,pt(a,z),pt(x,z),pt(x,b),pt(a,b));
    }
  }else box('turf',0x819452,0,-.09,0,280,.16,280);
  const coat={origin:[0,0,0],grain:big?.94:1.05,roll:.008,splash:big?.26:.36,...exposure};
  const object=batch.finish(new T.Group(),materials,{label:id,coat});
  object.name=id;
  if(cpu)for(const mesh of object.children){
    const g=mesh.geometry;
    g.setAttribute('color',new T.Float32BufferAttribute(Float32Array.from(g.attributes.color.array,c=>c/255),3));
  }
  return object;
}
