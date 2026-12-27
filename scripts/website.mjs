// Set website.json → url to the existing yuani site. An empty value renders no public URLs.
import { readFileSync, writeFileSync } from 'node:fs'
import { controlDocs } from '../src/studio/controlDocs.ts'

const cases = [
  ['旅行标签', 'Input/TravelTags'],
  ['车站客流', 'BarChart/RailBars'],
  ['AI 发送框', 'Sender/RichComposer'],
  ['智能光标', 'AgentCursor/CursorSelection'],
  ['联动测试', 'ScenarioRunner/ScenarioFilter'],
]
const site = JSON.parse(readFileSync('website.json','utf8')).url.trim()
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
  const lines = [link('官网', '#home') + ' · ' + link('组件文档', '#docs'), '',
    '| 在线示例 | React 19 | Vue 3 |', '| --- | --- | --- |']
  for (const [name, path] of cases) {
    const [id,file] = path.split('/')
    if (!controlDocs[id]?.cases.some(([entry])=>entry===file)) throw Error('Missing example ' + path)
    lines.push('| ' + name + ' | ' + link('打开', '?framework=react#docs/' + path) +
      ' | ' + link('打开', '?framework=vue#docs/' + path) + ' |')
  }
  links = lines.join('\n') + '\n'
}
const file = readFileSync('README.md', 'utf8').replaceAll('\r\n','\n')
const from = file.indexOf(start)
const to = file.indexOf(end)
if (from < 0 || to < from) throw Error('README website markers missing')
const updated = file.slice(0,from) + start + '\n' + links + file.slice(to)
if (process.argv.includes('--check')) {
  if (file !== updated) throw Error('Run npm run docs:links to synchronize README.md.')
} else if (file !== updated) writeFileSync('README.md', updated)
