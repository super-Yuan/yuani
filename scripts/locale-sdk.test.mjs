// Run after both SDKs have been built. No browser globals are installed.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import ts from 'typescript'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'

// Check literal keys in the emitted modules, including those added by the
// packaging transform. Prefixes concatenated with user data are not keys.
function staticLabels(directory) {
  const keys = new Set()
  function collect(node) {
    if (!node) return
    if (ts.isStringLiteralLike(node) && /\p{Script=Han}/u.test(node.text)) keys.add(node.text)
    if (ts.isConditionalExpression(node)) {
      collect(node.whenTrue)
      collect(node.whenFalse)
    }
  }
  function visit(node) {
    if (ts.isCallExpression(node)) {
      const callee = node.expression
      if ((ts.isIdentifier(callee) && callee.text === 't') ||
          (ts.isPropertyAccessExpression(callee) && callee.name.text === 't'))
        collect(node.arguments[0])
    }
    ts.forEachChild(node, visit)
  }
  for (const file of readdirSync(directory)) {
    if (!file.endsWith('.js')) continue
    const code = readFileSync(new URL(file, directory), 'utf8')
    if (code.includes('useYuaniLocale')) visit(ts.createSourceFile(file, code, ts.ScriptTarget.Latest))
  }
  return [...keys]
}

for (const framework of ['react', 'vue']) {
  const react = framework === 'react'
  const location = react ? 'sdk' : 'vue-sdk'
  const load = (name) => import(`../dist/${location}/lib/${name}.js`)
  test(`${framework} SDK provides English for emitted translation keys`, async () => {
    const { createFormatter, enUS } = await load('locale')
    const formatter = createFormatter(enUS)
    const keys = staticLabels(new URL(`../dist/${location}/lib/`, import.meta.url))
    assert.ok(keys.includes('下一页'))
    assert.deepEqual(keys.filter((key) => /\p{Script=Han}/u.test(formatter.t(key))), [])
  })
  test(`${framework} SDK isolates concurrent SSR requests and preserves labels supplied by the app`, async () => {
    const { enUS, zhCN, useYuaniLocale } = await load('locale')
    const { ConfigProvider } = await load('ConfigProvider')
    const { Pagination } = await load('Pagination')
    const { DatePicker } = await load('DatePicker')
    const { NumberInput } = await load('NumberInput')
    const { RegularTable } = await load('RegularTable')
    const { CodeEditor } = await load('CodeEditor')
    const el = react ? createElement : h
    const example = () => {
      const lang = useYuaniLocale()
      return el('output', null, lang.name + ' / ' + lang.formatCurrency(100.75))
    }
    const Example = react
      ? example
      : {
          setup() {
            const lang = useYuaniLocale()
            return () => h('output', null, lang.name + ' / ' + lang.formatCurrency(100.75))
          },
        }
    const provider = (props, content) =>
      react
        ? createElement(ConfigProvider, props, ...content())
        : h(ConfigProvider, props, { default: content })
    const page = (locale) =>
      provider({ locale, currency: 'GBP' }, () => [
        el(Example),
        el(Pagination, { total: 125 }),
        provider({ messages: { 下一页: 'CUSTOM' }, dir: 'rtl' }, () => [
          el(Pagination, { total: 55 }),
          el(DatePicker, { type: 'monthrange' }),
          el(DatePicker, { placeholder: '下一页' }),
          el(NumberInput, { mode: 'currency', value: 4500 }),
          el(RegularTable, {
            columns: [{ key: 'label', title: '原始列名', render: (row) => row.label }],
            rows: [],
            rowKey: (row) => row.id,
          }),
          el(CodeEditor, { value: '下一页' }),
        ]),
        el(Pagination, { total: 20 }),
      ])
    const render = (locale) =>
      react
        ? Promise.resolve(renderToStaticMarkup(page(locale)))
        : renderToString(createSSRApp({ render: () => page(locale) }))
    const [first, second, third] = await Promise.all([render(enUS), render(zhCN), render(enUS)])
    for (const html of [first, third]) {
      assert.match(html, /lang="en-US"/)
      assert.match(html, /dir="rtl"/)
      assert.match(html, /en-US \/ £100\.75/)
      assert.match(html, /Select month range/)
      assert.match(html, /No data/)
      assert.match(html, /Code editor/i)
      assert.equal(html.match(/aria-label="Next page"/g)?.length, 2)
      assert.equal(html.match(/aria-label="CUSTOM"/g)?.length, 1)
      assert.ok(html.includes('下一页') && html.includes('原始列名'))
      assert.ok(html.includes('£') && html.includes('4,500'))
    }
    assert.match(second, /lang="zh-CN"/)
    assert.match(second, /选择月份范围/)
    assert.match(second, /暂无数据/)
    assert.match(second, /代码编辑器/)
    assert.ok(!second.includes('Next page'))
  })
  test(`${framework} localizes nested controls without translating user-supplied row and column names`, async () => {
    const { enUS } = await load('locale')
    const { ConfigProvider } = await load('ConfigProvider')
    const { Button } = await load('Elements')
    const { TableFilter } = await load('TableControls')
    const { EditableTable } = await load('EditableTable')
    const { NamedViews } = await load('NamedViews')
    const el = react ? createElement : h
    const content = () => [
      el(Button, { mode: 'split', items: [], onSelect() {} }),
      el(TableFilter, { label: '保存', rows: [], read: String, value: ['确认'], apply() {} }),
      el(NamedViews, { manager: true, read: () => ({}), apply() {}, reset() {} }),
      el(EditableTable, {
        rows: [{ id: 1, amount: 12 }],
        columns: [{ key: 'amount', title: '保存', editable: true }],
        rowKey: (row) => row.id,
        rowLabel: () => '取消',
        onChange() {},
      }),
    ]
    const props = { locale: enUS }
    const html = react
      ? renderToStaticMarkup(el(ConfigProvider, props, ...content()))
      : await renderToString(createSSRApp({ render: () => h(ConfigProvider, props, { default: content }) }))
    assert.match(html, /aria-label="More Operations"/i)
    assert.match(html, /aria-label="Filter 保存, 1 selected"/)
    assert.match(html, /aria-label="Named View"/i)
    assert.match(html, /aria-label="Edit 取消 · 保存"/)
  })
}
