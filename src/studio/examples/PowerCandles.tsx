import { useEffect, useState } from 'react'
import { Pause, Play, Zap } from 'lucide-react'
import {
  Button,
  CandlestickChart,
  Card,
  Segmented,
  Slider,
  Statistic,
  Switch,
} from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.6 }

const loads = {
  工作日: [
    405, 374, 333, 316, 310, 326, 371, 455, 618, 709, 731, 684, 526, 573, 665, 701, 666, 618, 729, 762, 794,
    664, 541, 438, 407,
  ],
  休息日: [
    385, 345, 305, 300, 294, 289, 302, 326, 384, 436, 543, 594, 603, 572, 527, 545, 601, 665, 711, 736, 694,
    617, 527, 448, 384,
  ],
}
const time = (hour: number) => String(hour).padStart(2, '0') + ':00'
export default function PowerCandles() {
  const [period, choose] = useState('工作日')
  const [hour, focus] = useState(8)
  const [playing, play] = useState(false)
  const [ma, average] = useState(true)
  const levels = loads[period as keyof typeof loads]
  const data = levels.slice(0, -1).map((open, i) => {
    const close = levels[i + 1]
    return {
      label: time(i),
      open,
      close,
      high: Math.max(open, close) + 16 + ((i * 29) % 25),
      low: Math.min(open, close) - 16 - ((i * 17) % 27),
    }
  })
  const item = data[hour]
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => focus((h) => (h + 1) % 24), 1250)
    return () => clearInterval(timer)
  }, [playing])
  function select(i: number) {
    focus(i)
    play(false)
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <Zap size={18} color="#207b9c" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>滨河电网回放</strong>
        <Segmented aria-label="负荷类型" value={period} options={Object.keys(loads)} onChange={choose} />
      </div>
      <div
        style={{
          ...row,
          justifyContent: 'space-between',
          gap: 16,
          padding: 16,
          background: '#102e47',
          color: '#f4fbff',
          borderRadius: 12,
        }}
      >
        <div style={{ display: 'grid', gap: 5 }}>
          <span style={{ color: '#bad8ec', fontSize: 13 }}>
            {time(hour)}–{time(hour + 1)} · 结束负荷
          </span>
          <Statistic
            value={item.close}
            valueStyle={{ fontSize: 24, color: '#f3fdff' }}
            duration={450}
            suffix="MW"
          />
        </div>
        <svg width="140" height="54" viewBox="0 0 140 54" aria-hidden>
          <style>
            {
              '@media(prefers-reduced-motion:no-preference){.load-trace-20{transition:height .42s var(--yuani-ease-out),y .42s var(--yuani-ease-out),fill .35s ease}}'
            }
          </style>
          {data.map((point, i) => {
            const h = point.close / 16
            return (
              <rect
                key={i}
                x={i * 5.8}
                y={53 - h}
                width="3.8"
                height={h}
                rx="1.8"
                className="load-trace-20"
                fill={i === hour ? '#ffe196' : i < hour ? '#5dd3da' : '#3a647d'}
              />
            )
          })}
        </svg>
        <div style={{ fontSize: 13, color: '#bad8ec' }}>
          时段峰谷
          <br />
          <strong style={{ color: '#fff' }}>
            {item.high} / {item.low} MW
          </strong>
        </div>
      </div>
      <CandlestickChart
        data={data}
        aria-label="24 小时用电负荷"
        unit=" MW"
        selected={hour}
        onSelect={select}
        movingAverage={ma ? 3 : 0}
        height={224}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button onClick={() => play(!playing)}>
          {playing ? <Pause size={15} /> : <Play size={15} />}
          {playing ? '暂停' : '逐时回放'}
        </Button>
        <label style={row}>
          <Switch checked={ma} onChange={(e) => average(e.currentTarget.checked)} />3 时均线
        </label>
      </div>
      <Slider
        aria-label="回放时刻"
        value={hour}
        min={0}
        max={23}
        aria-valuetext={time(hour)}
        onChange={select}
      />
      <span style={quiet}>
        每根 K 线记录一小时内的起始、最高、最低和结束负荷。点选时段或拖动滑块可暂停回放。
      </span>
    </Card>
  )
}
