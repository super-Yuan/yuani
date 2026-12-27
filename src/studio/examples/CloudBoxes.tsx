import { useState } from 'react'
import { Server, ScanSearch } from 'lucide-react'
import { BoxPlotChart, Button, Card, Segmented, Statistic, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.6 }

const clusters = [
  { label: '上海', busy: [24, 29, 32, 38, 41, 46, 50, 60, 128], idle: [10, 14, 15, 17, 20, 23, 26, 27, 38] },
  { label: '北京', busy: [31, 34, 41, 46, 55, 64, 71, 84, 101], idle: [12, 16, 21, 24, 27, 29, 30, 34, 38] },
  { label: '广州', busy: [29, 36, 41, 50, 58, 62, 71, 73, 166], idle: [16, 19, 23, 25, 29, 37, 39, 43, 76] },
  { label: '成都', busy: [44, 45, 53, 61, 68, 75, 80, 99, 114], idle: [24, 26, 28, 32, 39, 43, 48, 50, 86] },
]
export default function CloudBoxes() {
  const [time, choose] = useState('高峰')
  const [city, pick] = useState(2)
  const [mode, display] = useState('离群点')
  const data = clusters.map((c) => ({ label: c.label, values: time === '高峰' ? c.busy : c.idle }))
  const slowest = data.reduce((a, v, i) => (v.values[8] > data[a].values[8] ? i : a), 0)
  const { label, values } = data[city]
  const lag = values.filter((n) => n > 80)
  return (
    <Card style={stack}>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.slow-request-20{transform-origin:left;animation:slow-request-in-20 .42s var(--yuani-ease-out)}@keyframes slow-request-in-20{from{transform:scaleX(0)}}}'
        }
      </style>
      <div style={row}>
        <Server size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>边缘节点延迟</strong>
        <Segmented aria-label="采样时段" options={['低峰', '高峰']} value={time} onChange={choose} />
      </div>
      <div
        style={{
          ...row,
          justifyContent: 'space-between',
          padding: '14px 16px',
          borderRadius: 12,
          background: 'var(--yuani-canvas)',
        }}
      >
        <div style={{ display: 'grid', gap: 6 }}>
          <strong>{label}节点</strong>
          <Badge tone={lag.length ? 'warning' : 'success'}>
            {lag.length ? '超时 ' + lag.length + ' 次' : '全部达标'}
          </Badge>
        </div>
        <div
          style={{ ...row, flex: '0 1 64%', minWidth: 'min(100%,220px)', justifyContent: 'space-between' }}
        >
          <Statistic
            title="中位延迟"
            value={values[4]}
            suffix="ms"
            duration={420}
            valueStyle={{ fontSize: 22 }}
          />
          <Statistic
            title="最大延迟"
            value={values[8]}
            suffix="ms"
            duration={420}
            valueStyle={{ fontSize: 22 }}
          />
        </div>
      </div>
      <BoxPlotChart
        aria-label="四地请求往返延迟"
        data={data}
        selected={city}
        onSelect={pick}
        whiskers={mode === '离群点' ? 'iqr' : 'range'}
        unit=" ms"
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Segmented aria-label="须线模式" options={['离群点', '全范围']} value={mode} onChange={display} />
        <Button variant="secondary" onClick={() => pick(slowest)} disabled={city === slowest}>
          <ScanSearch size={15} />
          定位最慢节点
        </Button>
      </div>
      <div style={{ ...stack, gap: 8 }}>
        <span style={quiet}>{label} · 超过 80 ms 的请求</span>
        {lag.length === 0 ? (
          <span style={quiet}>9 次采样均在时限内。</span>
        ) : (
          lag.map((ms) => (
            <div key={ms} style={row}>
              <code style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>
                REQ-0{city + 1}0{values.indexOf(ms) + 1}
              </code>
              <div
                style={{
                  flex: 1,
                  minWidth: 20,
                  background: 'var(--yuani-canvas)',
                  borderRadius: 4,
                  overflow: 'hidden',
                }}
              >
                <div
                  className="slow-request-20"
                  style={{
                    height: 6,
                    width: (ms / 180) * 100 + '%',
                    background: 'var(--yuani-warning)',
                    borderRadius: 4,
                  }}
                />
              </div>
              <strong style={{ fontSize: 13 }}>{ms} ms</strong>
            </div>
          ))
        )}
      </div>
      <span style={quiet}>
        {mode === '离群点'
          ? '圆点表示统计离群值。超时按固定阈值判断，两者可能不同。'
          : '全范围模式将须线延伸到最短和最长用时。'}
      </span>
    </Card>
  )
}
