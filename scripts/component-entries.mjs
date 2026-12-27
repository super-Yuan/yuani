import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import ts from 'typescript'
import { stylesFor } from './component-styles.mjs'
import { splitSheets } from './component-sheets.mjs'

// These JavaScript facades also import CSS. Bundlers may bypass a re-export
// marked as pure, discarding its stylesheet imports before CSS is processed.
export const componentSideEffects = ['**/*.css', '**/ui/*.js']

const read = (path) => readFileSync(path, 'utf8')
const uiOrder = [...read('src/lib/ui.css').matchAll(/@import ['"]\.\/([^'"]+)['"]/g)].map((m) => m[1])

// Keep the standalone sheet free of framework code, URLs, and CSS imports.
// Its rules are the same ones used by the components. No reset on the host page.
export function baseStyles() {
  const files = [
    'tokens.css',
    'config.css',
    'responsive.css',
    'primitives.css',
    'choice.css',
    'composition.css',
    'actions.css',
    'ai-motion.css',
  ]
  const css = [
    '/*!\n' + read('LICENSE').trimEnd() + '\n*/',
    '/* yuani · Base CSS | .yuani-button .yuani-input .yuani-card .yuani-badge | .yuani-config[data-yuani-scheme="dark"] */',
    ...files.map((file) => read('src/lib/' + file)),
  ].join('\n')
  if (/@import\b|url\s*\(/i.test(css)) throw Error('Base CSS must be self-contained')
  return css
}

// Resolve named re-exports to the actual implementation file. Importing a
// leaf should not initialise the registration, chart or editor barrels.
export async function writeComponentEntries(dir) {
  const lib = join(dir, 'lib')
  const dest = join(dir, 'ui')
  mkdirSync(dest, { recursive: true })
  const js = read(join(lib, 'Primitives.js'))
  const barrel = ts.createSourceFile('Primitives.js', js, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS)
  const load = (file) => import(pathToFileURL(resolve(lib, file)).href)
  const entries = new Map()
  for (const stmt of barrel.statements) {
    if (!ts.isExportDeclaration(stmt) || !stmt.moduleSpecifier) continue
    const file = stmt.moduleSpecifier.text
    const names = stmt.exportClause
      ? stmt.exportClause.elements.map((item) => item.name.text)
      : Object.keys(await load(file))
    for (const name of names) if (/^[A-Z]/.test(name)) entries.set(name, file)
  }
  const publicApi = await load('./index.js')
  for (const name of Object.keys(publicApi).filter((key) => /^[A-Z]/.test(key))) {
    if (!entries.has(name)) throw Error('Missing component entry: ' + name)
  }
  const order = [...uiOrder, 'ui.css']
  const leafStyles = splitSheets(lib)
  for (const [name, file] of entries) {
    const module = await load(file)
    if (!module[name] || module[name] !== publicApi[name]) throw Error('Invalid public component: ' + name)
    const styles = new Set(stylesFor(name))
    if (!styles.size) throw Error('Missing styles: ' + name)
    for (const style of styles) if (!order.includes(style)) throw Error(name + ' unknown style ' + style)
    // Import individual CSS modules so bundlers can deduplicate shared rules.
    const imports = order.filter((f) => styles.has(f)).flatMap((file) => leafStyles(file, name))
      .map((f) => `import '../lib/${f}'`)
    const code = `export { ${name}, ${name} as default } from '../lib/${file.slice(2)}'\n`
    writeFileSync(join(dest, name + '.js'), imports.join('\n') + '\n' + code)
    writeFileSync(join(dest, name + '.d.ts'), code)
  }
  console.log(dir, entries.size, 'on-demand component entries')
}
