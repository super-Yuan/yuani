import { useId, useState } from 'react'
import { UserRound } from 'lucide-react'
import { Badge, Card, Select } from '../../lib/Primitives.tsx'

const teams = [
  {
    name: '设计组',
    people: [
      { name: '周言', role: '交互设计师', hours: 24 },
      { name: '林知夏', role: '产品设计师', hours: 0, away: true },
    ],
  },
  {
    name: '研发组',
    people: [
      { name: '许星河', role: '前端工程师', hours: 36 },
      { name: '叶清', role: '测试工程师', hours: 16 },
    ],
  },
]
const owners = teams.flatMap((team) => team.people.map((person) => ({ ...person, team: team.name })))

export default function GroupedOwner() {
  const id = useId()
  const [name, assign] = useState(owners[0].name)
  const person = owners.find((owner) => owner.name === name)!
  const busy = person.hours >= 32

  return (
    <Card style={{ width: '100%', display: 'grid', gap: 20 }}>
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .owner-hours { transition: width var(--yuani-duration-slow) var(--yuani-ease-out), background-color var(--yuani-duration-base) }
          .owner-portrait { animation: owner-in var(--yuani-duration-base) var(--yuani-ease-out) }
          @keyframes owner-in { from { opacity: .3; scale: .85 } }
        }
      `}</style>
      <div className="yuani-field">
        <label htmlFor={id}>评审负责人</label>
        <Select
          id={id}
          aria-label="评审负责人"
          leading={<UserRound size={16} aria-hidden />}
          value={name}
          onChange={(e) => assign(e.target.value)}
        >
          {teams.map((team) => (
            <optgroup key={team.name} label={team.name}>
              {team.people.map((member) => {
                const away = 'away' in member && member.away
                return (
                  <option key={member.name} value={member.name} disabled={away}>
                    {member.name}
                    {away && '（休假中）'}
                  </option>
                )
              })}
            </optgroup>
          ))}
        </Select>
      </div>
      <div
        role="status"
        style={{ display: 'grid', gap: 20, paddingTop: 20, borderTop: '1px solid var(--yuani-border)' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <span
            key={name}
            className="owner-portrait"
            aria-hidden
            style={{
              borderRadius: '50%',
              width: 40,
              textAlign: 'center',
              lineHeight: '40px',
              fontWeight: 600,
              background: 'var(--yuani-primary-soft)',
              color: 'var(--yuani-primary)',
            }}
          >
            {name[0]}
          </span>
          <div style={{ flex: '1 0 auto', display: 'grid', gap: 3 }}>
            <strong style={{ fontSize: 16 }}>{name}</strong>
            <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
              {person.team} · {person.role}
            </span>
          </div>
          <Badge tone={busy ? 'warning' : 'success'}>{busy ? '排期紧张' : '可安排'}</Badge>
        </div>
        <div style={{ display: 'grid', gap: 10 }}>
          <div className="yuani-field-heading" style={{ fontSize: 13 }}>
            <span>本周已排期</span>
            <span>{person.hours} / 40 小时</span>
          </div>
          <div aria-hidden style={{ background: 'var(--yuani-canvas)', borderRadius: 8 }}>
            <div
              className="owner-hours"
              style={{
                height: 8,
                borderRadius: 8,
                width: (person.hours / 40) * 100 + '%',
                backgroundColor: busy ? 'var(--yuani-warning)' : 'var(--yuani-success)',
              }}
            />
          </div>
        </div>
      </div>
    </Card>
  )
}
