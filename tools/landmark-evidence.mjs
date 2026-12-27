// Offline authoring checks. These registers are not inputs to the Lab build.
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {cathedralViews} from '../places/sk/localities/kosice/register.mjs';
import {readKosice} from '../places/sk/localities/kosice/inventory.mjs';
import {readSources} from '../research/find.mjs';
import {studies} from '../assets/scenes/heritage.js';
import {registerLandmarks} from './landmark-register.mjs';

const root = new URL('../docs/landmarks/', import.meta.url);
function read(path) {
  const file = new URL(path, root);
  const text = readFileSync(file, 'utf8');
  for (const [, link] of text.matchAll(/\]\((\.[^)]+)\)/g)) {
    assert(existsSync(new URL(link, file)), path + ' Broken relative link ' + link);
  }
  return text;
}
const roles = ['Compare', 'Partial', 'Support', 'Context', 'Exclude', 'Pending'];
const positive = new Set(['Compare', 'Partial', 'Support']);

function cells(line, where) {
  const fields = line.trim().split('|').slice(1, -1).map(s => s.trim());
  assert(line.trim().endsWith('|') && fields.every(Boolean), where + ' Empty or incomplete row');
  return fields;
}

// Only the URL, date and camera label are derived. Agents write every observation.
export function inventory(text, site, sources, views, write = false) {
  const records = new Map();
  const lines = text.split('\n').map((line, i) => {
    if (!line.startsWith('|') || line.startsWith('| Source |') || line.startsWith('| ---')) return line;
    const where = site + '/evidence.md:' + (i + 1);
    const row = cells(line, where);
    assert(row.length === 4 || row.length === 2, where + ' Expected a source and observation');
    const id = row[0].match(/^\[([^\]]+)\]\(.+\)$/)?.[1] ?? row[0];
    const source = sources.get(id);
    assert(source, where + ' Unknown research ID ' + id);
    assert(!records.has(id), where + ' Duplicate ' + id);
    const view = views.get(id);
    const url = view?.site==='ke-elisabeth' ? view.source : view?.photo ?? source.links[0]?.url;
    if (view) {
      assert(source.links.some(l => l.url === url), where + ' Photo URL differs from research for ' + id);
    }
    const camera = view?.site !== site ? '—' : view.points?.length ? 'Fitted' : view.pose ? 'Estimated' : 'Unplaced';
    const link = url?.replaceAll('(', '%28').replaceAll(')', '%29');
    const label = link ? '[' + id + '](' + link + ')' : id;
    const output = '| ' + label + ' | ' + source.date + ' | ' + camera + ' | ' + row.at(-1) + ' |';
    if (!write) assert.equal(line, output, where + ' Refresh ' + id + ' with npm run check:evidence -- --write');
    records.set(id, {camera, type: source.type, year: view?.year ?? 2026});
    return output;
  });
  for (const {id, site: owner} of views.values()) {
    if (owner === site) assert(records.has(id), site + '/evidence.md Missing Photo Lab record ' + id);
  }
  return {records, text: lines.join('\n')};
}

function timeRange(text) {
  const match = text.match(/\b(\d+):([0-5]\d):([0-5]\d)[–-](\d+):([0-5]\d):([0-5]\d)\b/);
  if (!match) return false;
  const [, h, m, s, H, M, S] = match.map(Number);
  return H * 3600 + M * 60 + S > h * 3600 + m * 60 + s;
}

