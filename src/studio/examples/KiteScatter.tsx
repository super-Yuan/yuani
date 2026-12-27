import { useState } from 'react'
import { Wind, Send, Undo2 } from 'lucide-react'
import { Button, Card, ScatterChart, Slider } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const log = [
  [2.1, 15, 3],
  [2.6, 20, 5],
  [3.1, 26, 8],
  [3.6, 23, 6],
  [4.2, 34, 13],
  [4.9, 39, 12],
  [5.2, 37, 10],
  [5.8, 43, 14],
  [6.5, 35, 9],
  [7.8, 29, 5],
]
export default function KiteScatter() {
  const [wind, adjust] = useState(6)
  const [flights, set] = useState(log)
  const [index, pick] = useState(7)
  const data = flights.map(([x, y, size], i) => ({
    label: '试飞 ' + (i + 1) + ' · ' + size + ' 分钟',
    x,
    y,
    size,
    color: i < log.length ? '#226ace' : '#e35928',
  }))
  const flight = data[index]
  const altitude = Math.round(44 - 1.6 * (wind - 5.8) ** 2)
  const x = 85 + wind * 16,
    y = 108 - altitude * 1.92
  return (
    <Card style={grid}>
      <style>{`.kite-land{border-radius:14px;position:relative;overflow:hidden;background:linear-gradient(#caedff,#f2fafe);color:#104675;min-height:136px}
  .kite-land svg{display:block;position:absolute;bottom:0;right:0;width:min(100%,320px)}
  @media(prefers-reduced-motion:no-preference){.kite-target{transition:transform .4s var(--yuani-ease-out)}.kite-lift{animation:kite-lift 2.3s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 50%}@keyframes kite-lift{from{rotate:-6deg}to{rotate:7deg}}}`}</style>
      <div className="kite-land">
        <svg viewBox="0 0 280 124" aria-hidden>
          <path
            d="M30 46h47M0 51h44M204 72h64M246 78h39"
            stroke="#fff"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path d="M-10 124Q84 83 212 115Q233 120 280 96V124" fill="#a1d8c4" />
          <path d="M-10 124Q104 121 280 101V124" fill="#5ba79a" />
          <path d={'M' + x + ' ' + y + ' Q' + (x + 8) + ' 83 20 123'} stroke="#447693" fill="none" />
          <g className="kite-target" style={{ transform: 'translate(' + x + 'px,' + y + 'px)' }}>
            <g className="kite-lift">
              <path d="M0 23Q34 38 6 55" stroke="#f58343" fill="none" strokeWidth="2" />
              <path d="M0 -18L20 -1L0 24L-20 -1Z" fill="#ff7239" />
              <path d="M0 -18V0L-20 -1M0 24V0L20 -1" fill="#ffd14b" />
            </g>
          </g>
        </svg>
        <div style={{ position: 'relative', padding: '15px 18px' }}>
          <strong>海风试飞场</strong>
          <div style={{ marginTop: 4, fontSize: 13 }}>预计 {altitude} 米</div>
        </div>
      </div>
      <div style={row}>
        <Wind size={17} />
        风速 {wind.toFixed(1)} m/s
        <Button
          style={{ marginLeft: 'auto' }}
          onClick={() => {
            pick(flights.length)
            set([...flights, [wind, altitude, Math.round(altitude / 3)]])
          }}
        >
          <Send size={15} />
          记录试飞
        </Button>
      </div>
      <Slider min={2} max={9} step={0.1} aria-label="模拟风速" value={wind} onChange={adjust} />
      <ScatterChart
        data={data}
        height={222}
        radius={8}
        aria-label="试飞高度分布"
        xLabel="风速"
        xUnit="m/s"
        yLabel="高度"
        unit="米"
        selected={index}
        onSelect={(i) => {
          pick(i)
          adjust(data[i].x)
        }}
      />
      <div style={row}>
        <span style={{ ...quiet, marginRight: 'auto' }}>
          {flight.label} · {flight.y} 米
        </span>
        <Button
          variant="secondary"
          disabled={flights.length === log.length}
          onClick={() => {
            set(log)
            pick(7)
            adjust(log[7][0])
          }}
        >
          <Undo2 size={14} />
          重置
        </Button>
      </div>
      <span style={quiet}>气泡越大，留空越久。拖动滑块模拟风速，记录后新增的试飞会标为橙色。</span>
    </Card>
  )
}
