import {studies,examples} from '../../assets/scenes/property-studies.js';
import {plans} from '../../assets/architecture/residential.js';
import {survey} from '../template-survey.mjs';

// Each comparison names a feature, never an identity or an inferred parcel.
const notes={
  property:['BJ-FM-523014 BJ-WM-170563189 BJ-WM-16899634',
    'Follow the clipped roof, window returns and capped piers down to the separate pedestrian opening.',
    'The openings, garden and facade combine several examples. No parcel is identified.'],
  track:['BJ-FM-523014 BJ-WM-16899638',
    'Two slab tracks continue through the timber gate to the garage. The centre strip stays grass.',
    'The photograph suggests wheel spacing and a mailbox. Gate width and hardware are estimates.'],
  landing:['BJ-WM-172539927 G7-01-3',
    'The landing turns towards the pedestrian gate. The stair and the handrail share a run.',
    'The wall brackets are an option. The SNP porch has a deeper, decorated timber enclosure.'],
  plot:['BJ-WM-170563153 BJ-FM-523014',
    'Trace both routes from above. The planting, fence panels and verge stop at the openings.',
    'The plan tests clearances. It has no measured boundary or known outbuilding position.'],
  longHouse:['BJ-WM-172386346 BJ-WM-173517296 G7-01',
    'The long roof and exposed gutter run parallel to the gate. A mesh boundary reveals the low planting.',
    'The two dormers are independent of the wall finish. The SNP corner has a different fence.'],
  barn:['BJ-WM-41338149 BJ-FM-24085',
    'The low roof covers a wide pair of timber doors. Compare the gable boarding, vents and hinge straps.',
    'The photographed shed has horizontal lower courses. Cladding here stays upright and the yard use is inferred.'],
  hipRoof:['BJ-WM-61843221 BJ-WM-173535271 BJ-WM-170563153',
    'A hipped roof spans a full upper floor. Inspect the balcony above the fence and the shorter return of the hip.',
    'The balcony and roof are separate precedents. The material under the tile surface is unknown.'],
  crossRoof:['BJ-WM-172539927 BJ-WM-41340955 BJ-WM-16878538',
    'A shallow wing changes the roof outline and shelters one side of the entrance.',
    'The projection depth and flashing at the valley remain estimates. The sheltered stair in Koprivnica has a different position.'],
  culvert:['BJ-WM-170563172 BJ-FM-738364',
    'The drainage channel continues beneath each approach. Look for the pipe mouth below the driveway.',
    'The inlet profile and channel depth are approximate. Water flow is outside the study.'],
  sideGarage:['G7-01-2 G7-01-3 BJ-FM-523032',
    'The garage joins a blind end wall. Compare the edge of the paved court, downpipe and recessed door with SNP.',
    'SNP has a much wider continuous court and a covered passage. This study keeps a separate front entrance.'],
  garagePair:['BJ-FM-24085 BJ-WM-170563153',
    'Two service bays share a paved turning apron. Check how the brickwork meets the door surrounds.',
    'A car-sized rectangle fits both paved approaches. Steering and gate movement are untested. The double bay is inferred.'],
  upperEnd:['BJ-WM-41340950 BJ-FM-738038 BJ-WM-16868287',
    'The same street gable supports a full upper storey, paired loft windows and a dark boarded triangle.',
    'Separate photographs support the boarding and the second floor. Neither establishes the rear elevation.']
};

export function propertyStudies(){
  const {development}=survey(),byId=new Map(development.map(r=>[r.id,r]));
  const propertyExamples={};
  const properties=Object.entries(studies).map(([id,{label,site}])=>{
    const [refs,seen,limits]=notes[id],exampleIds=refs.split(' ');
    for(const key of exampleIds.filter(k=>k.startsWith('BJ-'))){
      const {title,notes:note,source,date,credit,license,thumbnailUrl}=byId.get(key);
      propertyExamples[key]={title,note,source,date,credit,license,thumbnailUrl};
    }
    const p=examples[site],plan=plans[p.family],aux=plans[p.service||'garage'];
    const inputs=plan.name+' · '+plan.width+' × '+plan.depth+' m · '+aux.name;
    return {id,name:label,kind:'Property',seen,limits,exampleIds,inputs};
  });
  return {properties,propertyExamples};
}
