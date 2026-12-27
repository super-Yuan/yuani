import { useState } from 'react'
import { ArrowRight, Flame, RotateCcw, Thermometer, Wind } from 'lucide-react'
import { Button, Card, Flowchart, Slider, type FlowNode } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }
const nodes: FlowNode[] = [
  { id: 'start', label: '点火', x: 0, y: 0, kind: 'start', icon: <Flame size={17} />, color: '#c84a24' },
  { id: 'check', label: '到温？', x: 0, y: 96, kind: 'branch', icon: <Thermometer size={17} /> },
  { id: 'hold', label: '保温', x: -96, y: 208, color: '#c84a24', icon: <Flame size={17} /> },
  { id: 'cool', label: '冷却', x: 96, y: 208, kind: 'end', icon: <Wind size={17} /> },
]
const edges = [
  { from: 'start', to: 'check' },
  { from: 'check', to: 'hold', label: '未到温' },
  { from: 'check', to: 'cool', label: '已到温' },
]

export default function KilnFlow() {
  const [temperature, heat] = useState(1160)
  const [stage, run] = useState('start')
  const [layout, move] = useState(nodes)
  const reached = temperature >= 1200
  const next =
    stage === 'start'
      ? 'check'
      : stage === 'check'
        ? reached
          ? 'cool'
          : 'hold'
        : stage === 'hold'
          ? 'check'
          : 'start'
  const action =
    stage === 'start'
      ? '点火试烧'
      : stage === 'hold'
        ? '升温 40 °C'
        : stage === 'cool'
          ? '再烧一窑'
          : '判断窑温'
  const tip =
    stage === 'hold'
      ? '温度还不够，继续升温后复测。'
      : stage === 'cool'
        ? '进入冷却，等待开窑。'
        : '模拟目标温度为 1200 °C。'
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
        .kiln-glaze path{transition:fill .52s var(--yuani-ease-out)}
        .kiln-flame{transform-origin:bottom; animation:kiln-bloom .7s var(--yuani-ease-out)}
        @keyframes kiln-bloom{0%{scale:.82 .35;opacity:.3}65%{scale:1 1.12}}
      }`}</style>
      <div style={{ ...row, background: '#fff3e5', color: '#763d29', borderRadius: 12, padding: 12 }}>
        <svg aria-hidden className="kiln-glaze" viewBox="0 0 62 56" width="20%" style={{ maxWidth: 56 }}>
          <ellipse cx="30" cy="52" rx="25" ry="3" fill="#ecc598" />
          <path
            className="kiln-flame"
            key={stage}
            fill="#ffc372"
            d="M18 51C2 40 7 31 4 24Q15 29 17 39Q15 13 36 1Q31 23 45 35L54 16Q68 42 42 51Z"
          />
          <path
            d="M23 17H37Q34 25 43 31Q51 41 39 51H21Q9 41 17 31Q26 25 23 17Z"
            fill={stage === 'cool' ? '#458984' : reached ? '#dd6233' : '#ad5434'}
          />
          <path
            d="M15 37Q30 43 45 37M16 43Q30 47 44 43M22 18H38"
            stroke="#fff0c0"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
        <div style={{ flex: '1 1 68px' }}>
          <strong>陶窑开炉</strong>
          <div style={{ fontSize: 12 }}>青釉 · 07</div>
        </div>
        <strong style={{ fontVariantNumeric: 'tabular-nums', fontSize: 16 }}>{temperature} °C</strong>
      </div>
      <Flowchart
        aria-label="陶窑烧制流程"
        nodes={layout}
        edges={edges}
        height={302}
        selected={stage}
        onSelect={run}
        onNodesChange={move}
      />
      <label className="yuani-field">
        模拟窑温
        <Slider
          value={temperature}
          min={1080}
          max={1280}
          step={20}
          aria-valuetext={temperature + ' 摄氏度'}
          onChange={(value) => {
            heat(value)
            run('check')
          }}
        />
      </label>
      <div style={row}>
        <span role="status" style={{ ...muted, marginRight: 'auto' }}>
          {tip}
        </span>
        <Button
          onClick={() => {
            if (stage === 'hold') heat(Math.min(1280, temperature + 40))
            if (stage === 'cool') heat(1160)
            run(next)
          }}
        >
          {action}
          {stage === 'cool' ? <RotateCcw size={15} aria-hidden /> : <ArrowRight size={15} aria-hidden />}
        </Button>
      </div>
    </Card>
  )
}
