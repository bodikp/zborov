import {species} from './assets/vegetation/catalog.js';

export const slovak = {
  Unspecified:'Neurčené', Activities:'Činnosti', Animals:'Zvieratá', Buildings:'Budovy', Components:'Stavebné prvky',
  Infrastructure:'Infraštruktúra', Landmarks:'Pamiatky', Materials:'Materiály', Objects:'Predmety',
  People:'Ľudia', Vegetation:'Vegetácia', Vehicles:'Vozidlá', Examples:'Príklady', Slovakia:'Slovensko',
  'Bardejov district':'Okres Bardejov', shared:'spoločné', undated:'bez dátumu', base:'základ',
  'Pecking grain':'Zobanie zrna', 'Raking hay':'Hrabanie sena', 'Table conversation':'Rozhovor pri stole',
  'Bay horse':'Hnedák', Beagle:'Bígl', 'Dairy cow':'Dojnica', Hens:'Sliepky',
  'Building parts':'Stavebné prvky',
  'Bridge spans':'Mosty', Gateway:'Brána', 'St Elisabeth':'Dóm sv. Alžbety',
  'Kamenec footbridge':'Lávka cez Kamenec', 'Rákóczi manor':'Rákociho kaštieľ',
  'Šerédy manor':'Šerédyho kaštieľ', 'St Anne’s Chapel':'Kaplnka sv. Anny',
  'St John of Nepomuk':'Sv. Ján Nepomucký', 'St Margaret':'Kostol sv. Margity',
  'St Sophia':'Kostol sv. Žofie', 'Timber belfry':'Drevená zvonica',
  'Residential finishes':'Povrchy domov', 'Civic finishes':'Mestské povrchy',
  'Household surfaces':'Materiály domácnosti', 'Surface tiles':'Povrchy',
  'Architectural finishes':'Architektonické povrchy', 'Household objects':'Predmety domácnosti',
  Adults:'Dospelí', Child:'Dieťa', Man:'Muž', Woman:'Žena',
  'Garden planting':'Záhradná výsadba', 'Ground cover':'Pôdny kryt',
  ...Object.fromEntries(Object.values(species).map(s => [s.en,s.sk])),
};
