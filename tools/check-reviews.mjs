// Validate asset review records only. Visual sufficiency belongs to the reviewer.
import { existsSync, globSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { parseDocument } from 'yaml';

function requireField(ok, message) {
  if (!ok) throw new Error(message);
}

function fields(value, names, path) {
  requireField(value && typeof value === 'object' && !Array.isArray(value), path + ' must be a mapping');
  for (const name of names) requireField(Object.hasOwn(value, name), path + '.' + name + ' is required');
  for (const name of Object.keys(value)) requireField(names.includes(name), path + '.' + name + ' is unknown');
}

function scores(value, path, axes) {
  for (const axis of axes) {
    requireField([null, 1, 2, 3].includes(value[axis]), path + '.' + axis + ' must be 1, 2, 3 or null');
  }
}

export function frontmatter(markdown) {
  const match = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(markdown);
  requireField(match, 'expected YAML frontmatter between --- lines');
  const doc = parseDocument(match[1]);
  if (doc.errors.length || doc.warnings.length) throw doc.errors[0] ?? doc.warnings[0];
  return doc.toJS({ maxAliasCount: 0 });
}

export function parseReview(markdown) {
  const data = frontmatter(markdown);
  fields(data, ['revision', 'achieved', 'comparisons'], 'review');
  const { revision, achieved, comparisons } = data;
  const axes = ['accuracy', 'realism', 'coverage'];
  fields(achieved, axes, 'achieved');
  scores(achieved, 'achieved', axes);
  requireField(Array.isArray(comparisons), 'comparisons must be a list');
  const seen = new Set();
  for (const [index, row] of comparisons.entries()) {
    const path = 'comparisons[' + index + ']';
    fields(row, ['camera', 'renderer', 'accuracy', 'realism'], path);
    scores(row, path, ['accuracy', 'realism']);
    requireField(typeof row.camera === 'string' && row.camera.trim(), path + '.camera needs a camera ID');
    requireField(typeof row.renderer === 'string' && /^[a-z][a-z0-9-]*$/.test(row.renderer),
      path + '.renderer needs a lowercase renderer ID');
    const key = row.camera + '/' + row.renderer;
    requireField(!seen.has(key), path + ' duplicates ' + key);
    seen.add(key);
  }
  const rated = Object.values(achieved).some(Boolean) || comparisons.some(r => r.accuracy || r.realism);
  requireField((revision === null && !rated) || (typeof revision === 'string' && revision.trim()),
    'revision must be a nonempty string for a scored review (quote numeric revisions)');
  return data;
}

export function checkReview(file) {
  const dir = dirname(file);
  requireField(basename(file) === 'review.md' && existsSync(join(dir, 'asset.json')), 'expected an asset version review.md');
  const read = name => JSON.parse(readFileSync(join(dir, name), 'utf8'));
  const review = parseReview(readFileSync(file, 'utf8'));
  const sources = read('evidence.json').sources;
  const cameras = existsSync(join(dir, 'cameras.json')) ? read('cameras.json') : {};
  const matches = new Map();
  for (const {id, use, camera} of sources) {
    if (use !== 'compare' || camera == null) continue;
    requireField(typeof camera === 'string' && camera.trim() && typeof id === 'string' && id.trim(),
      'invalid camera or source ID in evidence.json');
    requireField(!matches.has(camera) || matches.get(camera) === id, camera + ' refers to conflicting sources');
    if (Array.isArray(cameras.ids)) {
      requireField(cameras.ids.includes(camera), camera + ' missing from cameras.json');
      requireField(typeof cameras.register === 'string' && existsSync(resolve(dir, cameras.register)),
        camera + ' has no camera register');
    } else {
      const view = cameras[camera];
      requireField(view?.status === 'fitted' && view.source === id, camera + ' needs a fitted camera for ' + id);
      requireField(String(view.version) === String(read('asset.json').version), camera + ' belongs to another version');
    }
    matches.set(camera, id);
  }
  const recorded = new Set();
  for (const {camera} of review.comparisons) {
    requireField(matches.has(camera), camera + ' has no compare assignment in evidence.json');
    recorded.add(camera);
  }
  if (review.revision !== null) {
    for (const camera of matches.keys()) requireField(recorded.has(camera), 'missing comparison for ' + camera);
  }
  return review;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const files = args.length ? args : globSync(['assets/**/asset.json', 'places/**/asset.json'])
    .map(file => join(dirname(file), 'review.md')).sort();
  let valid = 0, pairs = 0, rated = 0;
  for (const file of files) {
    try {
      const { comparisons } = checkReview(file);
      valid++;
      pairs += comparisons.length;
      rated += comparisons.filter(row => row.accuracy && row.realism).length;
    } catch (error) {
      console.error(file + ': ' + error.message);
    }
  }
  console.log(valid + '/' + files.length + ' valid asset reviews, ' + rated + '/' + pairs + ' camera/renderer rows fully scored');
  if (!valid || valid !== files.length) process.exitCode = 1;
}
