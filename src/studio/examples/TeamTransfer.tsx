import { useState } from 'react'
import { UsersRound, Check } from 'lucide-react'
import { Badge, Button, Card, Transfer } from '../../lib/Primitives.tsx'

const members = [
  { value: 'lin', label: '林沐', description: '视觉设计' },
  { value: 'tang', label: '唐果', description: '插画' },
  { value: 'ye', label: '叶青', description: '动效设计' },
  { value: 'zhou', label: '周屿', description: '产品策划' },
  { value: 'su', label: '苏晴', description: '负责人 · 固定', disabled: true },
  { value: 'chen', label: '陈意', description: '摄影' },
  { value: 'li', label: '李漾', description: '文案' },
]
const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const

export default function TeamTransfer() {
  const [saved, save] = useState(['su', 'zhou'])
  const [team, setTeam] = useState(saved)
  const changed = team.join() !== saved.join()
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 18 }}>
      <div style={row}>
        <UsersRound size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16 }}>夏季画册项目组</strong>
        <Badge tone="primary" style={{ marginInlineStart: 'auto' }}>
          {team.length} 人
        </Badge>
      </div>
      <Transfer
        items={members}
        titles={['成员库', '项目组']}
        value={team}
        onChange={setTeam}
        aria-label="分配项目成员"
      />
      <div style={row}>
        <span
          role="status"
          style={{
            ...row,
            fontSize: 13,
            color: changed ? 'var(--yuani-muted)' : 'var(--yuani-success-text)',
            marginInlineEnd: 'auto',
          }}
        >
          {!changed && <Check size={15} aria-hidden />}
          {changed ? '尚未保存' : '分配已保存'}
        </span>
        <Button variant="secondary" disabled={!changed} onClick={() => setTeam(saved)}>
          还原
        </Button>
        <Button disabled={!changed} onClick={() => save(team)}>
          保存分配
        </Button>
      </div>
    </Card>
  )
}
