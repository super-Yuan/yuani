import { cloneVNode, defineComponent, h } from 'vue'
import { Check } from 'lucide-vue-next'
import { BranchMenu } from './BranchMenu.js'
import { anchorPopover } from './popover.js'
import { alignArrow, onLayout, triggerProps, usePopup } from './vnodes.js'

export const ActionPopup = defineComponent({
  name: 'ActionPopup',
  props: {
    ...triggerProps,
    kind: String,
    titleId: String,
    descriptionId: String,
    render: Function,
  },
  emits: ['cancel', 'openChange', 'update:open'],
  setup(p, { slots, emit, expose }) {
    const { host, panel, arrow, uid, state, trigger, toggle, close, hide } = usePopup(p, slots, emit, expose)
    let initial = 'current'
    onLayout(
      () => [state.open, state.blocked, p.kind, panel.value],
      () => {
        const el = panel.value
        const button = host.value?.querySelector('button')
        if (!state.open || !button) return hide()
        const isMenu = p.kind === 'menu'
        el.style.removeProperty('max-height')
        const stop = anchorPopover(button, el, () => toggle(false), {
          width: isMenu ? 204 : 296,
          maxHeight: isMenu ? 308 : 416,
        })
        const disconnect = arrow.value ? alignArrow(el, arrow.value, 17) : null
        const choices = el.querySelectorAll('button:enabled')
        const current = el.querySelector('button[aria-current=true]:enabled')
        const target =
          initial === 'last'
            ? choices[choices.length - 1]
            : initial === 'current' && current
              ? current
              : choices[0]
        ;(el.querySelector('input[type=search]') ?? target)?.focus({
          preventScroll: true,
        })
        return () => {
          disconnect?.()
          stop()
        }
      },
    )
    function keyDown(event) {
      if (!state.open || event.defaultPrevented) return
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        close()
        emit('cancel')
      } else if (event.key === 'Tab') {
        const buttons = panel.value.querySelectorAll('button:enabled')
        const edge = event.shiftKey ? buttons[0] : buttons[buttons.length - 1]
        if (p.kind === 'menu' || event.target === edge) close()
      }
    }
    return () => {
      const child = trigger()
      if (!child) return null
      const id = child.props?.id ?? uid + '-button'
      const isMenu = p.kind === 'menu'
      return h('span', { class: 'yuani-action-anchor', ref: host, onKeydown: keyDown }, [
        cloneVNode(child, {
          id,
          type: 'button',
          disabled: state.blocked,
          'aria-expanded': state.open,
          'aria-haspopup': p.kind,
          'aria-controls': uid,
          onClick(event) {
            if (event.defaultPrevented || state.blocked) return
            initial = 'current'
            toggle(!state.open)
          },
          onKeydown(event) {
            if (
              !isMenu ||
              event.defaultPrevented ||
              state.blocked ||
              event.altKey ||
              event.ctrlKey ||
              event.metaKey
            )
              return
            if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
              event.preventDefault()
              event.stopPropagation()
              initial = event.key === 'ArrowUp' ? 'last' : 'first'
              toggle(true)
            }
          },
        }),
        h(
          'span',
          {
            ref: panel,
            id: uid,
            popover: 'manual',
            role: p.kind,
            inert: !state.open,
            'aria-labelledby': p.titleId ?? id,
            'aria-describedby': p.descriptionId,
            class: ['yuani-action-popup', isMenu ? 'yuani-dropdown' : 'yuani-popconfirm'],
            'data-open': state.open || undefined,
            onClick: (event) => event.stopPropagation(),
          },
          [
            !isMenu
              ? h('span', {
                  class: 'yuani-popconfirm-arrow',
                  ref: arrow,
                  'aria-hidden': true,
                })
              : null,
            p.render?.(close) ?? slots.content?.({ close }),
          ],
        ),
      ])
    }
  },
})

