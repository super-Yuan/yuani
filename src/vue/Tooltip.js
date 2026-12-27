import { cloneVNode, defineComponent, h, onBeforeUnmount, ref, shallowRef, useId, watch } from 'vue'
import { watchAnchor } from './popover.js'
import { elementRef, firstChild, hidePanel, onLayout } from './vnodes.js'

const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }
const clamp = (n, max, min = 8) => Math.max(min, Math.min(n, max))
const visibleTips = new WeakMap()

// Center on the anchor, then adjust the arrow independently when clamped to an edge.
function place(anchor, tip, preferred) {
  const r = anchor.getBoundingClientRect()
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
    children: null,
    elementRef: null,
  },
  setup(p, { slots, expose }) {
    const id = useId()
    const anchor = elementRef(p),
      bubble = shallowRef()
    let timer
    const visible = ref(false)
    function show(wait = 0) {
      clearTimeout(timer)
      if (p.disabled) return
      if (wait > 0)
        timer = setTimeout(() => {
          visible.value = true
        }, wait)
      else visible.value = true
    }
    function hide() {
      clearTimeout(timer)
      visible.value = false
    }
    expose({ element: anchor, bubble, show, hide })
    watch(
      () => p.disabled,
      (disabled) => {
        if (disabled) hide()
      },
    )
    onBeforeUnmount(() => clearTimeout(timer))
    onLayout(
      () => [visible.value, p.disabled, p.placement],
      () => {
        const host = anchor.value,
          el = bubble.value
        if (!visible.value || p.disabled) return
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
          place(host, el, p.placement)
        }
        function outside(e) {
          if (!e.composedPath().includes(host)) hide()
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
            if (e.pointerType !== 'touch') show(p.delay)
          },
          onPointerleave: (e) => {
            if (e.pointerType === 'touch') return
            clearTimeout(timer)
            if (!anchor.value.querySelector(':focus-visible')) timer = setTimeout(hide, 110)
          },
          onPointerdown: (e) => {
            if (e.pointerType === 'touch' && !visible.value) show()
            else hide()
          },
          onFocusin: (e) => {
            if (e.target.matches(':focus-visible')) show()
          },
          onFocusout: hide,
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
              'data-open': (visible.value && !p.disabled) || undefined,
              onPointerenter: () => clearTimeout(timer),
            },
            [slots.content?.() ?? p.content],
          ),
        ],
      )
    }
  },
})
