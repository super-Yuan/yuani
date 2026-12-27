import { useState } from 'react'
import { Mail, Send } from 'lucide-react'
import {
  Button,
  Card,
  FlyLineChart,
  Segmented,
  Statistic,
  harborMap,
  harborPorts,
} from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const hubs = ['松林', '灯塔', '月湾']
export default function MailFlights() {
  const [hub, dispatch] = useState(hubs[0])
  const [selected, pick] = useState(2)
  const source = harborPorts.find((p) => p.label === hub)!
  const stops = harborPorts.filter((p) => p.id !== source.id)
  const routes = stops.map(({ id }, i) => ({
    source: source.id,
    target: id,
    value: [142, 83, 56, 110, 34][(i + hubs.indexOf(hub)) % 5],
  }))
  const current = routes[selected]
  const total = routes.reduce((n, r) => n + r.value, 0)
  const share = current.value / total
  return (
    <Card style={grid}>
      <div style={row}>
        <Mail color="#485abc" size={20} />
        <strong style={{ marginRight: 'auto' }}>群岛空邮分拨站</strong>
        <Segmented
          aria-label="分拨站"
          options={hubs}
          value={hub}
          onChange={(v) => {
            dispatch(v)
            pick(0)
          }}
        />
      </div>
      <FlyLineChart
        aria-label="空邮线路"
        unit=" 件"
        geo={harborMap}
        points={harborPorts}
        routes={routes}
        height={250}
        selected={selected}
        onSelect={pick}
      />
      <div
        style={{
          ...grid,
          gap: 10,
          background: 'linear-gradient(130deg,#f4f1ff,#edf5ff)',
          padding: 16,
          borderRadius: 14,
        }}
      >
        <div style={{ ...row, color: '#344986', justifyContent: 'space-between' }}>
          <strong>
            {hub} → {stops[selected].label}
          </strong>
          <Statistic
            value={current.value}
            suffix=" 件"
            valueStyle={{ color: '#384ba0', fontSize: 23 }}
            duration={320}
          />
        </div>
        <div style={{ borderRadius: 10, height: 7, background: '#dbe1f8' }}>
          <div
            style={{
              width: share * 100 + '%',
              height: '100%',
              background: 'linear-gradient(90deg,#5544ce,#4381ea)',
              borderRadius: 10,
              transition: 'width var(--yuani-duration-slow) var(--yuani-ease-out)',
            }}
          />
        </div>
        <span style={{ color: '#48537b', fontSize: 13 }}>
          本航线占全站 {total} 件邮件的 {(share * 100).toFixed(1)}%
        </span>
      </div>
      <div style={row}>
        <span style={{ ...quiet, flex: '1 1 160px' }}>模拟群岛 · 切换分拨站，选择航线追踪邮包。</span>
        <Button variant="secondary" onClick={() => pick((selected + 1) % routes.length)}>
          <Send size={15} />
          下一条航线
        </Button>
      </div>
    </Card>
  )
}
