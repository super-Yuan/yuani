import { useState, useEffect } from 'react'
import { Waves, Minus, Plus, Play, Pause } from 'lucide-react'
import { Card, Segmented, Button, LiquidFillChart, Slider } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 12,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const tides = {
  微澜: { speed: 5800, depth: 0.045 },
  涌浪: { speed: 3300, depth: 0.12 },
  大潮: { speed: 2100, depth: 0.18 },
}
export default function TideTank() {
  const [mode, choose] = useState<keyof typeof tides>('微澜'),
    [level, change] = useState(64),
    [auto, play] = useState(false)
  useEffect(() => {
    if (!auto) return
    let phase = Math.acos((50 - level) / 50)
    const t = setInterval(() => {
      phase += Math.PI / 14
      change(Math.round(50 - 50 * Math.cos(phase)))
    }, 580)
    return () => clearInterval(t)
  }, [auto])
  function set(v: number) {
    play(false)
    change(Math.max(0, Math.min(100, v)))
  }
  return (
    <Card style={grid}>
      <div style={row}>
        <Waves size={19} color="#1585ae" />
        <strong style={{ marginRight: 'auto' }}>潮汐水箱</strong>
        <Segmented
          aria-label="潮汐模式"
          options={Object.keys(tides)}
          value={mode}
          onChange={(v) => choose(v as keyof typeof tides)}
        />
      </div>
      <div
        style={{
          borderRadius: 18,
          padding: '14px 0',
          background: 'radial-gradient(ellipse at 50% 100%, #def5f9, #f5faff 72%)',
        }}
      >
        <LiquidFillChart
          data={[{ label: '海水', value: level * 4, color: '#117db5' }]}
          max={400}
          showLabels={false}
          height={224}
          amplitude={tides[mode].depth}
          duration={tides[mode].speed}
          waves={mode === '微澜' ? 2 : 3}
          aria-label="潮池水量"
          unit=" L"
        />
      </div>
      <div style={{ ...panel, ...grid, gap: 12 }}>
        <div style={row}>
          <strong style={{ marginRight: 'auto' }}>{level * 4} / 400 L</strong>
          <Button variant="secondary" onClick={() => play(!auto)}>
            {auto ? <Pause size={14} /> : <Play size={14} />}
            {auto ? '暂停潮汐' : '自动潮汐'}
          </Button>
        </div>
        <Slider aria-label="水位百分比" min={0} max={100} value={level} onChange={set} />
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <Button disabled={!level} variant="secondary" onClick={() => set(level - 10)}>
            <Minus size={14} />
            排水
          </Button>
          <span style={quiet}>每次 40 L</span>
          <Button disabled={level === 100} onClick={() => set(level + 10)}>
            <Plus size={14} />
            进水
          </Button>
        </div>
      </div>
    </Card>
  )
}
