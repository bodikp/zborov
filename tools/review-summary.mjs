import { readFileSync, writeFileSync } from 'node:fs';
import { relative, sep } from 'node:path';
import { checkAssets } from './check-assets.mjs';
import { checkReview, frontmatter } from './check-reviews.mjs';
import { readSources } from '../research/find.mjs';
import { sizes, species, trees, variants } from '../assets/vegetation/catalog.js';

const axes = ['accuracy', 'realism', 'coverage'];
const labels = {webgl: 'WebGL', cycles: 'Cycles'};
const locations = {
  sk: 'Slovakia', 'sk.bardejov-district': 'Bardejov district',
  'sk.kosice': 'Košice', 'sk.zborov': 'Zborov', examples: 'Examples',
};
const text = file => readFileSync(file, 'utf8');
const json = file => JSON.parse(text(file));
const link = (title, url) => '[' + String(title).replaceAll('|', '\\|') + '](' + url + ')';
const table = cells => '| ' + cells.join(' | ') + ' |';
const compare = new Intl.Collator('en', {numeric: true}).compare;
const complete = r => r.accuracy != null && r.realism != null;

function scopeLabel(scope, asset) {
  return [scope].flat().map(id => {
    // The landmark name already identifies the last segment of a site scope.
    const parent = asset.kind === 'landmark' && id === asset.id && id.includes('.') ? id.slice(0, id.lastIndexOf('.')) : id;
    return locations[parent] ?? parent;
  }).join(', ');
}

export function photoCounts(sources, types, rows) {
  const assigned = new Set(), matched = new Map();
  for (const {id, use, camera} of sources) {
    if (!['compare', 'support', 'independent-check'].includes(use)) continue;
    if (!types.has(id)) throw Error('Missing evidence source ' + id);
    if (!['image', 'panorama'].includes(types.get(id))) continue;
    assigned.add(id);
    if (use === 'compare' && camera) {
      if (!matched.has(id)) matched.set(id, new Set());
      matched.get(id).add(camera);
    }
  }
  const scored = new Set(rows.filter(complete).map(r => r.camera));
  const done = [...matched.values()].filter(ids => [...ids].every(id => scored.has(id)));
  return [assigned.size, matched.size, done.length];
}

