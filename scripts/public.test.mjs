import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { getUiContext, parseUiPlan, applyUiChange } from 'yuani/ai'

const read = path => readFileSync(path, 'utf8')
const react = JSON.parse(read('dist/sdk/yuani.catalog.json'))
const vue = JSON.parse(read('dist/vue-sdk/yuani.catalog.json'))
const paths = docs => docs.flatMap(c => c.cases.map(d => d.path))
const leaves = dir => readdirSync(dir).filter(x => x.endsWith('.js')).sort()

test('both frameworks ship the same public examples', () => {
  const ai = react.filter(c => c.chapter.startsWith('AI'))
  assert.equal(ai.length, 66)
  assert.equal(react.length - ai.length, 131)
  assert.equal(paths(ai).length, 212)
  assert.equal(paths(react).length, 822)
  assert.deepEqual(paths(react), paths(vue))
  assert.equal(new Set(paths(react)).size, 822)
  assert.ok(react.every(c => !c.chapter.startsWith('业务组件')))
  for (const path of paths(react)) {
    const file = path.split('/')[1]
    assert.ok(existsSync('dist/sdk/examples/' + file + '.tsx'), path)
    assert.ok(existsSync('dist/vue-examples/' + file + '.vue'), path)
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
test('UI plans accept registered paths and reject unknown or repeated examples', () => {
  const plan = parseUiPlan({version:1,layout:'auto',items:['Input/TravelTags','BarChart/RailBars']})
  const changed = applyUiChange(plan,{type:'move',path:'BarChart/RailBars',to:0})
  assert.equal(changed.items[0],'BarChart/RailBars')
  assert.equal(getUiContext(changed).components.length,2)
  assert.throws(() => parseUiPlan({...plan,items:['Unknown/Example']}))
  assert.throws(() => parseUiPlan({...plan,items:[plan.items[0],plan.items[0]]}))
})
