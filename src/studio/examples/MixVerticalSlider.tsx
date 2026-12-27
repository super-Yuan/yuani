import { useState } from 'react'
import { SlidersVertical } from 'lucide-react'
import { Badge, Button, Card, Slider } from '../../lib/Primitives.tsx'

const tracks = ['主唱', '吉他', '贝斯', '鼓组']
const mixes = [
  { name: '人声', levels: [84, 56, 42, 36] },
  { name: '现场', levels: [72, 64, 58, 76] },
  { name: '伴奏', levels: [0, 74, 56, 48] },
]

export default function MixVerticalSlider() {
  const [levels, mix] = useState(mixes[0].levels)
  const preset = mixes.find(({ levels: values }) => values.every((n, i) => n === levels[i]))
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={row}>
        <SlidersVertical size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>分轨混音</strong>
        <Badge tone="primary">{preset?.name ?? '自定义'}</Badge>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          paddingBlock: 14,
          borderRadius: 12,
          background: 'var(--yuani-canvas)',
        }}
      >
        {tracks.map((track, i) => (
          <div key={track} style={{ display: 'grid', justifyItems: 'center', gap: 10, fontSize: 13 }}>
            <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{levels[i]}%</strong>
            <Slider
              vertical
              style={{ height: 136 }}
              aria-label={track + '音量'}
              aria-valuetext={levels[i] + '%'}
              value={levels[i]}
              onChange={(level) => mix(levels.map((old, j) => (i === j ? level : old)))}
            />
            <span>{track}</span>
          </div>
        ))}
      </div>
      <div style={row}>
        {mixes.map((item) => (
          <Button
            key={item.name}
            style={{ flex: '1 0 auto' }}
            variant={item === preset ? 'primary' : 'secondary'}
            aria-pressed={item === preset}
            onClick={() => mix(item.levels)}
          >
            {item.name}
          </Button>
        ))}
      </div>
      <span style={{ color: 'var(--yuani-muted)', fontSize: 12 }}>仅模拟音量设置，不播放声音。</span>
    </Card>
  )
}
