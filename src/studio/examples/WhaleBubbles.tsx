import { useState } from 'react'
import { Waves, ScanSearch, ArrowRight } from 'lucide-react'
import { Card, BubbleChart, Segmented, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.65 }
const panel = {
  ...row,
  justifyContent: 'space-between',
  background: 'var(--yuani-canvas)',
  padding: '14px 16px',
  borderRadius: 12,
}

const voyages = [
  [
    [28, 3, 4],
    [70, 8, 12],
    [94, 14, 7],
    [135, 9, 5],
    [160, 20, 11],
    [212, 18, 4],
    [224, 28, 6],
  ],
  [
    [19, 5, 8],
    [48, 11, 5],
    [81, 7, 9],
    [123, 16, 7],
    [169, 10, 3],
    [205, 22, 15],
    [247, 17, 4],
  ],
]
export default function WhaleBubbles() {
  const [voyage, choose] = useState('去程')
  const [index, pick] = useState(4)
  const data = voyages[voyage === '去程' ? 0 : 1].map(([x, y, size], i) => ({
    label: '鲸群 0' + (i + 1),
    x,
    y,
    size,
    color: '#0a95aa',
  }))
  const pod = data[index]
  const largest = data.reduce((m, p, i) => (p.size > data[m].size ? i : m), 0)
  return (
    <Card style={stack}>
      <div style={row}>
        <Waves size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>鲸群追踪</strong>
        <Segmented aria-label="调查航次" value={voyage} options={['去程', '返程']} onChange={choose} />
      </div>
      <div style={{ ...panel, color: 'white', background: 'linear-gradient(145deg,#097d90,#163461)' }}>
        <style>
          {
            '@media(prefers-reduced-motion:no-preference){.whale-depth-21{transition:transform .66s var(--yuani-ease-out)}.whale-air-21{animation:whale-air-rise-21 2.4s ease-out 2 forwards}@keyframes whale-air-rise-21{0%{opacity:0}27%{opacity:.6}100%{opacity:0;transform:translate(5px,-28px)}}}'
          }
        </style>
        <div style={{ display: 'grid', gap: 6 }} aria-live="polite">
          <strong>
            {pod.label} · {pod.size} 头
          </strong>
          <span style={{ fontSize: 13, color: '#cfedff' }}>
            深潜 {pod.x} m · {pod.y} 分钟
          </span>
        </div>
        <svg aria-hidden width="190" height="88" viewBox="0 0 190 88">
          <path
            d="M0 6 Q10 0 20 6 T40 6 T60 6 T80 6 T100 6 T120 6 T140 6 T160 6 T180 6"
            stroke="#9eeaf2"
            fill="none"
          />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={'M4 ' + (16 + i * 20) + 'h176'}
              stroke="white"
              opacity=".2"
              strokeDasharray="3 5"
            />
          ))}
          <g
            className="whale-depth-21"
            style={{ transform: 'translate(' + (14 + pod.y * 2) + 'px,' + (22 + pod.x * 0.196) + 'px)' }}
          >
            <path
              d="M16 0Q8 0 4 -11Q13 -11 18 -5Q23 -13 32 -11Q27 -2 21 -1C38 9 53 -16 88 -10Q108 -5 99 4C87 15 46 12 16 0Z"
              fill="#9ce8f3"
            />
            <circle cx="87" cy="-3" r="1.8" fill="#15396c" />
            <path d="M79 5q-11 15 -21 9l8 -10" fill="#54bacc" />
            {[1, 2, 3].map((i) => (
              <circle
                key={pod.x + '-' + i}
                className="whale-air-21"
                style={{ animationDelay: -i * 0.8 + 's' }}
                cx={101 + i * 3}
                cy="-2"
                r={i}
                stroke="white"
                fill="none"
              />
            ))}
          </g>
        </svg>
      </div>
      <BubbleChart
        aria-label="鲸群潜水记录"
        data={data}
        selected={index}
        onSelect={pick}
        showLabels={false}
        xLabel="潜水深度"
        xUnit=" m"
        yLabel="水下时长"
        unit=" 分钟"
        sizeLabel="群体规模"
        sizeUnit=" 头"
        maxRadius={22}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button variant="secondary" disabled={index === largest} onClick={() => pick(largest)}>
          <ScanSearch size={15} />
          定位最大鲸群
        </Button>
        <Button variant="secondary" onClick={() => pick((index + 1) % data.length)}>
          下一群
          <ArrowRight size={15} />
        </Button>
      </div>
      <span style={quiet}>模拟观测 · 选中气泡后，示意图中的鲸会下潜到对应深度。</span>
    </Card>
  )
}