function track(button) {
  const list = button.parentElement
  const top = button.offsetTop
  const bottom = top + button.offsetHeight
  const previous = Number(list.dataset.offset)
  list.toggleAttribute('data-tracking', Math.abs(previous - top) < 100)
  list.dataset.offset = String(top)
  list.style.setProperty('--yuani-action-y', top + 'px')
  list.style.setProperty('--yuani-action-height', button.offsetHeight + 'px')
  list.toggleAttribute('data-danger', button.hasAttribute('data-danger'))
  if (top < list.scrollTop + 6) list.scrollTop = top - 6
  else if (bottom > list.scrollTop + list.clientHeight - 6) list.scrollTop = bottom - list.clientHeight + 6
}

export const MenuOptions = defineComponent({
  name: 'MenuOptions',
  props: { items: Array, activeValue: null, close: Function },
  emits: ['select'],
  setup(p, { emit }) {
    let typed = '',
      lastTime = 0
    function navigate(event) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return
      const options = Array.from(event.currentTarget.querySelectorAll('button:enabled'))
      const index = options.indexOf(event.target)
      let target
      switch (event.key) {
        case 'ArrowDown':
          target = options[(index + 1) % options.length]
          break
        case 'ArrowUp':
          target = options[(index - 1 + options.length) % options.length]
          break
        case 'Home':
          target = options[0]
          break
        case 'End':
          target = options.at(-1)
          break
        default: {
          if (event.key.length !== 1 || event.key === ' ') return
          const now = Date.now()
          const key = event.key.toLowerCase()
          typed = now - lastTime > 600 || typed === key ? key : typed + key
          lastTime = now
          const order = [...options.slice(index + 1), ...options.slice(0, index + 1)]
          target = order.find((b) => b.textContent?.trim().toLowerCase().startsWith(typed))
        }
      }
      event.preventDefault()
      event.stopPropagation()
      target?.focus({ preventScroll: true })
    }
    return () =>
      h(
        'span',
        { class: 'yuani-dropdown-list', onKeydown: navigate },
        p.items.flatMap(({ value, label, disabled, icon, danger, divider }, i) => {
          const active = p.activeValue === value
          const choice = h(
            'button',
            {
              key: value,
              type: 'button',
              role: 'menuitem',
              tabindex: -1,
              disabled,
              'aria-current': active || undefined,
              'data-danger': danger || undefined,
              onFocus: (e) => track(e.currentTarget),
              onPointermove: (e) => {
                if (!disabled && e.pointerType !== 'touch' && document.activeElement !== e.currentTarget)
                  e.currentTarget.focus({ preventScroll: true })
              },
              onClick() {
                p.close()
                emit('select', value)
              },
            },
            [
              icon != null ? h('span', { class: 'yuani-action-icon', 'aria-hidden': true }, [icon]) : null,
              h('span', [label]),
              active
                ? h(Check, {
                    class: 'yuani-action-check',
                    'aria-hidden': true,
                    size: 16,
                  })
                : null,
            ],
          )
          if (!i || !divider) return [choice]
          return [h('span', { role: 'separator', class: 'yuani-action-divider' }), choice]
        }),
      )
  },
})

export const Dropdown = defineComponent({
  name: 'Dropdown',
  inheritAttrs: false,
  props: {
    items: { type: Array, default: () => [] },
    activeValue: null,
    disabled: Boolean,
    multiple: Boolean,
    searchable: Boolean,
    selectedValues: Array,
    defaultSelectedValues: Array,
  },
  emits: ['select', 'valuesChange', 'update:selectedValues'],
  setup(p, { slots, attrs, emit }) {
    return () =>
      h(
        ActionPopup,
        {
          ...attrs,
          kind: 'menu',
          disabled: p.disabled || !p.items.some((i) => !i.disabled),
          render: (close) =>
            p.multiple || p.searchable || p.items.some((i) => i.children?.length)
              ? h(BranchMenu, {
                  items: p.items,
                  activeValue: p.activeValue,
                  searchable: p.searchable,
                  multiple: p.multiple,
                  selectedValues: p.selectedValues,
                  defaultSelectedValues: p.defaultSelectedValues,
                  onValuesChange: (values) => {
                    emit('valuesChange', values)
                    emit('update:selectedValues', values)
                  },
                  onSelect: (value) => emit('select', value),
                  close,
                })
              : h(MenuOptions, {
                  items: p.items,
                  activeValue: p.activeValue,
                  onSelect: (value) => emit('select', value),
                  close,
                }),
        },
        slots,
      )
  },
})
