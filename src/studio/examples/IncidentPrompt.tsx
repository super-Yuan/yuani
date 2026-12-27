import { useState } from 'react'
import { Card, PromptTemplate, Select, Button } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  width: '100%',
  maxWidth: 520,
  margin: 'auto',
  minWidth: 0,
  gap: 16,
  overflowWrap: 'anywhere',
} as const
const note = { color: 'var(--yuani-muted)', fontSize: 'var(--yuani-text-sm)', lineHeight: 1.65 }
const row = { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' } as const

const records = [
  { id: 'IT-012', title: '打印任务积压', owner: '桌面支持组', summary: '打印队列有 12 个等待任务' },
  { id: 'IT-031', title: '会议室无法投屏', owner: '会议保障组', summary: '更换连接线后仍未识别显示器' },
]
export default function IncidentPrompt() {
  const [id, select] = useState(records[0].id)
  const [handoffs, update] = useState<Record<string, string>>({})
  const item = records.find((x) => x.id === id)!
  return (
    <Card style={frame}>
      <label className="yuani-field">
        待交接工单
        <Select aria-label="待交接工单" value={id} onChange={(e) => select(e.currentTarget.value)}>
          {records.map((record) => (
            <option key={record.id} value={record.id}>
              {record.id} · {record.title}
            </option>
          ))}
        </Select>
      </label>
      <PromptTemplate
        key={id}
        defaultTemplate={
          '把 ' +
          item.id +
          ' 的情况转交给 ' +
          item.owner +
          '。已知问题为「' +
          item.summary +
          '」。请根据 {{处理建议}} 提炼下一班的待办。'
        }
        readOnly
        applyLabel={handoffs[id] ? '更新交接' : '加入交接'}
        onApply={(text) => update({ ...handoffs, [id]: text })}
      />
      <div style={row}>
        <strong role="status">本班交接 · {Object.keys(handoffs).length} 项</strong>
        {handoffs[id] && (
          <Button
            variant="secondary"
            onClick={() => {
              const next = { ...handoffs }
              delete next[id]
              update(next)
            }}
          >
            移除当前项
          </Button>
        )}
      </div>
      {Object.entries(handoffs).map(([key, text]) => (
        <span style={note} key={key}>
          {text}
        </span>
      ))}
    </Card>
  )
}
