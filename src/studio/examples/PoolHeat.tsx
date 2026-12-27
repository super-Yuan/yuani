import { useState } from 'react'
import { Waves, Check, TicketCheck } from 'lucide-react'
import { Card, Button, HeatmapChart, Segmented } from '../../lib/Primitives.tsx'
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

const hours = ['07', '09', '11', '14', '16', '18', '20']
const lanes = ['慢游', '中速', '快游', '训练']
const slots = [
  [6, 3, 5, 3, 2, 0, 1],
  [5, 5, 2, 2, 4, 1, 3],
  [2, 3, 4, 6, 3, 5, 4],
  [0, 1, 3, 2, 4, 5, 6],
]
export default function PoolHeat() {
  const [day, switchDay] = useState('今天')
  const [index, select] = useState(10)
  const [bookings, reserve] = useState<string[]>([])
  const key = day + index,
    mine = bookings.includes(key)
  const plan = slots.map((lane, r) =>
    lane.map(
      (_, c) => lane[(c + (day === '今天' ? 0 : 2)) % 7] - Number(bookings.includes(day + (r * 7 + c))),
    ),
  )
  const lane = Math.floor(index / 7),
    slot = index % 7,
    left = plan[lane][slot]
  const time = hours[slot] + ':00'
  return (
    <Card style={grid}>
      <style>{`.pool-slot{position:relative;overflow:hidden;color:white;background:linear-gradient(120deg,#123581,#007eae);border-radius:14px;padding:18px;display:grid;gap:6px}.pool-slot svg{position:absolute;right:-14px;bottom:-20px;opacity:.52}@media(prefers-reduced-motion:no-preference){.pool-slot svg{animation:pool-lap 6s ease-in-out infinite alternate}@keyframes pool-lap{to{translate:18px -6px}}}`}</style>
      <div style={row}>
        <Waves size={19} color="#188dc3" />
        <strong style={{ marginRight: 'auto' }}>滨海游泳馆</strong>
        <Segmented aria-label="预约日期" options={['今天', '明天']} value={day} onChange={switchDay} />
      </div>
      <div className="pool-slot">
        <svg width="210" height="128" viewBox="0 0 210 128" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={'translate(' + i * 50 + ' 0) skewX(-32)'}>
              <path d="M0 0V128" stroke="#67edff" strokeWidth="5" strokeDasharray="4 3" />
              <path d="M22 0V128" stroke="#89ffff" strokeWidth="2" opacity=".42" />
            </g>
          ))}
          <g transform="translate(115 40) rotate(27)" fill="#ffdf7c">
            <ellipse rx="8" ry="12" />
            <circle cy="-13" r="6" />
            <path
              d="M0 -6Q-22 -3 -12 -30M5 -4Q26 4 6 21"
              stroke="#fff"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </svg>
        <div style={{ position: 'relative', fontSize: 12, letterSpacing: 2 }}>单次入场 · 60 分钟</div>
        <strong style={{ position: 'relative', fontSize: 21 }}>
          {day} {time} · {lanes[lane]}道
        </strong>
      </div>
      <HeatmapChart
        xLabels={hours}
        yLabels={lanes}
        aria-label="每条泳道的剩余名额"
        values={plan}
        height={208}
        min={0}
        max={6}
        colors={['#edf5ff', '#7edce3', '#0075b3']}
        showValues
        unit=" 席"
        selected={index}
        onSelect={select}
      />
      <div style={panel}>
        <span aria-live="polite" style={{ ...row, fontWeight: 600 }}>
          {mine ? <Check size={16} /> : <TicketCheck size={16} />}
          {mine ? '已预约 · ' : ''}
          {left ? '剩余 ' + left + ' 席' : '已满'}
        </span>
        <Button
          variant={mine ? 'secondary' : 'primary'}
          disabled={!left && !mine}
          onClick={() => reserve(mine ? bookings.filter((x) => x !== key) : [...bookings, key])}
        >
          {mine ? '取消预约' : '预约此时段'}
        </Button>
      </div>
      <span style={quiet}>颜色越深，可预约名额越多。当前已预约 {bookings.length} 个时段，仅在本页保留。</span>
    </Card>
  )
}
