import { useState } from 'react'
import { Waves } from 'lucide-react'
import { Card, ParallelCoordinates, Segmented, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.6 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 12,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const swimmers = [
  { label: '1 道', color: '#3468c9', free: [32.4, 34.2, 33.8, 65], breast: [40.3, 42.6, 41.2, 48] },
  { label: '2 道', color: '#118676', free: [31.1, 33.7, 35.5, 70], breast: [38.4, 41.2, 43.6, 56] },
  { label: '3 道', color: '#ca683b', free: [33.8, 33.1, 32.6, 62], breast: [43.2, 41.5, 39.3, 46] },
  { label: '4 道', color: '#8e59bc', free: [31.9, 32.8, 34.1, 67], breast: [41.7, 39.8, 40.3, 53] },
]
const total = (values: number[]) => values[0] + values[1] + values[2]
export default function SwimParallel() {
  const [style, change] = useState('自由泳')
  const [lane, choose] = useState(2)
  const free = style === '自由泳'
  const data = swimmers.map((s) => ({ ...s, values: free ? s.free : s.breast }))
  const item = data[lane]
  const fastest = Math.min(...data.map((s) => total(s.values)))
  const diff = total(item.values) - fastest
  const sections = ['首段', '中段', '末段'].map((label) => ({
    label,
    unit: '秒',
    min: free ? 30 : 37,
    max: free ? 36 : 46,
    invert: true,
  }))
  return (
    <Card style={grid}>
      <div style={row}>
        <Waves size={19} color="#3468c9" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>150 米分段测试</strong>
        <Segmented aria-label="泳姿" value={style} options={['自由泳', '蛙泳']} onChange={change} />
      </div>
      <div style={panel}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '4 1 250px' }}>
          <svg
            width="120"
            height="82"
            viewBox="0 0 120 82"
            style={{ maxWidth: '31%', height: 'auto', borderRadius: 10, background: '#deedfc' }}
            aria-hidden
          >
            <style>
              {
                '@media(prefers-reduced-motion:no-preference){.swim-21{transition:transform .48s cubic-bezier(.18,.8,.2,1),opacity .32s ease}}'
              }
            </style>
            {data.map((s, i) => (
              <g key={s.label} transform={'translate(0 ' + (11 + 20 * i) + ')'}>
                {i > 0 && <line x1="0" x2="120" y1="-10" y2="-10" stroke="#81b0dd" strokeDasharray="4 4" />}
                <g
                  className="swim-21"
                  opacity={i === lane ? 1 : 0.54}
                  style={{ transform: 'translateX(' + (101 - 16 * (total(s.values) - fastest)) + 'px)' }}
                >
                  <path
                    d="M-37 0H-9M-26 -5H-14M-29 5H-14"
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r={i === lane ? 7 : 5}
                    fill={s.color}
                    stroke="white"
                    strokeWidth="2"
                  />
                </g>
              </g>
            ))}
          </svg>
          <div style={{ flex: 1 }}>
            <strong>
              {item.label} · {item.values[3]} 次划水
            </strong>
            <div style={{ ...quiet, textWrap: 'pretty' }}>
              {diff === 0 ? '本组最快' : '落后首位 ' + diff.toFixed(1) + ' 秒'}
            </div>
          </div>
        </div>
        <Statistic
          title="总用时"
          precision={1}
          value={total(item.values)}
          suffix="秒"
          duration={450}
          valueStyle={{ fontSize: 23, color: item.color }}
        />
      </div>
      <ParallelCoordinates
        aria-label={style + '分段成绩'}
        axes={[...sections, { label: '划水', unit: '次', min: 40, max: 73 }]}
        data={data}
        levels={3}
        lineWidth={2.8}
        selected={lane}
        onSelect={choose}
        legend={false}
      />
      <Segmented
        block
        aria-label="泳道"
        options={swimmers.map((s, i) => ({ label: s.label, value: String(i) }))}
        value={String(lane)}
        onChange={(v) => choose(Number(v))}
      />
      <span style={quiet}>
        每段 50 米。前三轴越高表示用时越短，末轴越高表示全程划水次数越多。点选折线切换泳道。
      </span>
    </Card>
  )
}
