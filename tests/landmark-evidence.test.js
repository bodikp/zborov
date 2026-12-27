import test from 'node:test';
import assert from 'node:assert/strict';
import {checkEvidence, checkVersion, inventory} from '../tools/landmark-evidence.mjs';

test('research and town inventories agree for every landmark period', () => {
  const summaries = checkEvidence();
  for (const version of ['ke-elisabeth/1910', 'ke-elisabeth/2026', 'sophia/1910', 'sophia/1955', 'sophia/2026', 'manor/1955', 'manor/2026', 'margaret/1955', 'margaret/2026', 'chapel/1955', 'chapel/2026', 'rakoczi/1910', 'belfry/2026', 'nepomuk/2026']) {
    const [site, state] = version.split('/');
    assert(summaries.some(s => s.startsWith(site + '/' + state + '/brief.md ')), version);
  }
});

test('refresh preserves observations, and a new unplaced record still needs an inventory entry', () => {
  const url = 'https://example.org/plate';
  const sources = new Map([['A', {type:'image', date:'Undated', links:[{url}]}]]);
  const views = new Map([['A', {id:'A', site:'example', photo:url, pose:null}]]);
  const render = (text, write) => inventory(text, 'example', sources, views, write).text;
  const result = render('| A | Visible wall |', true);
  assert.equal(result, '| [A](https://example.org/plate) | Undated | Unplaced | Visible wall |');
  assert.equal(render(result, false), result);
  assert.throws(() => render('', true), /Missing Photo Lab record A/);
  assert.throws(() => render(result + '\n' + result), /Duplicate A/);
  assert.throws(() => render(result.replace('Undated', '1955')), /Refresh A/);
  assert.throws(() => render('| X | Unknown source |', true), /Unknown research ID/);
});

const records = new Map([
  ['R36', {camera:'Fitted', type:'image'}],
  ['LM-176', {camera:'—', type:'video'}],
]);
const text = [
  '## Source selection',
  '| R36 | Partial | North cap | Ignore scaffolding |',
  '| LM-176 | Pending | Concert | Inspect frames first |',
  '## Decisions',
  '| Cap | R36 | Keep flare | Visible profile | Check rear corner |',
  '## Review',
  'Study only.',
].join('\n');
const check = (study, path = 'sophia/2026/brief.md', data = records) => {
  const selection = study.split('## Decisions')[0].split('\n').filter(s=>s.startsWith('|')).map(line=>{
    const [,id,role,notes,limits] = line.split('|').map(s=>s.trim());
    const partial = role==='Partial';
    return {id,use:partial?'compare':role.toLowerCase(),notes,limits,partial,camera:id};
  });
  return checkVersion(study, path, data, selection);
};

test('skipped sources, conflicting evidence and unjustified decisions fail closed', () => {
  assert.equal(check(text), 1);
  assert.equal(check(text.replace('Pending','Independent-check')), 1);
  assert.throws(() => check(text.replace('| LM-176 | Pending','| R36 | Independent-check')), /Conflicting uses/);
  assert.throws(() => check(text.replace(/\| LM-176 .*?\n/, '')), /Unclassified sources LM-176/);
  assert.throws(() => check(text.replace('LM-176', 'A80')), /Missing inventory entry/);
  assert.throws(() => check(text.replace('LM-176', 'R36')), /Conflicting uses/);
  for (const role of ['Context', 'Exclude', 'Pending', 'Independent-check']) {
    assert.throws(() => check(text.replace('Partial', role)), /Decision lacks selected evidence/);
  }
  assert.throws(() => check(text.split('## Review')[0]), /Missing review/);
});

test('a camera fit cannot override a scaffold, a missing pose or a different period', () => {
  assert.throws(() => check(text.replace('Ignore scaffolding', 'Looks good')), /Specify what to ignore/);
  assert.throws(() => check(text, 'sophia/1955/brief.md'), /No fitted camera/);
  for (const camera of ['Estimated', 'Unplaced', '—']) {
    const data = new Map(records).set('R36', {type:'image', camera});
    assert.throws(() => check(text.replace('Partial', 'Compare'), undefined, data), /No fitted camera/);
  }
});

test('supporting video evidence needs a positive time range', () => {
  const video = text.replace('Pending', 'Support');
  for (const range of ['Whole video', '00:01:05–00:01:04', '00:00:00–00:01:65']) {
    assert.throws(() => check(video.replace('Concert', range)), /valid video time range/);
  }
  assert.equal(check(video.replace('Concert', '00:01:05–00:01:07 · side window')), 1);
});

test('a historical local fit applies only to the named model year',()=>{
  const data=new Map(records).set('R36',{type:'image',camera:'Fitted',year:1910});
  assert.equal(check(text,'sophia/1910/brief.md',data),1);
  assert.throws(()=>check(text,'sophia/2026/brief.md',data),/No fitted camera/);
});
