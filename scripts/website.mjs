// Set website.json → url to the existing yuani site. An empty value renders no public URLs.
import { readFileSync, writeFileSync } from 'node:fs'
import { llmsGuide, withCommands } from './install-docs.mjs'
import { siteUrl } from './site-url.mjs'

const path = name => new URL('../' + name, import.meta.url)
const base = siteUrl(JSON.parse(readFileSync(path('website.json'), 'utf8')).url)
const start = '<!-- yuani:website -->'
const end = '<!-- /yuani:website -->'
let links = ''
if (base) {
  const link = (label, path) => '[' + label + '](' + new URL(path, base).href + ')'
  links = link('官网', '#home') + ' · ' + link('快速开始', '#docs/quick-start') + ' · ' + link('组件文档', '#docs') + '\n'
}
const file = readFileSync(path('README.md'), 'utf8').replaceAll('\r\n', '\n')
const from = file.indexOf(start)
const to = file.indexOf(end)
if (from < 0 || to < from) throw Error('README website markers missing')
const updated = withCommands(file.slice(0, from) + start + '\n' + links + file.slice(to))
for (const [name, content] of [['README.md', updated], ['llms.txt', llmsGuide(base)]]) {
  if (process.argv.includes('--check')) {
    if (readFileSync(path(name), 'utf8').replaceAll('\r\n', '\n') !== content)
      throw Error('Run npm run docs:links to synchronize ' + name)
  } else writeFileSync(path(name), content)
}
