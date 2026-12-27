import { createElement as h } from 'react'
import { createRoot } from 'react-dom/client'
import { Switch } from '../src/lib/Choice.tsx'
import { Segmented } from '../src/lib/Segmented.tsx'

export function mount(host, state, change) {
  const root = createRoot(host)
  function render() {
    root.render([
      h(Segmented, {
        key: 'layers', 'aria-label': '图层间距', options: state.options,
        value: state.spacing, onChange: spacing => change({ spacing }),
      }),
      h('label', { key: 'motion' }, '动效', h(Switch, {
        checked: state.motion, onChange: event => change({ motion: event.target.checked }),
      })),
    ])
  }
  return { render, unmount: () => root.unmount() }
}
