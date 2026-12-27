import { useState } from 'react'
import { Badge, Button, Card, Rating, Segmented } from '../../lib/Primitives.tsx'

const layout = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 18,
  width: '100%',
  maxWidth: 520,
  margin: 'auto',
}
const row = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 8,
} as const

export default function SurveyResults() {
  const [id, view] = useState('023')
  const [record, update] = useState<number | null>(null)
  const [draft, rate] = useState<number | null>(null)
  const [editing, edit] = useState(false)
  const score = id === '021' ? 0 : id === '022' ? 9 : record
  const locked = id === '022'
  return (
    <Card style={layout}>
      <div style={row}>
        <strong>观众回访 · 展览推荐度</strong>
        <Badge tone={locked ? 'neutral' : score === null ? 'warning' : 'success'}>
          {locked ? '已归档' : score === null ? '待补录' : '已回访'}
        </Badge>
      </div>
      <Segmented
        block
        aria-label="切换答卷"
        options={['021', '022', '023'].map((value) => ({
          value,
          label: '卷 ' + value,
        }))}
        value={id}
        onChange={(key) => {
          view(key)
          edit(false)
        }}
      />
      <Rating
        mode="scale"
        aria-label="历史推荐度"
        value={editing ? draft : score}
        readOnly={!editing}
        disabled={locked}
        onChange={rate}
      />
      <div
        style={{
          ...row,
          borderTop: '1px solid var(--yuani-border)',
          paddingTop: 14,
        }}
      >
        <span role="status" style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
          {editing
            ? '请按回访结果填写'
            : score === null
              ? '这位观众尚未回答'
              : '已记录 ' + score + ' 分'}
        </span>
        {editing ? (
          <div style={row}>
            <Button variant="secondary" onClick={() => edit(false)}>
              取消
            </Button>
            <Button
              disabled={draft === null}
              onClick={() => {
                update(draft)
                edit(false)
              }}
            >
              保存
            </Button>
          </div>
        ) : (
          <Button
            variant="secondary"
            disabled={id !== '023'}
            onClick={() => {
              rate(record)
              edit(true)
            }}
          >
            {id !== '023' ? '只读' : score === null ? '补录答卷' : '编辑答卷'}
          </Button>
        )}
      </div>
    </Card>
  )
}
