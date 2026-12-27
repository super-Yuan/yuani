import { useState, useRef, useEffect } from 'react'
import { Telescope, Plus, RotateCcw } from 'lucide-react'
import { Card, Scrollbar, Badge, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, lineHeight: 1.65, color: 'var(--yuani-muted)' }

const nights = [
  ['20:00', '天鹅座', '18.2', '63', '1.8'],
  ['20:20', '天琴座', '17.8', '65', '2.0'],
  ['20:40', '天鹰座', '17.3', '64', '2.5'],
  ['21:00', '仙后座', '16.9', '66', '2.1'],
  ['21:20', '天龙座', '16.2', '71', '1.2'],
  ['21:40', '仙王座', '16.1', '72', '1.4'],
  ['22:00', '英仙座', '15.6', '73', '1.3'],
  ['22:20', '仙女座', '15.4', '71', '1.7'],
  ['22:40', '飞马座', '14.9', '75', '1.5'],
  ['23:00', '双鱼座', '14.6', '76', '1.1'],
]
const cell = {
  padding: '12px 14px',
  borderBottom: '1px solid var(--yuani-border)',
  textAlign: 'start',
} as const
export default function LogScroll() {
  const [count, show] = useState(5)
  const body = useRef<HTMLDivElement>(null)
  function move(end: boolean) {
    const view = body.current!
    view.scrollTo({
      top: end ? view.scrollHeight : 0,
      left: 0,
      behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
    })
  }
  useEffect(() => {
    if (count > 5) move(true)
  }, [count])
  return (
    <Card style={stack}>
      <div style={row}>
        <Telescope size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>观测日志</strong>
        <Badge tone="primary" role="status">
          {count} 条记录
        </Badge>
      </div>
      <Scrollbar axis="both" ref={body} height={216} aria-label="观测数据">
        <table
          style={{
            width: 534,
            borderSpacing: 0,
            fontSize: 13,
            fontVariantNumeric: 'tabular-nums',
            whiteSpace: 'nowrap',
          }}
        >
          <thead>
            <tr>
              {['时间', '目标星座', '温度 °C', '湿度 %', '风速 m/s'].map((title) => (
                <th
                  key={title}
                  scope="col"
                  style={{
                    ...cell,
                    position: 'sticky',
                    top: 0,
                    zIndex: 1,
                    background: 'var(--yuani-canvas)',
                  }}
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {nights.slice(0, count).map((log, i) => (
              <tr
                key={log[0]}
                style={{
                  background:
                    i === count - 1 && count > 5 ? 'var(--yuani-primary-soft)' : 'var(--yuani-surface)',
                }}
              >
                {log.map((value, j) => (
                  <td key={j} style={cell}>
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Scrollbar>
      <span style={muted}>模拟山顶观测。可沿两个方向滚动，追加后自动定位到最新记录。</span>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button
          variant="secondary"
          onClick={() => {
            show(5)
            move(false)
          }}
        >
          <RotateCcw aria-hidden size={14} />
          重置日志
        </Button>
        <Button onClick={() => show(count + 1)} disabled={count === nights.length}>
          <Plus size={14} aria-hidden />
          {count === nights.length ? '已全部追加' : '追加观测'}
        </Button>
      </div>
    </Card>
  )
}
