import type { getUiContext } from '../lib/ai.ts'

export function vueContext(context: ReturnType<typeof getUiContext>) {
  return {
    ...context,
    package: 'yuani-vue',
    imports: context.imports.map((name) => name.replace(/^yuani-react\//, 'yuani-vue/')),
  }
}

// Present Vue slot, event and element names in both the human and model-facing docs.
export function vueDoc(value: string, locale: 'zh-CN' | 'en' = 'zh-CN') {
  return value
    .replaceAll('ReactNode', 'VNodeChild')
    .replaceAll('ReactElement', 'VNode')
    .replaceAll('React key', 'Vue key')
    .replace(/\bclassName\b/g, 'class')
    // The children field in tree data and items[].children are still API keys.
    .replace(/(^|\/\s*)children(?=\s*\/|$)/g, locale === 'en' ? '$1default slot' : '$1默认插槽')
    .replace(
      /(?<!\.)\bon([A-Z]\w*)\b/g,
      (_, name: string) =>
        '@' + name[0].toLowerCase() + name.slice(1).replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()),
    )
}
