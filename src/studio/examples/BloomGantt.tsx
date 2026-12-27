import { useState } from 'react'
import { Flower2, RotateCcw } from 'lucide-react'
import { Card, GanttChart, Button } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const flowers = [
  { id: '1', title: '郁金香', start: '2027-04-01', duration: 5, color: '#eb805b' },
  { id: '2', title: '风信子', start: '2027-04-02', duration: 6, color: '#9683df' },
  { id: '3', title: '小雏菊', start: '2027-04-05', duration: 5, color: '#eab434' },
  { id: '4', title: '晚樱', start: '2027-04-04', duration: 4, color: '#e577a3' },
]

export default function BloomGantt() {
  const [tasks, setTasks] = useState(flowers)
  const first = Math.max(...tasks.map((f) => Number(f.start.slice(-2))))
  const last = Math.min(...tasks.map((f) => Number(f.start.slice(-2)) + f.duration - 1))
  const together = first <= last
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <style>{`@media(prefers-reduced-motion:no-preference){
        .bloom-garden{animation:bloom-grow .62s var(--yuani-ease-out) backwards;transform-box:fill-box;transform-origin:center bottom}
        @keyframes bloom-grow{from{opacity:.2;scale:.3;rotate:-15deg}}
      }`}</style>
      <div style={row}>
        <Flower2 color="#b74171" size={18} aria-hidden />
        <strong style={{ marginRight: 'auto' }}>春日花园</strong>
        <Button variant="secondary" onClick={() => setTasks(flowers)}>
          <RotateCcw size={15} aria-hidden />
          原始花期
        </Button>
      </div>
      <div
        style={{ ...row, background: '#f1f6ef', color: '#245443', padding: '10px 16px', borderRadius: 12 }}
      >
        <div role="status" style={{ display: 'grid', gap: 4, flex: '1 0 auto' }}>
          <small>四种花同时开放</small>
          <strong style={{ fontSize: 18 }}>
            {!together ? '花期尚未重叠' : '4 月 ' + first + (first === last ? '' : ' – ' + last) + ' 日'}
          </strong>
        </div>
        <svg width={176} viewBox="0 0 176 70" aria-hidden style={{ maxWidth: '100%' }}>
          {tasks.map(({ id, duration, start, color }, i) => {
            const x = 22 + 43 * i
            const y = 20 + 6 * (i % 2)
            return (
              <g
                key={id + start + duration}
                className="bloom-garden"
                style={{ animationDelay: i * 28 + 'ms' }}
              >
                <path d={'M' + x + ' ' + y + 'v46'} stroke="#387960" strokeWidth="2.5" />
                <path
                  transform={'translate(' + x + ' ' + y + ')'}
                  d="M0 38Q-17 37-16 20Q-3 21 0 38M0 32Q2 19 17 18Q16 30 0 32"
                  fill="#5d9c6a"
                />
                {Array.from({ length: 7 }, (_, petal) => (
                  <ellipse
                    key={petal}
                    cx={x}
                    cy={y - 10}
                    rx="6"
                    ry="9"
                    transform={'rotate(' + (360 / 7) * petal + ' ' + x + ' ' + y + ')'}
                    fill={color}
                  />
                ))}
                <circle cx={x} cy={y} r="6" fill="#fff6c7" />
              </g>
            )
          })}
        </svg>
      </div>
      <GanttChart
        aria-label="四月花期"
        tasks={tasks}
        onChange={setTasks}
        startDate="2027-04-01"
        days={10}
        markerDate={together ? '2027-04-' + String(first).padStart(2, '0') : undefined}
      />
      <small style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
        拖动色条平移花期，拖动右端调整天数。蓝色日期是首个共赏日。
      </small>
    </Card>
  )
}
