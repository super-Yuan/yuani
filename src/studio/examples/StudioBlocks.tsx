import { useState } from 'react'
import { AudioLines, Plus, Undo2 } from 'lucide-react'
import { Card, Bar3DChart, Segmented, Button, Statistic } from '../../lib/Primitives.tsx'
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

const days = ['周一', '周二', '周三', '周四', '周五']
const rooms = ['声乐棚', '乐队棚', '混音棚']
const bookings = [
  [
    [8, 6, 10, 7, 11],
    [5, 4, 7, 5, 8],
    [2, 5, 3, 4, 2],
  ],
  [
    [9, 6, 4, 9, 7],
    [3, 6, 5, 4, 10],
    [4, 3, 2, 5, 4],
  ],
]
const colors = ['#6159cf', '#287cba', '#169182']
export default function StudioBlocks() {
  const [week, change] = useState('本周'),
    [index, pick] = useState(7)
  const [extra, book] = useState<Record<number, number>>({})
  const w = week === '本周' ? 0 : 1
  const id = w * 15 + index,
    r = Math.floor(index / 5),
    day = index % 5
  const count = extra[id] ?? 0
  const series = rooms.map((name, i) => ({
    name,
    color: colors[i],
    values: bookings[w][i].map((hours, d) => hours + (extra[w * 15 + i * 5 + d] ?? 0)),
  }))
  const hours = series[r].values[day]
  return (
    <Card style={grid}>
      <div style={row}>
        <AudioLines size={19} color="#6548bb" />
        <strong style={{ marginRight: 'auto' }}>录音棚排期</strong>
        <Segmented options={['本周', '下周']} aria-label="录音周次" value={week} onChange={change} />
      </div>
      <Bar3DChart
        aria-label="录音棚已预约时长"
        height={286}
        max={12}
        series={series}
        labels={days}
        selected={index}
        onSelect={pick}
        onVisibilityChange={(visible) => {
          if (!visible[r]) pick(visible.indexOf(true) * days.length + day)
        }}
        unit=" 小时"
      />
      <div style={{ ...panel, ...grid, gap: 10 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <strong>
            {week}
            {days[day]} · {rooms[r]}
          </strong>
          <Statistic
            value={12 - hours}
            duration={380}
            suffix="小时可约"
            valueStyle={{ fontSize: 22, color: `color-mix(in srgb, ${colors[r]} 70%, var(--yuani-text))` }}
          />
        </div>
        <div style={{ display: 'flex', gap: 4 }} aria-hidden>
          <style>
            {
              '@media(prefers-reduced-motion:no-preference){.room-hour22{transition:background-color .36s,opacity .32s}}'
            }
          </style>
          {Array.from({ length: 12 }, (_, i) => (
            <span
              key={i}
              className="room-hour22"
              style={{
                background: i < hours ? colors[r] : 'var(--yuani-border)',
                opacity: i < hours - count ? 0.7 : 1,
                borderRadius: 5,
                flex: 1,
                height: 10,
              }}
            />
          ))}
        </div>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <span aria-live="polite" style={quiet}>
            已占用 {hours} 小时 · 本次新增 {count} 小时
          </span>
          <div style={row}>
            <Button
              variant="secondary"
              aria-label="撤销一小时"
              disabled={!count}
              onClick={() => book({ ...extra, [id]: count - 1 })}
            >
              <Undo2 size={16} />
            </Button>
            <Button disabled={hours >= 12} onClick={() => book({ ...extra, [id]: count + 1 })}>
              <Plus size={14} />
              预约一小时
            </Button>
          </div>
        </div>
      </div>
      <span style={quiet}>横向拖动可旋转，切到俯看可选择后排。每间录音棚每天可用 12 小时。</span>
    </Card>
  )
}
