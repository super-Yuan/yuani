import { useState } from 'react'
import { Badge, Card, FormulaEditor } from '../../lib/Primitives.tsx'

const sheet = {
  columns: ['服务', '单价', '数量', '折扣率', '报价'],
  numericColumns: ['单价', '数量', '折扣率', '报价'],
  rows: [
    ['空间建模', '1200', '2', '0.9', ''],
    ['材质渲染', '650', '4', '0.85', ''],
    ['视觉校对', '180', '3', '1', ''],
  ],
}
export default function QuoteFormula() {
  const [data, setData] = useState(sheet)
  const [formula, edit] = useState('ROUND([单价] * [数量] * [折扣率], 2)')
  const total = data.rows.reduce((n, row) => n + Number(row[4]), 0)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 16, marginInlineEnd: 'auto' }}>设计服务报价</strong>
        <Badge>人民币 · 元</Badge>
      </div>
      <FormulaEditor
        data={data}
        value={formula}
        onChange={edit}
        resultField="报价"
        onApply={(values) => {
          const invalid = values.findIndex(
            (value) => !value.trim() || !Number.isFinite(Number(value)) || Number(value) < 0,
          )
          if (invalid !== -1) return '第 ' + (invalid + 1) + ' 行报价必须为非负数。'
          setData({ ...data, rows: data.rows.map((row, i) => [...row.slice(0, 4), values[i]]) })
        }}
      />
      <div
        role="status"
        style={{
          display: 'flex',
          gap: 8,
          alignItems: 'center',
          flexWrap: 'wrap',
          padding: 12,
          background: 'var(--yuani-canvas)',
          borderRadius: 'var(--yuani-radius-md)',
        }}
      >
        <span style={{ color: 'var(--yuani-muted)', marginInlineEnd: 'auto', fontSize: 13 }}>已确认报价</span>
        <strong style={{ color: 'var(--yuani-primary)', fontSize: 18 }}>
          {data.rows[0][4]
            ? '¥ ' + total.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
            : '待应用'}
        </strong>
      </div>
    </Card>
  )
}
