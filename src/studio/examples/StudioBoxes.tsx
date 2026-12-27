import { useState } from 'react'
import { Ruler, RotateCcw } from 'lucide-react'
import { BoxPlotChart, Button, Card, Slider, Progress } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.6 }

// Deviations in tenths of a millimetre, avoiding round-off at the tolerance boundary.
const lots = [
  { label: '一窑', delta: [-8, -3, -1, 0, 1, 2, 2, 3, 4, 6] },
  { label: '二窑', delta: [-4, -3, -2, -2, -1, 0, 0, 1, 3, 8] },
  { label: '三窑', delta: [-3, -2, -1, -1, 0, 1, 1, 2, 2, 3] },
  { label: '四窑', delta: [-6, -5, -3, -1, 0, 0, 1, 2, 4, 8] },
]
export default function StudioBoxes() {
  const [margin, adjust] = useState(3)
  const [batch, pick] = useState(1)
  const { label, delta } = lots[batch]
  const data = lots.map((lot) => ({ label: lot.label, values: lot.delta.map((d) => 78 + d / 10) }))
  const pass = delta.filter((n) => Math.abs(n) <= margin).length
  return (
    <Card style={stack}>
      <div style={row}>
        <Ruler size={18} color="#9b5e38" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>杯口直径抽检</strong>
        <span style={quiet}>标称 78 mm</span>
      </div>
      <div style={{ ...stack, gap: 10, background: 'var(--yuani-canvas)', borderRadius: 12, padding: 16 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <strong>{label} · 白瓷杯</strong>
          <span style={quiet} role="status">
            合格 {pass} / 10 件
          </span>
        </div>
        <Progress aria-label="抽检合格率" value={pass} max={10} tone={pass === 10 ? 'success' : 'primary'} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10,minmax(0,1fr))', gap: 4 }}>
          <style>
            {
              '@media(prefers-reduced-motion:no-preference){.cup-qa-20{transition:color .32s ease,translate .32s var(--yuani-ease-out)}}'
            }
          </style>
          {delta.map((n, i) => {
            const ok = Math.abs(n) <= margin
            return (
              <svg
                className="cup-qa-20"
                viewBox="0 0 32 36"
                width="100%"
                key={i}
                role="img"
                aria-label={
                  '样品 ' + (i + 1) + '，' + (78 + n / 10).toFixed(1) + ' 毫米，' + (ok ? '合格' : '超差')
                }
                style={{ color: ok ? '#48877b' : '#c45f3d', translate: ok ? '0 0' : '0 -3px' }}
              >
                <path
                  d="M22 12Q33 10 29 19Q27 23 21 22"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  fill="none"
                />
                <path d="M2 8H25L23 26Q22 30 18 30H9Q4 30 4 26Z" fill="currentColor" />
                <ellipse
                  cx="13.5"
                  cy="8"
                  rx="10.4"
                  ry="3.4"
                  fill="#f7f5ed"
                  stroke="currentColor"
                  strokeWidth="2.2"
                />
                <path
                  d={ok ? 'M9 19l3 3 6-6' : 'M10 16L17 23M10 23L17 16'}
                  stroke="white"
                  strokeWidth="2"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            )
          })}
        </div>
      </div>
      <BoxPlotChart
        aria-label="四窑口径分布"
        data={data}
        color="#497c78"
        formatValue={(n) => Number(n.toFixed(3)) + ' mm'}
        height={212}
        selected={batch}
        onSelect={pick}
      />
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>公差 ±{(margin / 10).toFixed(1)} mm</strong>
        <Button variant="secondary" onClick={() => adjust(3)} disabled={margin === 3}>
          <RotateCcw size={15} />
          复位
        </Button>
      </div>
      <Slider
        aria-label="口径公差"
        min={1}
        max={8}
        step={1}
        value={margin}
        aria-valuetext={'正负 ' + margin / 10 + ' 毫米'}
        onChange={adjust}
      />
      <span style={quiet}>
        点选窑次查看样品。当前接受 {(78 - margin / 10).toFixed(1)}–{(78 + margin / 10).toFixed(1)}{' '}
        mm，叉号标出超差样品。
      </span>
    </Card>
  )
}
