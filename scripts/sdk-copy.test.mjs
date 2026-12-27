import test from 'node:test'
import assert from 'node:assert/strict'
import { localizeView } from './sdk-copy.mjs'

for (const framework of ['react', 'vue']) {
  test(framework + ' translates copy, never identifiers, option values or incoming data', () => {
    const render =
      framework === 'react'
        ? 'export function Picker({row}){ return _jsxs("div",{title:"详情",children:[row.title,_jsx("button",{value:"保存",children:row.name||"保存"})]}) }'
        : 'const Picker=__defineComponent({setup(row){ return ()=>__h("div",{title:"详情"},[row.title,__h("button",{value:"保存"},__content(row.name||"保存"))]) }})'
    const manual = framework === 'react'
      ? 'function Manual(){const {t}=useYuaniLocale();return _jsx("div",{children:t("详情")})}'
      : 'const Manual=__defineComponent({setup(){const {t}=useYuaniLocale();return ()=>__h("div",{},t("详情"))}})'
    const output = localizeView(manual + ';' + render, framework)
    assert.ok(output.includes(manual))
    assert.match(output, /title:__yuaniLocale.t\("详情"\)/)
    assert.match(output, /row.name\|\|__yuaniLocale.t\("保存"\)/)
    assert.match(output, /value:"保存"/)
    assert.doesNotMatch(output, /\.t\(row\./)
    assert.equal(output.match(/__useYuaniLocale\(\)/g)?.length, 1)
    assert.equal(localizeView(output, framework), output)
  })
}
test('do not introduce dependencies into ordinary modules or templates without display text', () => {
  for (const code of [
    'function model(){return "请输入"}',
    'export const Picker=()=>_jsx("button",{value:"保存",children:props.children})',
    'export const Button=()=>_jsx("button",{children:"Save"})',
  ])
    assert.equal(localizeView(code, 'react'), code)
})
