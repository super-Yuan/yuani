import { useState } from 'react'
import { Mic2, UserPlus, Check } from 'lucide-react'
import { Badge, Button, Card, Avatar, Select } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const guests = [
  ['周晴', '艺术编辑'],
  ['林沐', '声音设计'],
  ['叶澄', '独立摄影'],
  ['许舟', '空间设计'],
  ['苏禾', '建筑师 · 档期冲突'],
].map(([name, description], index) => {
  const tone = (['primary', 'success', 'warning', 'info', 'neutral'] as const)[index]
  return {
    name,
    value: name,
    description,
    tone,
    key: name,
    icon: <Avatar name={name} size={30} tone={tone} />,
    disabled: name === '苏禾',
  }
})

export default function GuestMulti() {
  const [names, setNames] = useState(['周晴'])
  const [sent, invite] = useState(false)
  const members = guests.filter((g) => names.includes(g.name))
  return (
    <Card style={stack}>
      <style>{`
    @media(prefers-reduced-motion:no-preference) {
     .guest-multi-pulse{transform-origin:center;transform-box:fill-box;animation:guest-pulse .62s var(--yuani-ease-out) both}
     @keyframes guest-pulse{from{scale:1 .2;opacity:.25}}
    }
   `}</style>
      <div style={row}>
        <Mic2 size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>播客录制</strong>
        <Badge role="status" tone={sent ? 'success' : 'primary'}>
          {sent ? '已模拟邀请' : '待邀请'}
        </Badge>
      </div>
      <div
        style={{
          ...row,
          justifyContent: 'space-between',
          borderRadius: 12,
          padding: 16,
          background: 'var(--yuani-primary-soft)',
        }}
      >
        <div style={{ ...stack, gap: 4 }}>
          <strong>城市声音档案</strong>
          <span style={muted}>第 12 期 · 14:30 开录</span>
        </div>
        <svg key={sent ? 'sent' : names.length} width="112" height="44" aria-hidden>
          {[8, 14, 20, 14, 28, 38, 25, 18, 12, 24, 35, 30, 16, 20, 34, 42, 29, 23, 12, 20, 14, 7].map(
            (h, i) => (
              <rect
                key={i}
                className="guest-multi-pulse"
                style={{ animationDelay: i * 14 + 'ms' }}
                x={5 * i}
                y={22 - h / 2}
                width="3"
                height={h}
                rx="1.5"
                fill={sent ? 'var(--yuani-success-text)' : 'var(--yuani-primary)'}
                opacity={0.42 + (0.5 * h) / 42}
              />
            ),
          )}
        </svg>
      </div>
      <div className="yuani-field">
        受邀嘉宾
        <Select
          mode="multiple"
          aria-label="受邀嘉宾"
          options={guests}
          value={names}
          onChange={setNames}
          placeholder="输入姓名或职业"
          disabled={sent}
        />
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <div style={row}>
          {members.length > 0 && (
            <Avatar
              mode="group"
              items={members.map(({ name, tone }) => ({ name, tone, key: name }))}
              size={30}
              maxCount={4}
            />
          )}
          <span style={muted}>已选 {members.length} 人</span>
        </div>
        <Button
          variant={sent ? 'secondary' : 'primary'}
          disabled={!names.length}
          onClick={() => invite(!sent)}
        >
          {sent ? (
            <>
              <Check size={16} aria-hidden />
              修改名单
            </>
          ) : (
            <>
              <UserPlus size={16} aria-hidden />
              模拟邀请
            </>
          )}
        </Button>
      </div>
    </Card>
  )
}
