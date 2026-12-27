import { createApp, h, reactive } from 'vue'
import { Switch } from 'welcome-vue/Choice'
import { Segmented } from 'welcome-vue/Segmented'

export function mount(host, state, change) {
  const model = reactive({ ...state })
  const app = createApp({
    render: () => [
      h(Segmented, {
        'aria-label': '图层间距', options: model.options,
        value: model.spacing, onChange: spacing => change({ spacing }),
      }),
      h('label', ['动效', h(Switch, {
        checked: model.motion, onChange: event => change({ motion: event.target.checked }),
      })]),
    ],
  })
  app.mount(host)
  return { render: () => Object.assign(model, state), unmount: () => app.unmount() }
}
