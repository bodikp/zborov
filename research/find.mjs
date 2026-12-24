// Search the Markdown registers offline. No external packages or network calls.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))
const fold = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
const ids = new Map()
const records = []
const usage = 'node research/find.mjs [--theme NAME] [--type TYPE] [--json] [words ...]\nnode research/find.mjs --check'

function fail(message) {
  console.error(message)
  process.exit(1)
}

function readRegister(theme, name) {
  const path = join(theme, name)
  const file = ['research', theme, name].join('/')
  let section = ''
  const lines = readFileSync(join(root, path), 'utf8').split(/\r?\n/)
  for (const [index, line] of lines.entries()) {
    const where = file + ':' + (index + 1)
    if (line.startsWith('## ')) section = line.slice(3).trim()
    if (/!\[|<img\b/i.test(line)) fail(where + ' Use links instead of image embeds.')
    if (!line.startsWith('|')) continue
    const cells = line.split('|').map(c => c.trim())
    if (cells.length !== 7 || cells[0] || cells[6]) fail(where + ' Expected five columns.')
    const [, id, type, date, source, notes] = cells
    if (id === 'ID' || /^-+$/.test(id)) continue
    if (!section || !/^[a-z0-9-]+$/i.test(id) || !/^[a-z-]+$/.test(type) || !date || !notes)
      fail(where + ' Check the section, ID, type, date and notes.')
    if (ids.has(fold(id))) fail(where + ' Duplicate ID ' + id + ' from ' + ids.get(fold(id)))
    ids.set(fold(id), where)
    const links = source.split(/(?<=\)) · (?=\[)/).map(part => {
      const link = part.match(/^\[([^\[\]]+)\]\((https?:\/\/\S+)\)$/)
      if (!link || !URL.canParse(link[2])) fail(where + ' Invalid link ' + part)
      const url = new URL(link[2])
      if (url.username || url.password || /[<>\\]/.test(link[2])) fail(where + ' Check URL.')
      return { label: link[1], url: link[2] }
    })
    if (new Set(links.map(l => l.url)).size !== links.length) fail(where + ' Repeated URL in row.')
    records.push({ id, theme, section, type, date, links, notes, file })
  }
}

const flags = new Set()
const filters = {}
const words = []
const args = process.argv.slice(2)
while (args.length) {
  const arg = args.shift()
  if (arg === '--help' || arg === '-h') { console.log(usage); process.exit(0) }
  else if (arg === '--check' || arg === '--json') flags.add(arg)
  else if (arg === '--theme' || arg === '--type') {
    if (!args[0] || args[0].startsWith('--')) fail(usage)
    filters[arg.slice(2)] = fold(args.shift())
  } else if (arg.startsWith('-')) fail(usage)
  else words.push(fold(arg))
}

for (const theme of readdirSync(root, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort()) {
  for (const name of readdirSync(join(root, theme)).sort()) {
    if (!name.endsWith('.md')) fail('Expected Markdown only in ' + theme + '/' + name)
    readRegister(theme, name)
  }
}

if (!records.length) fail('No research records found.')
if (flags.has('--check')) {
  if (flags.has('--json') || words.length || Object.keys(filters).length) fail(usage)
  const urls = new Set(records.flatMap(r => r.links.map(l => l.url)))
  const themes = new Set(records.map(r => r.theme))
  console.log(records.length + ' records, ' + urls.size + ' distinct URLs, ' + themes.size + ' themes. Offline checks passed.')
} else {
  const matches = records.filter(r => {
    if (Object.entries(filters).some(([k, v]) => fold(r[k]) !== v)) return false
    const source = r.links.map(l => l.label + ' ' + new URL(l.url).hostname)
    const text = fold([r.id, r.theme, r.section, r.type, r.date, ...source, r.notes].join(' '))
    return words.every(w => text.includes(w) || (w.includes('://') && r.links.some(l => fold(l.url).includes(w))))
  })
  if (flags.has('--json')) console.log(JSON.stringify(matches, null, 2))
  else {
    for (const r of matches) {
      console.log([r.id, r.theme, r.section, r.type, r.date].join(' · '))
      for (const l of r.links) console.log('  ' + l.label + '  ' + l.url)
      console.log('  ' + r.notes + '\n')
    }
    console.log(matches.length + (matches.length === 1 ? ' record' : ' records'))
  }
}
