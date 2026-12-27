import { useId, useState } from 'react'
import { Clock3, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, NumberInput } from '../../lib/Primitives.tsx'

export default function WorkHours() {
  const id = useId()
  const [hours, setHours] = useState<number | null>(3.5)
  const allocations = [
    { title: '会议', hours: 1.5, color: 'var(--yuani-chart-3)' },
    { title: '方案设计', hours: hours ?? 0, color: 'var(--yuani-primary)' },
    { title: '机动时间', hours: 6.5 - (hours ?? 0), color: 'var(--yuani-chart-2)' },
  ]
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`@media (prefers-reduced-motion:no-preference){
        .work-hours-strip > span {transition: width .38s var(--yuani-ease-out)}
      }`}</style>
      <div style={row}>
        <Clock3 size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>今日工时</strong>
        <Badge tone="primary">共 8 小时</Badge>
      </div>
      <div
        style={{ display: 'grid', gap: 10, padding: 14, borderRadius: 10, background: 'var(--yuani-canvas)' }}
      >
        <div
          className="work-hours-strip"
          aria-hidden
          style={{ display: 'flex', marginBottom: 4, borderRadius: 5, overflow: 'hidden', height: 12 }}
        >
          {allocations.map((a) => (
            <span key={a.title} style={{ background: a.color, width: (a.hours / 8) * 100 + '%' }} />
          ))}
        </div>
        <div aria-live="polite" style={{ display: 'grid', gap: 8, fontSize: 13 }}>
          {allocations.map((a) => (
            <div key={a.title} style={row}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: a.color }} />
              {a.title}
              <strong style={{ marginLeft: 'auto', fontVariantNumeric: 'tabular-nums' }}>
                {a.hours.toFixed(1)} 小时
              </strong>
            </div>
          ))}
        </div>
      </div>
      <div className="yuani-field">
        <label htmlFor={id} style={{ ...row, justifyContent: 'space-between' }}>
          方案设计
          <span style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>每次调整 0.5 小时</span>
        </label>
        <NumberInput
          id={id}
          aria-label="方案设计工时"
          min={0}
          max={6.5}
          step={0.5}
          value={hours}
          onChange={setHours}
          suffix="小时"
        />
      </div>
      <div style={row}>
        <Button variant="secondary" disabled={hours === 3.5} onClick={() => setHours(3.5)}>
          <RotateCcw size={14} aria-hidden />
          重置
        </Button>
        <Button style={{ flex: '1 0 auto' }} disabled={hours === 4.5} onClick={() => setHours(4.5)}>
          留出 2 小时机动
        </Button>
      </div>
    </Card>
  )
}
