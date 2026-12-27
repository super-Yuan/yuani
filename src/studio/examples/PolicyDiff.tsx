import { useState } from 'react'
import { Badge, Segmented, TextDiff } from '../../lib/Primitives.tsx'

const frame = {
  width: '100%',
  maxWidth: 570,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 'var(--yuani-space-4)',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--yuani-space-2)',
  flexWrap: 'wrap',
  fontSize: 'var(--yuani-text-sm)',
} as const
const panel = {
  display: 'grid',
  gap: 6,
  padding: 'var(--yuani-space-3)',
  background: 'var(--yuani-canvas)',
  borderRadius: 'var(--yuani-radius-md)',
  color: 'var(--yuani-text)',
  fontSize: 'var(--yuani-text-sm)',
  lineHeight: 1.7,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
} as const

const policies = [
  {
    id: 'travel',
    name: '差旅',
    before: '差旅报销需在返程后 7 日内提交。',
    after: '差旅报销需在返程后 5 个工作日内提交，并附行程单。',
  },
  {
    id: 'leave',
    name: '休假',
    before: '请至少提前一天报备年假。',
    after: '请至少提前两个工作日提交年假申请。',
  },
  {
    id: 'access',
    name: '权限',
    before: '实习期满后调整访问权限。',
    after: '实习期满后由部门负责人复核访问权限。',
  },
]
export default function PolicyDiff() {
  const [key, select] = useState('travel')
  const [decisions, save] = useState<Record<string, string>>({})
  const item = policies.find((p) => p.id === key)!
  function record(text: string) {
    save({ ...decisions, [key]: text })
  }
  return (
    <div style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>员工手册 · 条款复核</strong>
        <Badge tone="primary">
          已处理 {Object.keys(decisions).length} / {policies.length}
        </Badge>
      </div>
      <Segmented
        block
        aria-label="待审条款"
        options={policies.map((p) => ({ value: p.id, label: p.name + (decisions[p.id] ? ' · 已审' : '') }))}
        value={key}
        onChange={select}
      />
      <TextDiff
        key={key}
        before={item.before}
        after={item.after}
        onAccept={record}
        onReject={() => record(item.before)}
      />
      <div role="status" style={panel}>
        <strong>{item.name} · 当前结果</strong>
        {decisions[key] || '尚未处理'}
      </div>
    </div>
  )
}
