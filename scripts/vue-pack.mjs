import { execFileSync } from 'node:child_process'
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  copyFileSync,
  renameSync,
  existsSync,
} from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import { vueDoc } from '../src/studio/vueDocs.ts'
import { vueLicenses } from './notices.mjs'
import { componentSideEffects, writeComponentEntries } from './component-entries.mjs'
import { copySdkGuides } from './sdk-guides.mjs'
import { localizeSdk } from './sdk-copy.mjs'

const read = (file) => readFileSync(file, 'utf8')
const pkg = JSON.parse(read('package.json'))
const stage = 'dist/vue-sdk'
const modules = 'output/vue-native'
const save = (file, content) => writeFileSync(join(stage, file), content)
const exports = Object.fromEntries(
  Object.entries(pkg.exports).map(([key, original]) => [
    key,
    JSON.parse(JSON.stringify(original).replaceAll('./dist/sdk/', './')),
  ]),
)
exports['./native'] = { types: './lib/native.d.ts', import: './lib/native.js' }

// Retain the public data, chart and event contracts. Emit Vue constructor
// signatures, including type parameters for tables and virtualized lists.
function declarations(code, file) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)
  const result = source.statements
    .map((node) => {
      if (ts.isTypeAliasDeclaration(node) && node.name.text === 'IconGlyph')
        return 'type IconGlyph = import("lucide-vue-next").LucideIcon;'
      if (ts.isTypeAliasDeclaration(node) && file === join('lib', 'Choice.d.ts') && node.name.text === 'RadioProps')
        return node.getText().replace(/;$/, '') + ` & {
          modelValue?: boolean
          defaultChecked?: boolean
          readOnly?: boolean
          'onUpdate:modelValue'?: (value: boolean) => void
          'onUpdate:checked'?: (checked: boolean) => void
        };`
      if (ts.isTypeAliasDeclaration(node) && node.name.text === 'SwitchProps')
        return node.getText().replace(/;$/, '') + ` & {
          modelValue?: SwitchValue
          defaultChecked?: boolean
          readOnly?: boolean
          'onUpdate:modelValue'?: (value: SwitchValue) => void
          'onUpdate:checked'?: (checked: boolean) => void
        };`
      if (ts.isTypeAliasDeclaration(node) && ['TooltipProps', 'DialogProps', 'BreadcrumbProps'].includes(node.name.text)) {
        const field = node.name.text === 'BreadcrumbProps' ? 'expanded' : 'open'
        return node.getText().replace(/;$/, '').replace(/\bonOpenChange:/, 'onOpenChange?:') +
          " & { 'onUpdate:" + field + "'?: (value: boolean) => void };"
      }
      if (ts.isFunctionDeclaration(node) && /^[A-Z]/.test(node.name.text)) {
        const generics = node.typeParameters
          ? '<' + node.typeParameters.map((p) => p.getText()).join(', ') + '>'
          : ''
        const props = node.parameters[0]?.type?.getText() ?? '{}'
        // DefineComponent infers defaults by mapping all native attributes.
        // For mode unions that loses variant-only keys and overflows h() inference.
        const modes = ['InputProps', 'SelectProps', 'DialogProps', 'DatePickerProps', 'SliderProps', 'RatingProps', 'TimePickerProps', 'TreeProps']
        const signature = modes.includes(props)
          ? 'new () => import("vue").ComponentPublicInstance<' + props + '>'
          : generics
          ? generics + '(props: ' + props + ') => import("vue").VNode'
          : 'import("vue").DefineComponent<' + props + '>'
        return 'export declare const ' + node.name.text + ': ' + signature + ';'
      }
      if (ts.isImportDeclaration(node) && node.moduleSpecifier.text === 'react') return ''
      return node.getText()
    })
    .join('\n')
    .replace(/(['"])(\.\.?\/[^'"]+)\.tsx?\1/g, '$1$2.js$1')
    .replace(
      /import\("react"\)\.ForwardRefExoticComponent<.+?>\s*&\s*import\("react"\)\.RefAttributes<SVGSVGElement>>/g,
      'import("vue").Component',
    )
    .replace(/import\("react"\)\.NamedExoticComponent/g, 'import("vue").DefineComponent')
    .replace(/import\("react\/jsx-runtime"\)\.JSX\.Element/g, 'import("vue").VNode')
    .replace(/(?:import\("react"\)\.|React\.)/g, '')
    .replace(/\bDispatch<SetStateAction<([^<>]+)>>/g, '(next: $1 | ((previous: $1) => $1)) => void')
    .replace(/ReactNode/g, 'import("vue").VNodeChild')
    .replace(/ReactElement/g, 'import("vue").VNode')
    .replace(/\bComponentType\b/g, 'import("vue").Component')
    .replace(/ComponentPropsWith(?:out)?Ref<('[a-z0-9]+')>/g, 'import("vue").NativeElements[$1]')
    .replace(/\bCSSProperties\b/g, 'import("vue").CSSProperties')
    .replace(/\bAriaAttributes\b/g, 'import("vue").AriaAttributes')
    .replace(/\bTdHTMLAttributes<\w+>/g, 'import("vue").NativeElements["td"]')
    .replace(/\bHTMLAttributes<\w+>/g, 'import("vue").HTMLAttributes')
    .replace(/\bKey\b/g, '(string | number | symbol)')
    .replace(/\bRefObject<([^>]+)>/g, 'import("vue").Ref<$1>')
    .replace(/(?<!\.)\bRef<([^>]+)>/g, 'import("vue").Ref<$1 | null> | ((el: $1 | null) => void)')
    .replace(/\b(KeyboardEvent|PointerEvent)<\w+>/g, '$1')
    .replace(/\bchildren:/g, 'children?:')
    .replace(/\bclassName\b/g, 'class')
    .replaceAll("'maxLength'", "'maxlength'")
    .replaceAll("'autoComplete'", "'autocomplete'")
    .replaceAll("'readOnly'", "'readonly'")
    .replaceAll("'autoFocus'", "'autofocus'")
    .replaceAll("'inputMode'", "'inputmode'")
    .replaceAll("'onKeyDown'", "'onKeydown'")
    .replaceAll("'lucide-react'", "'lucide-vue-next'")
    .replaceAll('React key', 'Vue key')
  return result + '\n'
}
for (const dir of ['lib', 'studio']) {
  const path = join(stage, dir)
  mkdirSync(path, { recursive: true })
  for (const file of readdirSync(join(modules, dir))) {
    if (!file.endsWith('.js')) continue
    const source = read(join(modules, dir, file))
    if (
      /(?:from|import)\s*['"](?:react|react-dom|lucide-react|yuani)['"/]|\b(?:adaptYuani|vueBridge)\b/.test(
        source,
      )
    ) {
      throw new Error('Non-Vue dependency in ' + file)
    }
    // Multi-component modules also contain other controls. Let a bundler drop
    // unused Vue component definitions and the dependencies only they need.
    const code =
      dir === 'lib'
        ? source.replace(/^(export const \w+ = )((?:__)?defineComponent\(\{)/gm, '$1/* @__PURE__ */ $2')
        : source
    save(join(dir, file), code)
    const declaration = join(dir, file.replace(/\.js$/, '.d.ts'))
    const origin = join('dist/sdk', declaration)
    if (existsSync(origin)) save(declaration, declarations(read(origin), declaration))
  }
}
save(
  'lib/localeContext.d.ts',
  "export { setSiteTranslator } from './localeSite.js'\n" +
    "export declare const localeKey: import('vue').InjectionKey<import('vue').ComputedRef<import('./localeCore.js').LocaleFormatter>>\n" +
    "export declare function useYuaniLocale(): import('./localeCore.js').LocaleFormatter\n",
)
save(
  'lib/native.d.ts',
  'export function attributes(tag: string, attrs: object): Record<string, unknown>\n' +
    'export function content(nodes: import("vue").VNodeChild[]): { default: () => import("vue").VNodeChild[] }\n' +
    'export function element(tag: string | import("vue").Component, attrs: object | null, children?: import("vue").VNodeChild): import("vue").VNode\n' +
    'export function afterPatch(): (run: () => void | (() => void), keys?: unknown[]) => void\n' +
    'export function derive(): <T>(read: () => T, keys?: unknown[]) => T\n' +
    'export function inputs(ctx: import("vue").SetupContext, handle?: unknown, scoped?: boolean): Record<string, unknown>\n' +
    'export function attach(target: unknown, node: unknown): void\n' +
    'export function exposeHandle(ctx: import("vue").SetupContext): (value: unknown) => void\n',
)
for (const file of readdirSync('dist/sdk/lib').filter((file) => file.endsWith('.css'))) {
  copyFileSync('dist/sdk/lib/' + file, stage + '/lib/' + file)
}
for (const file of ['yuani.catalog.json', 'yuani.plan.schema.json']) {
  save(file, vueDoc(read('dist/sdk/' + file)))
}
save(
  'package.json',
  JSON.stringify(
    {
      name: 'yuani-vue',
      version: pkg.version,
      license: pkg.license,
      description: 'yuani · Vue components for data-driven interfaces and AI workflows',
      keywords: ['vue', 'ui', 'components', 'generative-ui', 'typescript'],
      repository: pkg.repository,
      bugs: { url: 'https://github.com/super-Yuan/yuani/issues' },
      type: 'module',
      exports,
      peerDependencies: { vue: '^3.5.0' },
      dependencies: Object.fromEntries(
        ['dompurify', 'lucide-vue-next', 'qrcode-generator', 'fflate', 'marked', 'pdfjs-dist', 'zod'].map(
          (name) => [name, pkg.dependencies[name] ?? pkg.devDependencies[name]],
        ),
      ),
      sideEffects: componentSideEffects,
    },
    null,
    2,
  ),
)
save('THIRD_PARTY_NOTICES.txt', vueLicenses)
copySdkGuides(stage)
await localizeSdk(join(stage, 'lib'), 'vue')
await writeComponentEntries(stage)
const result = execFileSync(
  process.execPath,
  [
    process.env.npm_execpath,
    'pack',
    '--json',
    '--silent',
    '--ignore-scripts',
    '--pack-destination',
    '../downloads',
  ],
  { cwd: stage, encoding: 'utf8' },
)
const [{ filename }] = JSON.parse(result)
renameSync('dist/downloads/' + filename, 'dist/downloads/yuani-vue.tgz')
