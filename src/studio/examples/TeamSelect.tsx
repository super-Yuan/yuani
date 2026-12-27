import { useState } from 'react'
import { Users, UserRound, Check, ArrowRight } from 'lucide-react'
import { Badge, Button, Card, Select } from '../../lib/Primitives.tsx'
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const teams = [
  {
    name: '策划组',
    members: [
      ['林沐', '内容策划'],
      ['许舟', '文字编辑'],
    ],
  },
  {
    name: '创意组',
    members: [
      ['周晴', '视觉设计'],
      ['沈逸', '插画设计'],
    ],
  },
]
const items = teams.map((t) => ({
  value: t.name,
  label: t.name,
  icon: <Users size={16} aria-hidden />,
  children: t.members.map(([name]) => ({
    value: name,
    label: name,
    icon: <UserRound size={16} aria-hidden />,
  })),
}))
export default function TeamSelect() {
  const [person, pick] = useState('林沐')
  const [assigned, assign] = useState('')
  const role = teams.flatMap((team) => team.members).find(([name]) => person === name)?.[1]
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
 .team-select-member{animation:team-person-in .3s var(--yuani-ease-out)}
 @keyframes team-person-in{from{opacity:.3;translate:0 5px}}
 }
 `}</style>
      <div style={row}>
        <Users color="var(--yuani-primary)" size={19} aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>封面评审</strong>
        <Badge role="status" tone={assigned ? 'success' : 'primary'}>
          {assigned ? '已指派' : '待指派'}
        </Badge>
      </div>
      <div className="yuani-field">
        评审人
        <Select
          mode="tree"
          items={items}
          aria-label="评审人"
          placeholder="搜索或选择成员"
          value={person}
          onChange={pick}
          disabled={!!assigned}
          leafOnly
          showPath
        />
      </div>
      <div style={{ ...row, gap: 12, padding: 16, borderRadius: 12, background: 'var(--yuani-canvas)' }}>
        <span
          key={person}
          className="team-select-member"
          style={{
            background: 'var(--yuani-primary-soft)',
            color: 'var(--yuani-primary)',
            fontSize: 18,
            fontWeight: 600,
            width: 42,
            height: 42,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          {person[0] || <UserRound size={20} />}
        </span>
        <div style={{ ...stack, gap: 4, marginRight: 'auto' }}>
          <strong>{person || '待选择'}</strong>
          <div style={muted}>{role || '请选择一位评审人'}</div>
        </div>
        {assigned && <Check size={18} color="var(--yuani-success-text)" aria-hidden />}
      </div>
      {assigned ? (
        <Button variant="secondary" onClick={() => assign('')}>
          重新指派
        </Button>
      ) : (
        <Button disabled={!person} onClick={() => assign(person)}>
          确认指派
          <ArrowRight size={15} aria-hidden />
        </Button>
      )}
    </Card>
  )
}
