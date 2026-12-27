import { useState } from 'react'
import { Flower2, CalendarDays } from 'lucide-react'
import { Button, Card, Segmented, StreamChart } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.65 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 14,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const months = Array.from({ length: 12 }, (_, i) => i + 1 + '月')
const species = ['山茶', '樱花', '睡莲', '桂花', '冬梅']
const colors = ['#bd5c7c', '#dc8297', '#278d8c', '#cc872c', '#8458bb']
export default function GardenStream() {
  const [park, choose] = useState('湖畔'),
    [month, pick] = useState(3),
    [unit, set] = useState('株数')
  const hill = park === '山麓',
    percent = unit === '占比'
  const series = species.map((name, i) => {
    const peak = (hill ? [1, 4, 7, 9, 11] : [1, 3, 6, 8, 11])[i]
    const count = (hill ? [35, 65, 18, 44, 34] : [26, 40, 66, 38, 23])[i]
    return {
      name,
      color: colors[i],
      values: months.map((_, m) => {
        const delta = Math.min(Math.abs(m - peak), 12 - Math.abs(m - peak))
        return Math.round(count * Math.exp(-(delta ** 2) / (i === 2 ? 3.4 : 1.65)))
      }),
    }
  })
  const blooms = series.map((s) => s.values[month])
  const top = blooms.indexOf(Math.max(...blooms))
  const flower = series[top]
  const total = blooms.reduce((sum, v) => sum + v, 0)
  const peak = flower.values.indexOf(Math.max(...flower.values))
  return (
    <Card style={grid}>
      <div style={row}>
        <Flower2 size={19} color="#be5f80" />
        <strong style={{ marginRight: 'auto' }}>四季花期</strong>
        <Segmented aria-label="园区选择" options={['湖畔', '山麓']} value={park} onChange={choose} />
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={quiet}>
          {months[month]} · {total} 株盛开
        </span>
        <Segmented aria-label="花期统计" value={unit} options={['株数', '占比']} onChange={set} />
      </div>
      <StreamChart
        aria-label="每月盛开花株"
        labels={months}
        series={series}
        legend={false}
        unit=" 株"
        mode={percent ? 'percent' : 'value'}
        height={215}
        selected={month}
        onSelect={pick}
      />
      <div style={{ ...row, justifyContent: 'center' }}>
        {series.map((s) => (
          <span key={s.name} style={{ ...row, ...quiet, gap: 5 }}>
            <span style={{ background: s.color, width: 10, height: 10, borderRadius: '50%' }} />
            {s.name}
          </span>
        ))}
      </div>
      <div style={panel}>
        <style>
          {
            '@media(prefers-reduced-motion:no-preference){.garden22-bloom{transform-origin:30px 30px;animation:garden22-open .65s var(--yuani-ease-out)}@keyframes garden22-open{from{opacity:.44;transform:scale(.44) rotate(-40deg)}}}'
          }
        </style>
        <div style={row}>
          <svg viewBox="0 0 60 60" width={54} aria-hidden>
            <g className="garden22-bloom" key={park + month} fill={flower.color}>
              {Array.from({ length: 7 }, (_, i) => (
                <ellipse
                  key={i}
                  rx={8}
                  ry={14}
                  cx={30}
                  cy={16}
                  transform={'rotate(' + (360 / 7) * i + ' 30 30)'}
                  opacity=".8"
                />
              ))}
              <circle cx="30" cy="30" r="7" fill="#ffe7a6" />
            </g>
          </svg>
          <div style={{ ...grid, gap: 4 }}>
            <span style={quiet}>本月最多 · {flower.name}</span>
            <b>
              {blooms[top]} 株 · {((blooms[top] / total) * 100).toFixed(1)}%
            </b>
          </div>
        </div>
        <Button variant="secondary" onClick={() => pick(peak)} disabled={peak === month}>
          <CalendarDays size={15} />
          {months[peak]}
          {flower.name}最盛
        </Button>
      </div>
    </Card>
  )
}
