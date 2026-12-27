// Regional analogues stay outside Zborov's street sample and all period assignments.
import assert from 'node:assert/strict';
import {validateImages} from '../../../../tools/image-records.mjs';
import {imageBatches} from '../../../../research/collections.mjs';
import sets from '../../../../evidence/collections/bardejov-district/sets.json' with {type:'json'};

export function districtPhotos() {
  const streets = imageBatches('bardejov-district').flatMap(b=>b.rows);
  const ids = validateImages(streets.map(({village, use, ...source}) => source));
  const rows = streets.map(({village, use, ...source}) => {
    const {id, tags, notes, date, credit, license, imageUrl, thumbnailUrl} = source;
    assert.match(id, /^BJ-(?:FM|WM|PX)-[a-z0-9]+$/);
    assert.ok(village && tags?.length && notes && date && credit && license && imageUrl && thumbnailUrl, id);
    assert.ok(['Form','Detail','Setting'].includes(use), id);
    return {...source, collection:village, review:{use, note:notes, periods:[]}};
  });
  assert.equal(new Set(sets.map(s=>s.name)).size, sets.length);
  for (const set of sets) {
    assert.ok(set.name && set.note && set.ids.length > 1);
    assert.equal(new Set(set.ids).size, set.ids.length, set.name);
    for (const id of set.ids) assert.equal(ids.get(id)?.id, id, set.name+' · '+id);
  }
  return {rows, sets};
}
