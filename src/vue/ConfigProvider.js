import { defineComponent, computed, h, provide } from 'vue'
import { configStyle, normalizeConfig } from './config.js'
import { localeKey, useYuaniLocale } from './localeContext.js'
import { resolveLocale } from './localeCore.js'

export const ConfigProvider = defineComponent({
  name: 'ConfigProvider',
  inheritAttrs: false,
  props: [
    'scheme',
    'primary',
    'neutral',
    'contrast',
    'density',
    'radius',
    'fontSize',
    'motion',
    'locale',
    'messages',
    'dir',
    'firstDayOfWeek',
    'timeZone',
    'currency',
  ],
  setup(props, ctx) {
    const parent = useYuaniLocale()
    const value = computed(() => resolveLocale(parent, props))
    provide(localeKey, value)
    return () => {
      const config = normalizeConfig({ ...props })
      const { class: className, style, ...attrs } = ctx.attrs
      return h(
        'div',
        {
          lang: props.locale ? value.value.name : undefined,
          dir: props.dir ?? (props.locale ? value.value.dir : undefined),
          ...attrs,
          class: ['yuani-config', className],
          'data-yuani-scheme': config.scheme,
          'data-yuani-primary': config.primary,
          'data-yuani-neutral': config.neutral,
          'data-yuani-contrast': config.contrast,
          'data-yuani-density': config.density,
          'data-yuani-radius': config.radius,
          'data-yuani-font-size': config.fontSize,
          'data-yuani-motion': config.motion,
          style: [configStyle(config), style],
        },
        ctx.slots.default?.(),
      )
    }
  },
})
