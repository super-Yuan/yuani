import { useId, useState } from 'react'
import { Clock3, FileCheck2 } from 'lucide-react'
import { Badge, Button, Card, DatePicker } from '../../lib/Primitives.tsx'

const day = 86_400_000
const shortcuts = [
  { days: 1, label: '明天' },
  { days: 3, label: '3 天后' },
  { days: 7, label: '1 周后' },
]

export default function DeliveryWindow() {
  const id = useId()
  const now = new Date()
  const start = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  const after = (n: number) => new Date(start + n * day).toISOString().slice(0, 10)
  const [date, setDate] = useState(() => after(7))
  const left = (Date.parse(date) - start) / day
  const urgent = left <= 3
  return (
    <Card style={{ display: 'grid', gap: 20 }}>
      <style>{`
      .delivery-chips {display:flex;gap:8px;flex-wrap:wrap}
      .delivery-chips button {font-size:13px;padding:4px 10px;min-height:32px;border-color:var(--yuani-border)}
      .delivery-chips [aria-pressed=true] {background:var(--yuani-primary-soft);color:var(--yuani-primary);border-color:currentColor}
      @media(prefers-reduced-motion:no-preference){
        .delivery-meter span { transition:background-color .24s }
        .delivery-meter strong {animation: deadline-change .28s var(--yuani-ease-out)}
        @keyframes deadline-change {from{opacity:.3;translate:0 3px}}
      }
    `}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <FileCheck2 size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>品牌手册交付</strong>
        <Badge tone={urgent ? 'warning' : 'success'}>{urgent ? '时间紧迫' : '排期充足'}</Badge>
      </div>
      <div className="yuani-field">
        <label htmlFor={id}>交付日期</label>
        <DatePicker
          id={id}
          aria-label="交付日期"
          value={date}
          onChange={setDate}
          min={after(1)}
          max={after(14)}
          clearable={false}
          aria-describedby={id + '-range'}
        />
        <div className="delivery-chips" role="group" aria-label="快捷日期">
          {shortcuts.map((item) => (
            <Button
              key={item.days}
              variant="secondary"
              aria-pressed={left === item.days}
              onClick={() => setDate(after(item.days))}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>
      <div className="delivery-meter" style={{ display: 'grid', gap: 10 }}>
        <div role="status" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Clock3 size={16} color="var(--yuani-muted)" aria-hidden />
          距交付还有{' '}
          <strong key={date} style={{ color: urgent ? 'var(--yuani-warning-text)' : 'var(--yuani-primary)' }}>
            {left} 天
          </strong>
        </div>
        <div style={{ display: 'flex', gap: 4 }} aria-hidden>
          {Array.from({ length: 14 }, (_, i) => (
            <span
              key={i}
              style={{
                height: 7,
                flex: 1,
                borderRadius: 3,
                transitionDelay: i * 14 + 'ms',
                backgroundColor:
                  i >= left
                    ? 'var(--yuani-border)'
                    : urgent
                      ? 'var(--yuani-warning)'
                      : 'var(--yuani-primary)',
              }}
            />
          ))}
        </div>
        <small id={id + '-range'} style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
          可选明天起的 14 天，含周末
        </small>
      </div>
    </Card>
  )
}
