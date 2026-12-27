// Localize presentation literals in published components without pulling in
// studio code. Only consider literal leaves of JSX / h() calls, never the
// expression as a whole. A caller's row, child, callback, id or option value
// must flow through byte for byte. React and Vue share these rules.
import ts from 'typescript'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const han = /[\u3400-\u9fff]/
const labels =
  /^(?:aria-(?:label|description|valuetext|roledescription)|alt|placeholder|title|label|description|tooltip|emptyText|empty|hint|message|\w+(?:Label|Title|Placeholder|Text))$/
const view = /^(?:_?jsx[s]?|__h|h)$/
function componentBody(n, vue) {
  if (vue)
    return (
      ts.isMethodDeclaration(n) &&
      n.name.getText() === 'setup' &&
      ts.isObjectLiteralExpression(n.parent) &&
      ts.isCallExpression(n.parent.parent) &&
      /^(?:__)?defineComponent$/.test(n.parent.parent.expression.getText())
    )
  return (
    (ts.isFunctionDeclaration(n) && ts.isSourceFile(n.parent) && /^[A-Z]/.test(n.name?.text || '')) ||
    ((ts.isFunctionExpression(n) || ts.isArrowFunction(n)) &&
      ts.isVariableDeclaration(n.parent) &&
      /^[A-Z]/.test(n.parent.name.getText()) &&
      ts.isSourceFile(n.parent.parent.parent.parent))
  )
}

export function localizeView(code, framework) {
  if (!han.test(code) || code.includes('__useYuaniLocale')) return code
  const vue = framework === 'vue'
  const src = ts.createSourceFile('view.js', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS)
  const edits = []
  function literal(n) {
    if (!n) return
    if (ts.isStringLiteralLike(n)) {
      if (han.test(n.text))
        edits.push({
          start: n.getStart(),
          end: n.end,
          value: '__yuaniLocale.t(' + n.getText() + ')',
        })
    } else if (ts.isParenthesizedExpression(n)) literal(n.expression)
    else if (ts.isArrayLiteralExpression(n)) n.elements.forEach(literal)
    else if (ts.isConditionalExpression(n)) {
      literal(n.whenTrue)
      literal(n.whenFalse)
    } else if (ts.isBinaryExpression(n)) {
      if (n.operatorToken.kind === ts.SyntaxKind.PlusToken) {
        literal(n.left)
        literal(n.right)
      } else if (
        [
          ts.SyntaxKind.QuestionQuestionToken,
          ts.SyntaxKind.BarBarToken,
          ts.SyntaxKind.AmpersandAmpersandToken,
        ].includes(n.operatorToken.kind)
      )
        literal(n.right)
    } else if (ts.isCallExpression(n) && n.expression.getText() === '__content') literal(n.arguments[0])
  }
  function attributes(n) {
    if (!n) return
    if (ts.isCallExpression(n) && n.expression.getText() === '__attributes') return attributes(n.arguments[1])
    if (!ts.isObjectLiteralExpression(n)) return
    for (const p of n.properties)
      if (ts.isPropertyAssignment(p)) {
        const key = p.name.text
        if (labels.test(key) || key === 'children') literal(p.initializer)
      }
  }
  function visit(n) {
    if (ts.isCallExpression(n) && view.test(n.expression.getText())) {
      attributes(n.arguments[1])
      if (vue) literal(n.arguments[2])
    }
    ts.forEachChild(n, visit)
  }
  function inspect(n) {
    if (!componentBody(n, vue) || !n.body) return ts.forEachChild(n, inspect)
    // A module may contain both manually localized and generated components.
    if (n.body.getText().includes('useYuaniLocale(')) return
    const before = edits.length
    visit(n.body)
    if (before === edits.length) return
    const init = 'const __yuaniLocale = __useYuaniLocale();\n'
    if (ts.isBlock(n.body))
      edits.push({
        start: n.body.getStart() + 1,
        end: n.body.getStart() + 1,
        value: '\n' + init,
      })
    else {
      edits.push({
        start: n.body.getStart(),
        end: n.body.getStart(),
        value: '{' + init + 'return ',
      })
      edits.push({ start: n.body.end, end: n.body.end, value: ';}' })
    }
  }
  inspect(src)
  if (!edits.length) return code
  let result = "import { useYuaniLocale as __useYuaniLocale } from './localeContext.js';\n"
  let end = 0
  for (const change of edits.sort((a, b) => a.start - b.start || a.end - b.end)) {
    if (change.start < end) throw new Error('Overlapping SDK localization changes')
    result += code.slice(end, change.start) + change.value
    end = change.end
  }
  return result + code.slice(end)
}

export function localizeSdk(directory, framework) {
  for (const name of readdirSync(directory)) {
    if (!name.endsWith('.js')) continue
    const file = join(directory, name)
    const code = readFileSync(file, 'utf8')
    if (!code.includes(framework === 'vue' ? 'defineComponent' : 'react/jsx-runtime')) continue
    const updated = localizeView(code, framework)
    if (updated !== code) writeFileSync(file, updated)
  }
}
