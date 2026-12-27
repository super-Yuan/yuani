import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  existsSync,
  readdirSync,
  statSync,
  unlinkSync,
} from 'node:fs'
import { dirname } from 'node:path'
import { format } from 'prettier'
import { controlDocs, exampleSource } from '../src/studio/controlDocs.ts'
import { vueBasic } from '../src/studio/vueBasics.ts'
import { vueModule } from './vue-compiler.mjs'

const root = 'output/vue-native/'
const read = (path) => readFileSync(path, 'utf8')
const changed = Math.max(
  ...['scripts/vue-compiler.mjs', 'scripts/vue-generate.mjs', 'src/studio/vueDocs.ts'].map(
    (path) => statSync(path).mtimeMs,
  ),
)
const exampleChanges = Math.max(
  changed,
  statSync('src/studio/importDocs.ts').mtimeMs,
  statSync('src/studio/controlDocs.ts').mtimeMs,
)
const fresh = (src, dest, dependencies = changed) =>
  existsSync(dest) && statSync(dest).mtimeMs >= Math.max(dependencies, statSync(src).mtimeMs)
const save = (dest, source) => {
  mkdirSync(dirname(dest), { recursive: true })
  writeFileSync(dest, source)
}
for (const dir of ['lib', 'demo', 'studio']) {
  for (const file of readdirSync('src/' + dir)) {
    if (
      !/\.tsx?$/.test(file) ||
      /\.(test|d)\.ts$/.test(file) ||
      (dir === 'studio' && !/Docs\.ts$/.test(file))
    )
      continue
    const dest = root + dir + '/' + file.replace(/\.tsx?$/, '.js')
    const src = 'src/' + dir + '/' + file
    if (dir === 'lib' && existsSync('src/vue/' + file.replace(/\.tsx?$/, '.js'))) continue
    if (!fresh(src, dest)) save(dest, vueModule(read(src), src))
  }
}
for (const file of readdirSync('src/vue').filter((name) => name.endsWith('.js'))) {
  const dest = root + 'lib/' + file
  if (!fresh('src/vue/' + file, dest)) save(dest, read('src/vue/' + file))
}
const aliases = {
  ui: 'lib/Primitives',
  preview: 'lib/BindingPreview',
  native: 'lib/native',
  media: 'demo/media',
  tabular: 'lib/tabular',
  page: 'lib/pagePlan',
}
const names = new Set(Object.values(controlDocs).flatMap((doc) => doc.cases.map(([file]) => file)))
names.add('ProjectForm')
for (const file of names) {
  const src = 'src/studio/examples/' + file + '.tsx'
  const output = 'output/vue-sources/' + file + '.vue'
  const preview = 'output/vue-previews/' + file + '.vue'
  const manual = vueBasic(file)
  const raw = file === 'ProjectForm' ? '' : exampleSource(read(src))
  const custom = manual
  if (
    fresh(manual ? 'src/studio/vueBasics.ts' : src, output, exampleChanges) &&
    fresh(
      custom ? 'src/studio/vueBasics.ts' : src,
      preview,
      exampleChanges,
    ) &&
    !read(output).includes("import 'yuani-vue/ui.css'")
  )
    continue
  const source =
    custom ??
    '<script>\n' +
      (
        await format(vueModule(raw, src, true), {
          parser: 'babel',
          semi: false,
          singleQuote: true,
          printWidth: 104,
        })
      ).replace(/<\/script/gi, '<\\/script') +
      '</script>\n'
  if (/\bfrom ['"](?:react|lucide-react|yuani\/)/.test(source)) throw Error('Invalid Vue source ' + file)
  save(output, source)
  save(
    preview,
    source
      .replace(/^((?:import [^\n]*|\}) from ['"]yuani-vue\/ui)\/\w+(['"])/gm, '$1$2')
      .replace(/^((?:import [^\n]*|\}) from )(['"])yuani-vue\/([\w.]+)\2/gm, (_, prefix, quote, name) => {
        if (!aliases[name]) throw Error('Unresolved preview module ' + name)
        return prefix + quote + '../vue-native/' + aliases[name] + '.js' + quote
      }),
  )
}
for (const dir of ['output/vue-previews', 'output/vue-sources']) {
  for (const file of readdirSync(dir)) {
    if (file === 'vueBridge.ts' || (file.endsWith('.vue') && !names.has(file.slice(0, -4))))
      unlinkSync(dir + '/' + file)
  }
}
console.log(
  'Vue 3 · ' + (names.size - 1) + ' examples, ' + Object.keys(controlDocs).length + ' documented controls',
)

