import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { build } from 'vite'
import { getUiContext, parseUiPlan, applyUiChange } from 'yuani-react/ai'
import { getUiContext as getVueContext } from '../dist/vue-sdk/lib/ai.js'
import { siteUrl } from './site-url.mjs'
import { frameworks, installCommand, managers, componentImport } from '../install.mjs'

const read = path => readFileSync(path, 'utf8')
const archives = { 'yuani-react': 'yuani.tgz', 'yuani-vue': 'yuani-vue.tgz' }
const react = JSON.parse(read('dist/sdk/yuani.catalog.json'))
const vue = JSON.parse(read('dist/vue-sdk/yuani.catalog.json'))
const paths = docs => docs.flatMap(c => c.cases.map(d => d.path))
const leaves = dir => readdirSync(dir).filter(x => x.endsWith('.js')).sort()

test('Vue render functions preserve mode-specific and AI component props', () => {
  const dir = mkdtempSync(join('dist', 'vue-types-'))
  try {
    const file = join(dir, 'consumer.ts')
    writeFileSync(file, `
      import { h } from 'vue'
      import Input from '../vue-sdk/ui/Input.js'
      import Select from '../vue-sdk/ui/Select.js'
      import DatePicker from '../vue-sdk/ui/DatePicker.js'
      import Dialog from '../vue-sdk/ui/Dialog.js'
      import Tree from '../vue-sdk/ui/Tree.js'
      import Sender from '../vue-sdk/ui/Sender.js'
      import Conversations from '../vue-sdk/ui/Conversations.js'
      import Bubble from '../vue-sdk/ui/Bubble.js'
      import MessageList from '../vue-sdk/ui/MessageList.js'
      import MessageActions from '../vue-sdk/ui/MessageActions.js'
      import Sources from '../vue-sdk/ui/Sources.js'
      import StreamText from '../vue-sdk/ui/StreamText.js'
      import ToolCall from '../vue-sdk/ui/ToolCall.js'
      import KnowledgeSearch from '../vue-sdk/ui/KnowledgeSearch.js'
      type Props<T extends abstract new(...args: any[])=>any>=InstanceType<T>['$props']
      const inputAI:Props<typeof Sender>={draftKey:'topic',attachments:true,onSend:async(text,files,req)=>{
        const recipient:string|undefined=req.mentions[0]?.id
        if(files[0]) req.setUploadProgress(files[0],50)
        return !req.signal.aborted && !!text && !!recipient
      }}
      const sessions:Props<typeof Conversations>={items:[],groups:['team'],pagination:{page:1,pageSize:5,total:50},onRename:async(id,name)=>{},onMove:(ids,g)=>ids.length}
      const bubbleAI:Props<typeof Bubble>={content:'hi',versions:['original',{content:'updated',embedded:'Card'}],onRegenerate:r=>{console.log(r.text)}}
      const listAI:Props<typeof MessageList>={items:[],positionKey:'k',branchParents:{draft:'base'},onUnreadChange:n=>n}
      const actionsAI:Props<typeof MessageActions>={content:'review',menu:true,copySelection:true,onBookmarkChange:s=>s}
      const evidence:Props<typeof Sources>={items:[{id:'a',title:'A',reference:8,ranges:[{start:0,end:3}]}],onRangeLocate:(id,start,end)=>console.log(id,start,end)}
      const streamAI:Props<typeof StreamText>={content:'go',interruption:'error',onResume:async({content,signal,offset})=>{if(!signal.aborted) console.log(content.slice(offset))}}
      const toolAI:Props<typeof ToolCall>={name:'grant',status:'confirm',timeoutMs:500,validateParams:async(p,signal)=>{if(!p.id)return 'id'},onConfirm:async s=>!s.aborted}
      const remoteAI:Props<typeof KnowledgeSearch>={items:[],remote:true,total:1,page:1,onPageChange:(p,q)=>q}
      h(Sender, inputAI)
      h(MessageList, listAI)
      h(ToolCall, toolAI)
      const tree: InstanceType<typeof Tree>['$props'] = { items:[], searchable:true, leafOnly:true, renderLabel: n => n.label }
      h(Tree, tree)
      import Slider from '../vue-sdk/ui/Slider.js'
      import Rating from '../vue-sdk/ui/Rating.js'
      import TimePicker from '../vue-sdk/ui/TimePicker.js'
      const range: InstanceType<typeof Slider>['$props'] = { mode:'range', value:[1,6], minRange:2, onChangeEnd: v => v[0] }
      const rating: InstanceType<typeof Rating>['$props'] = { precision:.25, showScore:true, renderIcon: i => h('span', String(i)) }
      const time: InstanceType<typeof TimePicker>['$props'] = { hourStep:2, disabledTime:(h,m)=> h===8 && m<30 }
      h(Slider, range)
      h(Rating, rating)
      h(TimePicker, time)
      // @ts-expect-error range constraints cannot be applied to single sliders
      const badSlider: InstanceType<typeof Slider>['$props'] = { mode:'single', minRange:5 }
      const input: InstanceType<typeof Input>['$props'] = { mode:'mask', mask:'@@-####', prefix:'REF' }
      const search: InstanceType<typeof Select>['$props'] = { mode:'search', options:[], allowCreate:true, virtual:true }
      const date: InstanceType<typeof DatePicker>['$props'] = { type:'datetime', minuteStep:15 }
      const drawer: InstanceType<typeof Dialog>['$props'] = { mode:'drawer', title:'Details', side:'bottom', open:false, resizable:true }
      h(Input, { mode:'mask', mask:'@@-####', prefix:'REF' })
      h(Select, { mode:'search', options:[], allowCreate:true })
      h(DatePicker, date)
      h(Dialog, drawer)
      // @ts-expect-error invalid input mode
      const invalid: InstanceType<typeof Input>['$props'] = {mode:'unknown'}
    `)
    execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--strict', '--noEmit', '--skipLibCheck',
      '--target', 'ES2022', '--module', 'ESNext', '--moduleResolution', 'bundler', file], { stdio: 'inherit' })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('React and Vue render the same basic control states without a browser', async () => {
  const { createElement } = await import('react')
  const { renderToStaticMarkup } = await import('react-dom/server')
  const { h } = await import('vue')
  const { renderToString } = await import('vue/server-renderer')
  for (const target of ['sdk', 'vue-sdk']) {
    const components = await import('../dist/' + target + '/lib/Primitives.js')
    const render = (key, attrs) => target === 'sdk'
      ? renderToStaticMarkup(createElement(components[key], attrs))
      : renderToString(h(components[key], attrs))
    const refs = [{id:'doc',title:'Guidance',reference:7,content:'first and first',excerpt:'first'}]
    assert.match(await render('Sources',{items:refs,mode:'inline',text:'Note [7]'}), /\[7\] Guidance/)
    const results = {items:[{id:'r',title:'Refund policy',content:'Returns'}],defaultQuery:'money back'}
    assert.doesNotMatch(await render('KnowledgeSearch',results),/Refund policy/)
    assert.match(await render('KnowledgeSearch',{...results,remote:true}),/Refund policy/)
    assert.doesNotMatch(await render('KnowledgeSearch',{...results,remote:true,loading:true}),/Refund policy/)
    assert.match(await render('Sender',{defaultValue:'draft',draftKey:'compose'}),/draft/)
    assert.match(await render('Conversations',{items:[{id:'1',title:'Team review',group:'Product'}]}),/Team review/)
    assert.match(await render('Bubble',{content:'Old',versions:['Old',{content:'Revised',embedded:'Agenda'}]}), /Agenda/)
    assert.match(await render('MessageActions',{content:'Hi',onBookmarkChange(){}}), /aria-pressed/)
    assert.match(await render('MessageList',{searchable:true,items:[{id:'1',content:'Hello'}]}),/yait-search/)
    assert.match(await render('StreamText',{content:'Partial',interruption:'error',errorMessage:'Signal interrupted',onResume(){}}), /Signal interrupted/)
    assert.match(await render('ToolCall',{name:'Notify',status:'confirm',confirmLabel:'Proceed',onConfirm:async()=>{}}),/Proceed/)
    const items = [{ value:'draft', label:'Draft', children:[{ value:'edit', label:'Edit' }] }]
    assert.match(await render('Tree', { items, searchable:true, searchPlaceholder:'Find assets' }), /Find assets/)
    assert.match(await render('Select', { mode:'cascader', options:items, allowBranch:true, defaultValue:['draft'] }), /Draft/)
    assert.match(await render('Upload', { multiple:true, concurrency:2, label:'Add proofs' }), /Add proofs/)
    const range = await render('Slider', { mode:'range', minRange:10, defaultValue:[25,30], marks:{25:'Start'}, showTooltip:'always' })
    assert.match(range, /25 – 35/)
    assert.match(range, /Start/)
    const rating = await render('Rating', { defaultValue:2.75, precision:0.25, showText:true, texts:['Low','Fair','Good'] })
    assert.match(rating, /data-fill="three-quarters"/)
    assert.match(rating, /Good/)
    assert.match(await render('TimePicker', { defaultValue:'14:30', hourStep:2, format:'hh:mm A' }), /02:30 PM/)
    const tabs = await render('Tabs', { lazy:true, items:[{value:'a',label:'A',panel:'Mounted'}, {value:'b',label:'B',panel:'Deferred'}] })
    assert.match(tabs, /Mounted/)
    assert.doesNotMatch(tabs, /Deferred/)
    assert.match(await render('Table', { rows:[{id:'Record'}], rowKey:r=>r.id, columns:[{key:'id',title:'ID',render:r=>r.id}],
      manualFiltering:true, columnPinning:true, defaultFixedColumns:{id:'left'} }), /Record/)
    const masked = await render('Input', { mode: 'mask', mask: '@@-####-**', defaultValue: 'AB1234C9', prefix: 'Asset', suffix: 'ID' })
    assert.match(masked, /AB-1234-C9/)
    assert.match(masked, /Asset/)
    assert.match(await render('Select', { mode: 'search', options: [], allowCreate: true, virtual: true }), /combobox/)
    const date = await render('DatePicker', { defaultValue: '2026-12-01', shortcuts: [{ label: 'Next', value: () => '2026-12-02' }] })
    assert.match(date, /2026-12-01/)
    const tip = target === 'sdk'
      ? renderToStaticMarkup(createElement(components.Tooltip, { open: true, arrow: false, content: 'Details' }, createElement('button', null, 'Info')))
      : await renderToString(h(components.Tooltip, { open: true, arrow: false, content: 'Details' }, { default: () => h('button', 'Info') }))
    assert.match(tip, /aria-describedby/)
    assert.match(tip, /data-arrow="hidden"/)
    const trail = ['Home', 'Library', 'Shared', 'Draft', 'Report'].map(label => ({value: label, label}))
    assert.match(await render('Breadcrumb', { items: trail, maxItems: 3, collapseMode: 'inline', collapsedContent: 'More' }), /More/)
    const slides = ['First', 'Second'].map(label => ({label, content: label, indicator: 'Go ' + label}))
    const deck = await render('Carousel', { items: slides, direction: 'vertical' })
    assert.match(deck, /data-direction="vertical"/)
    assert.match(deck, /Go Second/)
    for (const key of ['Dialog', 'Drawer']) {
      const surface = await render(key, { title: 'Resize', open: true, resizable: true, onOpenChange() {} })
      assert.match(surface, /yuani-overlay-resize/)
    }
    const invite = await render('Button', { loading: true, loadingText: 'Saving', size: 'large', variant: 'soft' })
    assert.match(invite, /disabled/)
    assert.match(invite, /Saving/)
    assert.match(invite, /yuani-button--soft/)
    assert.match(await render('Switch', { checked: true, checkedValue: 'paid', name: 'verified', readOnly: true }), /value="paid"/)
    assert.match(await render('Checkbox', { indeterminate: true }), /aria-checked="mixed"/)
    assert.match(await render('Radio', { size: 'small', readOnly: true }), /aria-readonly="true"/)
    const segment = await render('Segmented', { orientation: 'vertical', options: ['a','b'], defaultValue: 'b', name: 'lens' })
    assert.match(segment, /aria-orientation="vertical"/)
    assert.match(segment, /value="b"/)
    assert.match(await render('Card', { header: 'Report', loading: true }), /yuani-card-skeleton/)
    const folded = await render('Collapse', { lazy: true, items: [{ value: 'a', title: 'Summary', content: 'deferred' }] })
    assert.match(folded, /Summary/)
    assert.doesNotMatch(folded, /deferred/)
    assert.match(await render('Pagination', { total: 92, showQuickJumper: true }), /yuani-page-editor/)
    assert.match(await render('Steps', { navigable: true, items: [{ title: 'Review' }] }), /<button/)
  }
})

test('welcome, README and llms.txt share all registry and archive commands', () => {
  const docs = [read('README.md'), read('llms.txt')]
  assert.deepEqual(managers, ['npm', 'pnpm', 'yarn', 'bun'])
  for (const [target, { pkg, archive }] of Object.entries(frameworks)) {
    assert.equal(archive, archives[pkg])
    assert.equal(installCommand(target, 'unknown'), 'npm install ' + pkg)
    assert.equal(componentImport(target, 'Switch'), "import { Switch } from '" + pkg + "/ui/Switch'")
    for (const manager of managers) {
      const prefix = manager === 'npm' ? 'npm install ' : manager + ' add '
      for (const local of [false, true]) {
        const command = installCommand(target, manager, { local })
        assert.equal(command, prefix + (local ? (manager === 'yarn' ? pkg + '@file:' : '') + './' + archive : pkg))
        for (const doc of docs) assert.ok(doc.includes('`' + command + '`'), command)
      }
    }
  }
})

test('both distributions and the standalone stylesheet carry the UI license', () => {
  const license = read('LICENSE').trim()
  assert.match(license, /^MIT License\r?\n/)
  assert.match(license, /Permission is hereby granted, free of charge/)
  assert.equal(JSON.parse(read('package.json')).license, 'MIT')
  assert.equal(JSON.parse(read('package-lock.json')).packages[''].license, 'MIT')
  assert.ok(read('README.md').includes('blob/main/LICENSE'))
  const css = read('dist/downloads/yuani-base.css')
  assert.ok(css.includes('/*!\n' + license + '\n*/'))
  for (const [pkg, archive] of Object.entries(archives)) {
    const file = 'dist/downloads/' + archive
    const extract = path => execFileSync('tar', ['-xOf',file,'package/' + path], {encoding:'utf8'})
    const manifest = JSON.parse(extract('package.json'))
    assert.equal(manifest.name, pkg)
    const root = JSON.parse(read('package.json'))
    assert.equal(root.private, true)
    assert.ok(!manifest.private)
    assert.equal(manifest.version, root.version)
    assert.equal(manifest.repository.url, root.repository.url)
    assert.ok(read('README.md').includes('`npm install ' + pkg + '`'))
    assert.equal(manifest.license, 'MIT')
    assert.equal(extract('LICENSE').trim(), license)
    assert.equal(extract('README.md'), read('README.md'))
    assert.equal(extract(manifest.exports['./base.css'].slice(2)), css)
    assert.ok(manifest.exports['./ai-motion.css'])
    assert.ok(!manifest.exports['./business'] && !manifest.exports['./templates'])
  }
})

test('React and Vue keep the same UI catalog and host registry keys', () => {
  const ai = react.filter(c => c.chapter.startsWith('AI'))
  assert.equal(ai.length, 66)
  assert.equal(react.length - ai.length, 131)
  assert.ok(react.every(c => c.cases.length > 0))
  assert.deepEqual(paths(react), paths(vue))
  assert.equal(new Set(paths(react)).size, paths(react).length)
  for (const catalog of [react, vue]) {
    assert.doesNotMatch(JSON.stringify(catalog), /yuani(?:-vue)?\/(?:media|preview)\b|\bplanPage\b/)
  }
  assert.ok(react.every(c => !c.chapter.startsWith('业务组件')))
})
test('the local starter is isolated and uses the same optional website as the README', () => {
  assert.equal(siteUrl(' '), '')
  assert.equal(siteUrl('https://example.org/ui'), 'https://example.org/ui/')
  for (const invalid of ['javascript:alert(1)', 'http://example.org', 'https://localhost/', 'https://example.org/?id=1']) {
    assert.throws(() => siteUrl(invalid))
  }
  assert.ok(read('README.md').includes('npm run dev'))
  assert.deepEqual(readdirSync('welcome').sort(), [
    'index.html', 'main.js', 'react.js', 'stack.svg', 'style.css', 'vite.config.mjs', 'vue.js',
  ])
})
test('source tree and installable packages exclude gallery code and demo assets', () => {
  const forbidden = /(^|\/)(?:examples|demo|vue-examples|vueBasics|importDocs|BindingPreview)(?:\.|\/|$)|\.(?:vue|tsx|mp3|mp4|wav)$/i
  const privateModule = /\/(?:RecordPage|BusinessDashboard|BoardView|PageWidgets|business|workflows|planner|templates|ApprovalFlow|LeaveManager|ExpenseReport|AttendanceBoard|CustomerFollowUp|InventoryManager|BatchReview|ContactDirectory|AgendaList|StatusSummary|RankBoard|TargetProgress|PivotTable)\./
  assert.deepEqual(readdirSync('src/studio').sort(), ['controlDocs.ts', 'vueDocs.ts'])
  assert.equal(existsSync('src/demo'), false)
  assert.equal(existsSync('dist/sdk/examples'), false)
  for (const file of ['yuani.tgz','yuani-vue.tgz']) {
    const entries = execFileSync('tar', ['-tf', 'dist/downloads/' + file], { encoding:'utf8' }).split(/\r?\n/)
    assert.deepEqual(entries.filter(path => forbidden.test(path)), [])
    assert.deepEqual(entries.filter(path => /\/(?:welcome\/|index\.html$|vite\.config\.)/.test(path)), [])
    assert.deepEqual(entries.filter(path => privateModule.test(path)), [])
    const ai = entries.find(path => path.endsWith('/lib/ai.js'))
    assert.ok(ai)
    assert.doesNotMatch(execFileSync('tar', ['-xOf','dist/downloads/' + file,ai], {encoding:'utf8'}),
      /planForIntent|reviseUiPlan|suggestExamples/)
    assert.ok(entries.some(path => path.endsWith('/ui/Sender.js')))
    assert.ok(entries.some(path => path.endsWith('/ui/Input.js')))
    const notices = entries.find(path => path.endsWith('/THIRD_PARTY_NOTICES.txt'))
    assert.ok(notices)
    assert.match(execFileSync('tar', ['-xOf', 'dist/downloads/' + file, notices], {encoding:'utf8'}), /^fflate\r?$/m)
  }
})
test('on-demand imports from both packed SDKs include control styles without the primitive bundle', async t => {
  // Give the consumer its own package scope, so "yuani-react" cannot resolve back
  // to the source repository. Only the framework runtimes come from npm ci.
  const dir = mkdtempSync(join(process.cwd(), 'output', 'consumer-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  writeFileSync(join(dir, 'package.json'), '{"name":"ui-consumer","private":true,"type":"module"}')
  const entry = join(dir, 'entry.js')
  for (const [pkg, archive] of Object.entries(archives)) {
    const dest = join(dir, 'node_modules', pkg)
    mkdirSync(dest, { recursive: true })
    execFileSync('tar', ['-xf', 'dist/downloads/' + archive, '-C', dest, '--strip-components=1'])
    writeFileSync(entry, ['Switch', 'Segmented'].map(name =>
      "export { " + name + " } from '" + pkg + "/ui/" + name + "'"
    ).join('\n'))
    const result = await build({
      root: dir, configFile: false, publicDir: false, logLevel: 'error',
      build: { write: false, lib: { entry, formats: ['es'], fileName: 'consumer' } },
    })
    const output = [result].flat().flatMap(bundle => bundle.output)
    const css = output.filter(o => o.type === 'asset' && o.fileName.endsWith('.css')).map(o => o.source).join('')
    assert.match(css, /\.yuani-switch\b/)
    assert.match(css, /\.yuani-segmented\b/)
    assert.ok(!css.includes('.yuani-button--primary'), pkg + ' pulled in unrelated button styles')
    const modules = output.filter(o => o.type === 'chunk').flatMap(o => Object.keys(o.modules))
    assert.ok(modules.some(id => id.replaceAll('\\', '/').includes('/node_modules/' + pkg + '/')))
    assert.ok(!modules.some(id => id.includes('leaf-primitives-') || id.endsWith('/Primitives.js')))
  }
})
test('public modules and their style dependencies resolve', () => {
  const files = leaves('dist/sdk/ui')
  assert.deepEqual(files, leaves('dist/vue-sdk/ui'))
  for (const name of ['Input','Sender','AgentCursor','ScenarioRunner','ConfigProvider']) {
    assert.ok(files.includes(name + '.js'))
  }
  for (const dir of ['dist/sdk','dist/vue-sdk']) {
    for (const file of files) {
      const js = read(dir + '/ui/' + file)
      for (const [,css] of js.matchAll(/import ['"]([^'"]+\.css)['"]/g)) {
        assert.ok(existsSync(join(dir,'ui',css)), file + ': ' + css)
      }
    }
    const ui = read(dir+'/lib/ui.css')
    for (const [,css] of ui.matchAll(/@import ['"]([^'"]+)['"]/g)) {
      assert.ok(existsSync(join(dir,'lib',css)), css)
    }
  }
  for (const archive of ['yuani.tgz','yuani-vue.tgz','yuani-base.css']) {
    assert.ok(existsSync('dist/downloads/' + archive))
  }
})
test('UI plans accept registered paths and reject unknown or repeated keys', () => {
  const items = ['Input','Sender'].map(id => react.find(c => c.id === id).cases[0].path)
  const plan = parseUiPlan({version:1,layout:'auto',items})
  const changed = applyUiChange(plan,{type:'move',path:items[1],to:0})
  assert.equal(changed.items[0],items[1])
  for (const [pkg, context] of [['yuani-react', getUiContext(changed)], ['yuani-vue', getVueContext(changed)]]) {
    assert.equal(context.components.length, 2)
    assert.equal(context.package, pkg)
    assert.ok(context.imports.includes(pkg + '/ui'))
    assert.ok(context.imports.every(path => path.startsWith(pkg + '/')))
  }
  assert.throws(() => parseUiPlan({...plan,items:['Unknown/Example']}))
  assert.throws(() => parseUiPlan({...plan,items:[plan.items[0],plan.items[0]]}))
})
