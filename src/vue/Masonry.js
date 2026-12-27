import { defineComponent, h, onBeforeUnmount, onMounted, onUpdated, shallowRef } from 'vue'
import { elementRef, flatten } from './vnodes.js'

export const Masonry = defineComponent({
  name: 'Masonry',
  inheritAttrs: false,
  props: {
    columns: Number,
    minColumnWidth: { default: 156 },
    gap: { default: 12 },
    animated: { type: Boolean, default: true },
    elementRef: null,
    children: null,
  },
  setup(p, { slots, attrs, expose }) {
    const root = elementRef(p)
    const track = shallowRef()
    expose({ element: root, track })
    let observer, min, spacing, fixed
    const motions = new Map()
    let positions = new Map()
    function arrange() {
      const el = track.value
      if (!el?.clientWidth) return
      const available = el.clientWidth
      const auto = Math.floor((available + spacing) / (min + spacing))
      const count = Math.max(
        1,
        Math.min(24, Math.floor((available + spacing) / (1 + spacing)), fixed || auto),
      )
      const width = Math.max(1, (available - spacing * (count - 1)) / count)
      el.style.setProperty('--yuani-tile-width', width + 'px')
      el.dataset.ready = 'true'
      const heights = Array(count).fill(0)
      const next = new Map()
      for (const tile of el.children) {
        const top = Math.min(...heights)
        const column = heights.indexOf(top)
        heights[column] += tile.offsetHeight + spacing
        tile.style.top = top + 'px'
        tile.style.insetInlineStart = column * (width + spacing) + 'px'
      }
      el.style.height = Math.max(0, ...heights.map((h) => h - spacing)) + 'px'
      const animate = p.animated && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      for (const tile of el.children) {
        const box = [tile.offsetLeft, tile.offsetTop, tile.offsetWidth, tile.offsetHeight]
        const before = positions.get(tile)
        next.set(tile, box)
        if (
          !animate ||
          !before ||
          !box[2] ||
          !box[3] ||
          !tile.animate ||
          box.every((n, i) => before[i] === n)
        )
          continue
        const [dx, dy, dw, dh] = before.map((n, i) => n - box[i])
        motions.get(tile)?.cancel()
        const transform =
          'translate(' +
          (dx + dw / 2) +
          'px,' +
          (dy + dh / 2) +
          'px) scale(' +
          (1 + dw / box[2]) +
          ',' +
          (1 + dh / box[3]) +
          ')'
        const motion = tile.animate([{ transform }, { transform: 'none' }], {
          duration: 340,
          easing: 'cubic-bezier(.2,.8,.2,1)',
          composite: 'add',
        })
        motions.set(tile, motion)
        motion.onfinish = () => {
          if (motions.get(tile) === motion) motions.delete(tile)
        }
      }
      for (const [tile, motion] of motions) {
        if (!animate || !next.has(tile)) {
          motion.cancel()
          motions.delete(tile)
        }
      }
      positions = next
    }
    function observe() {
      observer?.disconnect()
      arrange()
      if (typeof ResizeObserver !== 'function') return
      observer = new ResizeObserver(arrange)
      observer.observe(track.value)
      for (const tile of track.value.children) observer.observe(tile)
    }
    onMounted(observe)
    onUpdated(observe)
    onBeforeUnmount(() => {
      observer?.disconnect()
      motions.forEach((motion) => motion.cancel())
    })
    return () => {
      spacing = Number.isFinite(p.gap) ? Math.max(0, p.gap) : 12
      min = Number.isFinite(p.minColumnWidth) && p.minColumnWidth > 0 ? p.minColumnWidth : 156
      fixed =
        Number.isFinite(p.columns) && p.columns > 0 ? Math.min(24, Math.max(1, Math.floor(p.columns))) : 0
      const children = flatten(slots.default?.() ?? p.children)
      return h('div', { ...attrs, ref: root, class: ['yuani-masonry', attrs.class] }, [
        h(
          'div',
          {
            ref: track,
            role: 'list',
            class: 'yuani-masonry-track',
            'data-animated': p.animated || undefined,
            style: {
              gap: spacing + 'px',
              gridTemplateColumns: fixed
                ? 'repeat(' + fixed + ',minmax(0,1fr))'
                : 'repeat(auto-fit,minmax(min(100%,' + min + 'px),1fr))',
            },
          },
          children.map((child, i) => h('div', { key: child.key ?? i, role: 'listitem' }, [child])),
        ),
      ])
    }
  },
})
