import { cloneVNode, defineComponent, h, shallowRef } from 'vue'
import { anchorPopover } from './popover.js'
import { alignArrow, onLayout, triggerProps, usePopup } from './vnodes.js'

export const Popover = defineComponent({
  name: 'Popover',
  inheritAttrs: false,
  props: {
    ...triggerProps,
    title: null,
    content: null,
    trigger: { default: 'click' },
    width: { default: 296 },
  },
  emits: ['openChange', 'update:open'],
  setup(p, { attrs, slots, emit, expose }) {
    const { host, panel, arrow, uid, state, trigger, toggle, close, hide } = usePopup(p, slots, emit, expose)
    const body = shallowRef()
    function escape(e) {
      if (!state.open || e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return
      e.preventDefault()
      if (host.value?.contains(e.target)) e.stopPropagation()
      if (host.value?.contains(document.activeElement)) close()
      else toggle(false)
    }
    onLayout(
      () => [state.open, state.blocked, p.width, panel.value],
      () => {
        const el = panel.value
        const button = host.value?.querySelector('button')
        if (!state.open || !button) return hide()
        const place = () => {
          el.style.removeProperty('max-height')
          const width = Number.isFinite(p.width) && p.width > 0 ? p.width : 296
          return anchorPopover(button, el, () => toggle(false), { width, maxHeight: 440 })
        }
        let release = place()
        const disconnect = alignArrow(el, arrow.value, 14)
        let height = body.value.offsetHeight
        const resize = new ResizeObserver(() => {
          const next = body.value?.offsetHeight
          if (next != null && next !== height) {
            height = next
            release()
            release = place()
          }
        })
        resize.observe(body.value)
        if (!state.peeking) el.focus({ preventScroll: true })
        document.addEventListener('keydown', escape)
        return () => {
          clearTimeout(state.leave)
          resize.disconnect()
          disconnect()
          release()
          document.removeEventListener('keydown', escape)
        }
      },
    )
    function preview() {
      clearTimeout(state.leave)
      if (p.trigger !== 'hover' || state.blocked || state.open) return
      state.peeking = true
      toggle(true)
    }
    function unpreview() {
      clearTimeout(state.leave)
      if (p.trigger !== 'hover' || !state.peeking) return
      state.leave = setTimeout(() => {
        if (
          !panel.value?.contains(document.activeElement) &&
          !host.value?.querySelector('button:focus-visible')
        )
          toggle(false)
      }, 170)
    }
    return () => {
      const child = trigger()
      if (!child) return null
      const id = child.props?.id ?? uid + '-anchor'
      const { 'aria-label': label, ...rest } = attrs
      const title = slots.title?.() ?? p.title
      return h(
        'span',
        {
          ...rest,
          ref: host,
          class: ['yuani-action-anchor', attrs.class],
          onPointerenter: (e) => {
            if (e.pointerType !== 'touch') preview()
          },
          onPointerleave: (e) => {
            if (e.pointerType !== 'touch') unpreview()
          },
          onKeydown: escape,
        },
        [
          cloneVNode(child, {
            id,
            type: 'button',
            disabled: state.blocked,
            'aria-haspopup': 'dialog',
            'aria-expanded': state.open,
            'aria-controls': uid,
            onFocus(e) {
              if (!e.defaultPrevented && e.currentTarget.matches(':focus-visible')) preview()
            },
            onClick(e) {
              if (e.defaultPrevented || state.blocked) return
              if (state.open && state.peeking) {
                state.peeking = false
                clearTimeout(state.leave)
                panel.value.focus({ preventScroll: true })
              } else toggle(!state.open)
            },
          }),
          h(
            'span',
            {
              ref: panel,
              id: uid,
              tabindex: -1,
              role: 'dialog',
              popover: 'manual',
              inert: !state.open,
              'aria-label': label,
              'aria-labelledby': label ? undefined : title != null ? uid + '-title' : id,
              class: 'yuani-action-popup yuani-popconfirm yuani-popover',
              'data-open': state.open || undefined,
              onClick: (e) => e.stopPropagation(),
              onPointerenter: () => clearTimeout(state.leave),
            },
            [
              h('span', { ref: arrow, class: 'yuani-popconfirm-arrow', 'aria-hidden': true }),
              h('span', { class: 'yuani-popover-scroll' }, [
                h('span', { class: 'yuani-popover-body', ref: body }, [
                  title != null
                    ? h('strong', { id: uid + '-title', class: 'yuani-popover-title' }, [title])
                    : null,
                  slots.content?.({ close }) ??
                    (typeof p.content === 'function' ? p.content(close) : p.content),
                ]),
              ]),
            ],
          ),
        ],
      )
    }
  },
})
