import { useState } from 'react'
import { Flower2 } from 'lucide-react'
import { CandlestickChart, Card, Segmented, Statistic, Switch } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.6 }

const weeks = ['第一周', '第二周', '第三周']
const close = [
  26.4, 28, 29.5, 27.5, 28.3, 31.2, 30.7, 29.5, 28.3, 26, 25.5, 24.8, 26.7, 29.1, 28.4, 27.8, 27.8, 30.4,
  28.5, 30, 32.4,
]
const rows = close.map((price, i) => {
  const open = i === 0 ? 25 : close[i - 1]
  return {
    label: i + 1 + ' 日',
    open,
    close: price,
    high: +(Math.max(open, price) + 0.8 + ((i * 7) % 12) / 10).toFixed(1),
    low: +(Math.min(open, price) - 0.5 - ((i * 5) % 9) / 10).toFixed(1),
    volume: 230 + ((i * 123) % 440),
  }
})
export default function AuctionCandles() {
  const [week, change] = useState(weeks[0])
  const [index, pick] = useState(4)
  const [ma, average] = useState(true)
  const [volume, show] = useState(true)
  const first = weeks.indexOf(week) * 7
  const data = rows.slice(first, first + 7),
    item = data[index]
  const move = item.close - item.open
  return (
    <Card style={stack}>
      <div style={row}>
        <Flower2 size={19} color="#d94e6e" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>花市模拟报价</strong>
        <Segmented aria-label="报价周" options={weeks} value={week} onChange={change} />
      </div>
      <div
        style={{ ...row, gap: 16, padding: 16, borderRadius: 12, background: '#fff2f2', color: '#673445' }}
      >
        <svg viewBox="0 0 80 74" width="69" height="64" aria-hidden>
          <style>
            {
              '@media(prefers-reduced-motion:no-preference){.rose-petal-20{animation:rose-open-20 .6s var(--yuani-ease-out) backwards;transform-box:fill-box;transform-origin:50% 55%}@keyframes rose-open-20{from{scale:.5;rotate:-24deg;opacity:.25}}}'
            }
          </style>
          <path d="M35 73L15 32M40 73V14M46 73L63 32" stroke="#3f8568" strokeWidth="3" />
          <path d="M38 62Q7 64 5 44Q28 42 38 62M41 66Q58 45 78 50Q72 66 41 66" fill="#73ac87" />
          <g key={first + index}>
            {[
              [17, 29, '#ee7490'],
              [61, 29, '#ef775a'],
              [39, 17, '#d83e68'],
            ].map(([x, y, c], i) => (
              <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
                <g className="rose-petal-20" style={{ animationDelay: i * 0.07 + 's' }}>
                  {Array.from({ length: 6 }, (_, k) => (
                    <ellipse
                      key={k}
                      cx="0"
                      cy="-7"
                      rx="7"
                      ry="9"
                      transform={'rotate(' + k * 60 + ')'}
                      fill={String(c)}
                    />
                  ))}
                  <circle r="6" fill="#ffdf8b" />
                </g>
              </g>
            ))}
          </g>
        </svg>
        <div style={{ marginRight: 'auto' }}>
          <strong>洋牡丹 · 3 月 {item.label}</strong>
          <div style={{ fontSize: 13, marginTop: 5 }}>
            成交 {item.volume} 束　
            {move === 0 ? '持平' : (move > 0 ? '上涨 ' : '下跌 ') + Math.abs(move).toFixed(2) + ' 元'}
          </div>
        </div>
        <Statistic
          value={item.close}
          precision={2}
          duration={400}
          suffix="元/束"
          valueStyle={{ fontSize: 22, color: '#843049' }}
        />
      </div>
      <CandlestickChart
        aria-label="洋牡丹模拟报价"
        data={data}
        selected={index}
        onSelect={pick}
        showVolume={volume}
        movingAverage={ma ? 3 : 0}
        hollow
        formatValue={(n) => n.toFixed(2) + ' 元'}
        height={250}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <label style={row}>
          <Switch checked={ma} onChange={(e) => average(e.currentTarget.checked)} />3 日均线
        </label>
        <label style={row}>
          <Switch checked={volume} onChange={(e) => show(e.currentTarget.checked)} />
          成交量
        </label>
      </div>
      <span style={quiet}>
        空心阳线表示收盘高于开盘。{ma ? '紫线按本周连续 3 个收盘价计算。' : ''}
        {volume ? '下方柱高代表成交束数。' : ''}
      </span>
    </Card>
  )
}
