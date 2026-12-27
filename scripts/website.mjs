// Set website.json → url to the existing yuani site. An empty value renders no public URLs.
import { readFileSync, writeFileSync } from 'node:fs'
import { siteUrl } from './site-url.mjs'

const base = siteUrl(JSON.parse(readFileSync('website.json', 'utf8')).url)
const start = '<!-- yuani:website -->'
const end = '<!-- /yuani:website -->'
let links = ''
if (base) {
  const link = (label, path) => '[' + label + '](' + new URL(path, base).href + ')'
  links = link('官网', '#home') + ' · ' + link('组件文档', '#docs') + '\n'
}
const file = readFileSync('README.md', 'utf8').replaceAll('\r\n', '\n')
const from = file.indexOf(start)
const to = file.indexOf(end)
if (from < 0 || to < from) throw Error('README website markers missing')
const updated = file.slice(0, from) + start + '\n' + links + file.slice(to)
if (process.argv.includes('--check')) {
  if (file !== updated) throw Error('Run npm run docs:links to synchronize README.md.')
} else if (file !== updated) writeFileSync('README.md', updated)
