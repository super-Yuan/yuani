import { useState } from 'react'
import { AudioLines, Minus, Plus, RotateCcw } from 'lucide-react'
import { Button, Card, GaugeChart, Segmented, Slider, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const strings = ['G3', 'D4', 'A4', 'E5']
const initial = [-23, 12, 0, 34]
const frequencies = [196, 293.66, 440, 659.26]
function stringWave(offset: number) {
  return Array.from({ length: 201 }, (_, i) => {
    const y = 18 - Math.sin((Math.PI * i) / 200) * Math.sin((i / 200) * (6 + offset / 50) * Math.PI) * 14
    return (i ? 'L' : 'M') + i + ' ' + y
  }).join('')
}
export default function TunerGauge() {
  const [note, change] = useState('D4')
  const [tuning, set] = useState(initial)
  const i = strings.indexOf(note)
  const offset = tuning[i]
  const frequency = frequencies[i] * 2 ** (offset / 1200)
  const aligned = offset === 0
  function tune(value: number) {
    set(tuning.map((item, n) => (i === n ? value : item)))
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <AudioLines size={18} color="#765bb8" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>小提琴调弦练习</strong>
        <Badge tone={aligned ? 'success' : 'warning'} role="status">
          {aligned ? '已对准' : offset > 0 ? '偏高' : '偏低'}
        </Badge>
      </div>
      <Segmented aria-label="选择琴弦" options={strings} value={note} onChange={change} block />
      <GaugeChart
        aria-label={note + ' 音高偏差'}
        label="音差"
        value={offset}
        min={-50}
        max={50}
        precision={0}
        unit="音分"
        goal={0}
        bands={[
          { to: -5, color: '#7f6bd2' },
          { to: 5, color: '#139777' },
          { to: 50, color: '#cc7554' },
        ]}
        height={220}
      />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0,1fr)',
          background: '#f6f6fc',
          padding: '12px 16px',
          borderRadius: 12,
          gap: 8,
        }}
      >
        <div
          style={{ ...row, justifyContent: 'space-between', ...muted, fontVariantNumeric: 'tabular-nums' }}
        >
          <span>标准 {frequencies[i]} Hz</span>
          <strong>当前 {frequency.toFixed(2)} Hz</strong>
        </div>
        <svg width="100%" height={44} viewBox="0 0 200 36" preserveAspectRatio="none" aria-hidden>
          <path
            d={stringWave(0)}
            vectorEffect="non-scaling-stroke"
            strokeWidth="2"
            stroke="#63748d"
            strokeDasharray="3 3"
            fill="none"
          />
          <path
            d={stringWave(offset)}
            vectorEffect="non-scaling-stroke"
            strokeWidth="2.4"
            stroke={aligned ? '#139777' : '#765bb8'}
            fill="none"
          />
        </svg>
      </div>
      <div
        style={{
          display: 'grid',
          gap: 14,
          alignItems: 'center',
          gridTemplateColumns: 'auto minmax(0,1fr) auto',
        }}
      >
        <Button
          aria-label="降低一音分"
          variant="secondary"
          onClick={() => tune(offset - 1)}
          disabled={offset <= -50}
        >
          <Minus size={14} />
        </Button>
        <Slider
          aria-label="音差"
          min={-50}
          max={50}
          value={offset}
          onChange={tune}
          aria-valuetext={offset + ' 音分'}
        />
        <Button
          aria-label="升高一音分"
          variant="secondary"
          onClick={() => tune(offset + 1)}
          disabled={offset >= 50}
        >
          <Plus size={14} />
        </Button>
      </div>
      <div style={row}>
        <span style={{ ...muted, marginRight: 'auto' }}>
          已对准 {tuning.filter((v) => v === 0).length} / 4 根
        </span>
        <div style={row}>
          <Button variant="secondary" onClick={() => set(initial)} aria-label="重置所有琴弦">
            <RotateCcw size={16} aria-hidden />
          </Button>
          <Button onClick={() => tune(0)} disabled={aligned}>
            校准此弦
          </Button>
        </div>
      </div>
    </Card>
  )
}
