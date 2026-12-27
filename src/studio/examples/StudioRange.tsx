import { useState } from 'react'
import { AudioLines, RotateCcw, CalendarCheck, Pencil } from 'lucide-react'
import { Card, Badge, Button, TimePicker, Typography } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const
const initial: [string, string] = ['14:00', '15:30']
function slot(t: string) {
  const [hours, minutes] = t.split(':').map(Number)
  return 2 * (hours - 10) + minutes / 30
}
export default function StudioRange() {
  const [range, change] = useState<[string, string] | null>(initial)
  const [confirmed, book] = useState('')
  const start = range ? slot(range[0]) : 0
  const stop = range ? slot(range[1]) : 0
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
     .studio-wave{transform-origin:center;transform-box:fill-box;transition:fill .27s ease,scale .42s var(--yuani-ease-out)}
     .studio-slip{animation:studio-appear .35s var(--yuani-ease-out)}
     @keyframes studio-appear{from{opacity:0;translate:0 -6px}}
   }`}</style>
      <div style={row}>
        <AudioLines size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>录音棚 A · 播客间</strong>
        <Badge tone={confirmed ? 'success' : 'info'}>{confirmed ? '模拟预约已确认' : '半小时起约'}</Badge>
      </div>
      <div style={{ ...stack, gap: 8, background: 'var(--yuani-canvas)', borderRadius: 12, padding: 14 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <Typography variant="caption" tone="muted">
            开放时间
          </Typography>
          <strong role="status" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {range ? '已选 ' + (stop - start) * 30 + ' 分钟' : '尚未选择'}
          </strong>
        </div>
        <svg viewBox="0 0 384 84" width="100%" aria-hidden>
          {Array.from({ length: 96 }, (_, i) => {
            const active = i >= start * 6 && i < stop * 6
            const height =
              8 + Math.round(Math.abs(Math.sin(i * 2) * Math.sin(i * 0.14) + Math.sin(i * 0.3) * 0.28) * 53)
            return (
              <rect
                className="studio-wave"
                key={i}
                x={i * 4}
                y={42 - height / 2}
                width={3}
                height={height}
                rx={1.5}
                style={{
                  scale: active ? '1 1' : '1 .68',
                  transitionDelay: active ? (i - start * 6) * 4 + 'ms' : '0ms',
                }}
                fill={active ? 'var(--yuani-chart-3)' : 'var(--yuani-control-border)'}
              />
            )
          })}
        </svg>
        <div
          style={{
            ...row,
            justifyContent: 'space-between',
            color: 'var(--yuani-muted)',
            fontSize: 12,
            gap: 4,
          }}
        >
          {['10:00', '12:00', '14:00', '16:00', '18:00'].map((time) => (
            <span key={time}>{time}</span>
          ))}
        </div>
      </div>
      <form
        style={stack}
        onReset={() => {
          change(initial)
          book('')
        }}
        onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          if (data.has('start') && data.has('end')) book(data.get('start') + ' – ' + data.get('end'))
        }}
      >
        <div className="yuani-field">
          录音时间
          <TimePicker
            mode="range"
            aria-label="录音时间"
            name={['start', 'end']}
            min="10:00"
            max="18:00"
            minuteStep={30}
            defaultValue={initial}
            onChange={change}
            disabled={!!confirmed}
          />
        </div>
        <Typography tone="muted" variant="caption" role="status">
          {confirmed ? (
            <span className="studio-slip" style={{ display: 'block' }}>
              录音棚 A · {confirmed}，仅在本页模拟预约。
            </span>
          ) : (
            '开放时间为 10:00 – 18:00，仅在本页模拟预约。'
          )}
        </Typography>
        <div style={{ ...row, gap: 8 }}>
          <Button type="reset" variant="secondary" style={{ flexGrow: 1 }}>
            <RotateCcw size={15} aria-hidden />
            重置
          </Button>
          {confirmed ? (
            <Button key="edit" style={{ flexGrow: 1 }} onClick={() => book('')}>
              <Pencil size={15} aria-hidden />
              修改预约
            </Button>
          ) : (
            <Button key="book" style={{ flexGrow: 1 }} type="submit" disabled={!range}>
              <CalendarCheck size={15} aria-hidden />
              确认预约
            </Button>
          )}
        </div>
      </form>
    </Card>
  )
}
