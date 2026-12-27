import { useState } from 'react'
import { Aperture, RotateCcw } from 'lucide-react'
import { Card, FunnelChart, Slider, Button } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const labels = ['底片', '曝光合格', '焦点清晰', '构图入选']
const colors = ['#a64b38', '#ca6341', '#e98c4d', '#efb252']

function Proofs({ count }: { count: number }) {
  return (
    <svg
      viewBox="0 0 406 72"
      width="100%"
      role="img"
      aria-label="模拟接触印样，每个画面代表六张底片"
      className="film-proof"
    >
      <rect width={406} height={72} fill="#292529" rx="8" />
      {Array.from({ length: 40 }, (_, i) => (
        <path
          key={i}
          transform={'translate(' + (5 + 10 * i) + ')'}
          d="M0 5h6v4H0Zm0 58h6v4H0Z"
          fill="#e8d7bf"
        />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <g
          key={i}
          transform={'translate(' + (6 + i * 50) + ' 14)'}
          style={{
            opacity: Math.max(0.19, Math.min(1, (count - i * 6) / 6)),
            transitionDelay: i * 18 + 'ms',
          }}
        >
          <rect width="44" height="44" rx={2} fill={['#eac5a8', '#b3c7bd', '#fcc990', '#acbfd2'][i % 4]} />
          <circle cx={14 + ((i * 9) % 20)} cy={9 + ((i * 7) % 9)} r={5 + (i % 3)} fill="#ffefbb" />
          <path
            d={'M0 36L' + (((i * 7) % 30) + 4) + ' 14L44 37V44H0Z'}
            fill={i % 2 ? '#405a69' : '#b45f44'}
          />
          <path d={'M0 32L' + (32 - ((i * 5) % 29)) + ' 24L44 37V44H0Z'} fill="#304047" />
          <path d="M0 39H44V44H0Z" fill="#7faaa2" />
        </g>
      ))}
    </svg>
  )
}

export default function FilmFunnel() {
  const [level, change] = useState(52)
  const [stage, select] = useState(3)
  const exposed = 44 - Math.round(level * 0.12)
  const sharp = Math.round(exposed * (0.94 - level * 0.0038))
  const final = Math.round(sharp * (0.86 - level * 0.005))
  const amounts = [48, exposed, sharp, final]
  return (
    <Card style={stack}>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.film-proof g{transition:opacity .32s var(--yuani-ease-out)}}'
        }
      </style>
      <div style={row}>
        <Aperture color="#aa4c31" size={19} aria-hidden />
        <strong style={{ marginRight: 'auto' }}>胶片暗房 · 海岸卷</strong>
        <span style={muted} role="status">
          {labels[stage]} · {amounts[stage]} 张
        </span>
      </div>
      <Proofs count={amounts[stage]} />
      <FunnelChart
        aria-label="筛选结果"
        data={labels.map((label, i) => ({ label, value: amounts[i], color: colors[i] }))}
        rateBase="first"
        height={208}
        unit=" 张"
        selected={stage}
        onSelect={select}
      />
      <label className="yuani-field">
        <span style={row}>
          <span style={{ marginRight: 'auto' }}>筛选严格度</span>
          <strong>{level} / 100</strong>
        </span>
        <Slider aria-label="筛选严格度" value={level} onChange={change} />
      </label>
      <div style={row}>
        <span style={{ ...muted, marginRight: 'auto' }}>
          预计入选 {final} 张，占整卷 {((100 * final) / 48).toFixed(1)}%。
        </span>
        <Button
          variant="secondary"
          onClick={() => {
            change(52)
            select(3)
          }}
          disabled={level === 52 && stage === 3}
        >
          <RotateCcw size={14} aria-hidden />
          复位
        </Button>
      </div>
    </Card>
  )
}
