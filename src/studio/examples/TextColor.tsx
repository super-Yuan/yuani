import { useState } from 'react'
import { Contrast, Wand2 } from 'lucide-react'
import { Badge, Button, Card, ColorPicker } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const

function contrast(color: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(color.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
}
function darken(color: string) {
  const channels = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
  for (let percent = 99; percent >= 0; percent--) {
    const next =
      '#' +
      channels
        .map((c) =>
          Math.round((c * percent) / 100)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
        .toUpperCase()
    if (contrast(next) >= 4.5) return next
  }
  return '#000000'
}

export default function TextColor() {
  const original = '#7F93AC'
  const [color, update] = useState(original)
  const ratio = contrast(color)
  const pass = ratio >= 4.5
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){.text-color-sample{transition:color .32s var(--yuani-ease-out)}}`}</style>
      <div style={row}>
        <Contrast size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>白底文字对比</strong>
        <Badge role="status" tone={pass ? 'success' : 'warning'}>
          {pass ? '达标' : '偏低'} · {ratio.toFixed(2)} : 1
        </Badge>
      </div>
      <div
        className="text-color-sample"
        style={{
          ...stack,
          gap: 6,
          border: '1px solid var(--yuani-border)',
          borderRadius: 12,
          padding: 18,
          background: '#fff',
          color,
        }}
      >
        <strong style={{ fontSize: 17 }}>散步的意义</strong>
        <span style={{ lineHeight: 1.8 }}>傍晚绕过公园，槐树把最后一点阳光投在了长椅上。</span>
      </div>
      <div style={{ ...stack, gap: 8 }}>
        <span style={{ fontSize: 13 }}>文字颜色</span>
        <ColorPicker aria-label="文字颜色" value={color} onChange={update} />
      </div>
      <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>普通正文的目标对比度为 4.5 : 1。</span>
      <div style={row}>
        <Button style={{ flex: '1 0 auto' }} disabled={pass} onClick={() => update(darken(color))}>
          <Wand2 size={15} aria-hidden />
          优化对比度
        </Button>
        <Button variant="secondary" disabled={color === original} onClick={() => update(original)}>
          还原
        </Button>
      </div>
    </Card>
  )
}
