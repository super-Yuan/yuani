import { useState } from 'react'
import { BookOpenText, RotateCcw, Moon, Sun } from 'lucide-react'
import { Card, Badge, Button, TimePicker } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const
const morning: [string, string] = ['09:00', '11:00']
const afternoon: [string, string] = ['14:00', '16:30']
function minutes(clock: string) {
  const [h, m] = clock.split(':').map(Number)
  return h * 60 + m
}
export default function StudyRange() {
  const [time, setTime] = useState<[string, string] | null>(morning)
  const start = time ? minutes(time[0]) : 0
  const end = time ? minutes(time[1]) : 0
  const count = (end - start) / 15
  return (
    <Card style={stack}>
      <style>{`
   @media(prefers-reduced-motion:no-preference){
     .study-period{transition:width .48s var(--yuani-ease-out),left .48s var(--yuani-ease-out)}
     .study-quarter{animation:study-grow .36s var(--yuani-ease-out) backwards}
     @keyframes study-grow{from{transform:scaleY(.35);opacity:0}}
   }`}</style>
      <div style={row}>
        <BookOpenText size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>图书馆 · 自习计划</strong>
        <Badge tone="primary">每格 15 分钟</Badge>
      </div>
      <div style={{ ...stack, gap: 14, borderRadius: 12, background: 'var(--yuani-canvas)', padding: 16 }}>
        <div style={{ ...row, gap: 8, color: 'var(--yuani-muted)' }} role="status">
          {time ? (
            <>
              <strong
                style={{ fontSize: 26, color: 'var(--yuani-text)', fontVariantNumeric: 'tabular-nums' }}
              >
                {end - start}
              </strong>{' '}
              分钟<span style={{ marginLeft: 'auto' }}>{count} 格</span>
            </>
          ) : (
            '请选择自习时段'
          )}
        </div>
        <div aria-hidden style={{ display: 'grid', gridTemplateColumns: 'repeat(16,minmax(0,1fr))', gap: 4 }}>
          {Array.from({ length: Math.max(16, Math.ceil(count / 16) * 16) }, (_, i) => (
            <span
              key={i}
              style={{ background: 'var(--yuani-border)', height: 24, borderRadius: 5, overflow: 'hidden' }}
            >
              {i < count && (
                <span
                  className="study-quarter"
                  style={{
                    display: 'block',
                    height: '100%',
                    transformOrigin: 'bottom',
                    borderRadius: 5,
                    background: i % 4 === 3 ? 'var(--yuani-primary)' : 'var(--yuani-info)',
                    animationDelay: Math.min(i * 20, 380) + 'ms',
                  }}
                />
              )}
            </span>
          ))}
        </div>
        <div style={{ display: 'grid', gap: 6 }} aria-hidden>
          <div
            style={{ height: 5, position: 'relative', borderRadius: 5, background: 'var(--yuani-border)' }}
          >
            <div
              className="study-period"
              style={{
                position: 'absolute',
                height: '100%',
                borderRadius: 5,
                background: 'var(--yuani-chart-2)',
                left: start / 14.4 + '%',
                width: (end - start) / 14.4 + '%',
              }}
            />
          </div>
          <div style={{ ...row, justifyContent: 'space-between', fontSize: 12, color: 'var(--yuani-muted)' }}>
            {['00', '06', '12', '18', '24'].map((hour) => (
              <span key={hour}>{hour}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="yuani-field">
        自习时间
        <TimePicker mode="range" aria-label="自习时间" minuteStep={15} value={time} onChange={setTime} />
      </div>
      <div style={{ ...row, gap: 8 }}>
        <Button variant="secondary" style={{ flexGrow: 1 }} onClick={() => setTime(afternoon)}>
          <Sun size={16} aria-hidden />
          午后自习
        </Button>
        <Button variant="secondary" style={{ flexGrow: 1 }} onClick={() => setTime(['18:30', '20:45'])}>
          <Moon size={16} aria-hidden />
          晚自习
        </Button>
        <Button style={{ flexGrow: 1 }} onClick={() => setTime(morning)}>
          <RotateCcw size={15} aria-hidden />
          恢复时段
        </Button>
      </div>
    </Card>
  )
}
