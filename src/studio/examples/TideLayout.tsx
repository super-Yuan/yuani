import { useState } from 'react'
import { Waves, RotateCcw } from 'lucide-react'
import { Card, DragLayout, Segmented, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

const readings = [
  {
    name: '潮位',
    amount: '2.86',
    unit: 'm',
    color: '#2466d2',
    line: 'M0 27 C28 30 30 3 56 6 S96 35 120 25 S143 6 160 7',
  },
  {
    name: '水温',
    amount: '17.2',
    unit: '°C',
    color: '#cd6825',
    line: 'M0 23 L16 24 L29 18 L40 22 L58 14 L74 17 L102 10 L118 14 L142 6 L160 8',
  },
  {
    name: '风速',
    amount: '4.5',
    unit: 'm/s',
    color: '#148371',
    line: 'M0 24 Q14 2 25 16 T49 18 T74 14 T102 21 T134 10 T160 19',
  },
  {
    name: '气压',
    amount: '1018',
    unit: 'hPa',
    color: '#6f63c6',
    line: 'M0 14 C18 24 28 4 48 8 S64 21 94 16 S122 6 139 10 L160 16',
  },
  {
    name: '浪高',
    amount: '0.82',
    unit: 'm',
    color: '#087fb4',
    line: 'M0 25 L17 19 L26 23 L42 9 L52 15 L68 14 L80 20 L102 6 L137 21 L151 14 L160 18',
  },
  {
    name: '能见度',
    amount: '12.4',
    unit: 'km',
    color: '#c34e6d',
    line: 'M0 27 C19 28 28 5 56 10 S80 15 92 16 S119 10 130 10 S152 7 160 6',
  },
]
export default function TideLayout() {
  const [tiles, arrange] = useState(readings)
  const [density, setDensity] = useState('舒展')
  const dense = density === '紧凑'
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
      .tide-readings path[stroke]{stroke-dasharray:1;animation:tide-draw .78s var(--yuani-ease-out) backwards}
      .tide-readings path:not([stroke]){animation:tide-rise .64s .16s var(--yuani-ease-out) backwards}
      @keyframes tide-draw{from{stroke-dashoffset:1}}
      @keyframes tide-rise{from{opacity:0;translate:0 8px}}
    }`}</style>
      <div style={row}>
        <Waves size={20} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>东岬观测站</strong>
        <Segmented aria-label="面板密度" options={['舒展', '紧凑']} value={density} onChange={setDensity} />
      </div>
      <DragLayout
        aria-label="海况观测面板"
        items={tiles}
        onChange={arrange}
        rowKey={(item) => item.name}
        columns={dense ? 3 : 2}
        minColumnWidth={dense ? 102 : 108}
        gap={dense ? 8 : 12}
        renderItem={({ amount, unit, line, color }, i) => (
          <div style={{ ...stack, gap: 6 }}>
            <div style={{ ...row, containerType: 'inline-size', alignItems: 'baseline', gap: 4 }}>
              <strong
                style={{
                  fontSize: dense ? 'clamp(16px,21cqi,18px)' : 'clamp(16px,21cqi,23px)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {amount}
              </strong>
              <span style={{ ...muted, fontSize: 12 }}>{unit}</span>
            </div>
            <svg
              key={density}
              aria-hidden
              className="tide-readings"
              width="100%"
              height={dense ? 28 : 35}
              viewBox="0 0 160 34"
              preserveAspectRatio="none"
            >
              <path fill={color} opacity=".1" d={line + ' V34 H0 Z'} />
              <path
                fill="none"
                stroke={color}
                d={line}
                strokeWidth="1.8"
                strokeLinejoin="round"
                pathLength="1"
                style={{ animationDelay: i * 45 + 'ms' }}
              />
            </svg>
          </div>
        )}
      />
      <div style={row}>
        <small style={{ ...muted, marginRight: 'auto' }}>拖动标题，或依次点两个标题移动</small>
        <Button
          variant="secondary"
          onClick={() => {
            arrange(readings)
            setDensity('舒展')
          }}
        >
          <RotateCcw size={15} aria-hidden />
          还原布局
        </Button>
      </div>
    </Card>
  )
}
