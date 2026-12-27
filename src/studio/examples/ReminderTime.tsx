import { useId, useState } from 'react'
import { Bell, BellOff, BookOpen } from 'lucide-react'
import { Button, Card, Switch, TimePicker } from '../../lib/Primitives.tsx'

export default function ReminderTime() {
  const id = useId()
  const [time, setTime] = useState('20:30')
  const [enabled, setEnabled] = useState(true)
  const Icon = enabled && time ? Bell : BellOff
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
        @media (prefers-reduced-motion:no-preference){
          @keyframes reading-bell {0%,100%{rotate:0deg}25%{rotate:15deg}65%{rotate:-12deg}}
          .reading-reminder svg {transform-origin:top center;animation: reading-bell .5s var(--yuani-ease-out)}
          .reading-reminder {transition: background-color .25s, color .25s}
        }
      `}</style>
      <div style={row}>
        <BookOpen size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>每日阅读提醒</strong>
        <Switch aria-label="每日阅读提醒" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
      </div>
      <div className="yuani-field">
        <label htmlFor={id}>提醒时间</label>
        <TimePicker
          id={id}
          aria-label="提醒时间"
          value={time}
          onChange={setTime}
          disabled={!enabled}
          minuteStep={5}
          placeholder="选择提醒时间"
        />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 8 }}>
        {['07:30', '12:00', '20:30'].map((t) => (
          <Button
            key={t}
            disabled={!enabled}
            aria-pressed={time === t}
            variant={time === t ? 'primary' : 'secondary'}
            onClick={() => setTime(t)}
            style={{ paddingInline: 4, fontVariantNumeric: 'tabular-nums' }}
          >
            {t}
          </Button>
        ))}
      </div>
      <div
        role="status"
        className="reading-reminder"
        style={{
          ...row,
          padding: 14,
          borderRadius: 10,
          fontSize: 13,
          flexWrap: 'nowrap',
          background: enabled && time ? 'var(--yuani-primary-soft)' : 'var(--yuani-canvas)',
          color: enabled && time ? 'var(--yuani-primary)' : 'var(--yuani-muted)',
        }}
      >
        <Icon key={enabled ? time : 'off'} aria-hidden size={17} style={{ flexShrink: 0 }} />
        {!enabled ? '阅读提醒已暂停' : time ? '每天 ' + time + ' 提醒我阅读 20 分钟' : '选择时间后开启提醒'}
      </div>
    </Card>
  )
}
