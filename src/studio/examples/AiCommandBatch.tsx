import { useState } from 'react'
import { Card, Badge, AiCommand, Checkbox, Button } from '../../lib/Primitives.tsx'

export default function AiCommandBatch() {
  const [rows, save] = useState(['设计稿', '调研记录', '评审纪要'])
  const [selected, select] = useState(['设计稿'])
  const [result, notify] = useState('')
  return (
    <Card
      style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', overflowWrap: 'anywhere' }}
    >
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>批量整理</strong>
        <Badge tone="primary">{selected.length} 项已选</Badge>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
        {rows.map((item) => (
          <label key={item} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Checkbox
              checked={selected.includes(item)}
              onChange={() =>
                select((prev) => (prev.includes(item) ? prev.filter((id) => id !== item) : [...prev, item]))
              }
            />
            {item}
          </label>
        ))}
      </div>
      <AiCommand
        context={selected.join('、') || '请先选择资料'}
        disabled={!selected.length}
        items={[
          {
            id: 'archive',
            label: '归档所选资料',
            description: '确认后从当前列表移出',
            icon: 'write',
            confirm: true,
          },
          { id: 'share', label: '共享至外部', description: '无外部共享权限', disabled: true },
        ]}
        onExecute={() => {
          notify('已归档 · ' + selected.join('、'))
          save(rows.filter((item) => !selected.includes(item)))
          select([])
        }}
      />
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <span role="status" style={{ flex: 1 }}>
          {result || '可随时取消执行。'}
        </span>
        <Button
          variant="secondary"
          onClick={() => {
            save(['设计稿', '调研记录', '评审纪要'])
            select(['设计稿'])
            notify('')
          }}
        >
          重置
        </Button>
      </div>
    </Card>
  )
}
