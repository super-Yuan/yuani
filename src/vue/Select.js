import { defineComponent, h, onBeforeUnmount, onMounted, onUpdated, ref, shallowRef, useId } from 'vue'
import { exposeHandle, styleUnits } from './native.js'
import { Check, ChevronDown } from 'lucide-vue-next'
import { Cascader } from './Cascader.js'
import { MultiSelect } from './MultiSelect.js'
import { SearchSelect } from './SearchSelect.js'
import { TreeSelect } from './TreeSelect.js'
import { RecordSelect } from './RecordSelect.js'
import { anchorPopover } from './popover.js'
import { elementRef, flatten, hidePanel, onLayout } from './vnodes.js'

function text(nodes) {
  if (nodes == null || typeof nodes === 'boolean') return ''
  if (Array.isArray(nodes)) return nodes.map(text).join('')
  if (typeof nodes === 'object') return text(nodes.children)
  return String(nodes)
}

function readOptions(nodes, result = [], group, disabled = false, hidden = false) {
  for (const node of flatten(nodes)) {
    const p = node.props ?? {}
    const blocked = disabled || p.disabled === '' || !!p.disabled
    const invisible = hidden || p.hidden === '' || !!p.hidden
    if (node.type === 'optgroup') readOptions(node.children, result, p.label, blocked, invisible)
    if (node.type !== 'option') continue
    const content = text(node.children).trim().replace(/\s+/g, ' ')
    result.push({
      value: String(p.value ?? content),
      label: p.label ?? content,
      group,
      disabled: blocked,
      hidden: invisible,
      selected: p.selected === '' || !!p.selected,
    })
  }
  return result
}

