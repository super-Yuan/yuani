// Set website.json → url to the existing yuani site. An empty value renders no public URLs.
import { readFileSync, writeFileSync } from 'node:fs'

const site = JSON.parse(readFileSync('website.json', 'utf8')).url.trim()
const start = '<!-- yuani:website -->'
const end = '<!-- /yuani:website -->'
let links = ''
if (site) {
  const base = new URL(site)
  if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash ||
      /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(base.hostname) || /[()<>]/.test(site))
    throw Error('请填写官网的 HTTPS 根地址，不带账号、查询参数或锚点。')
  if (!base.pathname.endsWith('/')) base.pathname += '/'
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
