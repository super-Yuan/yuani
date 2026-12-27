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
    .replaceAll('用 checked 控制开关状态', '用 v-model 或 v-model:checked 双向绑定开关状态')
    .replaceAll('Control the switch with checked', 'Bind the switch with v-model or v-model:checked')
    .replaceAll('映射开启和关闭时的业务值，默认分别为 true 和 false。', 'v-model 绑定映射后的业务值，v-model:checked 始终绑定布尔状态。')
    .replaceAll('Map the two states to custom values. Defaults to true and false.', 'Use v-model for the mapped value or v-model:checked for the boolean state.')
    .replaceAll('在滑块上显示对应图标。', '通过属性或 #checkedIcon、#uncheckedIcon 插槽设置滑块图标。')
    .replaceAll('Show an icon on the thumb for each state.', 'Pass icons as props or use the #checkedIcon and #uncheckedIcon slots.')
    .replaceAll('框内前后缀，可放图标或单位，不会写入表单值。', '使用属性或 #prefix、#suffix 插槽设置图标和单位，不会写入表单值。')
    .replaceAll('Place icons or units inside the input. They are excluded from the form value.', 'Pass icons or units via props or the #prefix and #suffix slots. They are excluded from the form value.')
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
