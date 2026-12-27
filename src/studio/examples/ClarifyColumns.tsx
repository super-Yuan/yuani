import { useState } from 'react'
import { Card, Badge, Clarification } from '../../lib/Primitives.tsx'
const row: Record<string, string> = {
  客户: '云海',
  阶段: '试用中',
  负责人: '林月',
  城市: '杭州',
  渠道: '线下',
}
export default function ClarifyColumns() {
  const [cols, change] = useState(['客户', '阶段'])
  const [visible, save] = useState<string[]>([])
  return (
    <Card
      style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', overflowWrap: 'anywhere' }}
    >
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>准备客户清单</strong>
        <Badge tone="primary">最多选择 3 列</Badge>
      </div>
      <Clarification
        multiple
        question="导出清单要保留哪些字段？"
        max={3}
        options={Object.keys(row).map((label) => ({ id: label, label }))}
        value={cols}
        onChange={change}
        submitLabel="预览字段"
        onSubmit={(ids) => save(ids)}
      />
      {visible.length ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {visible.map((col) => (
            <Badge key={col} tone="info">
              {col} · {row[col]}
            </Badge>
          ))}
        </div>
      ) : (
        <span>所选字段将按选择顺序展示。</span>
      )}
    </Card>
  )
}
