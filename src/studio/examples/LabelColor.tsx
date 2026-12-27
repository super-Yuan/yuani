import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { Button, Card, ColorPicker } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const

const original = ['#285DEA', '#108995', '#C7439B']
const labels = ['协作', '专注', '沟通']
const events = [
  { time: '09:00', title: '项目早会', kind: 0 },
  { time: '10:30', title: '插图草稿', kind: 1 },
  { time: '14:00', title: '用户访谈', kind: 2 },
  { time: '16:30', title: '设计评审', kind: 0 },
]
export default function LabelColor() {
  const [colors, set] = useState(original)
  const [active, choose] = useState(0)
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){.calendar-marker{transition:background-color .36s var(--yuani-ease-out),box-shadow .24s var(--yuani-ease-out)}}`}</style>
      <div style={row}>
        <CalendarDays size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>周三日程</strong>
        <Button
          variant="secondary"
          disabled={colors.every((c, i) => c === original[i])}
          onClick={() => set(original)}
        >
          恢复默认
        </Button>
      </div>
      <div style={{ ...stack, gap: 12, background: 'var(--yuani-canvas)', padding: 14, borderRadius: 12 }}>
        {events.map(({ time, title, kind }) => (
          <div key={time} style={{ ...row, fontSize: 13 }}>
            <span style={{ color: 'var(--yuani-muted)', fontVariantNumeric: 'tabular-nums' }}>{time}</span>
            <span
              className="calendar-marker"
              style={{
                height: 18,
                width: 5,
                borderRadius: 4,
                backgroundColor: colors[kind],
                boxShadow: active === kind ? '0 0 0 3px ' + colors[kind] + '26' : undefined,
                border: '1px solid #121e3422',
              }}
            />
            <span style={{ marginRight: 'auto' }}>{title}</span>
            <span style={{ color: 'var(--yuani-muted)', fontSize: 12 }}>{labels[kind]}</span>
          </div>
        ))}
      </div>
      <div style={{ ...row, gap: 8 }} role="group" aria-label="日程分类">
        {labels.map((label, i) => (
          <Button
            key={i}
            style={{ flex: '1 0 auto', paddingInline: 8 }}
            variant={active === i ? 'primary' : 'secondary'}
            aria-pressed={active === i}
            onClick={() => choose(i)}
          >
            {label}
          </Button>
        ))}
      </div>
      <ColorPicker
        aria-label={labels[active] + '标记色'}
        value={colors[active]}
        onChange={(next) => set(colors.map((c, i) => (active === i ? next : c)))}
      />
    </Card>
  )
}
