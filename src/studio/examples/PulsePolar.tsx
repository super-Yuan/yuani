import { useState, useEffect } from 'react'
import { Bike, Play, Pause } from 'lucide-react'
import { Card, PolarChart, Segmented, Statistic, Switch, Button } from '../../lib/Primitives.tsx'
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

const rides = {
  热身: [110, 133, 127, 158, 170, 165, 179, 141, 135, 158, 131, 118],
  冲刺: [189, 264, 289, 273, 224, 217, 240, 248, 210, 265, 284, 250],
  放松: [186, 151, 162, 130, 144, 125, 108, 106, 112, 118, 95, 91],
}
const target = [180, 198, 210, 214, 224, 226, 227, 208, 199, 190, 188, 183]
const labels = target.map((_, i) => String(i + 1).padStart(2, '0'))
export default function PulsePolar() {
  const [lap, change] = useState<keyof typeof rides>('冲刺'),
    [playing, play] = useState(false)
  const [split, pick] = useState(2),
    [goal, show] = useState(true)
  const data = rides[lap]
  useEffect(() => {
    if (!playing) return
    const tick = setInterval(() => pick((i) => (i + 1) % labels.length), 1050)
    return () => clearInterval(tick)
  }, [playing])
  const delta = data[split] - target[split]
  return (
    <Card style={grid}>
      <div style={row}>
        <Bike color="#574bc7" size={20} />
        <strong style={{ marginRight: 'auto' }}>环线骑行</strong>
        <Segmented
          options={Object.keys(rides)}
          value={lap}
          aria-label="训练圈次"
          onChange={(v) => {
            change(v as keyof typeof rides)
            pick(0)
          }}
        />
      </div>
      <div style={panel}>
        <div>
          <span style={quiet}>第 {split + 1} 段</span>
          <Statistic
            value={data[split]}
            suffix="W"
            duration={390}
            valueStyle={{ fontSize: 23, color: '#564ec3' }}
          />
        </div>
        <div>
          <span style={quiet}>{goal ? '与目标差值' : '本圈均值'}</span>
          <div style={{ fontSize: 18, fontWeight: 640 }}>
            {goal
              ? (delta >= 0 ? '+' : '') + delta
              : Math.round(data.reduce((a, n) => a + n, 0) / data.length)}{' '}
            W
          </div>
        </div>
        <Button onClick={() => play(!playing)}>
          {playing ? <Pause size={15} /> : <Play size={15} />}
          {playing ? '暂停' : '逐段回放'}
        </Button>
        <div aria-hidden style={{ width: '100%', display: 'flex', gap: 4 }}>
          {labels.map((label, i) => (
            <span
              key={label}
              style={{
                height: 6,
                borderRadius: 5,
                flex: 1,
                background: i === split ? '#574bc7' : i < split ? '#a09ee0' : 'var(--yuani-border)',
              }}
            />
          ))}
        </div>
      </div>
      <PolarChart
        mode="line"
        aria-label="十二段骑行功率"
        labels={labels}
        unit=" W"
        max={300}
        levels={3}
        height={278}
        series={[
          { name: '输出功率', values: data, color: '#5a4acc' },
          ...(goal ? [{ name: '目标功率', values: target, color: '#189884' }] : []),
        ]}
        legend={false}
        selected={split}
        onSelect={(i) => {
          pick(i)
          play(false)
        }}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <label style={row}>
          <Switch checked={goal} onChange={(e) => show(e.currentTarget.checked)} />
          叠加目标
        </label>
        <span style={quiet}>
          {goal ? '紫线为实际功率，绿线为目标功率。' : '点击某一段可暂停并查看读数。'}
        </span>
      </div>
    </Card>
  )
}
