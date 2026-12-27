import { cloneVNode, defineComponent, h, onBeforeUnmount, ref, shallowRef, useId, watch } from 'vue'
import { watchAnchor } from './popover.js'
import { elementRef, firstChild, hidePanel, onLayout } from './vnodes.js'

const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }
const clamp = (n, max, min = 8) => Math.max(min, Math.min(n, max))
const visibleTips = new WeakMap()

// Center on the anchor, then adjust the arrow independently when clamped to an edge.
function place(anchor, tip, preferred, cursor) {
  const r = cursor ?? anchor.getBoundingClientRect()
  const viewport = window.visualViewport
  const minX = viewport?.offsetLeft ?? 0
  const minY = viewport?.offsetTop ?? 0
  const w = minX + (viewport?.width ?? document.documentElement.clientWidth)
  const h = minY + (viewport?.height ?? window.innerHeight)
  tip.style.maxWidth = Math.max(1, Math.min(272, w - minX - 16)) + 'px'
  const tw = tip.offsetWidth,
    th = tip.offsetHeight
  const free = { top: r.top - minY, bottom: h - r.bottom, left: r.left - minX, right: w - r.right }
  const need = (s) => (s === 'top' || s === 'bottom' ? th : tw) + 18
  const order = [preferred, opposite[preferred], 'top', 'bottom', 'right', 'left']
  const side = order.find((s) => free[s] >= need(s)) ?? (free.top > free.bottom ? 'top' : 'bottom')
  const x = r.left + r.width / 2,
    y = r.top + r.height / 2
  const left = clamp(
    side === 'left' ? r.left - tw - 9 : side === 'right' ? r.right + 9 : x - tw / 2,
    w - tw - 8,
    minX + 8,
  )
  const top = clamp(
    side === 'top' ? r.top - th - 9 : side === 'bottom' ? r.bottom + 9 : y - th / 2,
    h - th - 8,
    minY + 8,
  )
  tip.dataset.side = side
  tip.style.left = left + 'px'
  tip.style.top = top + 'px'
  tip.style.setProperty('--yuani-tip-x', clamp(x - left, tw - 12, 12) + 'px')
  tip.style.setProperty('--yuani-tip-y', clamp(y - top, th - 12, 12) + 'px')
}

