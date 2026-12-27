import { useState } from 'react'
import { Headphones, ChevronDown } from 'lucide-react'
import { Avatar, Badge, Button, Card, Dropdown } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }

const states = [
  { value: 'online', label: '在线', rule: '可接收语音邀请' },
  { value: 'busy', label: '忙碌', rule: '专注中，暂停接收语音邀请' },
  { value: 'away', label: '离开', rule: '稍后回来，其他成员可留言' },
  { value: 'offline', label: '离线', rule: '离线期间不会响铃' },
] as const
export default function StatusAvatar() {
  const [state, set] = useState<string>('online')
  const [tried, tryCall] = useState(false)
  const current = states.find((x) => x.value === state)!
  const available = state === 'online'
  return (
    <Card style={stack}>
      <div style={row}>
        <Headphones aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16 }}>语音自习室</strong>
      </div>
      <div style={{ ...row, gap: 14 }}>
        <Avatar name="周野" size={52} status={current.value} tone="success" />
        <strong style={{ marginRight: 'auto' }}>周野</strong>
        <Dropdown
          items={states}
          activeValue={state}
          onSelect={(v) => {
            set(v)
            tryCall(false)
          }}
        >
          <Button variant="secondary" aria-label="切换我的状态">
            {current.label}
            <ChevronDown size={16} aria-hidden />
          </Button>
        </Dropdown>
      </div>
      <div style={{ ...stack, padding: 16, borderRadius: 12, gap: 10, background: 'var(--yuani-canvas)' }}>
        <div style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>其他成员看到的状态</div>
        <div style={row}>
          <Avatar size={32} name="周野" status={current.value} tone="success" />
          {current.rule}
        </div>
      </div>
      <div style={row}>
        <Button variant="secondary" onClick={() => tryCall(!tried)}>
          {tried ? '结束测试' : '测试语音邀请'}
        </Button>
        {tried && (
          <Badge role="status" tone={available ? 'success' : 'neutral'}>
            {available ? '可以接通' : '已静音'}
          </Badge>
        )}
      </div>
    </Card>
  )
}
