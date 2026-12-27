import { useState } from 'react'
import { Phone } from 'lucide-react'
import { Card, List, Input, Avatar, Badge } from '../../lib/Primitives.tsx'
const stack = {
  display: 'grid',
  gap: 16,
  gridTemplateColumns: 'minmax(0,1fr)',
  maxWidth: 450,
  width: '100%',
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 10,
} as const

const contacts = [
  ['B', '白羽', '品牌设计', '3025'],
  ['C', '陈序', '用户研究', '3112'],
  ['C', '程溪', '品牌设计', '3041'],
  ['G', '顾南', '运营', '3315'],
  ['J', '江澈', '用户研究', '3107'],
  ['L', '林可', '运营', '3318'],
  ['L', '林可', '产品', '3203'],
  ['W', '魏澜', '产品', '3224'],
  ['Y', '俞东', '研发', '3507'],
  ['Z', '周舟', '研发', '3628'],
].map(([initial, name, team, extension]) => ({
  initial,
  name,
  team,
  extension,
}))
export default function ContactIndex() {
  const [query, find] = useState('')
  const [person, pick] = useState(contacts[0])
  const matches = contacts.filter((item) =>
    (item.initial + item.name + item.team + item.extension).includes(query.trim().toUpperCase()),
  )
  const current = matches.includes(person) ? person : matches[0]
  return (
    <Card style={stack}>
      <div style={row}>
        <strong style={{ marginInlineEnd: 'auto' }}>团队通讯录</strong>
        <Badge>{matches.length} 位成员</Badge>
      </div>
      <Input
        mode="search"
        aria-label="查找联系人"
        placeholder="姓名、部门或分机"
        value={query}
        onChange={find}
      />
      <List
        mode="indexed"
        height={272}
        items={matches}
        aria-label="按姓氏首字母浏览"
        empty="找不到联系人，请换个关键词"
        rowKey={(item) => item.extension}
        groupBy={(item) => item.initial}
        selectedKey={current?.extension ?? null}
        onItemSelect={(item) => pick(item)}
        renderItem={(item) => (
          <span style={row}>
            <Avatar
              name={item.name}
              size={32}
              tone={item.team === '运营' ? 'success' : item.team === '产品' ? 'info' : 'primary'}
            />
            <b style={{ marginInlineEnd: 'auto' }}>{item.name}</b>
            <small style={{ color: 'var(--yuani-muted)' }}>{item.team}</small>
          </span>
        )}
      />
      {current && (
        <div
          role="status"
          style={{
            ...row,
            padding: 12,
            background: 'var(--yuani-canvas)',
            borderRadius: 12,
            fontSize: 13,
          }}
        >
          <Phone size={16} aria-hidden style={{ color: 'var(--yuani-primary)' }} />
          <span style={{ marginInlineEnd: 'auto' }}>
            {current.team} · {current.name}
          </span>
          <b>分机 {current.extension}</b>
        </div>
      )}
    </Card>
  )
}