export const Tooltip = defineComponent({
  name: 'Tooltip',
  props: {
    content: null,
    placement: { default: 'top' },
    delay: { default: 300 },
    disabled: Boolean,
    open: {type: Boolean, default: undefined},
    defaultOpen: Boolean,
    hideDelay: { default: 110 },
    trigger: { default: 'hover' },
    followCursor: Boolean,
    arrow: { type: Boolean, default: true },
    children: null,
    elementRef: null,
  },
  emits: ['openChange', 'update:open'],
  setup(p, { slots, expose, emit }) {
    const id = useId()
    const anchor = elementRef(p),
      bubble = shallowRef()
    let timer, cursor, frame
    const visible = ref(p.defaultOpen)
    const open = () => !p.disabled && (p.open ?? visible.value)
    const follow = () => p.followCursor && p.trigger === 'hover'
    function change(next, wait = 0) {
      clearTimeout(timer)
      function commit() {
        if (p.disabled || open() === next) return
        if (p.open === undefined) visible.value = next
        emit('update:open', next)
        emit('openChange', next)
      }
      if (wait > 0) timer = setTimeout(commit, wait)
      else commit()
    }
    function show(wait = 0) { change(true, wait) }
    function hide() { change(false) }
    function point(x, y) {
      cursor = new DOMRect(x, y, 0, 0)
      if (!open() || frame !== undefined) return
      frame = requestAnimationFrame(() => {
        frame = undefined
        if (open() && anchor.value && bubble.value) place(anchor.value, bubble.value, p.placement, cursor)
      })
    }
    function clean() {
      clearTimeout(timer)
      if (frame !== undefined) cancelAnimationFrame(frame)
      frame = undefined
    }
    expose({ element: anchor, bubble, show, hide })
    watch([() => p.disabled, follow, () => p.trigger, open, () => p.placement], () => {
      if (p.disabled) visible.value = false
      if (!follow()) cursor = undefined
      clean()
    })
    onBeforeUnmount(clean)
    onLayout(
      () => [open(), p.placement, p.trigger, follow()],
      () => {
        const host = anchor.value,
          el = bubble.value
        if (!open()) return
        const viewport = window.visualViewport
        const doc = host.ownerDocument
        visibleTips.get(doc)?.()
        visibleTips.set(doc, hide)
        el.showPopover?.()
        function update() {
          const box = host.getBoundingClientRect()
          const x = viewport?.offsetLeft ?? 0,
            y = viewport?.offsetTop ?? 0
          if (
            !host.getClientRects().length ||
            box.bottom <= y ||
            box.top >= y + (viewport?.height ?? window.innerHeight) ||
            box.right <= x ||
            box.left >= x + (viewport?.width ?? window.innerWidth)
          )
            return hide()
          place(host, el, p.placement, follow() ? cursor : undefined)
        }
        function outside(e) {
          if (p.trigger !== 'manual' && !e.composedPath().includes(host)) hide()
        }
        function escape(e) {
          if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return
          e.preventDefault()
          e.stopPropagation()
          hide()
        }
        update()
        const stop = watchAnchor(host, update, hide)
        const observer = new ResizeObserver(update)
        observer.observe(el)
        viewport?.addEventListener('resize', update)
        viewport?.addEventListener('scroll', update)
        window.addEventListener('resize', update)
        doc.addEventListener('scroll', update, true)
        doc.addEventListener('pointerdown', outside, true)
        doc.addEventListener('focusin', outside, true)
        doc.addEventListener('keydown', escape, true)
        return () => {
          if (visibleTips.get(doc) === hide) visibleTips.delete(doc)
          stop()
          observer.disconnect()
          viewport?.removeEventListener('resize', update)
          viewport?.removeEventListener('scroll', update)
          window.removeEventListener('resize', update)
          doc.removeEventListener('scroll', update, true)
          doc.removeEventListener('pointerdown', outside, true)
          doc.removeEventListener('focusin', outside, true)
          doc.removeEventListener('keydown', escape, true)
          hidePanel(el)
        }
      },
    )
    return () => {
      const trigger = firstChild(slots, p.children)
      if (!trigger) return null
      return h(
        'span',
        {
          ref: anchor,
          class: 'yuani-tip-anchor',
          onPointerenter: (e) => {
            if (p.trigger !== 'hover' || e.pointerType === 'touch') return
            if (follow()) point(e.clientX, e.clientY)
            show(p.delay)
          },
          onPointermove: (e) => {
            if (follow() && e.pointerType !== 'touch' && !bubble.value?.contains(e.target))
              point(e.clientX, e.clientY)
          },
          onPointerleave: (e) => {
            if (p.trigger !== 'hover' || e.pointerType === 'touch') return
            clearTimeout(timer)
            if (!anchor.value.querySelector(':focus-visible')) change(false, p.hideDelay)
          },
          onPointerdown: (e) => {
            if (p.trigger !== 'hover') return
            cursor = undefined
            if (e.pointerType === 'touch') change(!open())
            else hide()
          },
          onClick: (e) => {
            if (p.trigger === 'click' && !bubble.value?.contains(e.target)) change(!open())
          },
          onFocusin: (e) => {
            if (p.trigger === 'hover' && e.target.matches(':focus-visible')) {
              cursor = undefined
              show()
            }
          },
          onFocusout: () => { if (p.trigger !== 'manual') hide() },
        },
        [
          p.disabled
            ? trigger
            : cloneVNode(trigger, {
                'aria-describedby': [trigger.props?.['aria-describedby'], id].filter(Boolean).join(' '),
              }),
          h(
            'span',
            {
              id,
              ref: bubble,
              popover: 'manual',
              role: 'tooltip',
              class: 'yuani-tooltip',
              'data-open': open() || undefined,
              'data-arrow': p.arrow ? undefined : 'hidden',
              'data-follow': follow() || undefined,
              onPointerenter: () => clearTimeout(timer),
            },
            [slots.content?.() ?? p.content],
          ),
        ],
      )
    }
  },
})
