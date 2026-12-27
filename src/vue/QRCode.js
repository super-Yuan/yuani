import { computed, defineComponent, h } from 'vue'
import qrcode from 'qrcode-generator'
import { RefreshCw } from 'lucide-vue-next'
import { Spinner } from './Spinner.js'
import { elementRef } from './vnodes.js'

const capacity = { L: 2953, M: 2331, Q: 1663, H: 1273 }

function encode(value, level) {
  if (!value) return { message: '等待输入' }
  const bytes = new TextEncoder().encode(value)
  if (bytes.length > capacity[level]) return { message: '内容过长' }
  if (/[\uD800-\uDFFF]/u.test(value)) return { message: '内容不完整' }
  const code = qrcode(0, level)
  // Byte mode expects a binary string. Encode locally without modifying global QR settings.
  code.addData(String.fromCharCode(...bytes), 'Byte')
  code.make()
  const n = code.getModuleCount()
  const path = []
  for (let y = 0; y < n; y++) {
    let x = 0
    while (x < n) {
      if (!code.isDark(y, x)) {
        x++
        continue
      }
      const left = x++
      while (x < n && code.isDark(y, x)) x++
      path.push('M' + (left + 4) + ' ' + (y + 4) + 'h' + (x - left) + 'v1H' + (left + 4) + 'z')
    }
  }
  return { path: path.join(''), size: n + 8 }
}

export const QRCode = defineComponent({
  name: 'QRCode',
  inheritAttrs: false,
  props: {
    value: String,
    size: { default: 160 },
    color: { default: '#192235' },
    level: { default: 'M' },
    status: { default: 'active' },
    onRefresh: Function,
    elementRef: null,
  },
  setup(p, { attrs, expose }) {
    const svg = elementRef(p)
    const qr = computed(() => encode(p.value, Object.hasOwn(capacity, p.level) ? p.level : 'M'))
    expose({ element: svg, svg })
    return () => {
      const width = Number.isFinite(p.size) ? Math.max(80, Math.round(p.size)) : 160
      const state = p.status === 'active' && qr.value.message ? 'empty' : p.status
      const { 'aria-label': label = '二维码', style, class: classes, ...rest } = attrs
      let child
      if (state === 'active') {
        child = h(
          'svg',
          {
            key: p.value,
            ref: svg,
            role: 'img',
            xmlns: 'http://www.w3.org/2000/svg',
            'aria-label': label,
            width,
            height: width,
            viewBox: '0 0 ' + qr.value.size + ' ' + qr.value.size,
            'shape-rendering': 'crispEdges',
          },
          [
            h('rect', { width: '100%', height: '100%', fill: '#ffffff' }),
            h('path', { d: qr.value.path, fill: p.color }),
          ],
        )
      } else if (state === 'loading') child = h(Spinner, { 'aria-label': '正在生成二维码' })
      else
        child = h(
          'div',
          { class: 'yuani-qr-hint', role: 'status' },
          state === 'expired'
            ? [
                '已过期',
                p.onRefresh
                  ? h(
                      'button',
                      {
                        type: 'button',
                        class: 'yuani-button yuani-button--secondary',
                        onClick: () => p.onRefresh(),
                      },
                      [h(RefreshCw, { size: 13, 'aria-hidden': true }), '刷新'],
                    )
                  : null,
              ]
            : qr.value.message,
        )
      return h(
        'div',
        {
          ...rest,
          'data-status': state,
          class: ['yuani-qr', classes],
          style: [{ width: width + 'px' }, style],
        },
        [child],
      )
    }
  },
})
