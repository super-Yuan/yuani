import { useState } from 'react'
import { GalleryHorizontal, Heart } from 'lucide-react'
import { Card, Grid, Space, Button, Segmented, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const prints = [
  ['向日葵', '#e7aa43', '#ffe9a0', '#ae482c'],
  ['潮汐', '#215b99', '#93dfdf', '#142d57'],
  ['云影', '#bc9de5', '#fce4d2', '#58457e'],
  ['青柠', '#467b50', '#d8eb73', '#234641'],
  ['赤道', '#eb796c', '#ffe8c1', '#993b55'],
  ['落日', '#e4be94', '#f47833', '#824027'],
]
export default function ExhibitGrid() {
  const [density, layout] = useState('三列'),
    [likes, like] = useState<string[]>([])
  return (
    <Card style={stack}>
      <div style={row}>
        <GalleryHorizontal size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>纸上画廊</strong>
        <Badge tone="primary" role="status">
          喜欢 {likes.length} 幅
        </Badge>
      </div>
      <Segmented
        block
        options={['两列', '三列', '四列']}
        value={density}
        aria-label="画廊列数"
        onChange={layout}
      />
      <Grid
        animated
        columns={density === '两列' ? 2 : density === '三列' ? 3 : 4}
        gap={density === '四列' ? 6 : 10}
      >
        {prints.map(([name, paper, sun, ink], i) => {
          const saved = likes.includes(name)
          return (
            <Button
              key={name}
              aria-label={(saved ? '取消喜欢' : '喜欢') + name}
              aria-pressed={saved}
              style={{
                position: 'relative',
                height: 'auto',
                minHeight: 0,
                padding: 0,
                border: 'none',
                overflow: 'hidden',
                background: paper,
              }}
              onClick={() => like(saved ? likes.filter((x) => x !== name) : [...likes, name])}
            >
              <svg width="100%" viewBox="0 0 120 132" aria-hidden>
                <rect width="120" height="132" fill={paper} />
                <circle cx={i % 2 ? 76 : 40} cy={((i * 13) % 46) + 36} r="32" fill={sun} />
                <g fill="none" strokeWidth="4" stroke={ink} transform={'rotate(' + (i * 19 - 36) + ' 60 92)'}>
                  {Array.from({ length: 10 }, (_, k) => (
                    <path key={k} d={'M-15 ' + (68 + k * 7) + 'q40 -40 80 0t82 0'} />
                  ))}
                </g>
                <text x="10" y="18" fontSize="12" fill="#fff9ee" fontWeight="700">
                  0{i + 1}
                </text>
              </svg>
              {saved && (
                <Heart
                  fill="currentColor"
                  size={17}
                  aria-hidden
                  style={{ position: 'absolute', right: 7, top: 7, color: 'white' }}
                />
              )}
            </Button>
          )
        })}
      </Grid>
      <Space justify="space-between">
        <span>点击作品加入喜欢</span>
        <Button disabled={!likes.length} variant="secondary" onClick={() => like([])}>
          清空喜欢
        </Button>
      </Space>
    </Card>
  )
}
