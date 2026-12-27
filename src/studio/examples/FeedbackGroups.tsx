import { useState } from 'react'
import { Card, List, Badge, Button, Checkbox } from '../../lib/Primitives.tsx'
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

const opinions = [
  {
    id: 'A1',
    topic: '查找内容',
    text: '搜索支持拼音首字母',
    source: '访谈 · 林女士',
  },
  {
    id: 'A2',
    topic: '查找内容',
    text: '保留最近浏览记录',
    source: '问卷 · 小光',
  },
  {
    id: 'B1',
    topic: '完成任务',
    text: '离线保留未提交的草稿',
    source: '问卷 · 顾先生',
  },
  {
    id: 'B2',
    topic: '完成任务',
    text: '批量操作后允许撤销',
    source: '访谈 · 郑先生',
  },
  {
    id: 'C1',
    topic: '阅读体验',
    text: '表格字号可以单独放大',
    source: '问卷 · 麦子',
  },
]
export default function FeedbackGroups() {
  const [reviewed, mark] = useState(['A2'])
  const [pending, filter] = useState(false)
  const [selected, pick] = useState('A1')
  const visible = opinions.filter((item) => !pending || !reviewed.includes(item.id))
  const current = visible.find((item) => item.id === selected) ?? visible[0]
  const done = current && reviewed.includes(current.id)
  return (
    <Card style={stack}>
      <div style={row}>
        <strong style={{ marginInlineEnd: 'auto' }}>阅读产品 · 调研反馈</strong>
        <Badge tone="primary">{opinions.length - reviewed.length} 条待跟进</Badge>
      </div>
      <label style={{ ...row, fontSize: 13 }}>
        <Checkbox checked={pending} onChange={(e) => filter(e.currentTarget.checked)} />
        只看待跟进
      </label>
      <List
        mode="grouped"
        aria-label="调研建议"
        items={visible}
        groupBy={(item) => item.topic}
        rowKey={(item) => item.id}
        empty="本期反馈已全部跟进"
        selectedKey={current?.id ?? null}
        onItemSelect={(item) => pick(item.id)}
        renderItem={(item) => (
          <span style={{ ...row, gap: 6 }}>
            <span style={{ marginInlineEnd: 'auto' }}>{item.text}</span>
            {reviewed.includes(item.id) && <Badge tone="success">已跟进</Badge>}
          </span>
        )}
      />
      <div style={row}>
        <small role="status" style={{ marginInlineEnd: 'auto', color: 'var(--yuani-muted)' }}>
          {current ? current.source : '共 ' + reviewed.length + ' 条已跟进'}
        </small>
        {current ? (
          <Button
            variant={done ? 'secondary' : 'primary'}
            onClick={() =>
              mark(done ? reviewed.filter((id) => id !== current.id) : [...reviewed, current.id])
            }
          >
            {done ? '撤销跟进' : '标记已跟进'}
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => filter(false)}>
            查看全部
          </Button>
        )}
      </div>
    </Card>
  )
}
