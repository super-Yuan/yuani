import { useState } from 'react'
import { Leaf, RotateCcw } from 'lucide-react'
import { Card, Button, Slider, Segmented, SunburstChart } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const quiet = { fontSize: 13, color: 'var(--yuani-muted)' }

function Teacup({ share }: { share: number }) {
  const liquid = share < 55 ? '#deac4b' : share < 70 ? '#b58830' : '#89752d'
  return (
    <svg viewBox="0 0 105 87" width={94} aria-hidden>
      <style>{`@media(prefers-reduced-motion:no-preference){.blend-leaf{transform-origin:48px 30px;transition:transform .6s var(--yuani-ease-out)}.blend-tea{transition:fill .4s ease}}`}</style>
      <ellipse cx="54" cy="76" rx="46" ry="7" fill="#9d9850" opacity=".25" />
      <circle cx="47" cy="43" r="41" fill="#fff8df" stroke="#dfcf97" strokeWidth="2" />
      <path d="M74 46Q100 42 94 61Q89 72 70 57" fill="none" stroke="#e7d8bc" strokeWidth="8" />
      <circle cx="47" cy="43" r="34" fill="#fffef8" stroke="#d5c28c" strokeWidth="1.5" />
      <circle cx="47" cy="43" r="30" fill={liquid} className="blend-tea" />
      <path
        d="M23 43Q28 18 54 20"
        stroke="#fff4d8"
        strokeOpacity=".69"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <g className="blend-leaf" style={{ transform: 'rotate(' + (share - 55) * 1.7 + 'deg)' }}>
        <path d="M38 51Q28 31 50 32Q52 43 38 51M40 52Q64 34 65 52Q52 57 40 52Z" fill="#475f31" />
        <path d="M34 57L46 39M35 54L59 50" stroke="#bfcd76" fill="none" strokeWidth="1.6" />
        <circle cx="48" cy="59" r="4" fill="#ffe5b2" />
        <path d="M57 28q11 1 5 9t-5-9M30 42q0 9-5 6t5-6" fill="#fee2d9" />
      </g>
    </svg>
  )
}
export default function BlendSunburst() {
  const [weight, weigh] = useState('100 g')
  const [share, blend] = useState(65)
  const [selected, pick] = useState<number | null>(null)
  const total = parseInt(weight, 10)
  const tea = (total * share) / 100,
    flower = total - tea
  const data = [
    {
      label: '茶底',
      color: '#549644',
      children: [
        { label: '乌龙', value: tea * 0.6 },
        { label: '绿茶', value: tea * 0.4 },
      ],
    },
    {
      label: '花材',
      color: '#d36b61',
      children: [
        { label: '茉莉', value: flower * 0.5 },
        { label: '桂花', value: flower * 0.3 },
        { label: '玫瑰', value: flower * 0.2 },
      ],
    },
  ]
  const flat = data.flatMap((g) => [
    { label: g.label, value: g.children.reduce((s, n) => s + n.value, 0) },
    ...g.children,
  ])
  const current = flat[selected ?? 0]
  const format = (n: number) => +n.toFixed(1) + ' g'
  return (
    <Card style={stack}>
      <div style={row}>
        <Leaf size={18} color="#538443" />
        <strong style={{ marginRight: 'auto' }}>拼配茶室</strong>
        <Segmented
          value={weight}
          options={['50 g', '100 g', '200 g']}
          onChange={weigh}
          aria-label="配方总重"
        />
      </div>
      <div
        style={{
          ...row,
          gap: 16,
          padding: '14px 16px',
          borderRadius: 14,
          background: '#f8f4e5',
          color: '#4b5723',
        }}
      >
        <Teacup share={share} />
        <div style={{ ...stack, gap: 8, flex: '1 1 160px' }}>
          <div style={{ ...row, justifyContent: 'space-between', fontSize: 13 }}>
            <strong>茶底 {share}%</strong>
            <span>花材 {100 - share}%</span>
          </div>
          <Slider value={share} min={35} max={85} step={5} aria-label="茶底百分比" onChange={blend} />
        </div>
      </div>
      <SunburstChart
        data={data}
        formatValue={format}
        innerRadius={0.42}
        height={265}
        gap={3}
        centerLabel="配方总重"
        aria-label="茶包原料"
        selected={selected}
        onSelect={pick}
        onDrill={pick}
        legend={false}
      />
      <div style={row}>
        <div style={{ display: 'grid', gap: 4, marginRight: 'auto' }}>
          <strong>
            {current.label} · {format(current.value)}
          </strong>
          <span style={quiet}>占整份配方的 {+((100 * current.value) / total).toFixed(1)}%</span>
        </div>
        <Button variant="secondary" onClick={() => blend(65)} disabled={share === 65}>
          <RotateCcw size={14} />
          还原比例
        </Button>
      </div>
      <span style={quiet}>拖动滑块调节茶底和花材比例。点击外圈查看单项用量，内圈展开分组。</span>
    </Card>
  )
}
