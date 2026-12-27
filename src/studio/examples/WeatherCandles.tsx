import { useState } from 'react'
import { ThermometerSun, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button, CandlestickChart, Card, Segmented, Slider, Statistic } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.6 }

const log = [
  [18, 25, 16, 22],
  [22, 26, 17, 19],
  [19, 28, 18, 24],
  [23, 30, 19, 25],
  [24, 27, 20, 22],
  [21, 23, 15, 16],
  [17, 21, 14, 19],
  [18, 24, 17, 23],
  [22, 30, 21, 27],
  [26, 32, 22, 23],
  [22, 28, 19, 21],
  [20, 29, 19, 25],
  [24, 27, 17, 19],
  [18, 25, 15, 21],
  [21, 28, 20, 26],
  [23, 29, 20, 25],
  [24, 25, 17, 19],
  [18, 26, 17, 23],
  [21, 31, 20, 26],
  [24, 30, 21, 28],
  [27, 29, 19, 20],
].map(([open, high, low, close], i) => ({ label: i + 1 + ' 日', open, close, high, low }))

function Lookout({ warmth }: { warmth: number }) {
  return (
    <svg width="130" height="74" viewBox="0 0 145 82" aria-hidden>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.temp-sun-20{transition:transform .52s var(--yuani-ease-out)}.coast-cloud-20{animation:cloud-drift-20 6s ease-in-out alternate infinite}@keyframes cloud-drift-20{to{transform:translateX(12px)}}}'
        }
      </style>
      <circle
        cx="91"
        cy="24"
        r="16"
        fill="#ffbc54"
        className="temp-sun-20"
        style={{ transform: 'translate(0,' + (25 - warmth) * 1.6 + 'px)' }}
      />
      <path
        d="M8 22h46m-18 6h23m44 4h26"
        fill="none"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        className="coast-cloud-20"
      />
      <path d="M0 57L40 32L53 45L70 41L110 62H0Z" fill="#73ada8" />
      <path d="M0 62Q16 52 44 58T92 60T145 56V80H0Z" fill="#50a5c6" />
      <path d="M4 70h32m11-4h27m22 5h32" stroke="white" strokeWidth="2" strokeLinecap="round" opacity=".62" />
      <path d="M0 72L14 53L40 46L58 63L86 81H0Z" fill="#286b73" />
      <path d="M18 52L21 20H34L38 52Z" fill="#fffff3" />
      <path d="M20 30H35L36 38H19Z M17 20L27 12L38 20Z" fill="#e56142" />
      <path d="M24 25H31M25 50H31" stroke="#0e4f60" strokeWidth="4" />
    </svg>
  )
}
export default function WeatherCandles() {
  const [period, resize] = useState('7 天')
  const [offset, start] = useState(7)
  const [index, pick] = useState(4)
  const days = period === '7 天' ? 7 : 14
  const data = log.slice(offset, offset + days),
    max = log.length - days
  const item = data[index]
  function change(next: string) {
    const count = next === '7 天' ? 7 : 14
    const day = offset + index
    const from = Math.min(log.length - count, Math.max(offset, day - count + 1))
    resize(next)
    start(from)
    pick(day - from)
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <ThermometerSun size={18} color="#21819f" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>六月 · 灯塔气象站</strong>
        <Segmented aria-label="观测窗口" options={['7 天', '14 天']} value={period} onChange={change} />
      </div>
      <div
        style={{
          ...row,
          gap: 16,
          background: 'linear-gradient(115deg,#d5f1fb,#f3faff)',
          padding: '14px 16px',
          borderRadius: 12,
          color: '#14425d',
        }}
      >
        <Lookout warmth={item.high} />
        <div style={{ marginRight: 'auto' }}>
          <strong>
            {item.label} · {item.low} 至 {item.high} °C
          </strong>
          <div style={{ fontSize: 13, marginTop: 5 }}>
            早 {item.open} °C　晚 {item.close} °C
          </div>
        </div>
        <div style={{ display: 'grid', gap: 4, fontSize: 13 }}>
          全天温差
          <Statistic
            value={item.high - item.low}
            duration={400}
            suffix="°C"
            valueStyle={{ fontSize: 23, color: '#14425d' }}
          />
        </div>
      </div>
      <CandlestickChart
        aria-label="每日气温区间"
        data={data}
        selected={index}
        onSelect={pick}
        unit=" °C"
        upColor="#e26c34"
        downColor="#3278ba"
        height={214}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button
          variant="secondary"
          aria-label="前移一天"
          disabled={offset === 0}
          onClick={() => start(offset - 1)}
        >
          <ChevronLeft size={15} />
        </Button>
        <strong>
          6 月 {offset + 1}–{offset + days} 日
        </strong>
        <Button
          variant="secondary"
          aria-label="后移一天"
          disabled={offset === max}
          onClick={() => start(offset + 1)}
        >
          <ChevronRight size={15} />
        </Button>
      </div>
      <Slider
        min={0}
        max={max}
        value={offset}
        onChange={start}
        aria-label="起始日"
        aria-valuetext={'6 月 ' + (offset + 1) + ' 日'}
      />
      <span style={quiet}>
        拖动时间窗口，点选一天查看温差。开盘和收盘分别对应早晚气温，橙色表示升温，蓝色表示降温。
      </span>
    </Card>
  )
}
