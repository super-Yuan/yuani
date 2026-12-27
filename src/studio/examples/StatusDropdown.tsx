import { useState } from 'react'
import { Bell, BellOff, ChevronDown, CircleCheck, CircleMinus, Coffee } from 'lucide-react'
import { Button, Card, Dropdown, Switch } from '../../lib/Primitives.tsx'

const states = [
  {
    value: 'online',
    label: '在线',
    tone: 'var(--yuani-success-text)',
    Icon: CircleCheck,
    hint: '所有新消息都会提醒。',
  },
  {
    value: 'busy',
    label: '忙碌',
    tone: 'var(--yuani-warning-text)',
    Icon: CircleMinus,
    hint: '只有提及你的消息会提醒。',
  },
  {
    value: 'away',
    label: '暂离',
    tone: 'var(--yuani-muted)',
    Icon: Coffee,
    hint: '消息会留在收件箱，暂停提醒。',
  },
]
export default function StatusDropdown() {
  const [status, setStatus] = useState('online')
  const [mention, setMention] = useState(false)
  const [attempt, test] = useState(0)
  const current = states.find((item) => item.value === status)!
  const allow = status === 'online' || (status === 'busy' && mention)
  const Icon = allow ? Bell : BellOff
  const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 18 }}>
      <style>{`
      @media(prefers-reduced-motion:no-preference){
        .status-feedback{animation:status-arrival var(--yuani-duration-slow) var(--yuani-ease-out)}
        @keyframes status-arrival{from{opacity:.25;translate:0 6px}}
      }
    `}</style>
      <div style={row}>
        <div
          style={{
            width: 40,
            height: 40,
            position: 'relative',
            display: 'grid',
            placeItems: 'center',
            borderRadius: '50%',
            fontWeight: 600,
            color: 'var(--yuani-primary)',
            background: 'var(--yuani-primary-soft)',
          }}
        >
          夏
          <span
            className="status-feedback"
            key={status}
            style={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              borderRadius: '50%',
              background: current.tone,
              width: 13,
              height: 13,
              border: '2px solid var(--yuani-surface)',
            }}
          />
        </div>
        <div style={{ marginRight: 'auto' }}>
          <strong style={{ fontSize: 16 }}>夏晓</strong>
          <div style={{ color: 'var(--yuani-muted)', fontSize: 12 }}>创作组</div>
        </div>
        <Dropdown
          activeValue={status}
          items={states.map(({ value, label, tone, Icon }) => ({
            value,
            label,
            icon: <Icon size={16} color={tone} />,
          }))}
          onSelect={(value) => {
            setStatus(value)
            test(0)
          }}
        >
          <Button variant="secondary" aria-label="在线状态">
            <current.Icon size={15} color={current.tone} aria-hidden />
            {current.label}
            <ChevronDown size={15} aria-hidden />
          </Button>
        </Dropdown>
      </div>
      <div
        style={{ display: 'grid', gap: 12, background: 'var(--yuani-canvas)', padding: 16, borderRadius: 10 }}
      >
        <div style={row}>
          <strong>通知规则</strong>
          <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>{current.hint}</span>
        </div>
        <label style={{ ...row, justifyContent: 'space-between', cursor: 'pointer' }}>
          测试消息提及我
          <Switch
            checked={mention}
            onChange={(e) => {
              setMention(e.currentTarget.checked)
              test(0)
            }}
          />
        </label>
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <div role="status">
          <span
            className="status-feedback"
            key={status + '-' + attempt + '-' + mention}
            style={{
              ...row,
              gap: 6,
              fontSize: 13,
              color: allow ? 'var(--yuani-success-text)' : 'var(--yuani-muted)',
            }}
          >
            <Icon size={15} aria-hidden />
            {attempt === 0
              ? allow
                ? '将收到提醒'
                : '仅进收件箱'
              : (allow ? '已提醒' : '未提醒') + ' · ' + attempt + ' 次'}
          </span>
        </div>
        <Button onClick={() => test(attempt + 1)}>测试提醒</Button>
      </div>
    </Card>
  )
}
