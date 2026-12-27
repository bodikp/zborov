// Regional examples are deliberately separate from the local survey counts.
import {familyViews} from '../../assets/scenes/house-row.js';
import {familyById} from '../../assets/architecture/catalog.js';
import {districtPhotos} from '../../places/sk/districts/bardejov/inventory.mjs';

const notes={
  end:['BJ-WM-170563186 BJ-FM-191734',
    'The short hip leaves room for one upright loft window. Follow the sheet joints down the slope to the gutter.',
    'The pitch, eave depth and width of the side passage are estimates.'],
  front:['BJ-WM-41340949 BJ-WM-170563186',
    'One loft light above two windows. Look at how much wall separates the frames, then compare the raised pair.',
    'A hedge hides part of the left sill. Neither the paint nor a precise window spacing is documented.'],
  return:['BJ-WM-69392685 BJ-FM-191734',
    'Follow the path from the gate to the steps. The door, apron and walk use one entrance position.',
    'The photographs show the street. This side door and the entire rear elevation are illustrative.'],
  eave:['BJ-WM-170563186 BJ-WM-170563189',
    'Look for the recessed sash, the lip below the sill and the change in direction between the gutter and the downpipe.',
    'A close side view would help establish the profile of the gutter and the depth of the window.'],
  ridge:['BJ-WM-172386325 BJ-WM-170563186',
    'Sheet joints run up the slope. The short hip trims their ends. Adjacent panels age differently.',
    'The seam spacing, flashing and chimney position are estimates. The roof lacks transverse joints and local repairs.'],
  row:['BJ-FM-191734 BJ-WM-69392685 BJ-WM-41340950 BJ-WM-41320710',
    'Five houses share one template. From the boarded gable at the near end, follow the changes in roof tips, window spacing and height.',
    'This street combines observations from several villages. The order, intervals and gardens are invented.'],
  reverse:['BJ-FM-738038 BJ-WM-41340949',
    'From the opposite end, the full second storey sits below a smaller guarded opening. Compare its height with the single-storey neighbours.',
    'The small guard cannot stand in for a projecting balcony. Repeated finishes remain too regular.'],
  pair:['BJ-WM-170563189 BJ-WM-41340949',
    'A raised base, close windows with transoms and two vents change the proportions without changing the plan.',
    'The decorated niche, damaged plaster and painted bands in Dubinné remain specific to the photographed house.'],
  lights:['BJ-WM-16868215 BJ-WM-172386325',
    'The gable has a contrasting plaster finish and two narrow loft lights. Compare it with the single light in the middle of the row.',
    'The spacing and roof covering are design choices. The two balconies visible next door in Raslavice belong to a different house.']
};

export function gableStudy(){
  const sources=familyById.get('g24-end').sources.filter(k=>k.startsWith('BJ-'));
  const photos=districtPhotos().rows.filter(r=>sources.includes(r.id));
  const familyExamples=Object.fromEntries(photos.map(({id,title,notes,source,date,credit,license,thumbnailUrl})=>
    [id,{title,note:notes,source,date,credit,license,thumbnailUrl}]));
  const family=Object.entries(familyViews).map(([id,{label,site}])=>{
    const [refs,seen,limits]=notes[id];
    const exampleIds=refs.split(' ');
    for(const key of exampleIds)if(!familyExamples[key])throw Error('Missing district precedent '+key);
    return {id,name:label,kind:'House',seen,limits,exampleIds,
      inputs:site==='row'?'Five illustrative plots · one street-gable template':'One detached study · 8 × 13 m'};
  });
  return {family,familyExamples};
}