export function checkVersion(text, path, records) {
  const used = new Map();
  const decisions = [];
  let section;
  for (const [i, line] of text.split('\n').entries()) {
    if (line.startsWith('## ')) section = line.slice(3);
    if (!line.startsWith('|') || line.startsWith('| ---')) continue;
    const where = path + ':' + (i + 1);
    const row = cells(line, where);
    if (section === 'Decisions') {
      if (row[0] === 'Feature') continue;
      assert.equal(row.length, 5, where + ' Document choice, confidence and verification');
      decisions.push({where, ids: row[1].split(/\s+/)});
    }
    if (section !== 'Source selection' || row[0] === 'Sources') continue;
    assert.equal(row.length, 4, where + ' Document feature and limits');
    const [ids, role, feature, limits] = row;
    assert(roles.includes(role), where + ' Unknown use ' + role);
    if (role === 'Partial') assert(/\b(ignore|exclude)\s+\w/i.test(limits), where + ' Specify what to ignore');
    for (const id of ids.split(/\s+/)) {
      const record = records.get(id);
      assert(record, where + ' Missing inventory entry for ' + id);
      if (role === 'Compare' || role === 'Partial') {
        // A historical exposure may have separate poses for different models.
        assert(path.endsWith('/'+(record.year??2026)+'.md') && record.camera === 'Fitted', where + ' No fitted camera for this state ' + id);
      }
      if (record.type === 'video' && positive.has(role)) {
        assert(timeRange(feature + ' ' + limits), where + ' Give a valid video time range for ' + id);
      }
      const prior = used.get(id);
      // A photo can constrain geometry and separately inform a material.
      assert(!prior || (positive.has(prior) && positive.has(role)), where + ' Conflicting uses for ' + id);
      used.set(id, role);
    }
  }
  const missing = [...records.keys()].filter(id => !used.has(id));
  assert(!missing.length, path + ' Unclassified sources ' + missing.join(' '));
  assert(decisions.length, path + ' No decisions');
  for (const {where, ids} of decisions) {
    for (const id of ids) assert(positive.has(used.get(id)), where + ' Decision lacks selected evidence for ' + id);
  }
  assert(/^## Review\n\s*[^#\s]/m.test(text), path + ' Missing review');
  return decisions.length;
}

export function checkEvidence(write = false) {
  const sources = new Map(readSources().map(({en}) => [en.id, en]));
  // Košice images retain native IDs alongside paired registers and new source collections.
  for (const {id,date,sourceUrl} of readKosice().rows) {
    assert(!sources.has(id), 'Repeated research ID ' + id);
    sources.set(id, {type:'image',date:date || '—',links:[{url:sourceUrl}]});
  }
  const views = new Map([...registerLandmarks(),...cathedralViews()].map(v => [v.id, v]));
  const summary = [];
  const index = read('README.md');
  const sites = [...index.matchAll(/\]\(([^)]+)\/evidence\.md\)/g)].map(m=>m[1]);
  for (const site of sites.sort()) {
    assert(index.includes('](' + site + '/evidence.md)'), 'Missing landmark index link for ' + site);
    const path = site + '/evidence.md';
    const original = read(path);
    // A source may have a second local pose against the prewar estate.
    // Preserve the independent Photo Lab record for the church today.
    const key=site.split('/').at(-1);
    const local=new Map(views);
    const study=studies.find(s=>s.id===key);
    for(const v of study?.views??[]){
      const links=sources.get(v.id)?.links??[];
      const photo=links.find(l=>l.url===v.photo||l.url===v.source)?.url;
      assert(photo,'Missing study source '+v.id);
      local.set(v.id,{site:key,id:v.id,photo,pose:v.eye,points:v.points,year:study.year});
    }
    const {text, records} = inventory(original, key, sources, local, write);
    if (write && original !== text) writeFileSync(new URL(path, root), text);
    if (site.startsWith('../')) {
      const versions=readdirSync(new URL(site+'/versions/',root)).sort();
      assert(versions.length,site+' No versions');
      for(const year of versions){
        const dir=site+'/versions/'+year+'/';
        const file=dir+'brief.md';
        assert(text.includes('](versions/'+year+'/brief.md)'),path+' Missing state '+year);
        assert(index.includes(']('+file+')'),'Missing index link to '+file);
        const selection=JSON.parse(read(dir+'evidence.json')).sources;
        const matched=new Set();
        const rows=selection.map(({id,use,camera,partial,notes,limits})=>{
          if(use==='compare'){
            assert.equal(camera,id,file+' Missing camera for '+id);
            matched.add(id);
          }
          const role=partial?'Partial':use[0].toUpperCase()+use.slice(1);
          return '| '+[id,role,notes,limits].join(' | ')+' |';
        });
        if(matched.size){
          const cameras=JSON.parse(read(dir+'cameras.json'));
          assert.deepEqual(new Set(cameras.ids),matched);
          assert(existsSync(new URL(dir+cameras.register,root)));
        }
        const brief=read(file).replace('## Source selection','## Source selection\n'+rows.join('\n'));
        assert(read(dir+'review.md').includes('achieved:'));
        const label=key+'/versions/'+year+'.md';
        const count=checkVersion(brief,label,records);
        summary.push(label+' · '+records.size+' sources classified · '+count+' decisions');
      }
      continue;
    }
    const versions = readdirSync(new URL(site + '/versions/', root)).filter(name => name.endsWith('.md')).sort();
    assert(versions.length, site + ' No versions');
    for (const version of versions) {
      const file = site + '/versions/' + version;
      assert(text.includes('](versions/' + version + ')'), path + ' Missing link to ' + version);
      assert(index.includes('](' + file + ')'), 'Missing index link to ' + file);
      const count = checkVersion(read(file), file, records);
      summary.push(file + ' · ' + records.size + ' sources classified · ' + count + ' decisions');
    }
  }
  return summary;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  assert(!args.length || (args.length === 1 && args[0] === '--write'), 'Usage: npm run check:evidence [-- --write]');
  console.log(checkEvidence(args.includes('--write')).join('\n'));
}
