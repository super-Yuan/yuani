import { useRef, useState } from 'react'
import { UserCheck, X } from 'lucide-react'
import { Avatar, Badge, Button, Card, Checkbox, Input, List } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const members = Array.from({ length: 432 }, (_, i) => {
  const name =
    '林顾许沈周卢宋叶纪苏姜陈'[i % 12] +
    '小云以知清向'[Math.floor(i / 12) % 6] +
    '禾安夏然溪月'[Math.floor(i / 72)]
  return { name, id: String(i + 1).padStart(3, '0'), team: ['引导', '舞台', '摄影', '检票', '后勤'][i % 5] }
})
const tones = ['primary', 'warning', 'success', 'info'] as const

export default function RosterVirtual() {
  const [query, search] = useState(''),
    [signed, mark] = useState<string[]>([])
  const view = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const results = members.filter(({ name, id }) => name.includes(query.trim()) || id.includes(query.trim()))
  function change(text: string) {
    if (view.current) view.current.scrollTop = 0
    search(text)
  }
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .roster-member{transition:background-color .26s var(--yuani-ease-out)}
 .roster-member:has(input:checked) .yuani-avatar{animation:roster-check .36s var(--yuani-ease-out)}
 @keyframes roster-check{35%{scale:1.1;rotate:-4deg}}
 }`}</style>
      <div style={row}>
        <UserCheck aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>志愿者名册</strong>
        <Badge tone={signed.length ? 'success' : 'primary'} role="status">
          已到 {signed.length} / {members.length}
        </Badge>
      </div>
      <div style={{ ...row, flexWrap: 'nowrap' }}>
        <Input
          ref={input}
          aria-label="查找志愿者"
          placeholder="输入姓名或编号"
          value={query}
          onChange={(e) => change(e.currentTarget.value)}
        />
        <Button
          aria-label="清空搜索"
          style={{ padding: 8 }}
          variant="secondary"
          disabled={!query}
          onClick={() => {
            change('')
            input.current?.focus()
          }}
        >
          <X aria-hidden size={17} />
        </Button>
      </div>
      <List
        mode="virtual"
        aria-label="志愿者名册"
        ref={view}
        items={results}
        rowKey={(person) => person.id}
        itemHeight={64}
        height={256}
        empty="未找到志愿者，请换个关键词。"
        renderItem={({ name, team, id }) => {
          const checked = signed.includes(id)
          return (
            <label
              className="roster-member"
              style={{
                ...row,
                flexWrap: 'nowrap',
                cursor: 'pointer',
                borderRadius: 10,
                padding: '8px 12px',
                background: checked ? 'var(--yuani-success-soft)' : 'var(--yuani-canvas)',
              }}
            >
              <Avatar aria-hidden name={name} size={32} tone={checked ? 'success' : tones[Number(id) % 4]} />
              <span style={{ ...stack, gap: 1, marginRight: 'auto' }}>
                <strong>{name}</strong>
                <span style={{ ...muted, fontSize: 12 }}>
                  {team} · {id}
                </span>
              </span>
              <span
                style={{ fontSize: 12, color: checked ? 'var(--yuani-success-text)' : 'var(--yuani-muted)' }}
              >
                {checked ? '已到' : '待到'}
              </span>
              <Checkbox
                aria-label={name + '签到'}
                checked={checked}
                onChange={() => mark(checked ? signed.filter((n) => n !== id) : [...signed, id])}
              />
            </label>
          )
        }}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={muted} role="status">
          匹配 {results.length} 人
        </span>
        <Button variant="secondary" disabled={!signed.length} onClick={() => mark([])}>
          重置签到
        </Button>
      </div>
    </Card>
  )
}
