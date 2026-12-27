import { useRef, useState } from 'react'
import { RotateCcw, UserMinus, Users } from 'lucide-react'
import { Badge, Button, Card, Popconfirm } from '../../lib/Primitives.tsx'

const members = [
  { name: '苏晴', role: '所有者', tone: 'primary' },
  { name: '林川', role: '可编辑', tone: 'success' },
  { name: '周宁', role: '可评论', tone: 'warning' },
]
export default function RemoveConfirm() {
  const [removed, setRemoved] = useState<string[]>([])
  const rows = members.filter((member) => !removed.includes(member.name))
  const undo = useRef<HTMLButtonElement>(null)
  const row = { display: 'flex', gap: 10, alignItems: 'center' } as const
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`
      @media(prefers-reduced-motion:no-preference){
        .collaborator-line {animation:collaborator-enter var(--yuani-duration-slow) var(--yuani-ease-out)}
        @keyframes collaborator-enter{from{translate:0 4px;opacity:0}}
      }
    `}</style>
      <div style={row}>
        <Users size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>协作文档</strong>
        <Badge tone="primary">{rows.length} 位成员</Badge>
      </div>
      {rows.map(({ name, role, tone }) => (
        <div key={name} className="collaborator-line" style={row}>
          <span
            aria-hidden
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 600,
              background: 'var(--yuani-' + tone + '-soft)',
              color: tone === 'primary' ? 'var(--yuani-primary)' : 'var(--yuani-' + tone + '-text)',
            }}
          >
            {name[0]}
          </span>
          <div style={{ marginRight: 'auto' }}>
            <strong>{name}</strong>
            <div style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>{role}</div>
          </div>
          {role === '所有者' ? (
            <Badge>我</Badge>
          ) : (
            <Popconfirm
              title={'移除' + name + '？'}
              description={name + '将失去本文档的访问权限。你可以在下方撤销。'}
              danger
              confirmText="确认移除"
              onConfirm={() => {
                setRemoved([...removed, name])
                queueMicrotask(() => undo.current?.focus({ preventScroll: true }))
              }}
            >
              <Button variant="secondary" aria-label={'移除' + name}>
                <UserMinus size={15} aria-hidden />
                移除
              </Button>
            </Popconfirm>
          )}
        </div>
      ))}
      <div
        style={{
          ...row,
          borderTop: '1px solid var(--yuani-border)',
          paddingTop: 16,
          justifyContent: 'space-between',
        }}
      >
        <span role="status" style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
          {removed.length ? '已移除' + removed.at(-1) : '仅限成员访问'}
        </span>
        <Button
          ref={undo}
          variant="secondary"
          disabled={!removed.length}
          onClick={() => setRemoved(removed.slice(0, -1))}
        >
          <RotateCcw size={15} aria-hidden />
          撤销
        </Button>
      </div>
    </Card>
  )
}
