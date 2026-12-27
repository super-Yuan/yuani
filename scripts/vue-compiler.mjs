// The component catalog is a single source of truth for behavior and markup.
// Lower its typed JSX at build time. No JSX interpreter, framework bridge or
// runtime code generation is included in the Vue package.
import ts from 'typescript'
import { vueDoc } from '../src/studio/vueDocs.ts'

const options = {
  module: ts.ModuleKind.ESNext,
  target: ts.ScriptTarget.ES2022,
  jsx: ts.JsxEmit.React,
  jsxFactory: '__node',
  jsxFragmentFactory: 'Fragment',
  removeComments: true,
  newLine: ts.NewLineKind.LineFeed,
}
const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed })
const parse = (text) => ts.createSourceFile('module.js', text, ts.ScriptTarget.ESNext, true, ts.ScriptKind.JS)
const isComponent = (name) => /^[A-Z]/.test(name)
const isComposable = (name) => /^use[A-Z]/.test(name)
const exported = (node) => node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
const defaultExport = (node) => node.modifiers?.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword)
const attr = (node, name) =>
  ts.isObjectLiteralExpression(node) && node.properties.some((x) => x.name?.text === name)

export function vueModule(source, file, example = false) {
  let js = ts
    .transpileModule(source, { compilerOptions: options, fileName: file })
    .outputText.replace(/from (['"])lucide-react\1/g, "from 'lucide-vue-next'")
    .replace(/(['"])yuani\//g, '$1yuani-vue/')
    .replace(/(['"])(\.\.?\/[^'"\n]+)\.tsx?\1/g, '$1$2.js$1')
    .replace(/\.nativeEvent\b/g, '')
  if (file.endsWith('/lib/ai.ts')) js = js.replace("package: 'yuani'", "package: 'yuani-vue'")
  if (file.endsWith('controlDocs.ts') || /Docs\.ts$/.test(file)) {
    js = vueDoc(js.replace(/\bexport function exampleSource[\s\S]*$/, ''))
  }
  if (example) js = js.replaceAll('npm install ./yuani.tgz', 'npm install ./yuani-vue.tgz')
  if (file.endsWith('/ResourceLink.tsx'))
    js = js
      .replaceAll("'React'", "'Vue 3'")
      .replace('https://zh-hans.react.dev/learn', 'https://cn.vuejs.org/guide/introduction.html')
  const ast = parse(js)
  const vue = new Set(),
    helpers = new Set()
  const api = (name) => {
    vue.add(name)
    return name === 'Fragment' ? name : '__' + name
  }
  const helper = (name) => {
    helpers.add(name)
    return '__' + name
  }
  let scope
  function setup(line) {
    if (!scope) throw new Error('Missing setup in ' + file + ': ' + line)
    scope.setup.push(line)
  }
  function render(node) {
    if (!node) return ''
    if (ts.isImportDeclaration(node) && node.moduleSpecifier.text === 'react') return ''
    if (ts.isFunctionDeclaration(node) && (isComponent(node.name.text) || isComposable(node.name.text))) {
      return component(node)
    }
    if (
      ts.isVariableDeclaration(node) &&
      ts.isArrayBindingPattern(node.name) &&
      node.initializer?.expression?.text === 'useState'
    ) {
      const [value, setter] = node.name.elements.map((e) => e.getText(ast))
      const key = '__' + (/^\w+$/.test(value) ? value : 'field' + ++scope.id) + 'State'
      const initial = node.initializer.arguments[0]
      let expr = initial ? render(initial) : 'undefined'
      if (initial && (ts.isArrowFunction(initial) || ts.isFunctionExpression(initial)))
        expr = '(' + expr + ')()'
      const literal =
        !initial ||
        ts.isLiteralExpression(initial) ||
        [ts.SyntaxKind.NullKeyword, ts.SyntaxKind.TrueKeyword, ts.SyntaxKind.FalseKeyword].includes(
          initial.kind,
        ) ||
        (ts.isArrayLiteralExpression(initial) && !initial.elements.length) ||
        (ts.isObjectLiteralExpression(initial) && !initial.properties.length)
      if (literal) setup('const ' + key + ' = ' + api('shallowRef') + '(' + expr + ');')
      else setup('const ' + key + ' = ' + api('shallowRef') + '(); let ' + key + 'Ready = false;')
      if (setter)
        setup(
          'const ' +
            setter +
            ' = next => { ' +
            key +
            '.value = typeof next === "function" ? next(' +
            key +
            '.value) : next };',
        )
      if (literal) return value + ' = ' + key + '.value'
      return (
        value +
        ' = (' +
        key +
        'Ready || (' +
        key +
        'Ready = true, ' +
        key +
        '.value = ' +
        expr +
        '), ' +
        key +
        '.value)'
      )
    }
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const name = node.expression.text
      if (name === 'memo') return component(node.arguments[0], true)
      if (name === '__node' || name === 'createElement') {
        const [tag, props, ...children] = node.arguments
        const type = render(tag)
        const plain = props && ts.isObjectLiteralExpression(props)
        const attrs = plain
          ? '{' +
            props.properties
              .map((property) => {
                const name = property.name?.text
                const target =
                  name === 'className'
                    ? 'class'
                    : name === 'htmlFor' && ts.isStringLiteral(tag)
                      ? 'for'
                      : name === 'ref' && !ts.isStringLiteral(tag) && type !== 'Fragment'
                        ? 'elementRef'
                        : undefined
                if (!target) return render(property)
                return (
                  target +
                  ': ' +
                  (ts.isShorthandPropertyAssignment(property) ? name : render(property.initializer))
                )
              })
              .join(',') +
            '}'
          : render(props) || 'null'
        const body = children.length ? ', [' + children.map(render).join(',') + ']' : ''
        if (type === 'Fragment') return api('h') + '(' + api('Fragment') + ',' + attrs + body + ')'
        const spread =
          props && ts.isObjectLiteralExpression(props) && props.properties.some(ts.isSpreadAssignment)
        if (ts.isStringLiteral(tag) && !(spread && !body)) {
          const staticNames =
            plain &&
            props.properties.every(
              (p) =>
                p.name &&
                /^(?:className|htmlFor|class|id|type|value|key|tabIndex|title|name|disabled|checked|required|role|hidden|width|height|fill|stroke|d|viewBox|x|y|r|cx|cy|onClick|onFocus|onBlur|onSubmit|onInput|onScroll|aria-.+|data-.+)$/.test(
                  p.name.text,
                ),
            )
          const normalized =
            attrs === 'null' || staticNames ? attrs : helper('attributes') + '(' + type + ',' + attrs + ')'
          return api('h') + '(' + type + ',' + normalized + body + ')'
        }
        if (
          !spread &&
          /^[A-Z]\w*$/.test(type) &&
          !attr(props, 'children') &&
          !children.some(ts.isArrowFunction)
        ) {
          const a = attrs
          // Evaluate child expressions in the owner's render so that their
          // reactive dependencies belong to the correct Vue instance.
          return (
            api('h') +
            '(' +
            type +
            ',' +
            a +
            (body ? ', ' + helper('content') + '(' + body.slice(2) + ')' : '') +
            ')'
          )
        }
        return helper('element') + '(' + type + ',' + attrs + body + ')'
      }
      if (isComposable(name)) {
        if (!scope) throw new Error(file + ' unscoped ' + name)
        const key = '__' + name.slice(3) + ++scope.id
        const args = node.arguments.map(render)
        if (name === 'useDeferredValue') return args[0]
        if (name === 'useYuaniLocale') {
          setup('const ' + key + ' = useYuaniLocale();')
          return key
        }
        if (name === 'useId') {
          setup('const ' + key + ' = ' + api('useId') + '();')
          return key
        }
        if (name === 'useRef') {
          setup('let ' + key + ';')
          return '(' + key + ' ??= {current: ' + (args[0] || 'undefined') + '})'
        }
        if (name === 'useState') throw new Error('Unsupported state binding ' + file)
        if (name === 'useMemo' || name === 'useCallback') {
          setup('const ' + key + ' = ' + helper('derive') + '();')
          if (name === 'useCallback') args[0] = '()=>(' + args[0] + ')'
        } else if (['useLayoutEffect', 'useEffect', 'useImperativeHandle'].includes(name)) {
          setup('const ' + key + ' = ' + helper('afterPatch') + '();')
          if (name === 'useImperativeHandle') {
            scope.expose = true
            return (
              key +
              '(() => { const target = ' +
              args[0] +
              '; ' +
              helper('attach') +
              '(target,(' +
              args[1] +
              ')()); return () => __attach(target,null) },' +
              (args[2] || 'undefined') +
              ')'
            )
          }
        } else setup('const ' + key + ' = ' + name + '();')
        return key + '(' + args.join(',') + ')'
      }
    }
    if (ts.isIdentifier(node) && node.text === 'Fragment') return api('Fragment')
    let start = node.getStart(ast),
      result = ''
    ts.forEachChild(node, (child) => {
      result += js.slice(start, child.getStart(ast)) + render(child)
      start = child.end
    })
    return result + js.slice(start, node.end)
  }

  function component(node, inline = false) {
    const parent = scope
    scope = { setup: [], id: 0 }
    const name = node.name.text
    const params = node.parameters.map(render).join(',')
    const body = render(node.body).slice(1, -1)
    const init = scope.setup.join('\n')
    const prefix = exported(node) && !defaultExport(node) ? 'export ' : ''
    // Forward template refs through the public mode switch to the active control.
    if (
      [
        'Table',
        'List',
        'TimePicker',
        'Checkbox',
        'Radio',
        'Badge',
        'Tree',
        'Button',
        'Input',
        'DatePicker',
        'Slider',
      ].includes(name)
    )
      scope.expose = true
    const fields = scope.expose ? 'const __handle = ' + helper('exposeHandle') + '(__ctx);' : ''
    let result
    if (isComposable(name)) {
      result = prefix + 'function ' + name + '() {' + init + '\nreturn (' + params + ')=>{' + body + '} }'
    } else {
      const handle = scope.expose ? ',__handle' : ''
      const input = params ? 'const ' + params + ' = ' + helper('inputs') + '(__ctx' + handle + ');' : ''
      const def =
        api('defineComponent') +
        '({ name: "' +
        name +
        '", inheritAttrs: false, setup(_,__ctx) {' +
        fields +
        '\n' +
        init +
        '\nreturn ()=>{' +
        input +
        '\n' +
        body +
        '} } })'
      result = inline
        ? def
        : prefix +
          'const ' +
          name +
          ' = ' +
          def +
          ';' +
          (defaultExport(node) ? '\nexport default ' + name + ';' : '')
    }
    scope = parent
    return result
  }
  const code = ast.statements.map(render).join('\n')
  const imports = (keys, path) =>
    keys.size === 0
      ? ''
      : 'import { ' +
        [...keys].map((k) => (k === 'Fragment' ? k : k + ' as __' + k)).join(', ') +
        " } from '" +
        path +
        "';\n"
  const result = imports(vue, 'vue') + imports(helpers, example ? 'yuani-vue/native' : './native.js') + code
  const out = parse(result)
  if (out.parseDiagnostics.length) {
    const err = out.parseDiagnostics[0]
    throw new Error(file + ' ' + err.messageText + ' ' + result.slice(err.start - 95, err.start + 95))
  }
  let text = printer.printFile(out)
  if (example) {
    for (const key of [...vue, ...helpers]) {
      if (key === 'Fragment' || new RegExp('\\b' + key + '\\b').test(js)) continue
      text = text.replace(key + ' as __' + key, key).replace(new RegExp('\\b__' + key + '\\b', 'g'), key)
    }
  }
  return text
}