export const SingleSelect = defineComponent({
  name: 'NativeSelect',
  inheritAttrs: false,
  props: {
    children: null,
    leading: null,
    optionIcon: Function,
    id: String,
    value: null,
    defaultValue: null,
    modelValue: null,
    form: String,
    size: null,
    multiple: Boolean,
    hidden: Boolean,
    required: Boolean,
    disabled: Boolean,
    autoFocus: Boolean,
    tabIndex: null,
    title: String,
    elementRef: null,
  },
  emits: ['change', 'invalid', 'update:modelValue'],
  setup(p, { attrs, slots, emit, expose }) {
    const uid = useId()
    const listId = uid + '-list'
    const button = shallowRef()
    const menu = shallowRef()
    const proxy = elementRef(p)
    const local = ref(p.defaultValue)
    const active = ref(-1)
    const invalid = ref(false)
    const close = () => {
      active.value = -1
    }
    let lastTop = NaN
    let typed = '',
      lastTime = 0
    let listMode, enabled, choices, current, open, selected, start, values
    expose({
      element: proxy,
      trigger: button,
      focus: () => (button.value ?? proxy.value)?.focus(),
    })

    function reset() {
      close()
      invalid.value = false
      local.value = p.defaultValue
      queueMicrotask(syncSelected)
    }

    function syncSelected() {
      const select = proxy.value
      if (!select) return
      if (listMode && p.multiple) {
        if (values == null) return
        const targets = new Set([values].flat().map(String))
        for (const opt of select.options) opt.selected = targets.has(opt.value)
      } else if (select.selectedIndex !== selected) select.selectedIndex = selected
    }
    onMounted(syncSelected)
    onUpdated(syncSelected)
    onLayout(
      () => [proxy.value?.form],
      () => {
        const parent = proxy.value?.form
        parent?.addEventListener('reset', reset)
        return () => parent?.removeEventListener('reset', reset)
      },
    )

    function track() {
      if (!open) return
      const panel = menu.value
      const item = panel.querySelector('[data-active]')
      if (!item) return
      panel.toggleAttribute('data-tracking', Math.abs(lastTop - item.offsetTop) <= 96)
      lastTop = item.offsetTop
      panel.style.setProperty('--yuani-option-y', item.offsetTop + 'px')
      panel.style.setProperty('--yuani-option-height', item.offsetHeight + 'px')
      const top = item.offsetTop - 5
      const bottom = item.offsetTop + item.offsetHeight + 5
      if (top < panel.scrollTop) panel.scrollTop = top
      else if (bottom > panel.scrollTop + panel.clientHeight) panel.scrollTop = bottom - panel.clientHeight
    }
    onLayout(
      () => [open, menu.value, choices.length],
      () => {
        const panel = menu.value
        if (!open) {
          hidePanel(panel)
          panel?.removeAttribute('data-tracking')
          lastTop = NaN
          close()
          return
        }
        return anchorPopover(button.value, panel, close)
      },
    )
    onMounted(track)
    onUpdated(track)
    onBeforeUnmount(() => hidePanel(menu.value))

    function choose(index) {
      if (!enabled.includes(index)) return
      close()
      button.value?.focus({ preventScroll: true })
      const select = proxy.value
      if (select.selectedIndex === index) return
      select.selectedIndex = index
      select.dispatchEvent(new Event('input', { bubbles: true }))
      select.dispatchEvent(new Event('change', { bubbles: true }))
    }

    function keyDown(e) {
      if (e.isComposing || e.metaKey || e.ctrlKey || !enabled.length) return
      const index = enabled.indexOf(current)
      const last = enabled.length - 1
      switch (e.key) {
        case 'Tab':
          return close()
        case 'Escape':
          if (!open) return
          close()
          break
        case 'Enter':
        case ' ':
          if (open) choose(current)
          else active.value = start
          break
        case 'Home':
          active.value = enabled[0]
          break
        case 'End':
          active.value = enabled[last]
          break
        case 'ArrowUp':
        case 'ArrowDown':
        case 'PageUp':
        case 'PageDown': {
          const step = (e.key.endsWith('Down') ? 1 : -1) * (e.key.startsWith('Page') ? 6 : 1)
          active.value = open ? enabled[Math.max(0, Math.min(last, index + step))] : start
          break
        }
        default: {
          if (e.key.length !== 1 || e.altKey) return
          const now = Date.now()
          const key = e.key.toLowerCase()
          typed = now - lastTime > 600 || typed === key ? key : typed + key
          lastTime = now
          const order = [...enabled.slice(index + 1), ...enabled.slice(0, index + 1)]
          const found = order.find((i) => choices[i].label.toLowerCase().startsWith(typed))
          if (found !== undefined) {
            if (open) active.value = found
            else choose(found)
          }
        }
      }
      e.preventDefault()
      e.stopPropagation()
    }

    function changed(event) {
      const field = event.currentTarget
      const next = p.multiple ? Array.from(field.selectedOptions, (o) => o.value) : field.value
      local.value = next
      invalid.value = !field.validity.valid
      emit('update:modelValue', next)
      emit('change', event)
    }
    function invalidated(event) {
      emit('invalid', event)
      if (listMode || event.defaultPrevented) return
      event.preventDefault()
      invalid.value = true
      button.value?.focus()
    }

    return () => {
      const nodes = slots.default?.() ?? p.children ?? []
      choices = readOptions(nodes)
      values = p.modelValue ?? p.value ?? local.value
      const match =
        values == null
          ? choices.findIndex((o) => o.selected)
          : choices.findIndex((o) => o.value === String(values))
      selected = match >= 0 ? match : choices.findIndex((o) => !o.disabled)
      const choice = choices[selected]
      enabled = choices.flatMap((o, i) => (o.disabled || o.hidden ? [] : [i]))
      start = enabled.includes(selected) ? selected : (enabled[0] ?? -1)
      listMode = p.multiple || Number(p.size) > 1
      open = !listMode && active.value >= 0 && !p.disabled && !p.hidden && start >= 0
      current = enabled.includes(active.value) ? active.value : start
      const {
        class: classes,
        style: incomingStyle,
        'aria-label': label,
        'aria-labelledby': labelledBy,
        'aria-describedby': describedBy,
        ...rest
      } = attrs
      const style = styleUnits(incomingStyle)
      const native = {
        ref: proxy,
        disabled: p.disabled,
        required: p.required,
        form: p.form,
        onChange: changed,
        onInvalid: invalidated,
      }
      const common = {
        id: p.id ?? uid,
        title: p.title,
        tabindex: p.tabIndex,
        autofocus: p.autoFocus,
        'aria-label': label,
        'aria-labelledby': labelledBy,
        'aria-describedby': describedBy,
      }
      if (listMode)
        return h(
          'select',
          {
            ...rest,
            ...native,
            ...common,
            class: ['yuani-list', classes],
            style,
            hidden: p.hidden,
            multiple: p.multiple,
            size: p.size,
          },
          nodes,
        )
      return h('span', { class: ['yuani-select', classes], style, hidden: p.hidden }, [
        h(
          'button',
          {
            ...common,
            type: 'button',
            role: 'combobox',
            ref: button,
            class: 'yuani-select-trigger',
            'aria-expanded': open,
            'aria-controls': listId,
            'aria-haspopup': 'listbox',
            'aria-activedescendant': open ? listId + '-' + current : undefined,
            'aria-required': p.required,
            'aria-invalid': invalid.value || attrs['aria-invalid'],
            disabled: p.disabled,
            onKeydown: keyDown,
            onBlur: (e) => {
              if (!menu.value?.contains(e.relatedTarget)) close()
            },
            onClick: (e) => {
              e.currentTarget.focus({ preventScroll: true })
              active.value = open ? -1 : start
            },
          },
          [
            slots.leading?.() ?? p.leading ?? (choice && p.optionIcon?.(choice.value)),
            h('span', { key: choice?.value, class: 'yuani-select-value' }, choice?.label),
            h(ChevronDown, {
              size: 16,
              'aria-hidden': true,
              class: 'yuani-select-arrow',
            }),
          ],
        ),
        h(
          'select',
          {
            ...rest,
            ...native,
            hidden: true,
            'aria-hidden': true,
            tabindex: -1,
          },
          nodes,
        ),
        h(
          'span',
          {
            popover: 'manual',
            ref: menu,
            role: 'listbox',
            'aria-hidden': !open || undefined,
            inert: !open,
            id: listId,
            'aria-label': label,
            'aria-labelledby': labelledBy ?? (label ? undefined : common.id),
            class: 'yuani-select-popup',
            'data-open': open || undefined,
            onMousedown: (e) => e.preventDefault(),
            onClick: (e) => {
              e.preventDefault()
              e.stopPropagation()
            },
          },
          choices.flatMap((o, i) => {
            if (o.hidden) return []
            const row = h(
              'span',
              {
                key: 'option-' + i,
                id: listId + '-' + i,
                role: 'option',
                'aria-selected': i === selected,
                'aria-disabled': o.disabled || undefined,
                class: 'yuani-select-option',
                'data-active': i === current || undefined,
                onPointermove: (e) => {
                  if (e.pointerType !== 'touch' && !o.disabled) active.value = i
                },
                onClick: () => choose(i),
              },
              [
                p.optionIcon?.(o.value),
                h('span', o.label),
                i === selected
                  ? h(Check, {
                      size: 16,
                      strokeWidth: 2.4,
                      class: 'yuani-select-check',
                      'aria-hidden': true,
                    })
                  : null,
              ],
            )
            if (!o.group || o.group === choices[i - 1]?.group) return [row]
            return [
              h(
                'span',
                {
                  key: 'group-' + i,
                  class: 'yuani-select-group',
                  role: 'presentation',
                },
                o.group,
              ),
              row,
            ]
          }),
        ),
      ])
    }
  },
})

// Forward slots and v-model untouched. Native <select multiple> emits a DOM
// change event, while the token picker emits its array of values directly.
export const Select = defineComponent({
  name: 'Select',
  inheritAttrs: false,
  props: { mode: String },
  setup(props, ctx) {
    const modes = {
      table: RecordSelect,
      dialog: RecordSelect,
      multiple: MultiSelect,
      tree: TreeSelect,
      cascader: Cascader,
      search: SearchSelect,
    }
    const ref = exposeHandle(ctx)
    return () =>
      h(
        Object.hasOwn(modes, props.mode) ? modes[props.mode] : SingleSelect,
        {
          ...(props.mode === 'table' || props.mode === 'dialog' ? { mode: props.mode } : {}),
          ...ctx.attrs,
          ref,
        },
        ctx.slots,
      )
  },
})
