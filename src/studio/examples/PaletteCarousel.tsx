import { useState } from 'react'
import { Check, Palette } from 'lucide-react'
import { Badge, Button, Card, Carousel } from '../../lib/Primitives.tsx'

const palettes = [
  { name: '薄荷海岸', shades: ['#084f59', '#007868', '#2db7a0', '#8ae0c7', '#d7fbeb'] },
  { name: '蓝莓日落', shades: ['#362a7c', '#6546bb', '#9983ee', '#ead0fd', '#ffe4d2'] },
  { name: '橘色花园', shades: ['#773442', '#b33e40', '#ef7463', '#ffa672', '#fff0be'] },
]

export default function PaletteCarousel() {
  const [current, go] = useState(0)
  const [chosen, apply] = useState<number>()
  const theme = chosen === undefined ? undefined : palettes[chosen]
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
   @media(prefers-reduced-motion:no-preference){
    .palette-sample{transition:background-color var(--yuani-duration-slow),color var(--yuani-duration-base)}
    .palette-sample svg{animation:palette-done .34s var(--yuani-ease-out)}
    @keyframes palette-done{from{scale:.5;opacity:0}}
   }
  `}</style>
      <div style={row}>
        <Palette size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>今日灵感</strong>
        <Badge tone="primary">主题色</Badge>
      </div>
      <Carousel
        autoPlay
        interval={5000}
        aria-label="主题色推荐"
        current={current}
        onChange={go}
        items={palettes.map(({ name, shades }) => ({
          label: name,
          content: (
            <div style={{ background: 'var(--yuani-canvas)' }}>
              <div style={{ display: 'flex', height: 104 }}>
                {shades.map((color) => (
                  <div key={color} style={{ flex: 1, background: color }} />
                ))}
              </div>
              <div style={{ ...row, padding: 12, justifyContent: 'space-between' }}>
                <strong>{name}</strong>
                <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>{shades[1].toUpperCase()}</span>
              </div>
            </div>
          ),
        }))}
      />
      <div
        className="palette-sample"
        role="status"
        style={{
          ...row,
          padding: 14,
          borderRadius: 10,
          backgroundColor: theme?.shades[4] ?? 'var(--yuani-primary-soft)',
          color: theme?.shades[0] ?? 'var(--yuani-primary)',
        }}
      >
        <span
          style={{
            height: 16,
            width: 16,
            background: theme?.shades[1] ?? 'var(--yuani-primary)',
            borderRadius: 5,
          }}
          aria-hidden
        />
        <span style={{ marginRight: 'auto', fontSize: 13 }}>当前主题 · {theme?.name ?? '默认蓝'}</span>
        {theme && <Check key={theme.name} size={16} aria-hidden />}
      </div>
      <div style={{ ...row, justifyContent: 'flex-end' }}>
        <Button variant="secondary" disabled={!theme} onClick={() => apply(undefined)}>
          还原
        </Button>
        <Button disabled={chosen === current} onClick={() => apply(current)}>
          {chosen === current ? '已应用' : '应用配色'}
        </Button>
      </div>
    </Card>
  )
}