function loadAsset({record:asset, folder}, types) {
  const dir = relative('.',folder).split(sep).join('/');
  const brief = text(dir + '/brief.md');
  const {scope, era, target} = frontmatter(brief);
  const [title,translation] = (brief.match(/^# (.+)/m)?.[1] ?? asset.id).split(' · ');
  const sk = asset.kind==='buildings' || asset.id==='property-edge' ? translation : undefined;
  const {revision, achieved, comparisons} = checkReview(dir + '/review.md');
  const {sources} = json(dir + '/evidence.json');
  const photos = photoCounts(sources, types, comparisons);
  const views = new Map(sources.filter(s => s.use === 'compare' && s.camera).map(s => [s.camera, s.id]));
  const register = views.size ? json(dir + '/cameras.json') : {};
  const kind = asset.kind === 'landmark' ? 'Landmarks' : asset.kind[0].toUpperCase() + asset.kind.slice(1);
  const location = scopeLabel(scope, asset);
  const goals = axes.map(axis => {
    if (![1, 2, 3].includes(target?.[axis])) throw Error(dir + '/brief.md needs a target for ' + axis);
    return target[axis];
  });
  const levels = axes.map(axis => achieved[axis]);
  const met = levels.every((level, i) => level != null && level >= goals[i]);
  const cameras = [...views].sort(([x],[y]) => compare(x,y)).map(([id, source]) => ({
    id, source, url: cameraPath(register, id),
    outputs: comparisons.filter(row => row.camera === id).map(({renderer, accuracy, realism}) =>
      ({renderer, accuracy, realism})),
  }));
  const presets = asset.kind === 'vegetation' && asset.entry.export === 'buildTree' ? asset.variants : [];
  return {id:asset.id, dir, kind, location, title, era, version:asset.version, revision,
    sk, lab:asset.lab, key:asset.entry.key, variants:asset.kind==='buildings' && Array.isArray(asset.variants) ? asset.variants : undefined,
    goals, levels, met, photos, cameras, presets};
}

export function mark(level, goal) {
  if (level == null) return '⚪ —';
  const color = level >= goal ? '🟢' : goal - level === 1 ? '🟠' : '🔴';
  return color + ' ' + level;
}

const lab = 'https://zborov-lab.bodikp.chatgpt.site/';

function cameraPath(register, id) {
  const key = encodeURIComponent(id);
  const path = register.register ?? '';
  if (path.endsWith('/scenes/heritage.js')) return 'heritage.html#' + register.subject + '/' + key;
  if (path.endsWith('/kosice/register.mjs')) return 'landmarks.html?town=kosice#' + key;
  if (path.endsWith('/landmark-register.mjs')) return 'landmarks.html#' + key;
  return null;
}

export function reviewData() {
  const types = new Map(readSources().map(({en}) => [en.id, en.type]));
  const assets = [...checkAssets().values()].map(state => loadAsset(state,types))
    .sort((a, b) => compare(a.kind,b.kind) || compare(a.location,b.location) ||
      compare(a.title,b.title) || compare(a.version,b.version));

  const cameras = assets.flatMap(a => a.cameras);
  const rows = cameras.flatMap(c => c.outputs);
  const renderers = [...new Set(rows.map(r => r.renderer))].sort((a,b) =>
    Number(b === 'webgl') - Number(a === 'webgl') || compare(a,b));
  return {assets, renderers};
}

export function summary() {
  const {assets, renderers} = reviewData();
  const groups = Object.groupBy(assets, a => a.kind);
  const matched = assets.filter(a => a.cameras.length);
  const cameras = matched.flatMap(a => a.cameras);
  const rows = cameras.flatMap(c => c.outputs);
  const counts = renderers.map(id => rows.filter(r => r.renderer === id && complete(r)).length + ' ' + (labels[id] ?? id));
  const scored = cameras.filter(c => c.outputs.some(complete)).length;
  const lines = [
    '# Asset reviews', '', link('Explore in the Lab', lab + 'reviews.html'), '',
    '**' + assets.length + ' versions** · **' + assets.filter(a => a.met).length + ' meet all goals** · **' +
      scored + ' of ' + cameras.length + ' matched cameras scored**' + (counts.length ? ' (' + counts.join(', ') + ')' : ''), '',
    [...Object.keys(groups), 'Camera scores'].map(name => link(name, '#' + name.toLowerCase().replaceAll(' ', '-'))).join(' · '), '',
    'Every axis uses the [same three levels](.agents/skills/world-building/SKILL.md#quality-goals). The colored numbers are achieved levels. Each target comes from the brief. For example, realism 2 meets a game target of 2 and falls short of a photographic target of 3.', '',
    '| Axis | 1 | 2 | 3 |',
    '| --- | --- | --- | --- |',
    '| A · Accuracy | Plausible | Evidence-based | Verified |',
    '| R · Realism | Recognizable | Convincing in a game | Photorealistic |',
    '| C · Coverage | Selective | Representative | Comprehensive |', '',
    '🟢 Meets or exceeds goal · 🟠 One level below · 🔴 Two levels below · ⚪ Unscored', '',
    'Open an asset for the review, its era for the brief, or the photo count for all evidence. Linked IDs open the model or its study in the Lab. **Photos** lists assigned · matched · scored image and panorama IDs. Each ID counts once per version. A scored photo requires both scores for each designated camera in at least one renderer. Context, pending and excluded sources stay separate.', '',
    'The [tree catalogue](assets/vegetation/trees/README.md) lists **' + trees.length + ' presets** across ' + Object.keys(species).length + ' species assets, ' + sizes.length + ' sizes and ' + variants.length + ' growth forms. Each species has one review identifying the presets inspected.', '',
  ];
  for (const [kind, items] of Object.entries(groups)) {
    lines.push('## ' + kind, '', '| Location | Asset | Era | Photos | Accuracy | A target | Realism | R target | Coverage | C target |',
      '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const a of items) {
      const model = a.lab ? '<br>' + link('`'+a.id+'@'+a.version+'`',lab+a.lab) : '';
      lines.push(table([a.location, link(a.title, a.dir + '/review.md')+model, link(a.era, a.dir + '/brief.md'),
        link(a.photos.join(' · '), a.dir + '/evidence.json'),
        ...a.levels.flatMap((v,i) => [mark(v,a.goals[i]), a.goals[i]])]));
    }
    lines.push('');
  }
  lines.push('## Camera scores', '',
    'Open a camera in the Lab or follow the source ID to its evidence selection. Each pair shows **accuracy · realism**. A dash indicates no score. Estimated views and fits for other historical states are outside the comparisons. The whole-asset decision is independent of these scores.', '');
  for (const a of matched) {
    lines.push('### ' + a.title + ' · ' + a.location + ' · ' + a.era, '',
      table(['Camera', 'Source', ...renderers.map(r => (labels[r] ?? r) + ' A · R')]),
      table(['---', '---', ...renderers.map(() => '---')]));
    for (const {id, source, url, outputs} of a.cameras) {
      const ratings = renderers.map(renderer => {
        const row = outputs.find(r => r.renderer === renderer);
        return row ? [row.accuracy ?? '—', row.realism ?? '—'].join(' · ') : '—';
      });
      lines.push(table([url ? link(id, lab + url) : id, link(source, a.dir + '/evidence.json'), ...ratings]));
    }
    lines.push('');
  }
  lines.push('---', '', 'Generated from [asset version records](.agents/skills/review-reconstruction/SKILL.md#asset-review-record) with `npm run review:summary`. Edit the source records and regenerate this page.', '');
  return lines.join('\n');
}

if (import.meta.main) {
  const file = 'asset-reviews.md';
  const result = summary();
  if (process.argv.includes('--check')) {
    if (text(file) !== result) throw Error('Stale ' + file + '. Run npm run review:summary');
    console.log(file + ' is current');
  } else {
    writeFileSync(file, result);
    console.log('Updated ' + file);
  }
}
