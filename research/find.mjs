// One result per source, in the requested language. All checks are offline.
import { collectionRecord, imageSources, readCollections } from './collections.mjs'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const cli = process.argv[1] === fileURLToPath(import.meta.url)
const root = dirname(fileURLToPath(import.meta.url))
const fold = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
const types = {
  image: 'snímka', map: 'mapa', article: 'článok', panorama: 'panoráma', pdf: 'PDF',
  doc: 'dokument', catalogue: 'katalóg', dataset: 'údaje', plan: 'plán', gallery: 'galéria',
  material: 'materiál', video: 'video', licence: 'licencia',
}
const themes = {
  materials: 'materiály',
  archives: 'archívy', castle: 'hrad', interiors: 'interiéry', landmarks: 'pamiatky',
  maps: 'mapy', methods: 'metódy', streets: 'ulice', village: 'obec',
}
const skCodes = new Map(Object.entries(types).map(([code, label]) => [label, code]))
const usage = 'node research/find.mjs [--lang en|sk] [--theme NAME] [--type TYPE] [--json] [words ...]\nnode research/find.mjs --check'

function fail(message) {
  if (!cli) throw new Error(message)
  console.error(message)
  process.exit(1)
}

function readRegister(base, lang, path, records) {
  const file = (lang === 'sk' ? 'research/sk/' : 'research/') + path
  const theme = path.split('/')[0]
  const lines = readFileSync(join(base, lang === 'sk' ? 'sk' : '', path), 'utf8').split(/\r?\n/)
  let section = ''
  for (const [index, line] of lines.entries()) {
    const where = file + ':' + (index + 1)
    if (line.startsWith('## ')) section = line.slice(3).trim()
    if (/!\[|<img\b/i.test(line)) fail(where + ' Use links instead of image embeds.')
    if (!line.startsWith('|')) continue
    const cells = line.split('|').map(c => c.trim())
    if (cells.length !== 7 || cells[0] || cells[6]) fail(where + ' Expected five columns.')
    const [, id, category, date, source, notes] = cells
    if (id === 'ID' || /^-+$/.test(id)) continue
    const type = lang === 'sk' ? skCodes.get(category) : category
    if (!section || !/^[a-z0-9-]+$/i.test(id) || !Object.hasOwn(types, type) || !date || !notes)
      fail(where + ' Check the section, ID, type, date and notes.')
    if (records.has(fold(id))) fail(where + ' Duplicate ID ' + id + ' from ' + records.get(fold(id)).file)
    const links = source.split(/(?<=\)) · (?=\[)/).map(part => {
      const link = part.match(/^\[([^\[\]]+)\]\((https?:\/\/\S+)\)$/)
      if (!link || !URL.canParse(link[2])) fail(where + ' Invalid link ' + part)
      const url = new URL(link[2])
      if (url.username || url.password || /[<>\\]/.test(link[2])) fail(where + ' Check URL.')
      return { label: link[1], url: link[2] }
    })
    if (new Set(links.map(l => l.url)).size !== links.length) fail(where + ' Repeated URL in row.')
    records.set(fold(id), { id, theme, section, type, date, links, notes, file })
  }
}

function pages(base, english) {
  const files = new Set()
  for (const entry of readdirSync(base, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    // Rendering stores model comparisons and bake data, outside the bilingual source registers.
    if (!entry.isDirectory() || (english && ['sk', 'rendering'].includes(entry.name))) continue
    for (const name of readdirSync(join(base, entry.name)).sort()) {
      const path = entry.name + '/' + name
      if (name.endsWith('.md')) files.add(path)
    }
  }
  return files
}

export function readPairs(base = root) {
  const en = new Map(), sk = new Map()
  const english = pages(base, true), slovak = pages(join(base, 'sk'))
  for (const path of new Set([...english, ...slovak])) {
    // A new English note can use arbitrary prose and tables. Legacy registers
    // explicitly link their translation and still require matching records.
    if (!slovak.has(path) && !readFileSync(join(base, path), 'utf8').includes('](../sk/' + path + ')')) continue
    if (!english.has(path) || !slovak.has(path)) fail('Missing translation of ' + path)
    readRegister(base, 'en', path, en)
    readRegister(base, 'sk', path, sk)
  }
  if (!en.size) fail('No research records found.')
  for (const [key, a] of en) {
    const b = sk.get(key)
    if (!b || b.id !== a.id || b.file !== a.file.replace('research/', 'research/sk/'))
      fail(a.file + ' Missing matching Slovak record for ' + a.id)
    if (a.type !== b.type || a.links.length !== b.links.length || a.links.some((l, i) => l.url !== b.links[i].url))
      fail(a.file + ' Type or source URLs differ for ' + a.id)
  }
  for (const [key, b] of sk) if (!en.has(key)) fail(b.file + ' Missing English record for ' + b.id)
  return Array.from(en, ([key, record]) => ({ en: record, sk: sk.get(key) }))
}

export function readSources(base = root) {
  const pairs = readPairs(base)
  const images = imageSources(dirname(base))
  // An image can already be cited by the paired research register. Keep its
  // historical date and citation, adding the inventory as a second locator.
  for (const pair of pairs) {
    const image = images.get(pair.en.id)
    if (!image) continue
    const {file, notes} = collectionRecord(image)
    for (const row of [pair.en, pair.sk]) {
      row.inventory = file
      row.notes += ' · ' + notes
    }
    images.delete(pair.en.id)
  }
  const collections = readCollections(dirname(base), [...images.keys(), ...pairs.map(({en}) => en.id)])
  return pairs.concat(Array.from([...collections.values(), ...images.values()], source => ({en: collectionRecord(source)})))
}

if (cli) {
  const flags = new Set()
  const filters = {}
  const words = []
  let lang = 'en'
  const args = process.argv.slice(2)
  while (args.length) {
    const arg = args.shift()
    if (arg === '--help' || arg === '-h') { console.log(usage); process.exit(0) }
    else if (arg === '--check' || arg === '--json') flags.add(arg)
    else if (arg === '--lang') {
      lang = args.shift()
      if (!['en', 'sk'].includes(lang)) fail(usage)
    } else if (arg === '--theme' || arg === '--type') {
      if (!args[0] || args[0].startsWith('--')) fail(usage)
      filters[arg.slice(2)] = fold(args.shift())
    } else if (arg.startsWith('-')) fail(usage)
    else words.push(fold(arg))
  }

  const pairs = readSources()
  if (flags.has('--check')) {
    if (flags.has('--json') || words.length || Object.keys(filters).length) fail(usage)
    const urls = new Set(pairs.flatMap(({ en }) => en.links.map(l => l.url)))
    const count = new Set(pairs.map(({ en }) => en.theme)).size
    const paired = pairs.filter(p => p.sk).length
    console.log(lang === 'sk'
      ? 'Záznamy: ' + pairs.length + ', v oboch jazykoch: ' + paired + ', rôzne adresy URL: ' + urls.size + ', témy: ' + count + '. Kontrola prešla.'
      : pairs.length + ' records, ' + paired + ' in both languages, ' + urls.size + ' distinct URLs, ' + count + ' themes. Offline checks passed.')
  } else {
    const matches = pairs.filter(({ en, sk }) => {
      const names = [en.theme, themes[en.theme] ?? en.theme].map(fold)
      const kinds = [en.type, types[en.type] ?? en.type].map(fold)
      if (filters.theme && !names.includes(filters.theme)) return false
      if (filters.type && !kinds.includes(filters.type)) return false
      if (!words.length) return true
      const fields = [en, sk].filter(Boolean).flatMap(r => [r.section, r.date, ...r.links.map(l => l.label), r.notes])
      const text = fold([en.id, ...names, ...kinds, ...fields, ...en.links.map(l => new URL(l.url).hostname)].join(' '))
      return words.every(w => text.includes(w) || (w.includes('://') && en.links.some(l => fold(l.url).includes(w))))
    }).map(pair => pair[lang] ?? pair.en)
    if (flags.has('--json')) console.log(JSON.stringify(matches, null, 2))
    else {
      for (const r of matches) {
        const theme = lang === 'sk' ? themes[r.theme] ?? r.theme : r.theme
        const type = lang === 'sk' ? types[r.type] ?? r.type : r.type
        console.log([r.id, theme, r.section, type, r.date].join(' · '))
        for (const l of r.links) console.log('  ' + l.label + '  ' + l.url)
        console.log('  ' + r.notes + '\n')
      }
      console.log(lang === 'sk' ? 'Počet záznamov: ' + matches.length : matches.length + (matches.length === 1 ? ' record' : ' records'))
    }
  }
}
